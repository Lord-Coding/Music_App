# Audio, pochettes et performances

Cette note décrit le fonctionnement visible dans le code actuel et les causes probables des symptômes. Les lenteurs ne sont pas instrumentées ici : les pistes de performance doivent être confirmées sur un appareil, idéalement avec un build de production.

## Quel plugin gère les morceaux ?

Il n’y a pas un seul plugin qui gère toute la musique. Il faut distinguer les **modules JavaScript** utilisés par l’application des **config plugins Expo** qui configurent la partie native lors du build :

| Rôle | Bibliothèque / code | Fonction |
|---|---|---|
| Lecture et file d’attente | Module `expo-audio` dans [`src/context/PlayerContext.tsx`](src/context/PlayerContext.tsx) | Le hook `useAudioPlaylist` pilote la lecture, la file, le volume, la répétition et les commandes de l’écran verrouillé. |
| Découverte des fichiers locaux | `expo-media-library` dans [`src/services/deviceMusic.ts`](src/services/deviceMusic.ts) et [`src/features/LibraryScreen.tsx`](src/features/LibraryScreen.tsx) | Interroge les fichiers audio de l’appareil et demande l’autorisation audio. L’écran de bibliothèque est actuellement limité à Android. |
| Métadonnées et pochettes intégrées | `react-native-audio-metadata` utilisé par [`src/services/audioMetadata.ts`](src/services/audioMetadata.ts) | Lit le titre, l’artiste, l’album et tente d’extraire la pochette intégrée au fichier. |
| Stockage local | `expo-sqlite` via [`src/services/localDatabase.ts`](src/services/localDatabase.ts) | Conserve les pistes enrichies, les favoris et les playlists. |
| Affichage des images | `expo-image` dans [`src/components/TrackItem.tsx`](src/components/TrackItem.tsx) et [`src/features/LibraryScreen.tsx`](src/features/LibraryScreen.tsx) | Affiche l’URI de pochette lorsqu’elle existe, sinon une image générique. |

Le plugin de configuration `expo-audio` dans [`app.json`](app.json) ajoute les réglages natifs nécessaires, dont le service de lecture en arrière-plan. Il ne contient pas la logique du lecteur : celle-ci se trouve dans `PlayerContext`. Le plugin `expo-media-library` configure les permissions natives ; le service de scan est dans `deviceMusic`.

## Pourquoi les interactions peuvent-elles être lentes ?

Les éléments ci-dessous sont des facteurs visibles dans le code, pas une mesure de temps prise sur un appareil.

1. **Les lignes s’abonnent au contexte complet du lecteur.** Chaque [`TrackItem`](src/components/TrackItem.tsx) appelle `usePlayer()` pour obtenir les favoris et la fonction de bascule. Le contexte contient aussi la bibliothèque entière. Quand une valeur du contexte change, les lignes montées peuvent être rendues à nouveau, même si leur morceau n’a pas changé. `TrackItem` n’est pas mémoïsé.
2. **Les mises à jour de la bibliothèque invalident la liste.** [`LibraryScreen`](src/features/LibraryScreen.tsx) reçoit les enrichissements en lots, puis modifie `libraryTracks`. Le filtrage, le tri et les catégories dérivées sont recalculés à partir de cette valeur. Les favoris modifient aussi le callback de rendu de la liste.
3. **Le chargement fait beaucoup de travail par morceau.** [`getDeviceMusic`](src/services/deviceMusic.ts) parcourt les pages MediaLibrary et récupère chaque URI avec une concurrence de 12. Ensuite, les métadonnées et les pochettes sont lues avec une concurrence de 3. La première écriture SQLite est attendue avant de démarrer l’enrichissement, puis la bibliothèque enrichie est enregistrée de nouveau.
4. **Une actualisation peut relancer un scan.** `LibraryScreen` scanne au montage, lors des événements MediaLibrary et au retour au premier plan. Si un scan est déjà actif, un appel peut en attendre la fin puis en déclencher un autre.
5. **Le filtrage et le tri sont côté JavaScript.** Pour une grande bibliothèque, filtrer toutes les pistes et trier la copie des résultats coûte du temps. `FlatList` virtualise les lignes, mais ne supprime pas ces calculs ni les mises à jour des lignes visibles.

