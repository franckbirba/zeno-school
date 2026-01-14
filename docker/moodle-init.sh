#!/bin/bash
# Script d'initialisation automatique de Moodle
# Configure les web services et génère le token API automatiquement

set -e

echo "🚀 [Moodle Init] Démarrage de l'initialisation automatique..."

# Attendre que Moodle soit prêt
echo "⏳ [Moodle Init] Attente de la disponibilité de Moodle..."
until curl -f http://moodle/login/index.php > /dev/null 2>&1; do
  echo "   Moodle n'est pas encore prêt, attente 5s..."
  sleep 5
done

echo "✅ [Moodle Init] Moodle est disponible !"

# Variables
MOODLE_PATH="/var/www/html"
ADMIN_USER="admin"
SERVICE_NAME="epitech_admissions_api"
SERVICE_SHORTNAME="epitech_api"

# Vérifier si le token existe déjà
TOKEN_FILE="/var/moodledata/epitech_api_token.txt"

if [ -f "$TOKEN_FILE" ]; then
  echo "ℹ️  [Moodle Init] Token déjà généré, chargement..."
  TOKEN=$(cat "$TOKEN_FILE")
  echo "✅ [Moodle Init] Token récupéré : ${TOKEN:0:20}..."
  echo "MOODLE_TOKEN=$TOKEN"
  exit 0
fi

echo "🔧 [Moodle Init] Première initialisation, configuration en cours..."

# 1. Activer les web services
echo "📡 [Moodle Init] Activation des web services..."
php ${MOODLE_PATH}/admin/cli/cfg.php --name=enablewebservices --set=1

# 2. Activer le protocole REST
echo "🔌 [Moodle Init] Activation du protocole REST..."
php ${MOODLE_PATH}/admin/cli/cfg.php --name=webserviceprotocols --set=rest

# 3. Créer le service web
echo "🛠️  [Moodle Init] Création du service API..."

# Utiliser l'API PHP de Moodle directement
php << 'EOPHP'
<?php
define('CLI_SCRIPT', true);
require('/var/www/html/config.php');
require_once($CFG->libdir.'/adminlib.php');
require_once($CFG->dirroot.'/webservice/lib.php');

// Créer le service
$webservicemanager = new webservice();

// Vérifier si le service existe déjà (utiliser DB direct, pas de méthode get_external_services())
$service = $DB->get_record('external_services', array('shortname' => 'epitech_api'));

if (empty($service)) {
    echo "Création du service...\n";

    $serviceobj = new stdClass();
    $serviceobj->name = 'Epitech Admissions API';
    $serviceobj->enabled = 1;
    $serviceobj->requiredcapability = '';
    $serviceobj->restrictedusers = 1;
    $serviceobj->component = 'webservice';
    $serviceobj->timecreated = time();
    $serviceobj->timemodified = time();
    $serviceobj->shortname = 'epitech_api';
    $serviceobj->downloadfiles = 0;
    $serviceobj->uploadfiles = 0;

    $serviceid = $webservicemanager->add_external_service($serviceobj);
    echo "✅ Service créé avec ID: $serviceid\n";
} else {
    $serviceid = $service->id;
    echo "ℹ️  Service existe déjà avec ID: $serviceid\n";
}

// Ajouter les fonctions au service
$functions = array(
    'core_webservice_get_site_info',
    'core_user_create_users',
    'core_user_get_users',
    'core_user_get_users_by_field',
    'mod_quiz_get_quizzes_by_courses',
    'mod_quiz_get_user_attempts',
    'mod_quiz_get_attempt_summary',
    'mod_quiz_get_attempt_data',
    'mod_quiz_get_quiz_feedback_for_grade',
    'core_course_get_courses',
    'core_enrol_get_enrolled_users',
);

foreach ($functions as $functionname) {
    // Vérifier si la fonction existe déjà
    $existing = $DB->get_record('external_services_functions', array(
        'externalserviceid' => $serviceid,
        'functionname' => $functionname
    ));

    if (!$existing) {
        $servicefunction = new stdClass();
        $servicefunction->externalserviceid = $serviceid;
        $servicefunction->functionname = $functionname;
        $DB->insert_record('external_services_functions', $servicefunction);
        echo "  ➕ Fonction ajoutée: $functionname\n";
    }
}

