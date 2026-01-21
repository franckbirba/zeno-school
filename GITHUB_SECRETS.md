# Configuration des Secrets GitHub

Ce document liste tous les secrets à configurer dans GitHub Actions pour le déploiement automatique.

## 📍 Comment ajouter les secrets

1. Aller sur https://github.com/EpitechAfrik/Zeno/settings/secrets/actions
2. Cliquer sur "New repository secret"
3. Ajouter chaque secret listé ci-dessous

---

## 🔐 Secrets Requis (Obligatoires)

### Connexion VPS
```
VPS_HOST                    # IP ou domaine du serveur VPS
VPS_USERNAME                # Utilisateur SSH
VPS_SSH_KEY                 # Clé privée SSH (format PEM)
```

### Base de Données MongoDB
```
MONGODB_URI                 # mongodb://admin:password@mongodb:27017/epitech_school?authSource=admin
MONGO_ROOT_PASSWORD         # Mot de passe root MongoDB
```

### Sécurité JWT & Sessions
```
JWT_SECRET                  # Minimum 32 caractères aléatoires
SESSION_SECRET              # Chaîne aléatoire pour les sessions
```

### OAuth Microsoft
```
MICROSOFT_CLIENT_ID         # Client ID depuis Azure Portal
MICROSOFT_CLIENT_SECRET     # Client Secret depuis Azure Portal
MICROSOFT_REDIRECT_URI      # https://zeno.epitools.bj/api/auth/microsoft/callback
```

### OAuth Google
```
GOOGLE_CLIENT_ID            # Client ID depuis Google Cloud Console
GOOGLE_CLIENT_SECRET        # Client Secret depuis Google Cloud Console
GOOGLE_REDIRECT_URI         # https://zeno.epitools.bj/api/auth/google/callback
```

### Configuration Application
```
FRONTEND_URL                # https://zeno.epitools.bj
CORS_ORIGIN                 # https://zeno.epitools.bj
```

### Base de Données MySQL/MariaDB (Moodle)
```
MYSQL_ROOT_PASSWORD         # Mot de passe root MariaDB
MYSQL_PASSWORD              # Mot de passe utilisateur Moodle
```

### Moodle
```
MOODLE_ADMIN_PASSWORD       # Mot de passe admin Moodle (min 8 caractères)
```

### Formbricks (Formulaires)
```
FORMBRICKS_DB_PASSWORD      # Mot de passe PostgreSQL Formbricks
FORMBRICKS_NEXTAUTH_SECRET  # Secret NextAuth (64 caractères hex)
FORMBRICKS_ENCRYPTION_KEY   # Clé de chiffrement (64 caractères hex)
FORMBRICKS_CRON_SECRET      # Secret pour cron jobs (64 caractères hex)
```

### DocuSeal (Signatures)
```
DOCUSEAL_SECRET_KEY         # Secret key pour DocuSeal
DOCUSEAL_ADMIN_PASSWORD     # Mot de passe admin DocuSeal
```

---

## 🔓 Secrets Optionnels

### MinIO (Stockage S3)
```
MINIO_ACCESS_KEY            # Par défaut: minioadmin
MINIO_SECRET_KEY            # Par défaut: minioadmin
```

### Email SMTP
```
SMTP_HOST                   # Serveur SMTP (ex: smtp.gmail.com)
SMTP_PORT                   # Port SMTP (587 ou 465)
SMTP_USER                   # Utilisateur SMTP
SMTP_PASS                   # Mot de passe SMTP
SMTP_FROM                   # Email expéditeur (noreply@epitools.bj)
```

### Redis
```
REDIS_PASSWORD              # Mot de passe Redis (optionnel)
```

---

## 🔧 Générer des Secrets Aléatoires

### JWT_SECRET et SESSION_SECRET (32+ caractères)
```bash
openssl rand -base64 32
```

### Secrets Formbricks (64 caractères hex)
```bash
openssl rand -hex 32
```

### Mot de passe sécurisé
```bash
openssl rand -base64 24
```

---

## 📝 Exemple de Valeurs

### JWT_SECRET
```
dK7mP9nR2sT5vW8xA1bC4eF6gH9jL0mN3pQ6rS9tU2vX
```

### MONGODB_URI
```
mongodb://admin:MySecurePassword123@mongodb:27017/epitech_school?authSource=admin
```

### MICROSOFT_REDIRECT_URI
```
https://zeno.epitools.bj/api/auth/microsoft/callback
```

### FORMBRICKS_NEXTAUTH_SECRET
```
a0cab4a564dcedad8c443eb18f50aa110f93af9d6bd443d0d91f3fb60573cea2
```

---

## ✅ Vérification

Après avoir ajouté tous les secrets, le workflow GitHub Actions:

1. ✅ Génère automatiquement les fichiers `.env`
2. ✅ Build les images Docker avec la bonne configuration
3. ✅ Déploie sur le VPS avec tous les secrets configurés
4. ✅ Aucune modification manuelle nécessaire après déploiement

---

## 🚨 Sécurité

- **NE JAMAIS** committer les fichiers `.env` dans Git
- **NE JAMAIS** partager les secrets dans les issues/PR
- Utiliser des mots de passe forts (minimum 16 caractères)
- Régénérer les secrets en cas de compromission
- Limiter l'accès aux secrets GitHub aux admin seulement

---

## 📚 Ressources

- [GitHub Secrets Documentation](https://docs.github.com/en/actions/security-guides/encrypted-secrets)
- [Azure OAuth Setup](https://portal.azure.com)
- [Google OAuth Setup](https://console.cloud.google.com)
