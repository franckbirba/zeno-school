#!/bin/bash
# Script helper pour afficher le token Moodle généré automatiquement

echo "═══════════════════════════════════════════════════════════════"
echo " 🔑 Token Moodle API - Configuration automatique"
echo "═══════════════════════════════════════════════════════════════"
echo ""

TOKEN_FILE="./moodle_moodledata/epitech_api_token.txt"
COURSE_FILE="./moodle_moodledata/course_id.txt"

if [ ! -f "$TOKEN_FILE" ]; then
  echo "❌ Token non trouvé !"
  echo ""
  echo "Le token n'a pas encore été généré. Cela peut arriver si :"
  echo "  1. C'est la première fois que vous lancez la stack"
  echo "  2. L'initialisation de Moodle est encore en cours"
  echo "  3. Le conteneur moodle-init a échoué"
  echo ""
  echo "Vérifiez les logs du conteneur moodle-init :"
  echo "  docker logs epitech-moodle-init"
  echo ""
  exit 1
fi

TOKEN=$(cat "$TOKEN_FILE")
COURSE_ID=""

if [ -f "$COURSE_FILE" ]; then
  COURSE_ID=$(cat "$COURSE_FILE")
fi

echo "✅ Configuration Moodle générée automatiquement !"
echo ""
echo "┌─────────────────────────────────────────────────────────────┐"
echo "│  Token API Moodle                                           │"
echo "├─────────────────────────────────────────────────────────────┤"
echo "│  $TOKEN"
echo "└─────────────────────────────────────────────────────────────┘"
echo ""

if [ -n "$COURSE_ID" ]; then
  echo "┌─────────────────────────────────────────────────────────────┐"
  echo "│  Cours \"Tests d'Admission\" créé                              │"
  echo "├─────────────────────────────────────────────────────────────┤"
  echo "│  ID du cours : $COURSE_ID"
  echo "│  Accès       : http://localhost:8080/course/view.php?id=$COURSE_ID"
  echo "└─────────────────────────────────────────────────────────────┘"
  echo ""
fi

echo "📋 Prochaines étapes :"
echo ""
echo "1. ✅ Web Services : Activés automatiquement"
echo "2. ✅ Service API   : Créé automatiquement"
echo "3. ✅ Token généré  : Copier ci-dessus"
echo "4. ⚠️  Créer les quiz dans Moodle :"
echo "   - Connectez-vous : http://localhost:8080"
echo "   - Username: admin / Password: Admin123!"
echo "   - Allez dans le cours \"Tests d'Admission\""
echo "   - Créez 2 quiz :"
echo "     • Test d'Anglais (30 questions, 30 min)"
echo "     • Test Technique (40 questions, 60 min)"
echo "   - Notez les IDs des quiz"
echo ""
echo "5. Configurez l'application :"
echo "   - Ouvrez : http://localhost:8081"
echo "   - Allez dans Settings > Intégrations"
echo "   - Collez le token API ci-dessus"
echo "   - Entrez les IDs des quiz"
echo "   - Testez la connexion ✅"
echo ""
echo "═══════════════════════════════════════════════════════════════"
echo ""