echo "✅ Fonctions configurées\n";
?>
EOPHP

# 4. Générer le token pour l'utilisateur admin
echo "🔑 [Moodle Init] Génération du token API..."

TOKEN=$(php << 'EOPHP'
<?php
define('CLI_SCRIPT', true);
require('/var/www/html/config.php');
require_once($CFG->libdir.'/adminlib.php');
require_once($CFG->dirroot.'/webservice/lib.php');

// Récupérer l'utilisateur admin
$admin = $DB->get_record('user', array('username' => 'admin'));

if (!$admin) {
    echo "ERROR: Admin user not found\n";
    exit(1);
}

// Récupérer le service
$service = $DB->get_record('external_services', array('shortname' => 'epitech_api'));

if (!$service) {
    echo "ERROR: Service not found\n";
    exit(1);
}

// Vérifier si un token existe déjà
$existingtoken = $DB->get_record('external_tokens', array(
    'userid' => $admin->id,
    'externalserviceid' => $service->id,
    'tokentype' => EXTERNAL_TOKEN_PERMANENT
));

if ($existingtoken) {
    echo $existingtoken->token;
} else {
    // Créer un nouveau token
    $token = new stdClass();
    $token->token = md5(uniqid(rand(), 1));
    $token->userid = $admin->id;
    $token->tokentype = EXTERNAL_TOKEN_PERMANENT;
    $token->contextid = context_system::instance()->id;
    $token->creatorid = $admin->id;
    $token->timecreated = time();
    $token->externalserviceid = $service->id;

    $DB->insert_record('external_tokens', $token);
    echo $token->token;
}
?>
EOPHP
)

if [ -z "$TOKEN" ]; then
  echo "❌ [Moodle Init] Erreur lors de la génération du token"
  exit 1
fi

# Sauvegarder le token
echo "$TOKEN" > "$TOKEN_FILE"
chmod 600 "$TOKEN_FILE"

echo "✅ [Moodle Init] Token généré avec succès !"
echo "📋 [Moodle Init] Token : ${TOKEN:0:20}..."

# 5. Créer le cours "Tests d'Admission" automatiquement
echo "📚 [Moodle Init] Création du cours Tests d'Admission..."

php << 'EOPHP'
<?php
define('CLI_SCRIPT', true);
require('/var/www/html/config.php');
require_once($CFG->dirroot.'/course/lib.php');

// Vérifier si le cours existe
$course = $DB->get_record('course', array('shortname' => 'ADMISSION_TESTS'));

if (!$course) {
    echo "Création du cours...\n";

    $coursedata = new stdClass();
    $coursedata->fullname = 'Tests d\'Admission Epitech';
    $coursedata->shortname = 'ADMISSION_TESTS';
    $coursedata->category = 1; // Miscellaneous
    $coursedata->visible = 1;
    $coursedata->startdate = time();
    $coursedata->summary = 'Tests d\'admission pour les candidats Epitech Africa';
    $coursedata->summaryformat = FORMAT_HTML;

    $course = create_course($coursedata);
    echo "✅ Cours créé avec ID: {$course->id}\n";
} else {
    echo "ℹ️  Cours existe déjà avec ID: {$course->id}\n";
}

// Enregistrer l'ID du cours dans un fichier
file_put_contents('/var/moodledata/course_id.txt', $course->id);
?>
EOPHP

COURSE_ID=$(cat /var/moodledata/course_id.txt)
echo "✅ [Moodle Init] Cours ID : $COURSE_ID"

echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║  🎉 Moodle initialisé avec succès !                       ║"
echo "╠════════════════════════════════════════════════════════════╣"
echo "║  Token API : ${TOKEN:0:40}...     ║"
echo "║  Cours ID  : $COURSE_ID                                        ║"
echo "║                                                            ║"
echo "║  📝 Prochaines étapes :                                    ║"
echo "║  1. Créer les quiz manuellement dans Moodle              ║"
echo "║  2. Noter les IDs des quiz                                ║"
echo "║  3. Configurer dans Settings > Intégrations               ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Exporter le token pour Docker
echo "MOODLE_TOKEN=$TOKEN" > /var/moodledata/moodle_token.env

echo "✅ [Moodle Init] Configuration sauvegardée dans /var/moodledata/"
echo "✅ [Moodle Init] Initialisation terminée !"
