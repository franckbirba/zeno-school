#!/bin/bash

# Script pour générer les fichiers .env depuis les secrets GitHub
# Usage: ./generate-env.sh

set -e

echo "🔐 Génération des fichiers d'environnement depuis les secrets GitHub..."

# Créer le répertoire server si nécessaire
mkdir -p server

# ==================== Backend .env ====================
cat > server/.env << EOF
# ===== EPITECH BACKEND API - PRODUCTION ENVIRONMENT =====
# Généré automatiquement par GitHub Actions

# ----- Application -----
NODE_ENV=production
PORT=3001

# ----- MongoDB Connection -----
MONGODB_URI=${MONGODB_URI:-mongodb://admin:admin_password@mongodb:27017/epitech_school?authSource=admin}

# ----- CORS Configuration -----
# Always use production URL, ignore GitHub secret if empty
CORS_ORIGIN=${CORS_ORIGIN:-https://zeno.epitools.bj}
# Fallback if CORS_ORIGIN is set but empty
if [ -z "$CORS_ORIGIN" ] || [ "$CORS_ORIGIN" = "" ]; then
  CORS_ORIGIN="https://zeno.epitools.bj"
fi

# ----- JWT Configuration -----
JWT_SECRET=${JWT_SECRET:-CHANGE_THIS_IN_PRODUCTION_MIN_32_CHARS_SECURE_RANDOM_STRING}
JWT_EXPIRES_IN=7d

# ----- Session Configuration -----
SESSION_SECRET=${SESSION_SECRET:-CHANGE_THIS_IN_PRODUCTION_SECURE_RANDOM_STRING}
SESSION_EXPIRATION=86400000

# ----- Microsoft OAuth -----
MICROSOFT_CLIENT_ID=${MICROSOFT_CLIENT_ID}
MICROSOFT_CLIENT_SECRET=${MICROSOFT_CLIENT_SECRET}
MICROSOFT_AUTHORITY=${MICROSOFT_AUTHORITY:-https://login.microsoftonline.com/common}
MICROSOFT_REDIRECT_URI=${MICROSOFT_REDIRECT_URI}

# ----- Google OAuth -----
GOOGLE_CLIENT_ID=${GOOGLE_CLIENT_ID}
GOOGLE_CLIENT_SECRET=${GOOGLE_CLIENT_SECRET}
GOOGLE_REDIRECT_URI=${GOOGLE_REDIRECT_URI}

# ----- Frontend URL (for OAuth redirects) -----
FRONTEND_URL=${FRONTEND_URL}

# ----- Default Admin Email (auto-created on first Microsoft login) -----
DEFAULT_ADMIN_EMAIL=${DEFAULT_ADMIN_EMAIL:-admin@epitech.ci}

# ----- Rate Limiting -----
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# ----- File Upload Configuration -----
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/jpg,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document

# ----- MinIO Configuration -----
MINIO_ENDPOINT=minio
MINIO_PORT=9000
MINIO_USE_SSL=false
MINIO_ACCESS_KEY=${MINIO_ACCESS_KEY:-minioadmin}
MINIO_SECRET_KEY=${MINIO_SECRET_KEY:-minioadmin}
MINIO_BUCKET_NAME=epitech-documents

# ----- Logging -----
LOG_LEVEL=info
LOG_FILE=logs/app.log

# ----- External Services (Optional) -----
MOODLE_URL=${MOODLE_URL:-}
MOODLE_API_URL=${MOODLE_API_URL:-}
MOODLE_TOKEN=${MOODLE_TOKEN:-}

DOCUSEAL_URL=${DOCUSEAL_URL:-}
DOCUSEAL_API_KEY=${DOCUSEAL_API_KEY:-}

FORMBRICKS_URL=${FORMBRICKS_URL:-}
FORMBRICKS_API_KEY=${FORMBRICKS_API_KEY:-}
FORMBRICKS_ENVIRONMENT_ID=${FORMBRICKS_ENVIRONMENT_ID:-}

MAILCHIMP_API_KEY=${MAILCHIMP_API_KEY:-}
MAILCHIMP_SERVER_PREFIX=${MAILCHIMP_SERVER_PREFIX:-}
MAILCHIMP_LIST_ID=${MAILCHIMP_LIST_ID:-}

# ----- Redis Configuration -----
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=${REDIS_PASSWORD:-}

# ----- Email Configuration -----
SMTP_HOST=${SMTP_HOST:-smtp.example.com}
SMTP_PORT=${SMTP_PORT:-587}
SMTP_SECURE=false
SMTP_USER=${SMTP_USER:-}
SMTP_PASS=${SMTP_PASS:-}
SMTP_FROM=${SMTP_FROM:-noreply@epitools.bj}
SMTP_FROM_NAME=Epitech Africa

# ----- Security Headers -----
HELMET_ENABLED=true
TRUST_PROXY=true

# ----- Database Backup -----
BACKUP_ENABLED=true
BACKUP_PATH=/backups
BACKUP_SCHEDULE="0 2 * * *"
EOF

# ==================== Docker Compose .env ====================
cat > .env << EOF
# Docker Compose Environment Variables
# Généré automatiquement par GitHub Actions

# MongoDB
MONGO_ROOT_USER=${MONGO_ROOT_USER:-admin}
MONGO_ROOT_PASSWORD=${MONGO_ROOT_PASSWORD:-admin_password}

# DocuSeal
DOCUSEAL_SECRET_KEY=${DOCUSEAL_SECRET_KEY:-change_me_in_production_please_use_random_string}
DOCUSEAL_HOST=${DOCUSEAL_HOST:-zeno.epitools.bj}
DOCUSEAL_ADMIN_EMAIL=${DOCUSEAL_ADMIN_EMAIL:-${DEFAULT_ADMIN_EMAIL:-admin@epitech.ci}}
DOCUSEAL_ADMIN_PASSWORD=${DOCUSEAL_ADMIN_PASSWORD:-Admin123!}

# Email SMTP (optionnel)
SMTP_ADDRESS=${SMTP_HOST:-}
SMTP_PORT=${SMTP_PORT:-587}
SMTP_USERNAME=${SMTP_USER:-}
SMTP_PASSWORD=${SMTP_PASS:-}
SMTP_DOMAIN=${SMTP_DOMAIN:-}
SMTP_FROM=${SMTP_FROM:-noreply@epitools.bj}

# MinIO
MINIO_ACCESS_KEY=${MINIO_ACCESS_KEY:-minioadmin}
MINIO_SECRET_KEY=${MINIO_SECRET_KEY:-minioadmin}

# Application URL
VITE_APP_URL=https://${DOCUSEAL_HOST:-zeno.epitools.bj}
EOF

echo "✅ Fichiers .env générés avec succès"
echo "   - server/.env (Backend Node.js)"
echo "   - .env (Docker Compose)"
