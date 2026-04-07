#!/bin/bash
# Generate and optionally push all production secrets for Zeno platform
#
# Usage:
#   .github/scripts/generate-secrets.sh          # Print secrets only
#   .github/scripts/generate-secrets.sh --push   # Print + set as GitHub secrets via gh CLI

set -e

PUSH=false
[[ "$1" == "--push" ]] && PUSH=true

# ── Generators ──
hex32() { openssl rand -hex 32; }
hex64() { openssl rand -hex 64; }
alnum() { openssl rand -base64 48 | tr -dc 'a-zA-Z0-9' | head -c "$1"; }

# ── Generate ──
JWT_SECRET=$(hex32)
SESSION_SECRET=$(hex32)
MONGO_ROOT_PASSWORD=$(alnum 24)
REDIS_PASSWORD=$(alnum 24)
MINIO_ACCESS_KEY=$(alnum 20)
MINIO_SECRET_KEY=$(alnum 40)
DOCUSEAL_SECRET_KEY=$(hex64)
DOCUSEAL_ADMIN_PASSWORD=$(alnum 16)

MONGODB_URI="mongodb://admin:${MONGO_ROOT_PASSWORD}@mongodb:27017/epitech_school?authSource=admin"

# ── Secrets map (name=value) ──
declare -a SECRETS=(
  "JWT_SECRET=${JWT_SECRET}"
  "JWT_EXPIRES_IN=7d"
  "SESSION_SECRET=${SESSION_SECRET}"
  "MONGO_ROOT_PASSWORD=${MONGO_ROOT_PASSWORD}"
  "MONGODB_URI=${MONGODB_URI}"
  "REDIS_PASSWORD=${REDIS_PASSWORD}"
  "MINIO_ACCESS_KEY=${MINIO_ACCESS_KEY}"
  "MINIO_SECRET_KEY=${MINIO_SECRET_KEY}"
  "DOCUSEAL_SECRET_KEY=${DOCUSEAL_SECRET_KEY}"
  "DOCUSEAL_ADMIN_PASSWORD=${DOCUSEAL_ADMIN_PASSWORD}"
)

# ── Print ──
echo "# ═══════════════════════════════════════════════════════"
echo "#  ZENO — Production Secrets (generated $(date +%Y-%m-%d))"
echo "# ═══════════════════════════════════════════════════════"
echo ""
for entry in "${SECRETS[@]}"; do
  echo "$entry"
done

# ── Push to GitHub ──
if $PUSH; then
  echo ""
  echo "# ═══════════════════════════════════════════════════════"
  echo "#  Pushing to GitHub Secrets..."
  echo "# ═══════════════════════════════════════════════════════"

  if ! command -v gh &>/dev/null; then
    echo "ERROR: gh CLI not found. Install it: https://cli.github.com"
    exit 1
  fi

  for entry in "${SECRETS[@]}"; do
    name="${entry%%=*}"
    value="${entry#*=}"
    gh secret set "$name" --body "$value"
    echo "  ✓ $name"
  done

  echo ""
  echo "✅ All secrets pushed to GitHub."
else
  echo ""
  echo "# Run with --push to set these as GitHub secrets:"
  echo "#   .github/scripts/generate-secrets.sh --push"
fi
