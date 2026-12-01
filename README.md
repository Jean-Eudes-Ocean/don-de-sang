# Plateforme Web de Don de Sang 🩸

Application complète de gestion et sensibilisation au don de sang, développée avec **React**, **Spring Boot 3** et **PostgreSQL**.

---

## 📁 Structure du Projet

```text
projet de don de sang 2/
├── backend/          # API REST Spring Boot 3 (Java 21/24, Spring Security JWT, JPA, PostgreSQL)
└── frontend/         # Application React 18 + Vite (TailwindCSS, Recharts, Lucide Icons, jsPDF)
```

---

## ⚡ Démarrage Rapide

### 1. Démarrer le Backend (Spring Boot 3)
```powershell
cd backend
& "C:\Program Files\Apache NetBeans\java\maven\bin\mvn.cmd" spring-boot:run
```
*API disponible sur : `http://localhost:8080/`*

### 2. Démarrer le Frontend (React + Vite)
```powershell
cd frontend
npm run dev
```
*Interface disponible sur : `http://localhost:5173/`*

---

## 🩺 Fonctionnalités Clés Implémentées

1. **Organisation des Collectes** :
   - Publication de collectes mobiles ou fixes.
   - Plages horaires et gestion des jauges de capacité en temps réel (`DriveCapacityGauge`).
   - Réservation de créneau avec QR Code de convocation.

2. **Valideur de Présence & Scan QR Code** :
   - Scanner de QR Code et validation manuelle de l'arrivée du donneur.
   - Mise à jour instantanée du statut et de l'historique du donneur.
   - Formulaire de saisie rapide des constantes médicales post-don par le personnel soignant.

3. **Espace Bilan de Santé & Donneur** :
   - **Tension artérielle (Systolique / Diastolique)** : Suivi avec plage de normalité (< 130/85 mmHg).
   - **Taux d'hémoglobine (g/dL)** : Détection proactive de l'anémie.
   - **Fréquence cardiaque** en BPM au repos.
   - **Poids & IMC** : Calcul automatique et respect du poids minimal légal (50 kg).
   - **Bilan biologique de base** : Dépistages obligatoires (VIH, Hépatite B/C, Syphilis) sous statut sécurisé **"Conforme / R.A.S."**.
   - **Suivi temporel & Graphiques** : Évolution interactive sur **1 an** et **3 ans** (Recharts).
   - **Indicateur d'aptitude au don** : Compte à rebours dynamique avant le prochain don autorisé (8 semaines légales / 56 jours pour le sang total).
   - **Alerte anomalie** : Message personnalisé conseillant un repos ou une consultation si une constante sort des normes.
   - **Téléchargement PDF** : Export de la fiche de synthèse médicale pour le médecin traitant.
   - **Carnet de santé de sang** : Carte de donneur numérique 3D avec groupe sanguin confirmé (A+, O-, etc.) et QR code individuel.

4. **Statistiques & Reporting (Dashboard Staff / Admin)** :
   - Fréquentation des collectes et taux d'occupation.
   - Suivi des alertes d'urgence sur les groupes sanguins rares (O-, B-).
   - Taux d'engagement et de fidélisation des donneurs.

---

## 👥 Comptes de Démonstration (Sélecteur 1-Clic dans la Navbar)

- **Donneur Conforme** : `thomas.martin@example.com` / `password123` (Groupe O+, constantes normales, historique complet)
- **Donneur Alerte** : `sophie.bernard@example.com` / `password123` (Groupe A-, anomalie hémoglobine avec alerte personnalisée)
- **Médecin / Staff** : `dr.dupont@dondesang.fr` / `password123` (Accès au valideur de présence et saisie des constantes)
- **Administrateur** : `admin@dondesang.fr` / `admin123` (Statistiques globales et pilotage des stocks)
