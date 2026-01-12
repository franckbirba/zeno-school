# 🔐 Configuration des GitHub Secrets pour CI/CD

## Vue d'ensemble

Les secrets sont configurés dans GitHub pour éviter de committer les mots de passe et tokens dans le repository. Le workflow GitHub Actions génère automatiquement les fichiers `.env` à partir de ces secrets lors du déploiement.

## Configuration GitHub

### 1. Accéder aux Secrets

1. Aller sur le repo GitHub : `https://github.com/franckbirba/Zeno`
2. Cliquer sur **Settings** → **Secrets and variables** → **Actions**
3. Cliquer sur **New repository secret**

### 2. Créer un Environment "production"

1. **Settings** → **Environments** → **New environment**
2. Nom : `production`
3. Ajouter des protection rules si nécessaire (require reviewers, etc.)

## Liste des Secrets à Configurer

### 🔧 Infrastructure Secrets

#### SSH & Deployment
```
SSH_PRIVATE_KEY          # Clé SSH privée pour accéder au serveur
SSH_USER                 # Utilisateur SSH (ex: ubuntu, root, deploy)
SERVER_HOST              # IP ou domaine du serveur (ex: 192.168.1.100)
DEPLOY_PATH              # Chemin de déploiement (ex: /opt/epitech-school-app)
```

#### MongoDB
```
MONGO_ROOT_PASSWORD      # Mot de passe admin MongoDB (générer avec: openssl rand -base64 32)
```

#### PostgreSQL (DocuSeal)
```
POSTGRES_PASSWORD        # Mot de passe PostgreSQL DocuSeal
```

#### MariaDB (Moodle)
```
MYSQL_ROOT_PASSWORD      # Mot de passe root MariaDB
MYSQL_PASSWORD           # Mot de passe utilisateur Moodle
```

#### Moodle
```
MOODLE_ADMIN_PASSWORD    # Mot de passe admin Moodle initial
```

#### DocuSeal
```
DOCUSEAL_SECRET_KEY      # Secret key DocuSeal (openssl rand -hex 32)
DOCUSEAL_HOST            # Domaine DocuSeal (ex: docuseal.epitech.ci)
DOCUSEAL_ADMIN_EMAIL     # Email admin DocuSeal
DOCUSEAL_ADMIN_PASSWORD  # Mot de passe admin DocuSeal
```

#### Formbricks
```
FORMBRICKS_DB_PASSWORD       # Mot de passe PostgreSQL Formbricks
FORMBRICKS_NEXTAUTH_SECRET   # Secret NextAuth (openssl rand -hex 32)
FORMBRICKS_ENCRYPTION_KEY    # Clé encryption (openssl rand -hex 32)
FORMBRICKS_CRON_SECRET       # Secret cron (openssl rand -hex 32)
```

#### MinIO (S3 Storage)
```
MINIO_ROOT_PASSWORD      # Mot de passe MinIO
```

#### Redis
```
REDIS_PASSWORD           # Mot de passe Redis
```

#### JWT & Sessions
```
JWT_SECRET               # Secret JWT (openssl rand -base64 32)
SESSION_SECRET           # Secret sessions (openssl rand -base64 32)
```

### 🌐 Application URLs

```
VITE_API_URL                 # https://api.epitech.ci/api
VITE_DOCUSEAL_URL            # https://docuseal.epitech.ci
VITE_FORMBRICKS_URL          # https://forms.epitech.ci
VITE_MOODLE_URL              # https://moodle.epitech.ci
VITE_MOODLE_API_URL          # https://moodle.epitech.ci/webservice/rest/server.php
VITE_PUBLIC_URL              # https://epitech.ci
VITE_CANDIDATE_PORTAL_URL    # https://candidate.epitech.ci
```

### 📧 Email (Optionnel)

```
SMTP_ADDRESS             # smtp.example.com
SMTP_PORT                # 587
SMTP_USERNAME            # your-email@example.com
SMTP_PASSWORD            # your-smtp-password
SMTP_DOMAIN              # epitech.ci
```

### 🔒 CORS

```
CORS_ORIGIN              # https://epitech.ci,https://app.epitech.ci,https://candidate.epitech.ci
```

## 🛠️ Script de Génération des Secrets

Utiliser ce script bash pour générer tous les secrets aléatoires :

