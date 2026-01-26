#!/bin/bash
set -e

echo "🚀 [Moodle] Démarrage de Moodle avec Nginx + PHP-FPM..."

# Attendre que la base de données soit prête
echo "⏳ [Moodle] Attente de la base de données..."
until php -r "new mysqli('${MOODLE_DB_HOST}', '${MOODLE_DB_USER}', '${MOODLE_DB_PASSWORD}');" 2>/dev/null; do
    echo "   Base de données non prête, attente..."
    sleep 2
done
echo "✅ [Moodle] Base de données disponible !"

# Vérifier si Moodle est déjà installé
if [ ! -f "/var/www/html/config.php" ]; then
    echo "🔧 [Moodle] Première installation, configuration en cours..."

    # Installer Moodle via CLI
    php /var/www/html/admin/cli/install.php \
        --lang=fr \
        --wwwroot="${MOODLE_URL}" \
        --dataroot=/var/moodledata \
        --dbtype="${MOODLE_DB_TYPE}" \
        --dbhost="${MOODLE_DB_HOST}" \
        --dbname="${MOODLE_DB_NAME}" \
        --dbuser="${MOODLE_DB_USER}" \
        --dbpass="${MOODLE_DB_PASSWORD}" \
        --fullname="Epitech Africa - Tests d'Admission" \
        --shortname="Epitech Tests" \
        --adminuser="${MOODLE_ADMIN:-admin}" \
        --adminpass="${MOODLE_ADMIN_PASSWORD:-Admin123!}" \
        --adminemail="${MOODLE_ADMIN_EMAIL:-admin@epitech.ci}" \
        --agree-license \
        --non-interactive

    # Ajouter sslproxy uniquement si l'URL est en HTTPS
    if [[ "${MOODLE_URL}" == https://* ]]; then
        echo "\$CFG->sslproxy = true;" >> /var/www/html/config.php
        echo "✅ [Moodle] sslproxy activé pour HTTPS"
    fi

    echo "✅ [Moodle] Installation terminée !"
else
    echo "ℹ️  [Moodle] Moodle déjà installé, démarrage..."
fi

# Fix des permissions
chown -R www-data:www-data /var/www/html /var/moodledata

echo "🌐 [Moodle] Démarrage de PHP-FPM et Nginx..."

# Lancer PHP-FPM en arrière-plan
php-fpm &

# Lancer Nginx en premier plan
exec nginx -g 'daemon off;'
