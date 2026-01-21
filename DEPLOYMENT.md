# Guide de déploiement - Epitech School App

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

### Production

Pour lancer l'environnement de production:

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

**Note**: En production, Nginx (hôte) doit être configuré pour proxifier vers ces ports.

## Configuration Nginx

Assurez-vous que votre configuration Nginx route correctement les requêtes API:

```nginx
location /api/ {
    proxy_pass http://backend:3001/api/;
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
