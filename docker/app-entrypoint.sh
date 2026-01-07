#!/bin/bash
# Entrypoint pour l'application Epitech
# Charge automatiquement le token Moodle s'il existe

set -e

echo "🚀 [App] Démarrage de l'application Epitech..."

# Attendre que Moodle soit initialisé
TOKEN_FILE="/var/moodledata/epitech_api_token.txt"

if [ -f "$TOKEN_FILE" ]; then
  echo "✅ [App] Token Moodle trouvé, chargement..."
  export MOODLE_TOKEN=$(cat "$TOKEN_FILE")
  echo "📋 [App] Token chargé : ${MOODLE_TOKEN:0:20}..."
else
  echo "⚠️  [App] Token Moodle non trouvé (première initialisation en cours...)"
  echo "ℹ️  [App] Vous pourrez configurer Moodle plus tard dans Settings > Intégrations"
fi

# Lancer l'application
echo "🌐 [App] Démarrage du serveur Nginx..."
exec nginx -g 'daemon off;'