À noter : le temps de lecture est isolé dans un contexte de statut séparé par `PlayerContext`; il ne faut donc pas conclure que chaque mise à jour de progression toutes les 500 ms rend nécessairement toutes les lignes de la bibliothèque. Le problème plus plausible est la propagation des changements de bibliothèque et de favoris, en particulier pendant le scan.

### Comment déterminer la cause de la lenteur

Comparer sur le même appareil :

1. Le temps avant de pouvoir faire défiler ou toucher une ligne immédiatement après l’ouverture.
2. Le même temps après la fin du scan et de l’extraction des pochettes.
3. Le comportement avec une petite bibliothèque puis plusieurs centaines de morceaux.

Si les ralentissements surviennent surtout pendant le scan, examiner les appels MediaLibrary, l’extraction de métadonnées/pochettes et les transactions SQLite. S’ils persistent après le scan, profiler les rerendus React Native et le tri/filtrage de la liste. Sans ces mesures, les facteurs ci-dessus sont des pistes à vérifier, pas une cause unique démontrée.

## Pourquoi les pochettes n’apparaissent-elles pas dans la liste ?

La liste des morceaux peut afficher une pochette, mais elle dépend de la valeur `track.cover` :

- Au premier scan, [`getDeviceMusic`](src/services/deviceMusic.ts) crée les pistes avec `cover: ""`. La ligne [`TrackItem`](src/components/TrackItem.tsx) affiche alors `assets/images/unknown_track.png`.
- `LibraryScreen` transmet les pistes à `enrichDeviceMusic` seulement après l’écriture initiale de toute la bibliothèque dans SQLite. La lecture des métadonnées et l’extraction se font ensuite en arrière-plan avec trois traitements simultanés ; il peut donc y avoir un délai.
- L’extraction peut ne rien retourner si le fichier ne contient pas de pochette lisible. Le repli cherche une image dans le dossier du fichier : les noms usuels tels que `cover`, `folder`, `front` ou `albumart` sont privilégiés. Si aucun nom reconnu n’existe, l’image n’est retenue que si le dossier contient exactement une image. Plusieurs images portant des noms non reconnus ne permettent donc pas de choisir automatiquement une pochette.
- Une pochette déjà enregistrée dans SQLite ou trouvée pour un autre morceau du même album/artiste peut être réutilisée lors du scan, mais seulement si les métadonnées identifient suffisamment bien cet album et cet artiste.
- Les extracteurs de [`audioMetadata.ts`](src/services/audioMetadata.ts) ne traitent que les URI `file://`. Pour une URI `content://`, la lecture des métadonnées et l’extraction intégrée retournent sans résultat ; la recherche d’image de dossier n’a pas non plus de chemin local exploitable.
- `expo-image` ne peut afficher que l’URI effectivement fournie. Si le fichier de cache n’existe plus, ou si le fournisseur Android refuse l’accès à l’URI, l’image peut rester générique ou échouer au chargement.

Ainsi, une image générique immédiatement après l’ouverture peut simplement signifier que l’enrichissement n’est pas terminé. Si elle reste générique après le scan, vérifier d’abord `track.uri` (type `file://` ou `content://`), puis si le fichier contient une pochette lisible ou si une image candidate existe dans son dossier. Consulter aussi les avertissements « Impossible de récupérer la pochette » et « Impossible de récupérer une pochette du dossier » dans les logs.

## Pourquoi la pochette apparaît-elle quand je lance le morceau ?

Le lecteur a un chemin dédié à la piste courante dans [`PlayerContext`](src/context/PlayerContext.tsx) : lorsque la piste jouée n’a pas de `cover`, il appelle `cacheEmbeddedArtwork`, met à jour la piste courante **et** l’entrée correspondante de `libraryTracks`, puis enregistre la piste enrichie dans SQLite.

