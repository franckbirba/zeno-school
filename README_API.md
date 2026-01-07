# Epitech School API - Backend Documentation

## 🏗️ Architecture

L'application a été migrée d'une architecture **frontend-only avec localStorage** vers une architecture **client-serveur complète** avec :

- **Frontend**: React + Vite (port 5173 en dev, 8081 en prod)
- **Backend API**: Node.js + Express (port 3001)
- **Base de données**: MongoDB (port 27017)

```
┌─────────────────┐
│  React Frontend │ ──────> VITE_API_URL=http://localhost:3001/api
└─────────────────┘
         │
         ▼
┌─────────────────┐
│  Express API    │ ──────> PORT=3001
│  (Node.js)      │
└─────────────────┘
         │
         ▼
┌─────────────────┐
│    MongoDB      │ ──────> MONGODB_URI=mongodb://...
└─────────────────┘
```

## 📦 Structure du projet

```
epitech-school-app/
├── server/                    # Backend API
│   ├── src/
│   │   ├── models/            # Modèles Mongoose
│   │   │   ├── Student.js
│   │   │   ├── Promotion.js
│   │   │   ├── Module.js
│   │   │   └── Candidate.js
│   │   ├── routes/            # Routes API REST
│   │   │   ├── students.js
│   │   │   ├── promotions.js
│   │   │   ├── modules.js
│   │   │   ├── candidates.js
│   │   │   ├── attendance.js
│   │   │   ├── grades.js
│   │   │   └── payments.js
│   │   ├── config/
│   │   │   └── database.js    # Configuration MongoDB
│   │   ├── scripts/
│   │   │   └── seed.js        # Script d'initialisation DB
│   │   └── index.js           # Point d'entrée Express
│   ├── Dockerfile
│   ├── package.json
│   └── .env.example
│
├── src/                       # Frontend React
│   ├── services/
│   │   └── apiService.js      # Client HTTP pour l'API
│   ├── store/
│   │   ├── appStore.js        # Store Zustand (localStorage - legacy)
│   │   └── apiStore.js        # Store Zustand (API-backed)
│   └── ...
│
└── docker-compose.yml         # Stack complète (MongoDB + API + Frontend)
```

## 🚀 Démarrage rapide

### 1. Développement local (sans Docker)

#### Backend API

```bash
cd server
cp .env.example .env
npm install
npm run dev        # Lance l'API sur le port 3001
```

#### Frontend

```bash
cd ..
npm install
npm run dev        # Lance le frontend sur le port 5173
```

#### MongoDB (avec Docker)

```bash
docker run -d \
  --name epitech-mongodb \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=admin_password \
  mongo:7
```

#### Initialiser la base de données

```bash
cd server
npm run seed       # Remplit la DB avec des données de test
```

### 2. Avec Docker Compose (Production)

```bash
docker-compose up -d
```

Cela démarre :
- **MongoDB** : `localhost:27017`
- **API Backend** : `localhost:3001`
- **Frontend** : `localhost:8081`
- **Moodle** : `localhost:8082`
- **DocuSeal** : `localhost:3000`

## 🔌 API Endpoints

### Students

- `GET /api/students` - Liste des étudiants (filtres: promotionId, status, search)
- `GET /api/students/:id` - Détails d'un étudiant
- `POST /api/students` - Créer un étudiant
- `PUT /api/students/:id` - Modifier un étudiant
- `DELETE /api/students/:id` - Supprimer un étudiant
- `GET /api/students/stats/overview` - Statistiques globales

### Promotions

- `GET /api/promotions` - Liste des promotions (filtres: status, year, program)
- `GET /api/promotions/:id` - Détails d'une promotion
- `POST /api/promotions` - Créer une promotion
- `PUT /api/promotions/:id` - Modifier une promotion
- `DELETE /api/promotions/:id` - Supprimer une promotion

### Modules

- `GET /api/modules` - Liste des modules (filtres: type, isAdmissionTest)
- `GET /api/modules/:id` - Détails d'un module
- `POST /api/modules` - Créer un module
- `PUT /api/modules/:id` - Modifier un module
- `DELETE /api/modules/:id` - Supprimer un module

### Candidates

- `GET /api/candidates` - Liste des candidats (filtres: stage, program, year, search)
- `GET /api/candidates/:id` - Détails d'un candidat
- `POST /api/candidates` - Créer un candidat
- `PUT /api/candidates/:id` - Modifier un candidat
- `DELETE /api/candidates/:id` - Supprimer un candidat
- `POST /api/candidates/:id/notes` - Ajouter une note
- `POST /api/candidates/:id/tests` - Ajouter un test envoyé

