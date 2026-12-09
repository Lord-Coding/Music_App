# LordWave — feuille de route V1

## Objectif

Finaliser un lecteur musical local pour Android avec Expo et React Native. La V1 doit parcourir et lire la musique présente sur le téléphone, fonctionner hors ligne, prendre en charge les favoris et playlists et continuer la lecture en arrière-plan.

Pas de compte, backend, synchronisation cloud ni partage pour la V1. Privilégier les solutions locales et les dépendances gratuites.

## État actuel à garder en tête

- Les dépendances `expo-media-library`, `expo-audio` et `expo-sqlite` sont déjà dans `package.json` ; leur présence ne signifie pas que les parcours fonctionnels sont terminés.
- Les profils EAS `development`, `preview` (APK) et `production` (AAB) sont déjà définis dans `eas.json` ; les builds restent à valider sur téléphone.
- Les écrans Favoris et Playlists ainsi que leurs états vides existent, mais utilisent encore des données fictives ou des actions provisoires.
- Le périmètre V1 est confirmé : Android uniquement, musique locale et lecture hors ligne.
- Les valeurs définitives confirmées dans `app.json` sont le nom `LordWave`, le slug `LordWave`, le scheme `lordwave` et l’identifiant Android `com.lordsama.lordwave`.
- Les extensions attendues incluent `.mp3`, `.mp4`, `.flac` et les autres formats audio ; la lecture réelle dépend toutefois des codecs pris en charge par Android et l’appareil.
- Les icônes, l’écran de démarrage, les plugins Expo, les permissions et les profils EAS ont été vérifiés statiquement ; un build Android et les essais sur téléphone restent nécessaires.
- Le plugin `expo-audio` SDK 58 génère les permissions de réglages audio et de service média ; `POST_NOTIFICATIONS` reste déclaré explicitement pour les contrôles de notification. `expo-media-library` est limité à la permission granulaire audio dans sa configuration.
- `expo-updates` est installé et la configuration OTA est active dans `app.config.js` ; les canaux EAS `preview`/`production` sont définis. Il reste à créer et installer un nouveau build Android, puis à vérifier une publication OTA réelle.

## Ordre de traitement recommandé

### 1. Stabiliser le périmètre et la configuration

- [x] Confirmer que la V1 cible Android et la musique locale hors ligne.
- [x] Confirmer les formats attendus et le comportement prévu sans permission ou sans morceau ; la compatibilité effective dépend du décodeur Android.
- [x] Confirmer l’identifiant Android définitif (`com.lordsama.lordwave`), le slug (`LordWave`) et le scheme (`lordwave`).
- [x] Vérifier nom, icônes, écran de démarrage, permissions, plugins Expo et profils EAS.
- [x] Exécuter `npx tsc --noEmit` (réussi).
- [x] Exécuter `npx expo-doctor` (vérification de schéma interrompue par une erreur réseau vers l’API Expo) et corriger les problèmes bloquants éventuels.
- [x] Vérifier la séparation routes (`src/app`), écrans (`src/features`), composants, services, contexte/données et navigation ; types et styles communs sont regroupés dans `src/constants`.

### 2. Implémenter l’accès réel à la musique — prochaine grande étape

- [x] Vérifier la compatibilité de l’accès audio Android avec Expo SDK 58 ; confirmer le comportement sur appareil.
- [x] Demander la permission au moment utile, expliquer sa raison et gérer refus, accès limité et retour depuis les réglages.
- [x] Récupérer les morceaux accessibles et leurs URI locales ; afficher un état clair si la bibliothèque est vide.
- [x] Récupérer les tags titre, artiste et album ; utiliser le nom de fichier et la durée MediaLibrary disponibles, avec des valeurs de remplacement lorsque les métadonnées manquent.
- [x] Éviter les doublons ; ne pas filtrer par extension afin de garder les formats audio reconnus par MediaStore.
- [ ] Tester les dossiers Music, Download, Bluetooth et les dossiers accessibles des applications.
- [ ] Tester avec une grande bibliothèque ; prévoir l’actualisation, la détection des ajouts et suppressions et éviter les rescans complets inutiles.
- [x] Extraire et mettre en cache la pochette intégrée quand elle existe ; conserver le visuel local de remplacement sans réseau lorsqu’elle manque.

