# Système d'Authentification Multi-niveaux

Ce document décrit l'architecture d'authentification de la plateforme Epitech Africa School Management.

## 🔐 Vue d'ensemble

Le système supporte **deux méthodes d'authentification** pour différents types d'utilisateurs:

### 1. **Microsoft OAuth (SSO)**
- ✅ **Tout compte Microsoft**: N'importe quel compte Microsoft peut se connecter
- ✅ **Création automatique**: Première connexion = création d'un compte avec rôle "staff"
- ✅ **Gestion des rôles**: Les administrateurs ajustent les rôles via l'interface de gestion

### 2. **Login/Password Classique**
- ✅ **Administrateurs**: Gestion des comptes admin locaux
- ✅ **Parents**: Portail parent avec accès aux informations de leurs enfants
- ✅ **Partenaires**: Portail entreprise pour stage/recrutement
- ✅ **Candidats**: Espace candidat pour le processus d'admission

## 📦 Technologies

- **JWT (jsonwebtoken)**: Tokens d'authentification stateless
- **@azure/msal-node**: Microsoft Authentication Library for Node.js
- **bcryptjs**: Hachage sécurisé des mots de passe
- **Express middleware**: Protection des routes API

## 🏗️ Architecture

### Modèles de données

1. **User** (`models/User.js`)
   - Utilisateurs staff et étudiants
   - Champs: `authMethod`, `microsoftId`, `password` (optionnel si Microsoft)

2. **Parent** (`models/Parent.js`)
   - Comptes parents avec relation vers leurs étudiants
   - Authentification: login/password uniquement

3. **Partner** (`models/Partner.js`)
   - Comptes entreprises partenaires
   - Statut: `pending` → `active` (validation admin requise)
   - Authentification: login/password uniquement

4. **Candidate** (`models/Candidate.js`)
   - Comptes candidats pour le processus d'admission
   - Authentification: login/password uniquement

### Middleware d'authentification (`middleware/auth.js`)

```javascript
import { authenticateToken, requireRole, requirePermission } from '../middleware/auth.js';

// Protéger une route
router.get('/protected', authenticateToken, (req, res) => {
  // req.user contient: { id, email, role, type }
});

// Restreindre par rôle
router.get('/admin', requireRole('admin'), (req, res) => {});

// Restreindre par permission
router.post('/manage-users', requirePermission('manage_users'), (req, res) => {});
```

## 🔄 Flux d'authentification

### Login classique (Admin, Parent, Partner, Candidate)

```
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { ... },
  "userType": "parent"
}
```

### Microsoft OAuth (Student, Staff)

#### 1. Obtenir l'URL d'authentification

```
GET /api/auth/microsoft

Response:
{
  "success": true,
  "authUrl": "https://login.microsoftonline.com/...",
  "state": "random-csrf-token"
}
```

#### 2. L'utilisateur est redirigé vers Microsoft

L'utilisateur se connecte avec **n'importe quel compte Microsoft** personnel ou professionnel.

#### 3. Microsoft redirige vers le callback

```
GET /api/auth/microsoft/callback?code=xxx&state=xxx
```

Le serveur:
1. Échange le code contre un access token
2. Récupère les infos utilisateur depuis Microsoft Graph
3. Vérifie si l'utilisateur existe déjà (par email ou Microsoft ID)
4. Si nouveau: crée un compte User avec rôle **"staff"** par défaut
5. Si existant: met à jour les informations et last login
6. Génère un JWT token
7. Redirige vers le frontend avec le token

```
Redirect to: http://localhost:5173/auth/callback?token=xxx&user=xxx
```

**Note importante**: Les nouveaux comptes Microsoft reçoivent automatiquement le rôle "staff" (personnel général avec accès de base). Les administrateurs doivent ensuite ajuster les rôles via l'interface de gestion des utilisateurs selon les besoins réels:
- `student` pour les étudiants
- `admin` pour les administrateurs
- `director` pour la direction
- `pedagogical_manager`, `academic_advisor`, etc. pour les rôles spécifiques

## 🛡️ Sécurité

### Tokens JWT

- **Secret**: Variable d'environnement `JWT_SECRET` (min 32 caractères)
- **Expiration**: 7 jours par défaut (`JWT_EXPIRES_IN`)
- **Payload**: `{ id, email, role, type, iat, exp }`
- **Header**: `Authorization: Bearer <token>`

### Mots de passe

- **Hachage**: bcrypt avec salt rounds = 10
- **Validation**: Minimum 8 caractères (à implémenter côté frontend)
- **Change password**: Route protégée `/api/auth/change-password`

### Protection CSRF pour OAuth

- Parameter `state` généré aléatoirement lors de l'init OAuth
- Vérifié lors du callback (à implémenter la validation complète)

### ⚠️ Gestion des rôles Microsoft OAuth

Depuis la simplification du système OAuth, **tout compte Microsoft peut se connecter** et reçoit le rôle "staff" par défaut.

**Workflow recommandé**:
1. L'utilisateur se connecte via Microsoft pour la première fois
2. Un compte est créé avec le rôle "staff" (accès de base)
3. L'administrateur consulte la liste des nouveaux utilisateurs
4. L'administrateur ajuste le rôle selon le profil réel:
   - `student` pour les étudiants inscrits
   - `admin` pour les administrateurs système
   - `director` pour la direction du campus
   - `pedagogical_manager` pour le responsable pédagogique
   - `academic_advisor` pour les conseillers académiques
   - `admissions_manager` pour les admissions
   - `finance_manager` (daf) pour la direction financière
   - etc.

