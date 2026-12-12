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

### 1. Stabiliser le périmètre et la configuration ✅

### 2. Implémenter l’accès réel à la musique — prochaine grande étape

- [x] Vérifier la compatibilité de l’accès audio Android avec Expo SDK 58 ; confirmer le comportement sur appareil.
- [x] Demander la permission au moment utile, expliquer sa raison et gérer refus, accès limité et retour depuis les réglages.
- [x] Récupérer les morceaux accessibles et leurs URI locales ; afficher un état clair si la bibliothèque est vide.
- [x] Récupérer les tags titre, artiste et album ; utiliser le nom de fichier et la durée MediaLibrary disponibles, avec des valeurs de remplacement lorsque les métadonnées manquent.
- [x] Éviter les doublons ; ne pas filtrer par extension afin de garder les formats audio reconnus par MediaStore.
- [ ] Tester les dossiers Music, Download, Bluetooth et les dossiers accessibles des applications.
- [ ] Tester avec une grande bibliothèque ; prévoir l’actualisation, la détection des ajouts et suppressions et éviter les rescans complets inutiles.
- [x] Extraire et mettre en cache la pochette intégrée quand elle existe ; conserver le visuel local de remplacement sans réseau lorsqu’elle manque.

### 3. Construire et valider le moteur de lecture

- [x] Centraliser la lecture audio dans un service et un état partagés.
- [x] Lire un morceau depuis son URI locale ; gérer lecture, pause, reprise, suivant, précédent et fin de morceau.
- [x] Exposer morceau courant, durée et progression ; permettre le déplacement dans le morceau et afficher le temps écoulé.
- [x] Gérer les erreurs natives de lecture Android et les fichiers locaux déjà disparus ; protéger les métadonnées et pochettes asynchrones contre les changements rapides de morceau.
- [x] Créer une file d’attente : ajout, suppression, réorganisation et passage au morceau suivant.
- [x] Ajouter lecture aléatoire et répétition si elles sont retenues pour la V1.
- [ ] Tester les formats courants et les interruptions audio, appels et branchements/débranchements d’écouteurs.

### 4. Assurer l’arrière-plan et les contrôles Android

- [x] Valider les capacités et la configuration Expo Audio pour la lecture Android en arrière-plan.
- [x] Vérifier les exigences du service média Android, déclarer les permissions et demander l’autorisation des notifications sur Android.
- [x] Afficher titre, artiste et pochette extraite localement dans la notification Android quand disponibles.
- [x] Synchroniser précédent, lecture/pause et suivant entre notification, écran verrouillé et moteur audio.
- [x] Tester écran verrouillé, application en arrière-plan, retour à l’accueil, écouteurs et appareils Bluetooth.
- [ ] Tester séparément le retrait des applications récentes et les restrictions de batterie selon les appareils.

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
- [x] Générer un APK autonome avec le profil EAS `preview` et le tester sur téléphone sans Metro ni Development Client.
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
