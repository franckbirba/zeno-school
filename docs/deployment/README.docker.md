# Docker Deployment - Epitech School App + DocuSeal

Ce guide explique comment déployer l'application Epitech School App avec DocuSeal en utilisant Docker Compose.

## 📋 Prérequis

- Docker 20.10+
- Docker Compose 2.0+
- 2GB RAM minimum
- 5GB d'espace disque

## 🚀 Démarrage rapide

### 1. Configuration initiale

Copiez le fichier d'environnement :

```bash
cp .env.example .env
```

Éditez `.env` et modifiez au minimum :

```env
DOCUSEAL_SECRET_KEY=votre_clé_secrète_aléatoire_ici
```

Pour générer une clé secrète aléatoire :

```bash
openssl rand -hex 64
```

### 2. Lancer la stack complète

```bash
docker-compose up -d
```

Cette commande démarre :
- **PostgreSQL** (base de données pour DocuSeal) sur le port interne 5432
- **DocuSeal** sur http://localhost:3000
- **Epitech App** sur http://localhost:8081

### 3. Configuration initiale de DocuSeal

1. Accédez à http://localhost:3000
2. Créez votre compte administrateur DocuSeal
3. Récupérez votre API Key :
   - Allez dans **Settings** → **API**
   - Cliquez sur **Generate API Key**
   - Copiez la clé générée

### 4. Configurer l'intégration dans l'application

1. Accédez à http://localhost:8081
2. Connectez-vous à l'application
3. Allez dans **Paramètres** → **Intégrations**
4. Dans la section **DocuSeal** :
   - **Base URL** : `http://docuseal:3000` (ou `http://localhost:3000` si accès depuis le navigateur)
   - **API Key** : collez la clé copiée à l'étape 3
5. Cliquez sur **Enregistrer**

## 📦 Services déployés

| Service | Port | URL | Description |
|---------|------|-----|-------------|
| Epitech App | 8081 | http://localhost:8081 | Application principale |
| DocuSeal | 3000 | http://localhost:3000 | Plateforme de signature électronique |
| PostgreSQL | 5432 | - | Base de données (interne) |

## 🔧 Commandes utiles

### Voir les logs

```bash
# Tous les services
docker-compose logs -f

# Un service spécifique
docker-compose logs -f docuseal
docker-compose logs -f epitech-app
```

### Arrêter les services

```bash
docker-compose down
```

### Arrêter et supprimer les volumes (⚠️ perte de données)

```bash
docker-compose down -v
```

### Redémarrer un service

```bash
docker-compose restart docuseal
docker-compose restart epitech-app
```

### Reconstruire l'application après modification du code

```bash
docker-compose up -d --build epitech-app
```

## 🔐 Sécurité en production

### Variables d'environnement critiques

Avant de déployer en production, modifiez **obligatoirement** :

```env
# Générez une clé secrète forte (64 caractères minimum)
DOCUSEAL_SECRET_KEY=<clé_aléatoire_générée>

# Utilisez des mots de passe forts pour PostgreSQL
POSTGRES_PASSWORD=<mot_de_passe_fort>

# Configurez l'URL publique de DocuSeal
DOCUSEAL_HOST=docuseal.votre-domaine.com

# Activez SSL en production
FORCE_SSL=true
```

### Configuration HTTPS

Pour un déploiement production avec HTTPS, utilisez un reverse proxy comme **Nginx** ou **Traefik** devant les services.

Exemple avec Nginx :

```nginx
server {
    listen 443 ssl http2;
    server_name app.votre-domaine.com;

    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;

    location / {
        proxy_pass http://localhost:8081;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 443 ssl http2;
    server_name docuseal.votre-domaine.com;

    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## 📧 Configuration Email (optionnel)

Pour que DocuSeal puisse envoyer des emails de notification :

```env
SMTP_ADDRESS=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=votre-email@gmail.com
SMTP_PASSWORD=votre-mot-de-passe-application
SMTP_DOMAIN=gmail.com
```

**Note** : Pour Gmail, utilisez un [mot de passe d'application](https://support.google.com/accounts/answer/185833).

## 💾 Sauvegarde des données

### Sauvegarder les volumes Docker

```bash
# Créer un backup de PostgreSQL
docker-compose exec postgres pg_dump -U docuseal docuseal_production > backup-$(date +%F).sql

# Sauvegarder les fichiers DocuSeal
docker run --rm -v epitech-school-app_docuseal_data:/data -v $(pwd):/backup alpine tar czf /backup/docuseal-files-$(date +%F).tar.gz /data
```

### Restaurer depuis une sauvegarde

```bash
# Restaurer PostgreSQL
docker-compose exec -T postgres psql -U docuseal docuseal_production < backup-2025-01-15.sql

# Restaurer les fichiers DocuSeal
docker run --rm -v epitech-school-app_docuseal_data:/data -v $(pwd):/backup alpine tar xzf /backup/docuseal-files-2025-01-15.tar.gz -C /
```

## 🐛 Dépannage

### DocuSeal ne démarre pas

Vérifiez les logs :

```bash
docker-compose logs docuseal
```

Problèmes courants :
- `SECRET_KEY_BASE` manquant ou invalide
- PostgreSQL non accessible (attendre le healthcheck)

### L'application ne se connecte pas à DocuSeal

1. Vérifiez que DocuSeal est bien démarré : `docker-compose ps`
2. Testez l'API DocuSeal : `curl http://localhost:3000/api/templates`
3. Vérifiez la configuration dans **Paramètres** → **Intégrations**
4. Pour accès depuis l'app Docker, utilisez `http://docuseal:3000`
5. Pour accès depuis le navigateur, utilisez `http://localhost:3000`

### Base de données corrompue

```bash
# Arrêter les services
docker-compose down

# Supprimer le volume PostgreSQL
docker volume rm epitech-school-app_postgres_data

# Redémarrer
docker-compose up -d
```

⚠️ **Attention** : Cette opération supprime toutes les données DocuSeal.

## 📊 Monitoring

### Vérifier l'état des services

```bash
docker-compose ps
```

### Healthchecks

Tous les services ont des healthchecks configurés :

```bash
# Vérifier la santé de PostgreSQL
docker-compose exec postgres pg_isready -U docuseal

# Vérifier DocuSeal
curl http://localhost:3000/health

# Vérifier l'application
curl http://localhost:8081
```

## 🔄 Mise à jour

### Mettre à jour DocuSeal

```bash
docker-compose pull docuseal
docker-compose up -d docuseal
```

### Mettre à jour l'application

```bash
# Après modification du code
docker-compose up -d --build epitech-app
```

## 📝 Notes

- Les données DocuSeal (base de données + fichiers) sont persistées dans des volumes Docker
- En développement, vous pouvez utiliser `docker-compose -f docker-compose.dev.yml up` pour un mode dev avec hot-reload
- Pour un environnement de production, configurez un reverse proxy avec SSL/TLS
- Les logs sont accessibles via `docker-compose logs`

## 🆘 Support

En cas de problème :
1. Consultez les logs : `docker-compose logs -f`
2. Vérifiez la configuration `.env`
3. Assurez-vous que les ports 3000 et 8080 ne sont pas déjà utilisés
4. Consultez la documentation officielle de [DocuSeal](https://www.docuseal.co/docs)