**Rôles disponibles dans le modèle User**:
- `admin`, `director`
- `pedagogical_manager`, `academic_advisor`, `admissions_manager`
- `finance_manager`, `hr_manager`, `operations_manager`
- `staff` (défaut)
- `student`

**Note**: La variable `ALLOWED_STAFF_DOMAINS` n'est plus utilisée dans ce système simplifié.

## 📡 Routes API

### Authentication

| Méthode | Route | Description | Auth Required |
|---------|-------|-------------|---------------|
| POST | `/api/auth/login` | Login classique | ❌ |
| GET | `/api/auth/microsoft` | Init Microsoft OAuth | ❌ |
| GET | `/api/auth/microsoft/callback` | Callback Microsoft OAuth | ❌ |
| POST | `/api/auth/register/candidate` | Inscription candidat | ❌ |
| POST | `/api/auth/register/parent` | Inscription parent | ❌ |
| POST | `/api/auth/register/partner` | Demande partenariat | ❌ |
| POST | `/api/auth/logout` | Déconnexion | ✅ |
| GET | `/api/auth/me` | Utilisateur courant | ✅ |
| POST | `/api/auth/change-password` | Changer mot de passe | ✅ |
| POST | `/api/auth/refresh-token` | Rafraîchir token | ✅ |

### Protéger vos routes

```javascript
import { authenticateToken, requireRole } from '../middleware/auth.js';

// Route protégée (tout utilisateur authentifié)
router.get('/api/students', authenticateToken, async (req, res) => {
  // req.user.id, req.user.role, req.user.type disponibles
});

// Route réservée aux admins
router.delete('/api/users/:id', requireRole('admin'), async (req, res) => {
  // Seulement les admins
});

// Route pour plusieurs rôles
router.get('/api/reports', requireRole('admin', 'director', 'finance_manager'), async (req, res) => {
  // Admin, director ou finance_manager
});
```

## ⚙️ Configuration

### Variables d'environnement requises

Copiez `.env.example` vers `.env` et configurez:

```bash
# JWT
JWT_SECRET=your-super-secret-key-min-32-chars
JWT_EXPIRES_IN=7d

# Microsoft OAuth
MICROSOFT_CLIENT_ID=your-azure-app-client-id
MICROSOFT_CLIENT_SECRET=your-azure-app-client-secret
MICROSOFT_AUTHORITY=https://login.microsoftonline.com/your-tenant-id
MICROSOFT_REDIRECT_URI=http://localhost:3001/api/auth/microsoft/callback
ALLOWED_STAFF_DOMAINS=epitech.africa,epitech.bj,epitech.ci

# Frontend
FRONTEND_URL=http://localhost:5173
```

### Configuration Azure AD (Microsoft 365)

1. **Créer une App Registration dans Azure Portal**
   - Aller sur https://portal.azure.com
   - Azure Active Directory → App registrations → New registration
   - Name: "Epitech School Management"
   - Supported account types: "Single tenant"
   - Redirect URI: `http://localhost:3001/api/auth/microsoft/callback`

2. **Configurer les permissions**
   - API permissions → Add permission → Microsoft Graph
   - Delegated permissions:
     - `User.Read`
     - `email`
     - `profile`
     - `openid`

3. **Créer un Client Secret**
   - Certificates & secrets → New client secret
   - Copier la valeur dans `MICROSOFT_CLIENT_SECRET`

4. **Récupérer les IDs**
   - Overview → Application (client) ID → `MICROSOFT_CLIENT_ID`
   - Overview → Directory (tenant) ID → dans `MICROSOFT_AUTHORITY`

### Tester la configuration

```bash
# Démarrer le serveur
cd server
npm run dev

# Tester le login classique
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@epitech.africa","password":"admin123"}'

# Tester Microsoft OAuth (dans le navigateur)
# 1. Ouvrir: http://localhost:3001/api/auth/microsoft
# 2. Copier l'authUrl et ouvrir dans le navigateur
# 3. Se connecter avec un compte Microsoft @epitech.africa
```

## 🚀 Prochaines étapes

- [ ] Implémenter la validation complète du state CSRF pour OAuth
- [ ] Ajouter un système de blacklist pour les tokens révoqués (Redis)
- [ ] Implémenter le refresh token avec rotation
- [ ] Ajouter la vérification email pour les comptes parents/partners
- [ ] Implémenter le "forgot password" flow
- [ ] Ajouter le 2FA (Two-Factor Authentication) pour les admins
- [ ] Logger les tentatives de connexion échouées
- [ ] Rate limiting sur les routes d'authentification
- [ ] Implémenter les sessions avec Redis pour plus de contrôle

## 📚 Ressources

- [JWT.io](https://jwt.io) - Debug JWT tokens
- [Microsoft Identity Platform](https://docs.microsoft.com/en-us/azure/active-directory/develop/)
- [MSAL Node Documentation](https://github.com/AzureAD/microsoft-authentication-library-for-js/tree/dev/lib/msal-node)
- [bcryptjs Documentation](https://github.com/dcodeIO/bcrypt.js)
