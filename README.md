# GestMat Pro — Système de Gestion de Matériel

Application web professionnelle complète de gestion de matériel pour un établissement.
- **Backend** : Laravel 11 (API REST + Sanctum)
- **Frontend** : React 18 (Bootstrap 5 + Recharts)

---

## 📁 Structure du projet

```
gestion-materiel/
│
├── backend/                          ← Laravel API
│   ├── app/
│   │   ├── Exports/
│   │   │   └── MaterielsExport.php   ← Export Excel
│   │   ├── Http/
│   │   │   ├── Controllers/API/
│   │   │   │   ├── AuthController.php
│   │   │   │   ├── DashboardController.php
│   │   │   │   ├── MaterielController.php
│   │   │   │   ├── SalleController.php
│   │   │   │   ├── FournisseurController.php
│   │   │   │   ├── UserController.php
│   │   │   │   ├── AffectationController.php
│   │   │   │   ├── ApprovisionnementController.php
│   │   │   │   ├── NotificationController.php
│   │   │   │   ├── HistoriqueController.php
│   │   │   │   └── CategorieController.php
│   │   │   └── Middleware/
│   │   │       └── RoleMiddleware.php
│   │   └── Models/
│   │       ├── User.php
│   │       ├── Etablissement.php
│   │       ├── Salle.php
│   │       ├── Fournisseur.php
│   │       ├── Categorie.php
│   │       ├── Materiel.php
│   │       ├── Affectation.php
│   │       ├── Approvisionnement.php
│   │       ├── ApprovisionnementMateriel.php
│   │       ├── Historique.php
│   │       ├── Notification.php
│   │       └── Reservation.php
│   ├── bootstrap/
│   │   └── app.php                   ← Middleware + routing config
│   ├── database/
│   │   ├── migrations/
│   │   │   ├── 0001_01_01_000000_create_users_table.php
│   │   │   └── 2024_01_01_000001_create_etablissements_table.php
│   │   └── seeders/
│   │       └── DatabaseSeeder.php    ← Demo data
│   ├── resources/views/exports/
│   │   └── materiels-pdf.blade.php   ← PDF template
│   ├── routes/
│   │   └── api.php                   ← All API routes
│   ├── config/
│   │   └── cors.php
│   ├── composer.json
│   └── .env.example
│
└── frontend/                         ← React SPA
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── assets/
    │   │   └── styles.css            ← Global CSS with design system
    │   ├── components/
    │   │   ├── common/
    │   │   │   └── index.js          ← Pagination, SearchBar, StatusBadge, etc.
    │   │   └── materiel/
    │   │       └── MaterielModal.js  ← Create/edit materiel modal
    │   ├── context/
    │   │   ├── AuthContext.js        ← Auth state + login/logout
    │   │   └── NotifContext.js       ← Notification badge counter
    │   ├── layouts/
    │   │   └── MainLayout.js         ← Sidebar + Topbar + <Outlet />
    │   ├── pages/
    │   │   ├── LoginPage.js
    │   │   ├── DashboardPage.js
    │   │   ├── MaterielsPage.js
    │   │   ├── MaterielDetailPage.js
    │   │   ├── SallesPage.js
    │   │   ├── FournisseursPage.js
    │   │   ├── CategoriesPage.js
    │   │   ├── AffectationsPage.js
    │   │   ├── ApprovisPage.js
    │   │   ├── UsersPage.js
    │   │   ├── HistoriquePage.js
    │   │   ├── NotificationsPage.js
    │   │   └── ProfilePage.js
    │   ├── services/
    │   │   └── api.js                ← Axios instance + all service calls
    │   ├── App.js                    ← Router + PrivateRoute guard
    │   └── index.js                  ← React entry point
    └── package.json
```

---

## 🚀 Installation

### 1. Backend Laravel

```bash
cd backend

# Copy environment file
cp .env.example .env

# Edit .env — set your database credentials:
# DB_DATABASE=gestion_materiel
# DB_USERNAME=root
# DB_PASSWORD=yourpassword

# Install dependencies
composer install

# Generate app key
php artisan key:generate

# Create the MySQL database first, then run:
php artisan migrate

# Seed with demo data (admin + demo materials)
php artisan db:seed

# Create symlink for uploaded file storage
php artisan storage:link

# Start the dev server (default: http://localhost:8000)
php artisan serve
```

### 2. Frontend React

```bash
cd frontend

# Install npm dependencies
npm install

# Set the API base URL (optional — defaults to http://localhost:8000/api)
# Create a .env file:
echo "REACT_APP_API_URL=http://localhost:8000/api" > .env

# Start the dev server (default: http://localhost:3000)
npm start
```

