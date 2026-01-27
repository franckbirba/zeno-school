# 🚀 Checklist de Déploiement Production - Epitech School App

## ✅ Configuration .env Complétée

Les fichiers `.env` et `server/.env` ont été mis à jour avec toutes les configurations nécessaires pour la production.

## 📋 Actions Requises Avant Déploiement

### 1. Génération des Secrets et Mots de Passe

Tous les champs marqués `CHANGE_ME_` doivent être remplacés par des valeurs sécurisées :

```bash
# Générer des secrets aléatoires
openssl rand -hex 32  # Pour les secrets en hexadécimal (64 chars)
openssl rand -base64 32  # Pour les secrets en base64 (JWT, Session)
```

**Fichiers à modifier :**
- `epitech-school-app/.env`
- `epitech-school-app/server/.env`

**Secrets à générer :**
- MongoDB: `MONGO_ROOT_PASSWORD`
- PostgreSQL: `POSTGRES_PASSWORD`, `FORMBRICKS_DB_PASSWORD`
- MariaDB: `MYSQL_ROOT_PASSWORD`, `MYSQL_PASSWORD`
- Moodle: `MOODLE_ADMIN_PASSWORD`
- DocuSeal: `DOCUSEAL_SECRET_KEY`, `DOCUSEAL_ADMIN_PASSWORD`
- Formbricks: `FORMBRICKS_NEXTAUTH_SECRET`, `FORMBRICKS_ENCRYPTION_KEY`, `FORMBRICKS_CRON_SECRET`
- MinIO: `MINIO_ROOT_PASSWORD`
- Redis: `REDIS_PASSWORD`
- Backend: `JWT_SECRET`, `SESSION_SECRET`

### 2. Configuration des URLs de Production

Dans `epitech-school-app/.env`, remplacer les URLs par les domaines réels :

```env
# Actuellement configuré pour :
VITE_API_URL=https://api.epitech.ci/api
VITE_DOCUSEAL_URL=https://docuseal.epitech.ci
VITE_FORMBRICKS_URL=https://forms.epitech.ci
VITE_MOODLE_URL=https://moodle.epitech.ci
VITE_PUBLIC_URL=https://epitech.ci
VITE_CANDIDATE_PORTAL_URL=https://candidate.epitech.ci
```

### 3. Configuration DNS Requise

**Sous-domaines à créer :**
- `api.epitech.ci` → Backend API (port 3001)
- `app.epitech.ci` → Frontend Application (port 8081)
- `docuseal.epitech.ci` → DocuSeal (port 3000)
- `forms.epitech.ci` → Formbricks (port 3002)
- `moodle.epitech.ci` → Moodle (port 8080)
- `candidate.epitech.ci` → Portail Candidat (port 8081 avec routing)

### 4. Certificats SSL/TLS

Tous les services doivent être exposés en HTTPS. Configuration recommandée :
- Reverse proxy Nginx ou Traefik
- Let's Encrypt pour les certificats SSL
- Redirection automatique HTTP → HTTPS

### 5. Stack Docker Complete

**Services à démarrer (13 conteneurs) :**
```bash
docker-compose up -d
```

**Vérifier que tous les services sont UP :**
```bash
docker-compose ps
```

Services attendus :
1. ✅ mongodb (27017)
2. ✅ redis (6379)
3. ✅ postgres (5432) - DocuSeal
4. ✅ formbricks-postgres (5432)
5. ✅ mariadb (3306) - Moodle
6. ✅ moodle (8080)
7. ✅ moodle-init (one-time)
8. ✅ minio (9000, 9001)
9. ✅ formbricks (3002)
10. ✅ docuseal (3000)
11. ✅ docuseal-init (one-time)
12. ✅ epitech-api (3001)
13. ✅ epitech-app (8081)

### 6. Ports à Exposer

**Externes (via reverse proxy HTTPS) :**
- 443 → Nginx/Traefik (terminaison SSL)