```bash
#!/bin/bash
# generate-secrets.sh

echo "=== Secrets pour GitHub Actions ==="
echo ""

echo "MONGO_ROOT_PASSWORD=$(openssl rand -base64 32)"
echo "POSTGRES_PASSWORD=$(openssl rand -base64 32)"
echo "MYSQL_ROOT_PASSWORD=$(openssl rand -base64 32)"
echo "MYSQL_PASSWORD=$(openssl rand -base64 32)"
echo "MOODLE_ADMIN_PASSWORD=$(openssl rand -base64 16 | tr -d '=+/')"
echo "DOCUSEAL_SECRET_KEY=$(openssl rand -hex 32)"
echo "DOCUSEAL_ADMIN_PASSWORD=$(openssl rand -base64 16 | tr -d '=+/')"
echo "FORMBRICKS_DB_PASSWORD=$(openssl rand -base64 32)"
echo "FORMBRICKS_NEXTAUTH_SECRET=$(openssl rand -hex 32)"
echo "FORMBRICKS_ENCRYPTION_KEY=$(openssl rand -hex 32)"
echo "FORMBRICKS_CRON_SECRET=$(openssl rand -hex 32)"
echo "MINIO_ROOT_PASSWORD=$(openssl rand -base64 32)"
echo "REDIS_PASSWORD=$(openssl rand -base64 32)"
echo "JWT_SECRET=$(openssl rand -base64 32)"
echo "SESSION_SECRET=$(openssl rand -base64 32)"
```

Exécuter avec :
```bash
chmod +x generate-secrets.sh
./generate-secrets.sh
```

## 📝 Workflow de Déploiement

Le workflow `.github/workflows/deploy-production.yml` :

1. ✅ Se déclenche automatiquement sur `push main` ou manuellement
2. ✅ Génère les fichiers `.env` à partir des secrets GitHub
3. ✅ Copie le code sur le serveur via SSH
4. ✅ Déploie avec `docker-compose up -d`
5. ✅ Vérifie la santé des services
6. ✅ Rollback automatique en cas d'échec

## 🚀 Premier Déploiement

### Étape 1 : Configurer tous les secrets dans GitHub

Suivre la liste ci-dessus et ajouter chaque secret dans :
**Settings → Secrets and variables → Actions → New repository secret**

### Étape 2 : Configurer le serveur

Sur le serveur de production :

```bash
# Créer le dossier de déploiement
sudo mkdir -p /opt/epitech-school-app
sudo chown $USER:$USER /opt/epitech-school-app

# Installer Docker & Docker Compose
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Installer Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### Étape 3 : Ajouter la clé SSH

1. Générer une paire de clés SSH :
```bash
ssh-keygen -t ed25519 -C "github-actions@epitech.ci" -f ~/.ssh/github-actions
```

2. Copier la clé publique sur le serveur :
```bash
ssh-copy-id -i ~/.ssh/github-actions.pub user@server-ip
```

3. Ajouter la clé privée dans GitHub Secrets :
```bash
cat ~/.ssh/github-actions | pbcopy  # Copie dans le presse-papier
# Puis coller dans GitHub Secret "SSH_PRIVATE_KEY"
```

### Étape 4 : Déclencher le déploiement

**Option 1 : Push automatique**
```bash
git push origin main
```

**Option 2 : Manuel via GitHub**
1. Aller sur **Actions** dans GitHub
2. Sélectionner le workflow "Deploy to Production"
3. Cliquer sur **Run workflow**

## ✅ Vérifications Post-Déploiement

Après le déploiement, vérifier :

```bash
# SSH sur le serveur
ssh user@server-ip

# Vérifier les conteneurs
cd /opt/epitech-school-app
docker-compose ps

# Vérifier les logs
docker-compose logs --tail=100

# Tester l'API
curl https://api.epitech.ci/health
```

## 🔄 Mise à Jour des Secrets

Si un secret est compromis :

1. Générer un nouveau secret
2. Mettre à jour dans GitHub Secrets
3. Re-déclencher le workflow de déploiement
4. Les conteneurs seront recréés avec les nouveaux secrets

## 🆘 Rollback

En cas de problème, le workflow fait automatiquement un rollback. Pour rollback manuel :

```bash
ssh user@server-ip
cd /opt/epitech-school-app
git checkout HEAD~1  # Revenir au commit précédent
docker-compose up -d --build
```

## 📞 Support

Pour toute question :
- Consulter les logs GitHub Actions
- Vérifier les health checks
- Contacter l'équipe DevOps

---
**Date :** 2026-01-12
**Auteur :** Claude Code
