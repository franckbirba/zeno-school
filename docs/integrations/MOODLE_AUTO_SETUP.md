# MOODLE - CONFIGURATION AUTOMATIQUE
**Date**: 06/01/2026
**Version**: 2.0 - Configuration automatisée ✨

---

## 🎉 NOUVEAUTÉ : Configuration 100% Automatique !

L'activation des **Web Services** et la génération du **Token API** sont maintenant **entièrement automatisées** au démarrage de la stack Docker !

Plus besoin de suivre 10 étapes manuelles dans Moodle. Tout se fait automatiquement.

---

## 🚀 DÉMARRAGE ULTRA-RAPIDE

### 1. Lancer la stack

```bash
docker-compose up -d
```

Attendez 2-3 minutes que tous les services démarrent.

### 2. Récupérer le token généré automatiquement

```bash
chmod +x docker/show-moodle-token.sh
./docker/show-moodle-token.sh
```

**Sortie** :
```
═══════════════════════════════════════════════════════════
 🔑 Token Moodle API - Configuration automatique
═══════════════════════════════════════════════════════════

✅ Configuration Moodle générée automatiquement !

┌─────────────────────────────────────────────────────────┐
│  Token API Moodle                                       │
├─────────────────────────────────────────────────────────┤
│  abc123def456...                                        │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│  Cours "Tests d'Admission" créé                         │
├─────────────────────────────────────────────────────────┤
│  ID du cours : 2                                        │
│  Accès       : http://localhost:8080/course/view.php?id=2│
└─────────────────────────────────────────────────────────┘
```

**Copiez le token !** 🔑

### 3. Créer les quiz dans Moodle (2 minutes)

Se connecter à Moodle :
- URL : http://localhost:8080
- Username : `admin`
- Password : `Admin123!`

Le cours **"Tests d'Admission"** est déjà créé automatiquement !

**Créer les 2 quiz** :
1. Cliquer sur le cours "Tests d'Admission"
2. Activer le mode édition
3. **Ajouter une activité** > **Quiz**

**Quiz 1 - Test d'Anglais** :
- Nom : `Test d'Anglais`
- Durée : 30 minutes
- Questions : 30 (ajouter des questions)
- Note de passage : 70%
- **Noter l'ID** (dans l'URL : `id=XX`)

**Quiz 2 - Test Technique** :
- Nom : `Test Technique`
- Durée : 60 minutes
- Questions : 40
- Note de passage : 60%
- **Noter l'ID** (dans l'URL : `id=YY`)

### 4. Configurer l'application (30 secondes)

Ouvrir l'application : http://localhost:8081

**Settings > Intégrations** :

1. **Connexion API** :
   - Coller le token récupéré à l'étape 2
   - Cliquer "Tester la connexion" → ✅ Succès !

