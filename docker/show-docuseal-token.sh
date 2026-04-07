#!/bin/bash
# Script helper pour afficher le token DocuSeal généré automatiquement

echo "═══════════════════════════════════════════════════════════════"
echo " 🔑 Token DocuSeal API - Configuration automatique"
echo "═══════════════════════════════════════════════════════════════"
echo ""

TOKEN_FILE="./docuseal_data/epitech_docuseal_token.txt"

if [ ! -f "$TOKEN_FILE" ]; then
  echo "❌ Token non trouvé !"
  echo ""
  echo "Le token n'a pas encore été généré. Cela peut arriver si :"
  echo "  1. C'est la première fois que vous lancez la stack"
  echo "  2. L'initialisation de DocuSeal est encore en cours"
  echo "  3. Le conteneur docuseal-init a échoué"
  echo ""
  echo "Vérifiez les logs du conteneur docuseal-init :"
  echo "  docker logs epitech-docuseal-init"
  echo ""
  exit 1
fi

TOKEN=$(cat "$TOKEN_FILE")

echo "✅ Configuration DocuSeal générée automatiquement !"
echo ""
echo "┌─────────────────────────────────────────────────────────────┐"
echo "│  Token API DocuSeal                                         │"
echo "├─────────────────────────────────────────────────────────────┤"
echo "│  $TOKEN"
echo "└─────────────────────────────────────────────────────────────┘"
echo ""

# Afficher les credentials admin
ADMIN_EMAIL="${DOCUSEAL_ADMIN_EMAIL:-admin@epitech.ci}"
ADMIN_PASSWORD="${DOCUSEAL_ADMIN_PASSWORD:-Admin123!}"

echo "┌─────────────────────────────────────────────────────────────┐"
echo "│  Compte Administrateur DocuSeal                             │"
echo "├─────────────────────────────────────────────────────────────┤"
echo "│  Email    : $ADMIN_EMAIL"
echo "│  Password : $ADMIN_PASSWORD"
echo "│  URL      : http://localhost:3000"
echo "└─────────────────────────────────────────────────────────────┘"
echo ""

echo "📋 Prochaines étapes :"
echo ""
echo "1. ✅ DocuSeal API : Configuré automatiquement"
echo "2. ✅ Token généré  : Copier ci-dessus"
echo "3. ✅ Compte admin  : Créé automatiquement"
echo "4. Configurez l'application :"
echo "   - Ouvrez : http://localhost:8081"
echo "   - Allez dans Settings > Intégrations"
echo "   - Collez le token API ci-dessus"
echo "   - Testez la connexion ✅"
echo ""
echo "5. Créez vos templates de documents :"
echo "   - Connectez-vous : http://localhost:3000"
echo "   - Email: $ADMIN_EMAIL"
echo "   - Password: $ADMIN_PASSWORD"
echo "   - Créez vos templates pour :"
echo "     • Contrats d'inscription"
echo "     • Conventions de stage"
echo "     • Certificats de scolarité"
echo "     • Attestations diverses"
echo ""
echo "═══════════════════════════════════════════════════════════════"
echo ""
