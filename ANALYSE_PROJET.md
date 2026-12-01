# Analyse Approfondie du Projet — Plateforme de Don de Sang

Document d'audit technique et fonctionnel basé sur l'inspection complète du backend (`backend/src/main`) et du frontend (`frontend/src`).

---

## 1. Vue d'ensemble de l'architecture actuelle

- **Backend** : Spring Boot `3.3.4` (Java `21`), Spring Security + JWT (`jjwt 0.12.6`), Spring Data JPA, PostgreSQL (`localhost:5432/blood_donation_db`), Maven.
- **Frontend** : React `18.3.1`, Vite `5.4.9`, TailwindCSS `3.4.14`, Recharts `2.13.3`, Lucide React, `html5-qrcode`, `jspdf`, `canvas-confetti`.
- **Modèle de données (9 entités/enums)** : `User`, `Role`, `DonorProfile`, `BloodGroup`, `CollectionCenter`, `BloodDrive`, `Appointment`, `HealthRecord`, `BloodStock`.

---

## 2. Ce qui est déjà fait ✅

### Backend (`backend/src/main/java/com/dondesang`)
- **Authentification & Sécurité** (`security/`, `AuthController`, `AuthService`) :
  - Inscription donneur (`POST /api/auth/register`) avec création automatique du `DonorProfile` (numéro de carte `DS-YYYY-XXXXX` et `qrCodeToken`).
  - Connexion (`POST /api/auth/login`) avec hachage `BCryptPasswordEncoder` et génération de token JWT stateless (`JwtUtils`, `AuthTokenFilter`).
  - Rôles définis (`ROLE_DONOR`, `ROLE_STAFF`, `ROLE_ADMIN`).
- **Collectes & Centres** (`BloodDriveController`, `BloodDriveService`) :
  - Liste des collectes à venir (`GET /api/drives/upcoming`) avec filtrage optionnel par ville.
  - Détail d'une collecte (`GET /api/drives/{id}`), liste des centres (`GET /api/drives/centers`), création de collecte (`POST /api/drives`).
  - Gestion de jauge sur `BloodDrive` (`canBook()`, `incrementBooking()`, `decrementBooking()`, passage automatique à `FULL`).
- **Rendez-vous & Validation de présence** (`AppointmentController`, `AppointmentService`) :
  - Réservation d'un créneau (`POST /api/appointments/book/{donorId}`) avec génération de QR code (`RDV-XXXXXXXX`), vérification anti-doublon donneur/collecte et incrémentation des réservations.
  - Consultation des rendez-vous par donneur (`GET /api/appointments/donor/{donorId}`) et par collecte (`GET /api/appointments/drive/{driveId}`).
  - Check-in (`POST /api/appointments/check-in`) par QR code ou ID de rendez-vous (`CONFIRMED` → `CHECKED_IN`).
- **Profil Donneur & Bilan de Santé** (`DonorController`, `DonorService`, `HealthRecordController`, `HealthRecordService`) :
  - Tableau de bord donneur (`GET /api/donors/{id}/dashboard`) : total de dons, vies sauvées estimées (`× 3`), badge de fidélité (`Nouveau`, `Bronze`, `Argent`, `Or`), calcul d'éligibilité et compte à rebours (délai légal de 56 jours).
  - Modification du groupe sanguin (`PATCH /api/donors/{id}/blood-group`).
  - Enregistrement de constantes post-don (`POST /api/health-records`) : calcul automatique de l'IMC, détection d'anomalies (hémoglobine selon le genre, tension artérielle haute/basse), mise à jour de `lastDonationDate` / `nextEligibleDate` (+56 jours) et clôture du RDV associé (`COMPLETED`).
  - Historique filtrable (`GET /api/health-records/donor/{donorId}?years=1|3`) et dernier bilan (`.../latest`).
- **Stocks & Statistiques** (`StatsController`, `StatsService`, `BloodStock`) :
  - Liste des stocks (`GET /api/stocks`) avec calcul de statut (`OPTIMAL`, `LOW`, `CRITICAL`) et indicateur d'appel d'urgence (`urgentCallActive`).
  - Statistiques globales (`GET /api/stats/dashboard`).
- **Jeu de données de démonstration** (`DataInitializer`) :
  - 4 comptes (`thomas.martin@example.com`, `sophie.bernard@example.com`, `dr.dupont@dondesang.fr`, `admin@dondesang.fr`), 8 stocks de sang, 4 centres (Paris & Lyon), 4 collectes, 1 RDV (`RDV-PARIS-2026-TM1`) et 7 bilans médicaux historiques.

