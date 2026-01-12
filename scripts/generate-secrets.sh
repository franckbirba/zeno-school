#!/bin/bash
# Script to generate all random secrets for GitHub Secrets configuration
# Usage: ./scripts/generate-secrets.sh

echo "================================================"
echo "   🔐 Generating Secrets for Production"
echo "================================================"
echo ""
echo "Copy each value into GitHub Settings → Secrets and variables → Actions"
echo ""

echo "--- Database Passwords ---"
echo "MONGO_ROOT_PASSWORD=\"$(openssl rand -base64 32)\""
echo "POSTGRES_PASSWORD=\"$(openssl rand -base64 32)\""
echo "MYSQL_ROOT_PASSWORD=\"$(openssl rand -base64 32)\""
echo "MYSQL_PASSWORD=\"$(openssl rand -base64 32)\""
echo ""

echo "--- Application Passwords ---"
echo "MOODLE_ADMIN_PASSWORD=\"$(openssl rand -base64 16 | tr -d '=+/')Admin123!\""
echo "DOCUSEAL_ADMIN_PASSWORD=\"$(openssl rand -base64 16 | tr -d '=+/')Secure!\""
echo ""

echo "--- Encryption Keys (hex format) ---"
echo "DOCUSEAL_SECRET_KEY=\"$(openssl rand -hex 32)\""
echo "FORMBRICKS_NEXTAUTH_SECRET=\"$(openssl rand -hex 32)\""
echo "FORMBRICKS_ENCRYPTION_KEY=\"$(openssl rand -hex 32)\""
echo "FORMBRICKS_CRON_SECRET=\"$(openssl rand -hex 32)\""
echo ""

echo "--- Service Passwords ---"
echo "FORMBRICKS_DB_PASSWORD=\"$(openssl rand -base64 32)\""
echo "MINIO_ROOT_PASSWORD=\"$(openssl rand -base64 32)\""
echo "REDIS_PASSWORD=\"$(openssl rand -base64 32)\""
echo ""

echo "--- Backend Secrets (base64) ---"
echo "JWT_SECRET=\"$(openssl rand -base64 32)\""
echo "SESSION_SECRET=\"$(openssl rand -base64 32)\""
echo ""

echo "================================================"
echo "✅ Secrets generated successfully!"
echo ""
echo "⚠️  IMPORTANT: Save these secrets securely!"
echo "⚠️  Never commit them to Git!"
echo ""
echo "Next steps:"
echo "1. Add each secret to GitHub: Settings → Secrets and variables → Actions"
echo "2. Configure deployment secrets (SSH_PRIVATE_KEY, SERVER_HOST, etc.)"
echo "3. Set production URLs (VITE_API_URL, VITE_DOCUSEAL_URL, etc.)"
echo "4. See GITHUB_SECRETS_SETUP.md for complete instructions"
echo "================================================"
