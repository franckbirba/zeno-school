# Zeno — School Management Platform

![Status](https://img.shields.io/badge/status-active-success)
![React](https://img.shields.io/badge/React-19.2-blue)
![Node](https://img.shields.io/badge/Node-22-green)
![MongoDB](https://img.shields.io/badge/MongoDB-7-success)

Plateforme de gestion intégrée open-source — admissions, pédagogie, présences, finances, événements, carrière.

**[App (prod)](https://zeno.epitools.bj)** · **[API Docs (dev)](http://localhost:3001/api/docs)** · **[API Docs (prod)](https://zeno.epitools.bj/api/docs)** · **[Design Guidelines](docs/architecture/DESIGN_GUIDELINES.md)** · **[Contributing](docs/guides/CONTRIBUTING.md)**

---

## Démarrer en 5 minutes (Docker)

```bash
# 1. Cloner le repo
git clone git@github.com:EpitechAfrik/Zeno.git
cd epitech-school-app

# 2. Créer les fichiers d'environnement
cp .env.example .env
cp server/.env.example server/.env

# 3. Lancer tous les services
make init   # première fois — télécharge les images, build, seed
make up     # démarrages suivants

# 4. Accéder à l'app
open http://localhost/app/
```

Commandes Docker quotidiennes :

```bash
make up       # Démarrer tous les services
make down     # Arrêter
make logs     # Voir les logs en temps réel
make restart  # Redémarrer
```

Pour le détail complet (variables d'env, build prod, dépannage) : [docs/deployment/DOCKER.md](docs/deployment/DOCKER.md)

---

## Développement sans Docker

```bash
# Terminal 1 — Backend (port 3001)
cd server && npm install && npm run dev

# Terminal 2 — Frontend (port 5173)
npm install && npm run dev
```

Accès : `http://localhost:5173/app/`

---

## Architecture

```
epitech-school-app/
├── src/           # Frontend React (Vite)
├── server/        # Backend Express + MongoDB
├── docs/          # Documentation
├── docker/        # Dockerfiles + configs Traefik/Nginx
└── scripts/       # Scripts utilitaires
```

**Stack :**

| Couche | Technologie |
|--------|------------|
| Frontend | React 19.2 + Vite 7.2 + React Router 7.10 |
| State | Zustand 5.0 (13 stores) |
| Styles | Tailwind CSS 3.4 |
| Backend | Node.js 22 + Express 4.19 |
| Base de données | MongoDB 7 + Mongoose 8.7 |
| Auth | JWT + Passport.js (Microsoft/Google OAuth) |
| Autorisations | Permify (ReBAC — Google Zanzibar) |
| Fichiers | MinIO (S3-compatible) |
| Queue | BullMQ + Redis |
| Infra | Docker + Traefik 3.3 + Nginx + GitHub Actions |

---

## Concepts clés pour les nouveaux devs

### 4 types de pages — c'est tout

Toute page de l'app appartient à l'un de ces 4 types. Lire [DESIGN_GUIDELINES.md](docs/architecture/DESIGN_GUIDELINES.md) avant d'écrire quoi que ce soit.

| Type | Usage | Patron |
|------|-------|--------|
| **Dataset** | Liste d'entités (étudiants, promotions…) | `<Dataset configId="students" />` — une ligne |
| **Detail** | Fiche d'une entité | `useEntityDetail` + `useURLTab` + `<Page>` |
| **Form** | Créer / modifier | `<FormPage sections={...} />` |
| **Dashboard** | Tableaux de bord, rapports | `<Page>` + `<Card>` + composants de la lib |

### Bibliothèque de composants

Tous les composants UI sont dans `src/components/ui/`. Import **toujours** via le barrel :

```jsx
import { Page, PageHeader, Card, Button, Stack, DataTable, Badge } from '../components/ui';
```

Ne jamais utiliser de balises HTML brutes (`<div>`, `<button>`, `<table>`…) directement dans les pages.

### Stores Zustand

| Store | Rôle |
|-------|------|
| `apiStore` | Données métier + actions CRUD (fetchStudents, addPromotion…) |
| `authStore` | Session utilisateur, rôle, token |
| `admissionsStore` | Actions pipeline admissions |
| `datasetUIStore` | Pont Header ↔ composant Dataset |
| `appStore` | Données legacy (équipe pédago, notifications) |

### Appels API

```js
import { apiUrl } from '../config/api';

// Toujours utiliser apiUrl() — jamais d'URL en dur
const res = await fetch(apiUrl('students'));
const res = await fetch(apiUrl('promotions/active'));
// => http://localhost:3001/api/students (dev)
// => https://zeno.epitools.bj/api/students (prod)
```

### État dans l'URL

L'état navigable (onglets, recherche, filtres, pagination) vit dans l'URL, jamais en `useState` local :

```js
const [tab, setTab] = useURLTab('overview');     // ?tab=overview
const [search] = useURLSearch();                 // ?q=dupont
const [page, setPage] = useURLPage();            // ?page=2
```

---

## Commandes

### Frontend

```bash
npm run dev           # Serveur de dev (port 5173)
npm run build         # Build production
npm run preview       # Preview du build
npm run lint          # ESLint
npm run test          # Vitest
```

### Backend

```bash
cd server
npm run dev               # nodemon (port 3001)
npm run test              # Tests API
npm run test:coverage     # Couverture
npm run openapi:generate  # Régénérer la doc OpenAPI
npm run seed              # Seed de la base de données
```

---

## Documentation

- **[Design Guidelines](docs/architecture/DESIGN_GUIDELINES.md)** — Référence principale pour toute UI (lire en premier)
- **[Contributing](docs/guides/CONTRIBUTING.md)** — Workflow, patterns de code, checklist PR
- **[Quick Start](docs/guides/QUICK_START.md)** — Setup détaillé
- **[Project Structure](docs/architecture/PROJECT_STRUCTURE.md)** — Arborescence commentée
- **[Docker Guide](docs/deployment/DOCKER.md)** — Déploiement et configuration Docker
- **[API Docs](http://localhost:3001/api/docs)** — Swagger UI (lancé en dev)

---

Open-source — [Contribuer](docs/guides/CONTRIBUTING.md)