### Frontend (`frontend/src`)
- **Navigation & Auth** (`App.jsx`, `Navbar.jsx`, `AuthModal.jsx`, `AuthContext.jsx`, `services/api.js`) :
  - Interface multi-vues (`home`, `collectes`, `sante`, `staff`), bannière d'urgence nationale, sélecteur de profil démo en 1 clic, modal connexion/inscription.
- **Accueil** (`HomePage.jsx`) :
  - Hero section, affichage en direct des réserves de sang depuis `/api/stocks`, parcours du don en 4 étapes, aperçu du carnet de santé.
- **Collectes & Réservation** (`CollectesPage.jsx`, `DriveCapacityGauge.jsx`) :
  - Recherche par ville, filtre `Toutes` / `Fixes` / `Mobiles`, jauges de remplissage colorées, modal de sélection de créneau et affichage du QR code de convocation.
- **Espace Bilan de Santé** (`EspaceSantePage.jsx`, `CountdownTimer.jsx`, `HealthMetricsChart.jsx`, `DigitalDonorCard.jsx`, `MedicalSummaryPdf.jsx`) :
  - Compte à rebours des 56 jours, bannière d'alerte personnalisée si anomalie détectée, 4 cartes constantes médicales, bloc dépistages sérologiques, graphique Recharts interactif (1 an / 3 ans / Tout + filtre Tout / Tension / Hémoglobine), carte de donneur numérique 3D recto/verso avec QR code, fiche de synthèse médicale imprimable.
- **Espace Médical & Staff** (`StaffDashboardPage.jsx`, `QrCodeScannerModal.jsx`) :
  - Cartes KPI, modal valideur de présence par saisie de code QR, formulaire de saisie des constantes post-don, affichage des réserves hospitalières.

---

## 3. Bugs, failles et modifications qui restent à faire 🔧

### A. Sécurité (Priorité Critique)
1. **Failles IDOR (Insecure Direct Object Reference)** :
   - `DonorController` (`GET /api/donors/{id}`, `GET /api/donors/{id}/dashboard`), `HealthRecordController` (`GET /api/health-records/donor/{donorId}`, `.../latest`) et `AppointmentController` (`POST /api/appointments/book/{donorId}`, `GET /api/appointments/donor/{donorId}`) utilisent uniquement `@PreAuthorize("isAuthenticated()")`.
   - **Impact** : tout donneur authentifié peut lire les bilans médicaux et rendez-vous d'un autre donneur, ou réserver un créneau au nom d'un tiers.
   - **Correction** : vérifier que le `donorId` correspond à l'utilisateur du JWT (ou rôle `STAFF`/`ADMIN`), et exposer des endpoints `/me`.
2. **Fuite du hash de mot de passe via `GET /api/donors/{id}`** :
   - `DonorController.getDonorProfile()` retourne directement l'entité `DonorProfile` (qui charge `User` en `EAGER`), et `User.password` n'a pas d'annotation `@JsonIgnore`.
   - **Correction** : retourner un DTO dédié et ajouter `@JsonIgnore` sur `User.password`.
3. **Identifiants et secrets en clair** :
   - `backend/src/main/resources/application.properties` contient en clair le mot de passe PostgreSQL et `app.jwt.secret`.
   - **Correction** : externaliser via variables d'environnement (`${DB_PASSWORD}`, `${JWT_SECRET}`) et un profil `dev`/`prod`.
4. **Configuration CORS trop permissive et redondante** :
   - `SecurityConfig.corsConfigurationSource()` combine `setAllowedOriginPatterns(List.of("*"))` avec `setAllowCredentials(true)`, en plus de `@CrossOrigin(origins = "*")` sur chaque contrôleur.
   - **Correction** : restreindre les origines autorisées (ex. `http://localhost:5173`) et centraliser dans `SecurityConfig`.
5. **Auto-connexion staff côté Frontend** :
   - `StaffDashboardPage.jsx` déclenche automatiquement `loginAsDemo('staff')` dès qu'un utilisateur non-staff ouvre l'onglet, ce qui écrase la session donneur active et donne l'accès staff à n'importe quel visiteur.
   - **Correction** : restreindre l'onglet Staff aux utilisateurs connectés avec `ROLE_STAFF`/`ROLE_ADMIN` (ou isoler le mode démo derrière un drapeau d'environnement `VITE_DEMO_MODE`).