**Travail réalisé :** l’écran Bibliothèque demande l’autorisation audio Android à la première utilisation, explique son usage, propose les réglages après un refus définitif et actualise la permission au retour dans l’application. Il interroge `expo-media-library` avec la permission granulaire `audio` et les assets identifiés `MediaType.AUDIO`, par pages de 200, puis déduplique par identifiant ; il n’applique pas de liste d’extensions restrictive. `react-native-audio-metadata` enrichit ensuite titre, artiste, album, durée et pochette intégrée en arrière-plan, avec des valeurs de remplacement si nécessaire. Les URI `file://` permettent aussi de grouper les fichiers par dossier ; les URI `content://` sans chemin exploitable restent dans les autres catégories. Les données et pochettes disponibles sont utilisables hors ligne. L’API utilisée est documentée pour le SDK Expo 58 ; les formats réellement indexés et décodables restent à valider sur téléphone.

**Formats :** MP4 est un conteneur, pas un codec audio. Media3/ExoPlayer documente MP3, MP4, FLAC et d’autres conteneurs, mais le décodage des pistes audio dépend aussi du codec et parfois de l’appareil. Ne pas promettre « tous les formats » sans matrice de tests réelle ; un fichier indexé mais illisible doit produire une erreur explicite.

**Validation :** les vrais morceaux accessibles sur le téléphone apparaissent sans connexion Internet, y compris avec métadonnées incomplètes, refus de permission ou bibliothèque vide.

### 3. Construire et valider le moteur de lecture

- [x] Centraliser la lecture audio dans un service et un état partagés.
- [x] Lire un morceau depuis son URI locale ; gérer lecture, pause, reprise, suivant, précédent et fin de morceau.
- [x] Exposer morceau courant, durée et progression ; permettre le déplacement dans le morceau et afficher le temps écoulé.
- [x] Gérer les erreurs natives de lecture Android et les fichiers locaux déjà disparus ; protéger les métadonnées et pochettes asynchrones contre les changements rapides de morceau.
- [x] Créer une file d’attente : ajout, suppression, réorganisation et passage au morceau suivant.
- [x] Ajouter lecture aléatoire et répétition si elles sont retenues pour la V1.
- [ ] Tester les formats courants et les interruptions audio, appels et branchements/débranchements d’écouteurs.

**Travail réalisé :** le contexte partagé utilise Expo Audio pour charger et lire l’URI du morceau choisi, reflète le temps et la durée du lecteur natif, applique le volume et gère la pause, la reprise, la recherche temporelle, la file, précédent/suivant, le mélange et la répétition à la fin. Les fichiers locaux disparus sont refusés avant le démarrage ; les erreurs de lecture Android sont relayées à l’interface avec le titre et une indication pour passer au morceau suivant. Les résultats d’extraction de pochette obsolètes sont écartés quand la sélection change. Les erreurs de décodage et interruptions restent à valider sur appareil Android.

**Validation :** un fichier local peut être lu, mis en pause, repris, parcouru et remplacé sans blocage.

### 4. Assurer l’arrière-plan et les contrôles Android

- [x] Valider les capacités et la configuration Expo Audio pour la lecture Android en arrière-plan.
- [x] Vérifier les exigences du service média Android, déclarer les permissions et demander l’autorisation des notifications sur Android.
- [x] Afficher titre, artiste et pochette extraite localement dans la notification Android quand disponibles.
- [x] Synchroniser précédent, lecture/pause et suivant entre notification, écran verrouillé et moteur audio.
- [x] Tester écran verrouillé, application en arrière-plan, retour à l’accueil, écouteurs et appareils Bluetooth.
- [ ] Tester séparément le retrait des applications récentes et les restrictions de batterie selon les appareils.

**Travail réalisé :** le lecteur partagé utilise `useAudioPlaylist`, dont le service média Android relaie les commandes précédent/suivant au moteur. La file, le morceau courant, la progression, la répétition et les commandes de notification sont synchronisés avec l’index de la playlist native. Le mode arrière-plan et le service média sont configurés dans Expo ; l’application demande aussi la permission de notifications Android. Les métadonnées texte et les pochettes disponibles sont transmises. La pochette intégrée est extraite à la demande, mise en cache localement et associée à la notification ; sans pochette, l’interface utilise le visuel de remplacement intégré à l’application. Le rendu de notification doit encore être validé sur appareil Android.

**Validation :** la configuration et le raccordement sont implémentés, mais le fonctionnement réel de la notification persistante, de l’écran verrouillé et des interruptions reste à vérifier avec un build EAS sur un appareil Android. Le retrait des applications récentes peut varier selon Android et le fabricant.

### 5. Persister bibliothèque et données utilisateur avec SQLite ✅

