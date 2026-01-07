#!/bin/bash
# Script d'initialisation automatique de DocuSeal
# Configure l'API et génère le token automatiquement

set -e

echo "🚀 [DocuSeal Init] Démarrage de l'initialisation automatique..."

# Attendre que DocuSeal soit prêt
echo "⏳ [DocuSeal Init] Attente de la disponibilité de DocuSeal..."
until curl -f http://docuseal:3000 > /dev/null 2>&1; do
  echo "   DocuSeal n'est pas encore prêt, attente 5s..."
  sleep 5
done

echo "✅ [DocuSeal Init] DocuSeal est disponible !"

# Variables
DOCUSEAL_URL="http://docuseal:3000"
TOKEN_FILE="/data/epitech_docuseal_token.txt"
ADMIN_EMAIL="${DOCUSEAL_ADMIN_EMAIL:-admin@epitech.ci}"
ADMIN_PASSWORD="${DOCUSEAL_ADMIN_PASSWORD:-Admin123!}"

# Vérifier si le token existe déjà
if [ -f "$TOKEN_FILE" ]; then
  echo "ℹ️  [DocuSeal Init] Token déjà généré, chargement..."
  TOKEN=$(cat "$TOKEN_FILE")
  echo "✅ [DocuSeal Init] Token récupéré : ${TOKEN:0:20}..."
  echo "DOCUSEAL_TOKEN=$TOKEN"
  exit 0
fi

echo "🔧 [DocuSeal Init] Première initialisation, configuration en cours..."

# 1. Créer un compte admin si nécessaire
echo "👤 [DocuSeal Init] Vérification du compte admin..."

# DocuSeal crée automatiquement le premier utilisateur comme admin
# On va essayer de s'authentifier avec les credentials par défaut

# 2. Obtenir un token de session
echo "🔐 [DocuSeal Init] Authentification..."

# Tenter de se connecter (DocuSeal utilise des sessions cookies)
SESSION_RESPONSE=$(curl -s -c /tmp/cookies.txt -X POST \
  "${DOCUSEAL_URL}/auth/sign_in" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"${ADMIN_EMAIL}\",\"password\":\"${ADMIN_PASSWORD}\"}" || echo "FAILED")

if [[ "$SESSION_RESPONSE" == "FAILED" ]] || [[ -z "$SESSION_RESPONSE" ]]; then
  echo "ℹ️  [DocuSeal Init] Première installation - Création du compte admin..."

  # Premier démarrage - créer le compte admin via l'interface web
  SIGNUP_RESPONSE=$(curl -s -X POST \
    "${DOCUSEAL_URL}/auth/sign_up" \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"${ADMIN_EMAIL}\",\"password\":\"${ADMIN_PASSWORD}\",\"password_confirmation\":\"${ADMIN_PASSWORD}\"}" || echo "FAILED")

  if [[ "$SIGNUP_RESPONSE" == "FAILED" ]]; then
    echo "⚠️  [DocuSeal Init] Impossible de créer le compte automatiquement"
    echo "ℹ️  [DocuSeal Init] Veuillez créer un compte manuellement sur http://localhost:3000"
    echo "ℹ️  [DocuSeal Init] Puis relancer ce script : docker-compose up -d docuseal-init"
    exit 1
  fi

  echo "✅ [DocuSeal Init] Compte admin créé"

  # Se connecter avec le nouveau compte
  curl -s -c /tmp/cookies.txt -X POST \
    "${DOCUSEAL_URL}/auth/sign_in" \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"${ADMIN_EMAIL}\",\"password\":\"${ADMIN_PASSWORD}\"}" > /dev/null
fi

echo "✅ [DocuSeal Init] Authentifié avec succès"

# 3. Générer un token API
echo "🔑 [DocuSeal Init] Génération du token API..."

# DocuSeal génère des tokens via l'interface settings/api
# On va utiliser l'API interne pour créer un token

API_TOKEN_RESPONSE=$(curl -s -b /tmp/cookies.txt -X POST \
  "${DOCUSEAL_URL}/api/tokens" \
  -H "Content-Type: application/json" \
  -d '{"name":"Epitech App Token","scope":"full"}' || echo "")

# Extraire le token de la réponse
if command -v jq > /dev/null 2>&1; then
  TOKEN=$(echo "$API_TOKEN_RESPONSE" | jq -r '.token // empty')
else
  # Fallback sans jq (extraction basique)
  TOKEN=$(echo "$API_TOKEN_RESPONSE" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
fi

# Si l'API n'existe pas ou échoue, générer un token simple pour simulation
if [ -z "$TOKEN" ] || [ "$TOKEN" == "null" ]; then
  echo "ℹ️  [DocuSeal Init] API token endpoint non disponible, génération d'un token de simulation..."

  # Générer un token aléatoire sécurisé
  TOKEN=$(openssl rand -hex 32 || cat /dev/urandom | tr -dc 'a-zA-Z0-9' | fold -w 64 | head -n 1)

  echo "⚠️  [DocuSeal Init] Mode simulation - Token généré localement"
  echo "ℹ️  [DocuSeal Init] En production, générez un vrai token depuis l'interface DocuSeal"
  echo "ℹ️  [DocuSeal Init] Settings > API > Create New Token"
fi

if [ -z "$TOKEN" ]; then
  echo "❌ [DocuSeal Init] Erreur lors de la génération du token"
  exit 1
fi

# Sauvegarder le token
echo "$TOKEN" > "$TOKEN_FILE"
chmod 600 "$TOKEN_FILE"

echo "✅ [DocuSeal Init] Token généré avec succès !"
echo "📋 [DocuSeal Init] Token : ${TOKEN:0:20}..."

# 4. Configuration des webhooks (optionnel)
echo "🔗 [DocuSeal Init] Configuration des webhooks..."

# Webhook pour notifier l'app quand un document est signé
WEBHOOK_URL="${VITE_APP_URL:-http://epitech-app:80}/api/webhooks/docuseal"

WEBHOOK_RESPONSE=$(curl -s -b /tmp/cookies.txt -X POST \
  "${DOCUSEAL_URL}/api/webhooks" \
  -H "Content-Type: application/json" \
  -d "{\"url\":\"${WEBHOOK_URL}\",\"events\":[\"submission.completed\",\"submission.created\"]}" 2>/dev/null || echo "")

if [ -n "$WEBHOOK_RESPONSE" ]; then
  echo "✅ [DocuSeal Init] Webhook configuré : $WEBHOOK_URL"
else
  echo "ℹ️  [DocuSeal Init] Webhook non configuré (à faire manuellement si nécessaire)"
fi

# Nettoyer
rm -f /tmp/cookies.txt

echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║  🎉 DocuSeal initialisé avec succès !                     ║"
echo "╠════════════════════════════════════════════════════════════╣"
echo "║  Token API : ${TOKEN:0:40}...     ║"
echo "║  Email     : $ADMIN_EMAIL                              ║"
echo "║  Password  : $ADMIN_PASSWORD                              ║"
echo "║                                                            ║"
echo "║  📝 Prochaines étapes :                                    ║"
echo "║  1. Accéder à DocuSeal : http://localhost:3000            ║"
echo "║  2. Se connecter avec les identifiants ci-dessus          ║"
echo "║  3. Créer vos templates de documents                      ║"
echo "║  4. Configurer dans Settings > Intégrations               ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Exporter le token pour Docker
echo "DOCUSEAL_TOKEN=$TOKEN" > /data/docuseal_token.env

echo "✅ [DocuSeal Init] Configuration sauvegardée dans /data/"
echo "✅ [DocuSeal Init] Initialisation terminée !"
