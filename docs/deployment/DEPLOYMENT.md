# Guide de déploiement - Epitech School App

## 🔐 Configuration des Secrets (CI/CD)

**IMPORTANT**: Le déploiement automatique via GitHub Actions nécessite la configuration des secrets.

📖 **Voir [GITHUB_SECRETS.md](./GITHUB_SECRETS.md)** pour la liste complète des secrets à configurer.

Le workflow génère automatiquement les fichiers `.env` à partir des secrets GitHub - **aucune modification manuelle nécessaire après le déploiement**.

---

## Configuration des environnements

L'application gère automatiquement les environnements de développement et de production.

### Frontend (React + Vite)

#### Développement
Le fichier `.env` ou les valeurs par défaut seront utilisées :
```bash
VITE_API_URL=http://localhost:3001
```

#### Production
Créez un fichier `.env.production` avec :
```bash
# L'URL de l'API sera automatiquement détectée
# Pas besoin de définir VITE_API_URL sauf si vous voulez forcer une URL spécifique
VITE_APP_NAME=Epitech School Management
VITE_APP_ENV=production
```

**Note importante :** En production, l'application détecte automatiquement l'URL de l'API basée sur le domaine actuel :
- Si déployé sur `https://zeno.epitools.bj`, l'API sera automatiquement `https://zeno.epitools.bj/api`
- Pas besoin de hardcoder l'URL !

### Backend (Node.js + Express)

#### Développement
Créez `server/.env` basé sur `server/.env.example`:
```bash
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:5173
CORS_ORIGIN=http://localhost:5173,http://localhost:8081
MICROSOFT_REDIRECT_URI=http://localhost:3001/api/auth/microsoft/callback
GOOGLE_REDIRECT_URI=http://localhost:3001/api/auth/google/callback
```

#### Production
Créez `server/.env.production` avec les vraies URLs:
```bash
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://zeno.epitools.bj
CORS_ORIGIN=https://zeno.epitools.bj
MICROSOFT_REDIRECT_URI=https://zeno.epitools.bj/api/auth/microsoft/callback
GOOGLE_REDIRECT_URI=https://zeno.epitools.bj/api/auth/google/callback
TRUST_PROXY=true
```

## Configuration OAuth (Microsoft & Google)

### Microsoft Azure

1. Allez sur https://portal.azure.com
2. Azure Active Directory > App registrations > Votre application
3. Authentication > Platform configurations > Add a platform
4. Ajoutez les URLs de redirection :
   - **Dev:** `http://localhost:3001/api/auth/microsoft/callback`
   - **Prod:** `https://zeno.epitools.bj/api/auth/microsoft/callback`

### Google Cloud Console

1. Allez sur https://console.cloud.google.com
2. APIs & Services > Credentials > Votre OAuth 2.0 Client
3. Authorized redirect URIs :
   - **Dev:** `http://localhost:3001/api/auth/google/callback`
   - **Prod:** `https://zeno.epitools.bj/api/auth/google/callback`

## Build et déploiement

### Frontend

```bash
# Build pour production
npm run build

# Les fichiers sont générés dans /dist
# Déployez ces fichiers sur votre serveur web
```

### Backend

```bash
cd server

# Copier le fichier d'environnement de production
cp .env.production .env

# Installer les dépendances
npm install --production

# Démarrer en production
npm start
```

## Docker

### Aperçu des fichiers Docker Compose

Le projet dispose de **3 fichiers Docker Compose** avec des usages différents:

1. **`docker-compose.yml`** - **PRODUCTION COMPLÈTE** (Stack complète avec tous les services)
   - Inclut: Frontend, Backend, MongoDB, Redis, PostgreSQL, MariaDB, Moodle, Formbricks, DocuSeal, MinIO
   - Utilisé par le workflow GitHub Actions pour le déploiement automatique
   - Services sur réseau `epitech-network`

2. **`docker-compose.dev.yml`** - **DÉVELOPPEMENT** (Frontend + Backend seulement avec hot reload)
   - Inclut: Frontend (dev), Backend (dev), MongoDB, Redis, MinIO
   - Volume mounts pour hot reload du code
   - Services sur réseau `epitech-network`

3. **`docker-compose.prod.yml`** - **PRODUCTION MINIMALE** (Frontend + Backend seulement sans services tiers)
   - Inclut: Frontend (prod), Backend (prod), MongoDB, Redis, MinIO
   - Build optimisé sans volume mounts
   - Services sur réseau `epitech-network`