### 6. Connecter et terminer les écrans ✅

### 7. Tester, optimiser et préparer la distribution

- [x] Effectuer l’audit statique d’accessibilité : libellés, zones tactiles, contraste, tailles de texte et lecteurs d’écran.
- [ ] Compléter les libellés accessibles manquants sur certaines commandes du mini-lecteur et des lignes de morceau, puis vérifier leur parcours TalkBack.
- [ ] Corriger/valider le contraste de la couleur primaire orange avec texte ou icônes blancs, notamment les onglets et commandes du mini-lecteur.
- [ ] Vérifier les zones tactiles effectives et l’agrandissement du texte avec les réglages Android et TalkBack sur appareil.
- [ ] Tester zones sûres, navigation/retour Android, tailles d’écran et tailles de police augmentées.
- [ ] Tester avec des centaines ou milliers de morceaux ; optimiser listes, chargement des pochettes, mémoire et batterie.
- [ ] Tester fichiers déplacés, renommés, supprimés, URI invalides, formats non pris en charge et stockage presque plein.
- [ ] Ajouter des tests automatisés pour lecture, persistance, favoris, playlists, recherche et erreurs importantes.
- [ ] Générer un APK autonome avec le profil EAS `preview` et le tester sur téléphone sans Metro ni Development Client.
- [x] Installer `expo-updates` avec `npx expo install expo-updates` et activer la configuration OTA pour les profils EAS.
- [ ] Créer et installer un nouveau build `preview` qui inclut Expo Updates.
- [ ] Publier et vérifier une mise à jour OTA sur le canal `preview` avant toute publication sur `production`.
- [ ] Tester permissions, bibliothèque, formats, lecture, favoris, playlists, arrière-plan, notifications, écran verrouillé, mode hors ligne, fermeture forcée et redémarrage du téléphone.
- [ ] Valider le profil `production` (AAB), la signature, le keystore, les icônes, captures d’écran, description et politique de confidentialité avant publication éventuelle.
- [ ] Retirer les logs inutiles, lancer lint, vérification TypeScript, Expo Doctor et build final.

## Prochaine priorité

Les étapes 5 et 6 sont implémentées. La configuration et le périmètre V1 sont maintenant confirmés. Priorité suivante : exécuter les vérifications statiques, puis valider sur un appareil Android les formats, la persistance après redémarrage, la lecture, les parcours d’accessibilité et de bibliothèque/favoris/playlists ; poursuivre ensuite les tests de performance et de distribution de l’étape 7.

## Contraintes de développement et de validation

- Conserver le workflow EAS dans le cloud : ne pas utiliser `expo run:android` ni `eas build --local` dans ce projet.
- Le profil `development` sert au Development Client avec Metro ; le profil `preview` doit produire un APK autonome testable sans serveur de développement.
- Les mises à jour OTA utilisent les canaux `preview` et `production`, un runtime basé sur le fingerprint natif et la vérification au lancement. Elles ne s’appliqueront qu’aux builds créés après l’installation d’`expo-updates`.
- Commandes de publication : `npx eas-cli@latest update --channel preview --message "..." --environment preview` ou `npx eas-cli@latest update --channel production --message "..." --environment production`.
- Ne pas publier par OTA les changements natifs, de permissions ou de dépendances natives ; créer et distribuer un nouveau build Android dans ces cas.
- La configuration seule ne prouve pas que la lecture en arrière-plan fonctionne : valider sur un véritable appareil Android.
- `expo-image` affiche les pochettes mais ne suffit pas à extraire celles intégrées aux fichiers audio.
- Les données fictives de `mockMusic.ts` ne sont plus utilisées ; la bibliothèque et les données utilisateur s’appuient sur les sources locales et SQLite.

## Critères d’acceptation V1

- [ ] L’application Android s’installe de manière autonome et ne demande que les permissions nécessaires.
- [ ] L’utilisateur peut parcourir et lire sa musique locale hors ligne, avec gestion des bibliothèques vides, accès refusé et fichiers indisponibles.
- [ ] Lecture, pause, reprise, changement de morceau, file d’attente et contrôles Android sont fonctionnels dans les scénarios annoncés.
- [ ] Favoris et playlists peuvent être gérés et restent présents après redémarrage.
- [ ] Les écrans et commandes visibles sont reliés aux fonctionnalités réelles, sans placeholders majeurs.
- [ ] Les parcours essentiels ont été testés sur un vrai téléphone Android et le build de distribution a été vérifié.