### B. Données codées en dur / factices à remplacer par du dynamique
1. **`StatsService.getDashboardStats()`** :
   - `totalDonors` appelle `userRepository.count()` (inclut donc le staff et l'admin) au lieu de `donorProfileRepository.count()`.
   - `urgentCallsConversionRate` (`78.5`), `donorEngagementRate` (`68.2`) et `donationsByMonth` (`Mai` à `Oct`) sont codés en dur ; `appointmentRepository` est injecté mais jamais utilisé.
2. **`EspaceSantePage.jsx`** :
   - Valeurs par défaut codées en dur (`120/78`, `14.8`, `68`, `73.5`, `IMC 22.4`) lorsque `latestRecord` est `null` (nouveau donneur sans don).
   - Le bloc « Bilan Biologique de Base » affiche `Statut : Conforme / R.A.S.` en dur sans lire `latestRecord.screeningStatus`.
   - Les badges `RÉGULIER` (pouls) et `APTE` (poids) sont figés en dur même en cas de valeur anormale.
3. **`StaffDashboardPage.jsx`** :
   - Liste déroulante des donneurs codée en dur avec seulement ID `1` (Thomas Martin) et ID `2` (Sophie Bernard) — impossible de saisir les constantes d'un nouveau donneur inscrit.
   - Texte `Session : Dr. Élise Dupont` et `Paris, Lyon, Marseille` codés en dur au lieu de lire `user` et les données réelles.
4. **`Navbar.jsx` et `HomePage.jsx`** :
   - Les messages d'alerte sur `O-` et `B-` sont codés en dur au lieu d'utiliser les stocks réellement `CRITICAL`/`LOW` (`urgentStocks` est calculé dans `HomePage.jsx` mais inutilisé).
5. **`Footer.jsx`** :
   - Affiche `PostgreSQL: Connecté (Port 5433)` en dur alors que `application.properties` pointe sur `localhost:5432`.

### C. Bugs fonctionnels & règles métier manquantes
1. **Validation médicale incomplète dans `HealthRecord.calculateBmiAndAnomalies()`** :
   - Le poids minimal légal (`< 50 kg`) et la fréquence cardiaque hors plage (`< 50` ou `> 100` BPM) ne sont pas vérifiés alors que l'interface et le `README.md` les mentionnent.
2. **`HealthRecordService.createRecord()`** :
   - Force `screeningStatus = "CONFORME_RAS"` sans possibilité pour le médecin de saisir un autre résultat de dépistage.
   - Ne vérifie pas que `appointmentId` appartient bien au `donorId` transmis.
3. **`AppointmentService.bookAppointment()` & `checkIn()`** :
   - Ne vérifie pas l'éligibilité du donneur (`nextEligibleDate` par rapport à `drive.getDate()`), ni que `slotTime` est compris entre `drive.getStartTime()` et `drive.getEndTime()`, ni que la date de collecte n'est pas dépassée.
   - Pas de verrouillage optimiste (`@Version`) sur `BloodDrive` contre la surréservation concurrente.
   - `checkIn()` ne refuse pas un rendez-vous déjà `COMPLETED` ou `CANCELLED` et ne reconnaît pas le `qrCodeToken` / `donorCardNumber` de la carte numérique.
4. **Race condition dans `CollectesPage.jsx`** :
   - `handleOpenBooking` appelle `loginAsDemo('donor')` sans `await` et utilise un fallback `donorProfileId || 1` : la réservation peut partir sans JWT ou avec le mauvais profil.
5. **Créneaux horaires figés dans `CollectesPage.jsx`** :
   - Les 6 créneaux (`09:30` à `15:30`) sont identiques pour toutes les collectes sans tenir compte de `startTime` / `endTime` ni de la capacité par tranche horaire.
6. **Dépendances frontend installées mais non utilisées** :
   - `html5-qrcode` est présent dans `package.json`, mais `QrCodeScannerModal.jsx` ne fait qu'une simulation visuelle sans accès caméra réel.
   - `jspdf` et `canvas-confetti` sont installés mais jamais importés (`MedicalSummaryPdf.jsx` utilise `window.print()` sans classes `no-print` appliquées sur la navbar/footer).
   - Les QR codes dépendent d'un service tiers externe (`api.qrserver.com`), incompatible hors-ligne et risqué pour la confidentialité des tokens.
7. **Absence de navigation mobile** :
   - `Navbar.jsx` cache les liens de navigation (`hidden md:flex`) sans menu hamburger sur petit écran.
8. **Absence de gestion globale des erreurs** :
   - Pas de `@RestControllerAdvice` côté backend : les `RuntimeException`, `IllegalStateException` et erreurs `@Valid` ne retournent pas de codes HTTP adaptés (`400`, `404`, `409`).
9. **Aucun test automatisé** :
   - 0 test unitaire/d'intégration dans `backend/src/test`, 0 test frontend et aucune configuration ESLint.
10. **Nettoyage technique** :
    - Variables inutilisées (`selectedCity` et `urgentStocks` dans `HomePage.jsx`, `appointmentRepository` dans `StatsService.java`).
    - Fichier temporaire `frontend/vite.config.js.timestamp-1793308210776-f0ee307689a58.mjs` à supprimer.

---

## 4. Améliorations techniques & UX recommandées 🚀

- **Routage URL réel** : intégrer `react-router-dom` (`/`, `/collectes`, `/sante`, `/staff`, `/profil`) au lieu de `useState('home')`, afin de supporter le bouton Retour et les liens directs.
- **Gestion propre de la session JWT** : intercepteur dans `api.js` pour gérer le `401` (token expiré → déconnexion propre et ouverture de `AuthModal`) + notifications toast.
- **DTOs stricts & Validation** : remplacer les entités exposées directement en contrôleur (`BloodDrive`, `DonorProfile`) par des DTOs avec annotations Jakarta Validation (`@Size`, `@Min`, `@Max`, `@FutureOrPresent`, etc.).
- **Migrations SQL versionnées** : remplacer `spring.jpa.hibernate.ddl-auto=update` par **Flyway** ou **Liquibase** pour maîtriser l'évolution du schéma PostgreSQL.
- **Pagination & Recherche** : paginer les listes de collectes, rendez-vous et donneurs (`Pageable`).
- **Vrai export PDF & QR local** : générer le PDF directement avec `jspdf` (déjà installé) et les QR codes localement (ex. `qrcode.react`) sans appel externe.
- **Accessibilité & Responsive** : ajouter un menu mobile dans `Navbar.jsx`, la fermeture des modales via `Escape` et les attributs `aria-*`.

---

## 5. Nouveaux ajouts à fort impact à envisager 💡

### Parcours Donneur
1. **Espace « Mes Rendez-vous »** : liste des réservations passées et à venir, réaffichage du QR code, **annulation et reprogrammation** (avec décrémentation automatique de `currentBookings`).
2. **Questionnaire d'auto-évaluation pré-don** : vérifier avant réservation les critères principaux (âge 18–70 ans, poids ≥ 50 kg, délai 56 jours, absence de contre-indication récente).
3. **Gestion complète du profil** : modification du téléphone, contact d'urgence, poids/taille et changement de mot de passe.
4. **Objectifs & Gamification** : suivi de l'historique annuel (max 4 dons/an pour les femmes, 6 pour les hommes en France), confettis (`canvas-confetti` déjà installé) lors d'un nouveau palier/badge.

### Parcours Staff Médical & Admin
5. **Interface d'organisation des collectes (CRUD)** : formulaire frontend connecté à `POST /api/drives` (déjà existant en backend) + endpoints de modification et d'annulation de collecte + création de centres de collecte.
6. **File d'attente & liste des inscrits par collecte** : exploiter `GET /api/appointments/drive/{driveId}` (déjà codé en backend mais inutilisé côté UI) pour voir les donneurs attendus et valider leur arrivée en 1 clic, plus recherche dynamique de donneurs pour remplacer la liste figée à 2 donneurs.
7. **Gestion active des stocks sanguins** : mise à jour manuelle des poches et seuils d'alerte + **incrémentation automatique du stock** lorsqu'un don est validé avec un bilan conforme.
8. **Dashboard analytique complet** : afficher le graphique réel des dons mensuels (`donationsByMonth`), taux d'occupation par collecte et export CSV/PDF pour l'administration.

### Cartographie, Notifications & Déploiement
9. **Carte interactive des collectes** (Leaflet / OpenStreetMap) : `CollectionCenter` stocke déjà `latitude` et `longitude`, permettant d'afficher les collectes mobiles et fixes sur une carte avec calcul de distance.
10. **Rappels & Alertes ciblées** : notifications e-mail ou in-app à J-1 avant un rendez-vous, alerte à J+56 quand le donneur redevient éligible, et campagne d'appel ciblée aux donneurs d'un groupe sanguin en statut `CRITICAL`.
11. **Industrialisation & Tests** :
    - `docker-compose.yml` (PostgreSQL + Backend + Frontend) et script `lancer_projet.sh` pour Linux/macOS (en complément des scripts `.bat`/`.ps1` Windows).
    - Suite de tests JUnit 5 / MockMvc / Testcontainers (backend) et Vitest / React Testing Library (frontend), plus pipeline CI.