## 🔄 Migration depuis localStorage

### Ancien code (localStorage)

```javascript
import { useAppStore } from '../store/appStore';

const { students, addStudent, updateStudent } = useAppStore();
```

### Nouveau code (API)

```javascript
import { useApiStore } from '../store/apiStore';
import { useEffect } from 'react';

const { students, fetchStudents, addStudent, updateStudent, loading } = useApiStore();

// Dans le composant
useEffect(() => {
  fetchStudents(); // Charge les données depuis l'API
}, []);
```

## ⚙️ Variables d'environnement

### Backend (`server/.env`)

```bash
NODE_ENV=development
PORT=3001
MONGODB_URI=mongodb://admin:admin_password@localhost:27017/epitech_school?authSource=admin
CORS_ORIGIN=http://localhost:5173,http://localhost:8081
```

### Frontend (`.env`)

```bash
VITE_API_URL=http://localhost:3001/api
VITE_DOCUSEAL_URL=http://localhost:3000
VITE_MOODLE_URL=http://localhost:8082
VITE_MOODLE_API_URL=http://localhost:8082/webservice/rest/server.php
```

## 📝 Modèles de données

### Student

```javascript
{
  matricule: String (unique),
  firstName: String,
  lastName: String,
  email: String (unique),
  phone: String,
  address: String,
  birthDate: Date,
  promotionId: String,
  promoName: String,
  status: 'active' | 'inactive' | 'suspended',
  gpa: Number (0-4),
  credits: Number,
  totalCredits: Number,
  attendanceRate: Number (0-100),
  tuitionTotal: Number,
  tuitionPaid: Number,
  tuitionStatus: 'paid' | 'partial' | 'late',
  emergencyContact: String
}
```

### Promotion

```javascript
{
  name: String,
  year: Number,
  program: String,
  startDate: Date,
  endDate: Date,
  status: 'planned' | 'active' | 'completed' | 'archived',
  capacity: Number,
  enrolled: Number,
  coordinator: String,
  description: String
}
```

### Module

```javascript
{
  code: String (unique),
  name: String,
  description: String,
  credits: Number,
  semester: Number,
  year: Number,
  type: 'core' | 'elective' | 'project' | 'internship',
  moodleQuizId: String,
  testType: 'diagnostic' | 'technical' | 'soft-skills' | 'language' | 'project',
  isAdmissionTest: Boolean
}
```

### Candidate

```javascript
{
  firstName: String,
  lastName: String,
  email: String (unique),
  phone: String,
  birthDate: Date,
  nationality: String,
  address: String,
  city: String,
  country: String,
  stage: 'lead' | 'prospect' | 'applicant' | 'test' | 'interview' | 'offer' | 'inscrit' | 'rejected' | 'abandoned',
  source: 'website' | 'referral' | 'event' | 'social' | 'partner' | 'other',
  program: String,
  year: Number,
  score: Number (0-100),
  assignedTo: String,
  priority: 'low' | 'medium' | 'high' | 'urgent',
  notes: Array,
  testsSent: Array,
  interviews: Array,
  documents: Array,
  moodleUserId: String
}
```

## 🧪 Tests

```bash
# Backend
cd server
npm test

# Frontend
cd ..
npm test
```

## 📊 Monitoring

### Health Check

```bash
curl http://localhost:3001/health
```

Réponse :
```json
{
  "status": "OK",
  "timestamp": "2025-01-07T12:00:00.000Z",
  "service": "Epitech School API"
}
```

### Logs

```bash
# Docker
docker logs epitech-api -f

# Local
cd server && npm run dev  # Les logs s'affichent dans le terminal
```

## 🔐 Sécurité

- **Helmet.js** : Protection des headers HTTP
- **CORS** : Contrôle d'accès cross-origin
- **MongoDB Authentication** : Authentification obligatoire
- **Rate Limiting** : À implémenter (recommandé en production)
- **JWT Authentication** : À implémenter pour l'authentification utilisateur

## 🚧 Prochaines étapes

- [ ] Ajouter l'authentification JWT
- [ ] Implémenter les models Attendance, Grade, Payment
- [ ] Ajouter la validation des données avec express-validator
- [ ] Configurer les tests unitaires et d'intégration
- [ ] Ajouter le rate limiting
- [ ] Documenter l'API avec Swagger/OpenAPI
- [ ] Configurer Redis pour le cache
- [ ] Implémenter les WebSockets pour les notifications temps réel

## 📚 Ressources

- [Express.js Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [MongoDB Documentation](https://www.mongodb.com/docs/)
- [Docker Documentation](https://docs.docker.com/)