**Internes Docker :**
- 27017 (MongoDB)
- 6379 (Redis)
- 5432 (PostgreSQL x2)
- 3306 (MariaDB)
- 3000 (DocuSeal)
- 3001 (Backend API)
- 3002 (Formbricks)
- 8080 (Moodle)
- 8081 (Frontend)
- 9000, 9001 (MinIO)

### 7. Volumes Persistants

**⚠️ IMPORTANT : Backups automatiques configurés**

Volumes Docker à sauvegarder quotidiennement :
- `mongodb_data` (Base de données principale)
- `postgres_data` (DocuSeal)
- `formbricks_postgres` (Formbricks)
- `mariadb_data` (Moodle)
- `moodle_data` (Fichiers Moodle)
- `docuseal_data` (Templates DocuSeal)
- `formbricks_uploads` (Fichiers Formbricks)
- `minio_data` (S3 storage)

**Configuration backup :**
- Planification : Tous les jours à 2h00 du matin
- Rétention : 30 jours
- Variables : `BACKUP_ENABLED=true`, `BACKUP_SCHEDULE="0 2 * * *"`

### 8. Configuration Email (Optionnel)

Si SMTP configuré pour les notifications système :
```env
SMTP_ADDRESS=smtp.example.com
SMTP_PORT=587
SMTP_USERNAME=your-email@example.com
SMTP_PASSWORD=your-password
SMTP_DOMAIN=epitech.ci
```

Sinon, les emails seront gérés via Mailchimp (configuré dans Settings).

### 9. Première Connexion

Après déploiement :

1. **Accéder à l'application :** https://epitech.ci
2. **Login initial :** Utiliser les credentials configurés dans le seed
3. **Settings > Intégrations :** Configurer les API tokens :
   - Moodle Token (depuis interface Moodle)
   - Mailchimp API Key
   - DocuSeal API Key
   - Formbricks API Key + Environment ID
   - Odoo API Key (si applicable)

### 10. Tests Post-Déploiement

**Vérifications :**
- [ ] L'application web charge correctement
- [ ] Connexion à MongoDB réussie
- [ ] API Backend répond (https://api.epitech.ci/health)
- [ ] DocuSeal accessible et opérationnel
- [ ] Formbricks accessible et opérationnel
- [ ] Moodle accessible et opérationnel
- [ ] Portail candidat accessible
- [ ] Upload de documents fonctionne
- [ ] Import CSV fonctionne
- [ ] Envoi d'emails fonctionne

**Health checks :**
```bash
# API Backend
curl https://api.epitech.ci/health

# Formbricks
curl https://forms.epitech.ci/api/health

# DocuSeal
curl https://docuseal.epitech.ci/health
```

## 🔐 Sécurité

### Pare-feu
- Autoriser seulement les ports 80, 443 (public)
- Bloquer tous les autres ports externes
- Accès MongoDB/Redis/PostgreSQL uniquement depuis le réseau Docker interne

### Rate Limiting
Configuré dans le backend :
- 100 requêtes par 15 minutes par IP
- Configurable via `RATE_LIMIT_WINDOW_MS` et `RATE_LIMIT_MAX_REQUESTS`

### CORS
Les origines autorisées sont configurées dans `CORS_ORIGIN`.

## 📊 Monitoring Recommandé

- **Logs Docker :** `docker-compose logs -f [service]`
- **Métriques système :** CPU, RAM, Disk
- **Uptime monitoring :** Pingdom, UptimeRobot
- **Application monitoring :** Sentry (à configurer)

## 🆘 Support

Pour toute question technique :
- Documentation : `/docs` dans le repo
- Issues GitHub
- Contact équipe dev

## ✅ Confirmation Finale

Une fois tous les points ci-dessus complétés, la stack est prête pour la production.

**Dernière vérification :**
```bash
# Depuis le dossier epitech-school-app/
grep -r "CHANGE_ME_" .env server/.env

# Ne doit rien retourner si tous les secrets sont configurés
```

---
**Date de préparation :** 2026-01-12
**Version :** 1.0
**Préparé par :** Claude Code