Cela donne priorité à la pochette du morceau lancé. Elle peut donc apparaître après le démarrage de la lecture même si elle n’était pas encore disponible lors de l’affichage initial de la liste. Une fois la mise à jour d’état propagée, la ligne de la bibliothèque peut elle aussi l’afficher.

Ce mécanisme réessaie l’extraction intégrée uniquement pour la piste courante ; il ne fait pas une recherche d’image de dossier. L’enrichissement général tente les deux. Si la pochette apparaît dans le lecteur mais pas dans la liste, vérifier que les deux composants utilisent bien le même identifiant de piste et que `libraryTracks` reçoit la mise à jour. Si seule la pochette de la piste lancée apparaît, vérifier l’URI, le cache et les erreurs de chaque extraction.

## Comment améliorer les performances ?

### Priorité 1 — réduire les rendus inutiles

- Séparer les parties du contexte qui changent souvent (bibliothèque, favoris, commandes du lecteur), ou fournir des contextes/hooks plus ciblés. Une ligne ne devrait pas consommer la bibliothèque entière pour connaître l’état favori de son seul morceau.
- Mémoriser les lignes de morceau (`React.memo`) et stabiliser leurs propriétés/callbacks. `React.memo` seul ne bloque pas les rendus provoqués par un contexte consommé directement par la ligne.
- Conserver la virtualisation de `FlatList`; mesurer ensuite `initialNumToRender`, `windowSize` et ajouter `getItemLayout` si la hauteur des lignes est réellement fixe.

### Priorité 2 — ne pas bloquer l’usage avec l’enrichissement

- Afficher les pistes dès le scan, comme actuellement, mais donner la priorité aux métadonnées des pistes visibles ou demandées, puis traiter le reste progressivement.
- Regrouper les changements d’état en lots moins fréquents, sans remplacer la liste entière à chaque pochette trouvée.
- Éviter de rescanner si le contenu de la médiathèque n’a pas changé ; vérifier notamment le cycle de retour au premier plan et les notifications de changement.
- Éviter de réécrire puis de relire toute la bibliothèque après chaque étape si une mise à jour ciblée suffit. Mesurer séparément le coût des transactions SQLite et de l’extraction d’images avant de modifier ce flux.
- Traiter en priorité les éléments visibles, puis enrichir le reste en arrière-plan. Un cache persistant de résultat « pochette absente » peut aussi éviter de retenter l’extraction à chaque actualisation, à condition d’invalider ce cache lorsque le fichier change.

### Priorité 3 — maîtriser le coût des images

- Générer ou conserver des miniatures adaptées à la taille des pochettes affichées, et utiliser les possibilités de cache de `expo-image`.
- Éviter de redécoder ou recopier la même image pour plusieurs pistes d’un album ; la mise en cache par album/artiste peut être conservée et améliorée si elle reste cohérente avec l’identité des fichiers.
- Rendre l’absence d’image explicite (pochette manquante) au lieu de relancer inutilement les recherches à chaque rendu.

### Priorité 4 — mesurer plutôt que supposer

- Profiler sur un appareil Android avec une bibliothèque petite puis volumineuse, en build de production : temps du scan, délai avant la première interaction, fréquence des rendus de lignes, durée de lecture des métadonnées et coût des écritures SQLite.
- Comparer les interactions pendant le scan et après son achèvement. Cela permettra de distinguer un coût de rendu, une surcharge d’E/S ou une lenteur propre à l’appareil.
- Vérifier les logs d’erreur de permissions, de fichiers et de métadonnées ; un fichier inaccessible peut expliquer une pochette ou une piste manquante sans être un problème de performance.
- Vérifier séparément les URI `file://` et `content://` sur l’Android cible : le service de métadonnées actuel ne prend en charge que `file://`.

Les optimisations doivent être validées sur Android réel et ne pas supprimer la lecture en arrière-plan, les favoris ou la mise à jour immédiate de la bibliothèque.
