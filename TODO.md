# TODO — Conception de YGG-Beat (YGG-Works)

## P0 — Initialisation, Architecture & Build Natif (Bloquant) ✅

- [x] Lancer le build de développement EAS Android et vérifier son résultat — effectué sans erreur (16/12/2026).
- [x] Transmettre les erreurs éventuelles du build pour diagnostic — aucune erreur à signaler.

## P1 — Moteur Audio & Gestion de la Bibliothèque (Cœur fonctionnel) ✅

## P2 — Interfaces Utilisateur (UI / UX YGG-Beat) ✅

## P3 — Fonctionnalités Avancées & Confort d'Écoute ✅

## P4 — Tests, Optimisation & Polissage

- [ ] **Tests en conditions réelles**
  - [x] Vérifier la lecture continue écran éteint et application en arrière-plan — confirmé en test de développement.
  - [ ] Tester les boutons depuis l'écran de verrouillage et la notification système — commandes basculées en traitement natif pour éviter l'aller-retour JavaScript; vérifier sur appareil que la première pression suffit.
  - [ ] Tester la connexion/déconnexion d'écouteurs Bluetooth ou filaires (pause automatique au débranchement).
  - [x] Vérifier la baisse du volume musical lors de la lecture d'un vocal WhatsApp — comportement confirmé.
  - [ ] Vérifier le comportement audio pendant un appel téléphonique.
  - [ ] Résoudre l'écart de bibliothèque sur l'appareil Android : 1 505 pistes récupérées sur 1 525 attendues dans `Music` (20 pistes manquantes). Le scan journalise désormais le nombre de fichiers audio MediaStore et les extensions rejetées; comparer ces diagnostics avec les 20 fichiers.
  - [ ] Vérifier les autorisations audio, les dossiers `Music`/`Download` et les codecs `.mp3`, `.mp4`, `.flac`; définir séparément la source iOS.
- [ ] **Performance & Finitions**
  - [ ] Optimiser les listes longues avec `FlashList` ou `FlatList` (`memo`, `keyExtractor`, hauteurs fixes).
  - [ ] Gérer proprement les cas limites (piste corrompue, absence de pochette, bibliothèque vide).
  - [ ] Créer l'icône officielle **YGG-Beat** (`icon.png`, `adaptive-icon.png`) et l'écran de démarrage (`splash.png`) — reporté à la demande de l'utilisateur.

---

## P5 — Packaging & Mise en Production (`preview`)

- [x] **Configuration OTA et des canaux EAS**
  - [x] Installer `expo-updates`, configurer `app.config.js` avec une runtime fingerprint et définir les canaux `development`, `preview` et `production` dans `eas.json`.
- [ ] **Configuration du profil `preview` dans `eas.json`**
  - [x] Vérifier le profil `preview` avec `"distribution": "internal"` (génération d'un `.apk` sur Android ou distribution Ad Hoc sur iOS).
  - [ ] Nettoyer les logs de débogage et vérifier les variables d'environnement.
- [ ] **Génération du build autonome**
  - [ ] Générer un nouveau binaire après l'ajout d'`expo-updates` (les mises à jour OTA ne seront disponibles qu'après installation de ce build).
  - [ ] Lancer `eas build --profile preview --platform android` (et/ou `ios`).
  - [ ] Télécharger et installer le build final sur votre appareil personnel.
- [ ] **Validation finale**
  - [ ] Tester l'application autonome sans serveur Metro connecté.
  - [ ] Archiver la version v1.0 de **YGG-Beat** sur votre dépôt Git (**Lord-coding / YGG-Works**).