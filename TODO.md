# TODO — Conception de YGG-Beat (YGG-Works)

## P0 — Initialisation, Architecture & Build Natif (Bloquant) ⏳

- [ ] Lancer le build de développement EAS Android et vérifier son résultat.
- [ ] Transmettre les erreurs éventuelles du build pour diagnostic.

## P1 — Moteur Audio & Gestion de la Bibliothèque (Cœur fonctionnel) ✅

## P2 — Interfaces Utilisateur (UI / UX YGG-Beat) ✅

## P3 — Fonctionnalités Avancées & Confort d'Écoute ✅

## P4 — Tests, Optimisation & Polissage

- [ ] **Tests en conditions réelles**
  - [ ] Vérifier la lecture continue écran éteint et application en arrière-plan.
  - [ ] Tester les boutons depuis l'écran de verrouillage et la notification système.
  - [ ] Tester la connexion/déconnexion d'écouteurs Bluetooth ou filaires (pause automatique au débranchement).
  - [ ] Vérifier le comportement lors d'un appel téléphonique ou d'une autre source audio.
  - [ ] Valider sur appareil Android les autorisations audio/vidéo, les dossiers `Music`/`Download` et les codecs `.mp3`, `.mp4`, `.flac`; définir séparément la source iOS.
- [ ] **Performance & Finitions**
  - [ ] Optimiser les listes longues avec `FlashList` ou `FlatList` (`memo`, `keyExtractor`, hauteurs fixes).
  - [ ] Gérer proprement les cas limites (piste corrompue, absence de pochette, bibliothèque vide).
  - [ ] Créer l'icône officielle **YGG-Beat** (`icon.png`, `adaptive-icon.png`) et l'écran de démarrage (`splash.png`) — reporté à la demande de l'utilisateur.

---

## P5 — Packaging & Mise en Production (`preview`)

- [ ] **Configuration du profil `preview` dans `eas.json`**
  - [ ] Vérifier le profil `preview` avec `"distribution": "internal"` (génération d'un `.apk` sur Android ou distribution Ad Hoc sur iOS).
  - [ ] Nettoyer les logs de débogage et vérifier les variables d'environnement.
- [ ] **Génération du build autonome**
  - [ ] Lancer `eas build --profile preview --platform android` (et/ou `ios`).
  - [ ] Télécharger et installer le build final sur votre appareil personnel.
- [ ] **Validation finale**
  - [ ] Tester l'application autonome sans serveur Metro connecté.
  - [ ] Archiver la version v1.0 de **YGG-Beat** sur votre dépôt Git (**Lord-coding / YGG-Works**).