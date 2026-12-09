# LordWave

LordWave est un projet de lecteur musical local pour Android, développé avec Expo et React Native. L’objectif est de parcourir et lire la musique présente sur le téléphone, hors ligne, avec des favoris et des playlists.

> **État du projet :** la bibliothèque Android est reliée aux fichiers locaux ; favoris, playlists et leurs morceaux sont persistés avec SQLite. La lecture audio, les pochettes, la recherche et les pages de collections sont raccordées aux données locales. Les parcours natifs et la persistance doivent encore être validés sur un appareil Android.

## Fonctionnalités prévues

- Parcourir les morceaux, artistes et albums présents sur l’appareil.
- Afficher les pochettes intégrées et lire la musique locale en arrière-plan.
- Gérer les favoris et les playlists localement.
- Rechercher et trier la bibliothèque musicale.

## Prérequis

- Node.js et npm.
- Un téléphone Android ou un environnement de développement Android compatible.
- Un compte Expo/EAS pour créer les builds Android dans le cloud.

Le projet utilise Expo SDK 58, Expo Router, React Native, TypeScript, `expo-media-library`, `expo-audio` et `expo-sqlite`. La base locale versionnée conserve les morceaux indexés, les favoris, les playlists et l’ordre des morceaux dans chaque playlist.

## Installation et lancement

Depuis la racine du projet :

```bash
npm install
npx expo start
```

Pour ouvrir la version Web ou iOS en développement :

```bash
npm run web
npm run ios
```

Le projet cible en priorité Android. Pour tester les fonctionnalités natives et la configuration audio, utilisez un **development build** plutôt qu’Expo Go. Le workflow du projet utilise les builds EAS dans le cloud ; aucun build Android local avec `expo run:android` ou `eas build --local` n’est prévu.

## Builds Android avec EAS

Connectez-vous à EAS si nécessaire :

```bash
npx eas-cli@latest login
```

Les profils sont définis dans [eas.json](./eas.json) :

```bash
# Client de développement (APK)
npx eas-cli@latest build --platform android --profile development

# APK autonome de test
npx eas-cli@latest build --platform android --profile preview

# Build de production (AAB)
npx eas-cli@latest build --platform android --profile production
```

Le profil `development` nécessite un Development Client et s’utilise avec Metro. Le profil `preview` produit un APK installable pour les tests sans serveur de développement. Le profil `production` produit un Android App Bundle (AAB).

La lecture en arrière-plan, les notifications et les permissions doivent être vérifiées sur un véritable appareil Android ; la configuration seule ne garantit pas leur bon fonctionnement.

## Mises à jour OTA

Expo Updates est configuré pour vérifier les mises à jour au lancement. Les builds `preview` et `production` utilisent chacun leur canal EAS correspondant. Une mise à jour OTA ne remplace que le JavaScript et les assets : les changements de code natif, de dépendances natives ou de permissions nécessitent un nouveau build.

Créer et installer un nouveau build `preview` (les APK déjà installés ne contiennent pas Expo Updates) :

```bash
npx eas-cli@latest build --platform android --profile preview
```

Publier ensuite sur le canal de test ou de production :

```bash
npx eas-cli@latest update --channel preview --message "Description de la mise à jour" --environment preview
npx eas-cli@latest update --channel production --message "Description de la mise à jour" --environment production
```

Les variables d’environnement EAS du canal correspondant sont utilisées à la publication. Pour vérifier l’OTA sur un APK `preview`, forcez l’arrêt de l’application puis ouvrez-la ; si la mise à jour vient d’être téléchargée, elle s’appliquera au redémarrage suivant.

## Vérifications

```bash
npx tsc --noEmit
npx expo-doctor
npm run lint
```

La configuration ESLint peut devoir être installée avant que la commande de lint fonctionne.

## Organisation du code

- `src/app/` : routes Expo Router et navigation par onglets.
- `src/features/` : écrans Bibliothèque, Favoris et Playlists.
- `src/components/` : composants d’interface réutilisables.
- `src/constants/` : types, thème et données de démonstration (`mockMusic.ts`).
- `src/hooks/` et `src/context/` : hooks et contexte du thème.

Les prochaines étapes de développement et critères de validation sont décrits dans [TODO.md](./TODO.md).