---

## 🔑 Comptes de démonstration

| Rôle        | Email                  | Mot de passe |
|-------------|------------------------|--------------|
| Admin       | admin@ens.ma           | password     |
| Technicien  | technicien@ens.ma      | password     |
| Utilisateur | user@ens.ma            | password     |

---

## 🗄️ Base de données

### Tables principales

| Table                       | Description                              |
|-----------------------------|------------------------------------------|
| `etablissements`            | L'établissement (école, entreprise...)   |
| `users`                     | Utilisateurs avec rôles                  |
| `salles`                    | Salles / espaces physiques               |
| `fournisseurs`              | Fournisseurs de matériels                |
| `categories`                | Types de matériels                       |
| `materiels`                 | Stock de matériels (pivot central)       |
| `affectations`              | Qui utilise quel matériel et quand       |
| `approvisionnements`        | Commandes fournisseurs                   |
| `approvisionnement_materiels` | Lignes de commande                     |
| `reservations`              | Demandes de réservation                  |
| `historiques`               | Journal d'audit complet                  |
| `notifications`             | Alertes par utilisateur                  |

---

## 🔌 API Endpoints

### Auth
| Méthode | Route               | Description                  |
|---------|---------------------|------------------------------|
| POST    | /api/login          | Connexion (retourne token)   |
| POST    | /api/logout         | Déconnexion                  |
| GET     | /api/me             | Profil utilisateur courant   |
| PUT     | /api/profile        | Mettre à jour le profil      |

### Resources (tous protégés par Sanctum)
| Méthode      | Route                                     | Description             |
|--------------|-------------------------------------------|-------------------------|
| GET          | /api/dashboard                            | Statistiques globales   |
| GET/POST     | /api/materiels                            | Liste / Créer           |
| GET/PUT/DEL  | /api/materiels/{id}                       | Détail / Modifier / Supprimer |
| GET          | /api/materiels/export/pdf                 | Export PDF              |
| GET          | /api/materiels/export/excel               | Export Excel            |
| GET/POST     | /api/salles                               | CRUD salles             |
| GET/POST     | /api/fournisseurs                         | CRUD fournisseurs       |
| GET/POST     | /api/categories                           | CRUD catégories         |
| GET/POST     | /api/affectations                         | CRUD affectations       |
| POST         | /api/affectations/{id}/retour             | Enregistrer un retour   |
| GET/POST     | /api/approvisionnements                   | CRUD approvisionnements |
| GET/POST/DEL | /api/users (admin only)                   | CRUD utilisateurs       |
| GET          | /api/notifications                        | Mes notifications       |
| POST         | /api/notifications/marquer-toutes-lues    | Tout marquer lu         |
| GET          | /api/historiques                          | Journal d'activité      |

---

## 🎨 Design System

| Variable CSS          | Valeur      | Usage                     |
|-----------------------|-------------|---------------------------|
| `--primary`           | `#0d6efd`   | Boutons, liens, accents   |
| `--sidebar-bg`        | `#1a1f36`   | Fond de la sidebar        |
| `--bg-light`          | `#f0f4f8`   | Fond des pages            |
| `--bg-card`           | `#ffffff`   | Fond des cartes           |
| `--border`            | `#e9ecef`   | Bordures                  |
| `--shadow`            | box-shadow  | Ombre légère des cartes   |

---

## 📦 Dépendances notables

### Backend
- `laravel/sanctum` — Authentification API par token
- `barryvdh/laravel-dompdf` — Export PDF
- `maatwebsite/excel` — Export Excel

### Frontend
- `react-router-dom` — Navigation SPA
- `axios` — Appels API
- `recharts` — Graphiques dashboard
- `react-toastify` — Notifications toast
- `date-fns` — Formatage des dates
- `bootstrap` + `bootstrap-icons` — UI framework

---

## ✅ Fonctionnalités implémentées

- [x] Authentification JWT (Sanctum) avec rôles Admin / Technicien / Utilisateur
- [x] Dashboard avec statistiques et graphiques en temps réel
- [x] CRUD complet : Matériels, Salles, Fournisseurs, Catégories, Utilisateurs
- [x] Upload d'images pour les matériels
- [x] Affectations avec gestion des retours et détection des retards
- [x] Approvisionnements avec lignes de commande
- [x] Export PDF et Excel des matériels
- [x] Journal d'activité complet (historique)
- [x] Système de notifications par utilisateur
- [x] Recherche dynamique + filtres + pagination sur toutes les pages
- [x] Gestion des profils utilisateur
- [x] Interface responsive (mobile / tablette / desktop)
- [x] Middleware de sécurité par rôle sur toutes les routes sensibles