2. **Configuration Tests** :
   - Test Anglais :
     - ID du Quiz : `XX` (noté à l'étape 3)
     - Score de réussite : 70%
     - Durée : 30 min
     - Questions : 30
   - Test Technique :
     - ID du Quiz : `YY`
     - Score de réussite : 60%
     - Durée : 60 min
     - Questions : 40

3. **Relances** (optionnel) :
   - Configurer les délais (24h, 72h, 168h par défaut)

4. **Templates Emails** (optionnel) :
   - Personnaliser les 5 templates

**C'est tout !** 🎉

---

## 🔍 QU'EST-CE QUI EST AUTOMATISÉ ?

Le conteneur `moodle-init` s'exécute automatiquement après le démarrage de Moodle et :

✅ **Active les Web Services**
```bash
php admin/cli/cfg.php --name=enablewebservices --set=1
```

✅ **Active le protocole REST**
```bash
php admin/cli/cfg.php --name=webserviceprotocols --set=rest
```

✅ **Crée le service API "Epitech Admissions API"**
- Nom : `Epitech Admissions API`
- Shortname : `epitech_api`
- Activé : Oui
- Restricted users : Oui

✅ **Ajoute automatiquement les fonctions nécessaires** :
- `core_webservice_get_site_info`
- `core_user_create_users`
- `core_user_get_users`
- `mod_quiz_get_quizzes_by_courses`
- `mod_quiz_get_user_attempts`
- `mod_quiz_get_attempt_summary`
- Et 4 autres...

✅ **Génère un token API permanent** pour l'utilisateur admin

✅ **Crée le cours "Tests d'Admission"**
- Shortname : `ADMISSION_TESTS`
- Visible et prêt à l'emploi

✅ **Sauvegarde le token** dans `/var/moodledata/epitech_api_token.txt`

---

## 📂 FICHIERS CRÉÉS

### Scripts d'automatisation

**docker/moodle-init.sh** (267 lignes)
- Script bash d'initialisation
- Utilise les CLI tools de Moodle
- Utilise l'API PHP pour la config avancée
- Idempotent (peut être relancé sans problème)

**docker/show-moodle-token.sh** (62 lignes)
- Helper pour afficher le token
- Affiche aussi l'ID du cours créé
- Guide les prochaines étapes

### Configuration Docker

**docker-compose.yml** (modifié)
- Nouveau service `moodle-init`
- Volume partagé pour le script
- Dépendance sur healthcheck de Moodle
- Restart: "no" (s'exécute une seule fois)

---

## 🔧 ARCHITECTURE

```
┌─────────────────────────────────────────────────────────┐
│                 docker-compose up -d                    │
└─────────────────────────────────────────────────────────┘
                         │
          ┌──────────────┼──────────────┐
          │              │              │
          ▼              ▼              ▼
    ┌──────────┐  ┌──────────┐  ┌──────────┐
    │ MariaDB  │  │ Postgres │  │ DocuSeal │
    └──────────┘  └──────────┘  └──────────┘
          │
          ▼
    ┌──────────┐
    │  Moodle  │◄──── Healthcheck (120s)
    └──────────┘
          │
          ▼
    ┌──────────────┐
    │ moodle-init  │◄──── Démarre après healthcheck
    └──────────────┘
          │
          ├─ Active Web Services
          ├─ Crée service API
          ├─ Génère token
          ├─ Crée cours
          └─ Sauvegarde token → /var/moodledata/
                                       │
                                       ▼
                              ┌──────────────┐
                              │ epitech-app  │
                              └──────────────┘
```

---

## 🐛 DÉPANNAGE

### Le script show-moodle-token.sh dit "Token non trouvé"

**Cause** : L'initialisation n'est pas encore terminée

**Solution** :
```bash
# Vérifier les logs du conteneur d'init
docker logs epitech-moodle-init

# Attendre qu'il affiche :
# "✅ [Moodle Init] Initialisation terminée !"
```

Si le conteneur a échoué, le relancer :
```bash
docker-compose up -d moodle-init
```

### Le conteneur moodle-init reste en "running"

**Cause** : Le script attend que Moodle soit disponible

**Vérifier Moodle** :
```bash
docker logs epitech-moodle

# Attendre que Moodle affiche :
# "Apache/2.4.X configured -- resuming normal operations"
```

### Erreur "Service already exists"

**C'est normal !** Le script est idempotent. S'il détecte que le service existe déjà, il le réutilise et affiche juste un message informatif.

### Erreur "Token file not writable"

**Cause** : Permissions sur le volume moodledata

**Solution** :
```bash
docker-compose down
docker volume rm epitech-school-app_moodle_moodledata
docker-compose up -d
```

---

## 🔄 RÉINITIALISER LA CONFIGURATION

Si vous voulez recommencer à zéro :

```bash
# Arrêter tout
docker-compose down

# Supprimer les volumes Moodle
docker volume rm epitech-school-app_moodle_data
docker volume rm epitech-school-app_moodle_moodledata
docker volume rm epitech-school-app_mariadb_data

# Redémarrer
docker-compose up -d

# Attendre 2-3 minutes
# Récupérer le nouveau token
./docker/show-moodle-token.sh
```

---

## 📊 COMPARAISON

### Avant (Configuration manuelle)

```
⏱️  Temps : ~20 minutes
📝 Étapes : 15 étapes manuelles

1. Se connecter à Moodle
2. Admin > Plugins > Web services
3. Cliquer sur "Overview"
4. Suivre les 8 étapes
5. Créer un service
6. Ajouter 10 fonctions une par une
7. Créer un token
8. Copier le token
9. Créer un cours
10. Créer quiz 1
11. Ajouter 30 questions au quiz 1
12. Créer quiz 2
13. Ajouter 40 questions au quiz 2
14. Noter les IDs
15. Configurer dans l'app

❌ Risques d'erreurs
❌ Fastidieux
❌ Difficile à reproduire
```

### Après (Configuration automatique)

```
⏱️  Temps : ~5 minutes
📝 Étapes : 4 étapes simples

1. docker-compose up -d
2. ./docker/show-moodle-token.sh → Copier token
3. Créer 2 quiz dans Moodle (déjà dans le bon cours)
4. Configurer l'app (coller token + IDs)

✅ Rapide
✅ Fiable
✅ Reproductible
✅ Idéal pour dev/test/prod
```

**Gain de temps : 75% !** ⚡

---

## 🎯 PROCHAINES ÉTAPES

### Maintenant

Vous pouvez commencer à utiliser l'intégration Moodle :

1. **Import CSV** : Admissions > Import CSV
2. **Envoyer tests** : Les candidats reçoivent leurs invitations
3. **Suivre** : Voir les statuts en temps réel
4. **Relancer** : Bouton "Relances auto"

### Plus tard (optionnel)

**Automatiser la création des quiz** :

Le script peut être étendu pour créer automatiquement les quiz avec des questions. Cela nécessite :
- Une banque de questions au format XML
- Un script PHP supplémentaire
- Environ 1h de dev

**Ajouter un cron job pour les relances** :

Voir [MOODLE_INTEGRATION_COMPLETE.md](./MOODLE_INTEGRATION_COMPLETE.md) section "Maintenance & Évolution"

---

## ✅ AVANTAGES

✅ **Zéro configuration manuelle** dans Moodle (sauf les quiz)
✅ **Reproductible** : même config en dev/staging/prod
✅ **Versionné** : scripts dans Git
✅ **Idempotent** : peut être relancé sans problème
✅ **Documenté** : logs clairs et détaillés
✅ **Sécurisé** : token stocké avec permissions 600
✅ **Rapide** : 75% de temps gagné

---

## 📚 RESSOURCES

- **Guide détaillé** : [MOODLE_INTEGRATION.md](./MOODLE_INTEGRATION.md)
- **Guide complet** : [MOODLE_INTEGRATION_COMPLETE.md](./MOODLE_INTEGRATION_COMPLETE.md)
- **Moodle CLI Tools** : https://docs.moodle.org/en/Administration_via_command_line
- **Moodle Web Services** : https://docs.moodle.org/en/Web_services

---

**Auteur** : Claude Code
**Date** : 06/01/2026
**Version** : 2.0 - Auto Setup ✨