### ⚠️ IMPORTANT: Ne pas mélanger les compose files

**En production, utilisez SEULEMENT `docker-compose.yml` (pas `docker-compose.prod.yml`)**

Les fichiers créent des réseaux Docker séparés. Si vous lancez plusieurs compose files en même temps:
- Chaque réseau a son propre DNS
- Les services ne peuvent pas se trouver entre réseaux
- DocuSeal dans `docker-compose.yml` ne pourra pas joindre `redis` de `docker-compose.prod.yml`

### Développement

Pour lancer l'environnement de développement avec Docker:

```bash
# Lancer tous les services en mode développement avec hot reload
docker-compose -f docker-compose.dev.yml up

# Ou en arrière-plan
docker-compose -f docker-compose.dev.yml up -d

# Voir les logs
docker-compose -f docker-compose.dev.yml logs -f

# Arrêter les services
docker-compose -f docker-compose.dev.yml down
```

L'application sera accessible sur:
- Frontend: http://localhost:5173 (avec hot reload)
- Backend API: http://localhost:3001
- MongoDB: localhost:27018
- MinIO Console: http://localhost:9001

### Production (Déploiement complet avec GitHub Actions)

**Utilisez `docker-compose.yml`** - Le workflow GitHub le fait automatiquement:

```bash
# Le workflow exécute:
docker compose build
docker compose up -d
```

Tous les services seront sur le même réseau `epitech-network` et pourront communiquer:
- `redis://redis:6379` ✅
- `mongodb://mongodb:27017` ✅
- `postgresql://postgres:5432` ✅
- `http://minio:9000` ✅

### Production (Stack minimale pour tests)

Si vous voulez tester uniquement Frontend + Backend en production localement:

```bash
# Créer le fichier .env.production pour le backend
cp server/.env.production.example server/.env.production
# Éditer server/.env.production avec les vraies valeurs

# Build et lancer les services
docker-compose -f docker-compose.prod.yml up --build -d

# Voir les logs
docker-compose -f docker-compose.prod.yml logs -f

# Redémarrer un service spécifique
docker-compose -f docker-compose.prod.yml restart backend

# Arrêter tous les services
docker-compose -f docker-compose.prod.yml down
```

L'application sera accessible sur:
- Frontend: http://localhost:8084 (build optimisé)
- Backend API: http://localhost:3002
- MinIO Console: http://localhost:9001

**Note**: Cette configuration n'inclut pas DocuSeal, Moodle, Formbricks - utilisez `docker-compose.yml` pour la stack complète.

## Configuration Nginx

**IMPORTANT**: Le fichier de configuration Nginx est géré par le DevOps.

Votre configuration Nginx doit router correctement les requêtes API sans ajouter de préfixe:

```nginx
location /api/ {
    # Ne pas utiliser de trailing slash après l'URL du backend
    # pour que /api/auth/login soit bien transmis au backend
    proxy_pass http://127.0.0.1:3001;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_cache_bypass $http_upgrade;
}
```

**Vérification**: `curl https://zeno.epitools.bj/api/auth/microsoft/callback` doit retourner une erreur 400 ou 302 (pas 404).

## Vérification après déploiement

1. **Test de l'API** : `https://zeno.epitools.bj/api/health`
2. **Test OAuth Microsoft** : Cliquez sur "Se connecter avec Microsoft" et vérifiez la redirection
3. **Test OAuth Google** : Cliquez sur "Se connecter avec Google" et vérifiez la redirection
4. **Vérifiez les logs** : Cherchez les erreurs dans les logs du serveur

## Troubleshooting

### Erreur : "redirect_uri_mismatch" (OAuth)
→ Vérifiez que les URLs de callback dans Azure/Google Console correspondent exactement à celles dans votre `.env`

### Erreur : CORS
→ Vérifiez que `CORS_ORIGIN` dans le backend inclut bien l'URL du frontend

### Erreur : "Cannot read properties of undefined" dans le frontend
→ Vérifiez que l'API backend est accessible depuis le frontend
→ Ouvrez la console du navigateur et vérifiez les requêtes réseau

### Le frontend essaie d'appeler localhost en production
→ Videz le cache du navigateur (Ctrl+Shift+R ou Cmd+Shift+R)
→ Vérifiez que le build de production a bien été généré avec `npm run build`
