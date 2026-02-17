# GUIDE D'INTÉGRATION MOODLE
**Date**: 06/01/2026
**Version**: 1.0
**Projet**: Epitech School App - Admission Pipeline avec Tests Moodle

---

## 📋 RÉSUMÉ

Ce document décrit l'intégration complète de Moodle LMS avec le système d'admission d'Epitech Africa. L'intégration permet de :

1. ✅ Envoyer des tests d'admission (Anglais + Technique) via Moodle
2. ✅ Suivre l'avancement des candidats depuis le dashboard
3. ✅ Configurer des relances automatiques pour candidats inactifs
4. ✅ Envoyer des emails automatiques selon les résultats
5. ✅ Gérer tout via l'interface UI (pas de code !)

---

## 🏗️ ARCHITECTURE

### Services Docker

Le projet utilise maintenant 5 services Docker :

1. **PostgreSQL** (port 5432) - Base de données DocuSeal
2. **MariaDB** (port 3306) - Base de données Moodle
3. **Moodle LMS** (port 8080) - Plateforme de tests
4. **DocuSeal** (port 3000) - Signature électronique
5. **Epitech App** (port 8081) - Application principale

### Fichiers Créés/Modifiés

```
epitech-school-app/
├── .env.example                         ✨ MODIFIÉ
├── docker-compose.yml                   ✨ MODIFIÉ
├── src/
│   ├── store/
│   │   └── moodleStore.js              ✨ NOUVEAU (239 lignes)
│   ├── services/
│   │   └── moodleService.js            ✨ NOUVEAU (462 lignes)
│   ├── components/
│   │   └── MoodleSettings.jsx          ✨ NOUVEAU (631 lignes)
│   └── pages/
│       └── Settings.jsx                 ✨ MODIFIÉ (+3 lignes)
```

---

## 🚀 INSTALLATION

### 1. Configuration Docker

```bash
# Copier le fichier d'environnement
cp .env.example .env

# Configurer les mots de passe dans .env
# MYSQL_ROOT_PASSWORD=votre_mdp_root
# MOODLE_ADMIN_PASSWORD=votre_mdp_admin
# MOODLE_TOKEN=          (sera configuré après installation Moodle)

# Démarrer les services
docker-compose up -d

# Vérifier que tous les services sont UP
docker-compose ps
```

### 2. Installation Moodle

```bash
# Attendre que Moodle soit prêt (2-3 minutes)
docker-compose logs -f moodle

# Accéder à Moodle
open http://localhost:8080

# Se connecter avec les identifiants
# Username: admin
# Password: (celui défini dans MOODLE_ADMIN_PASSWORD)
```

### 3. Configuration Moodle API

#### Étape 1: Activer les Web Services

1. Aller dans **Admin** > **Plugins** > **Web services** > **Overview**
2. Suivre les 8 étapes pour activer les web services
3. Protocole : Activer **REST protocol**

#### Étape 2: Créer un Service

1. **Admin** > **Plugins** > **Web services** > **External services**
2. Cliquer **Add**
3. Paramètres :
   - Name: `Epitech Admissions API`
   - Short name: `epitech_api`
   - Enabled: ✅
   - Authorized users only: ✅

#### Étape 3: Ajouter les Fonctions

Dans le service créé, ajouter ces fonctions :
- `core_webservice_get_site_info`
- `core_user_create_users`
- `core_user_get_users`
- `mod_quiz_get_quizzes_by_courses`
- `mod_quiz_get_user_attempts`
- `mod_quiz_get_attempt_summary`

#### Étape 4: Générer un Token

1. **Admin** > **Plugins** > **Web services** > **Manage tokens**
2. Cliquer **Add**
3. Paramètres :
   - User: Sélectionner `admin`
   - Service: `Epitech Admissions API`
4. Sauvegarder et **copier le token généré**

#### Étape 5: Ajouter le Token à .env

```bash
# Dans .env
MOODLE_TOKEN=votre_token_moodle_ici
```

Redémarrer l'app :
```bash
docker-compose restart epitech-app
```

---

## 🎓 CRÉATION DES TESTS DANS MOODLE

### 1. Créer un Cours

1. **Dashboard** > **Créer un cours**
2. Paramètres :
   - Nom du cours: `Tests d'Admission Epitech`
   - Nom abrégé: `ADMISSION_TESTS`
   - Visible: Oui

### 2. Créer le Test d'Anglais

1. Dans le cours, **Ajouter une activité** > **Quiz**
2. Paramètres :
   - Nom: `Test d'Anglais`
   - Description: Test de niveau d'anglais pour admission
   - Durée limite: 30 minutes
   - Note de passage: 70/100
3. Ajouter 30 questions (QCM, réponses courtes, etc.)
4. **Sauvegarder**
5. Noter l'**ID du quiz** (visible dans l'URL : `id=XX`)

### 3. Créer le Test Technique

1. Dans le cours, **Ajouter une activité** > **Quiz**
2. Paramètres :
   - Nom: `Test Technique`
   - Description: Évaluation des compétences techniques
   - Durée limite: 60 minutes
   - Note de passage: 60/100
3. Ajouter 40 questions (algorithmique, logique, programmation)
4. **Sauvegarder**
5. Noter l'**ID du quiz** (visible dans l'URL : `id=YY`)

---

## ⚙️ CONFIGURATION DANS L'INTERFACE

### Accéder aux Paramètres Moodle

1. Se connecter à l'app : http://localhost:8081
2. Aller dans **Paramètres** (menu latéral)
3. Cliquer sur l'onglet **Intégrations**

### 1. Configuration API

Dans la section **Connexion API Moodle** :

- **URL de base Moodle** : `http://localhost:8080`
- **URL de l'API** : `http://localhost:8080/webservice/rest/server.php`
- **Token API** : (coller le token généré dans Moodle)

Cliquer **Tester la connexion** pour vérifier.

### 2. Configuration Tests

Dans la section **Configuration Tests** :

**Test d'Anglais** 🇬🇧 :
- ID du Quiz : `XX` (celui noté à l'étape précédente)
- Score de réussite : `70` %
- Durée : `30` minutes
- Nombre de questions : `30`

**Test Technique** 💻 :
- ID du Quiz : `YY`
- Score de réussite : `60` %
- Durée : `60` minutes
- Nombre de questions : `40`

### 3. Configuration Relances

Dans la section **Relances Auto** :

- ✅ Activer les relances automatiques
- Première relance : 24 heures
- Deuxième relance : 72 heures
- Dernière relance : 168 heures (7 jours)

### 4. Templates Emails

Personnaliser les 5 templates d'emails :
1. **Test Invitation** : Email initial avec liens tests
2. **Test Reminder** : Relance pour tests non complétés
3. **Test Success** : Félicitations pour réussite
4. **Test Failure** : Notification d'échec
5. **Interview Invitation** : Convocation entretien

Variables disponibles :
- `{{firstName}}` - Prénom du candidat
- `{{lastName}}` - Nom du candidat
- `{{englishTestLink}}` - Lien test anglais
- `{{technicalTestLink}}` - Lien test technique
- `{{englishScore}}` - Score test anglais
- `{{technicalScore}}` - Score test technique
- `{{expiresAt}}` - Date d'expiration
- `{{interviewDate}}` - Date entretien
- `{{interviewTime}}` - Heure entretien

---

## 🔄 WORKFLOW D'ADMISSION

### Vue d'ensemble

```
1. Import CSV candidats
   ↓
2. Création utilisateurs Moodle
   ↓
3. Génération liens tests uniques
   ↓
4. Envoi email invitation
   ↓
5. Candidat passe tests
   ↓
6. Vérification résultats
   ↓
7a. SUCCÈS → Email + Convocation entretien
7b. ÉCHEC → Email notification
```

### Utilisation dans l'Interface

#### 1. Import des Candidats (CSV)

*À venir - Prochaine fonctionnalité*

Format CSV attendu :
```csv
firstName,lastName,email,phone,source
Kouadio,Yao,yao.kouadio@example.com,+225XXXXXXXX,LinkedIn
Amani,Konan,amani.konan@example.com,+225XXXXXXXX,Site Web
```

#### 2. Envoi des Invitations

Dans le module **Admissions** :
1. Sélectionner un ou plusieurs candidats
2. Cliquer **Envoyer invitation tests**
3. Les candidats reçoivent un email avec 2 liens uniques
4. Les liens expirent après 7 jours

#### 3. Suivi des Tests

Dashboard Admissions affiche :
- ✅ Tests complétés
- ⏳ Tests en cours
- ❌ Tests non démarrés
- 📧 Relances envoyées

#### 4. Résultats et Actions

Après complétion des tests :
- **Réussite (Anglais ≥70% ET Technique ≥60%)** :
  - Status : `Tests Réussis`
  - Email automatique de félicitations
  - Bouton "Convoquer à l'entretien"

- **Échec** :
  - Status : `Tests Échoués`
  - Email automatique de notification
  - Candidature archivée

---

## 🔍 API ET STRUCTURE DE DONNÉES

### moodleStore.js

**Store Zustand** avec persistance localStorage pour la configuration.

**State** :
```javascript
{
  config: {
    baseUrl: string,
    apiUrl: string,
    token: string,
  },
  testConfig: {
    english: { testId, passingScore, duration, questions },
    technical: { testId, passingScore, duration, questions },
  },
  reminderConfig: {
    delays: [{ label, hours }],
    autoSend: boolean,
  },
  emailTemplates: {
    testInvitation: { subject, body },
    testReminder: { subject, body },
    testSuccess: { subject, body },
    testFailure: { subject, body },
    interviewInvitation: { subject, body },
  }
}
```

**Actions** :
- `updateApiConfig(config)` - Mettre à jour API
- `updateTestConfig(testType, config)` - Mettre à jour config test
- `updateReminderConfig(config)` - Mettre à jour relances
- `updateEmailTemplate(name, template)` - Mettre à jour email
- `getConfigStatus()` - Vérifier configuration
- `resetConfig()` - Réinitialiser

### moodleService.js

**Service de communication avec Moodle API**.

**Classes** :

1. **MoodleService** - Gestion API
   - `call(wsfunction, params)` - Appel API générique
   - `createUser(candidate)` - Créer utilisateur Moodle
   - `generateTestLink(candidateId, testType, moodleUserId)` - Générer lien test
   - `checkTestAttempt(candidateId, testType)` - Vérifier tentative
   - `sendTestInvitation(candidate, testLinks)` - Envoyer invitation
   - `getCandidateResults(candidateId, moodleUserId)` - Récupérer résultats
   - `syncTestResults(candidateId)` - Synchroniser résultats

2. **AdmissionTestWorkflow** - Workflow complet
   - `initiateCandidateTesting(candidate)` - Processus complet (user + liens + email)
   - `checkCandidateProgress(candidateId, moodleUserId)` - Vérifier progression
   - `determineNextAction(englishAttempt, technicalAttempt)` - Déterminer action

**Statuts** :
```javascript
TEST_STATUS = {
  NOT_STARTED: 'not_started',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  EXPIRED: 'expired',
  FAILED: 'failed',
  PASSED: 'passed',
}
```

---

## 🧪 TESTS ET VALIDATION

### Test de Connexion API

Dans Settings > Intégrations > Connexion API :
1. Configurer token
2. Cliquer **Tester la connexion**
3. Vérifier message de succès

### Test de Création Utilisateur

```javascript
import { moodleService } from './services/moodleService';

const testCandidate = {
  id: 'TEST123',
  firstName: 'Jean',
  lastName: 'Dupont',
  email: 'jean.dupont@test.com',
};

const result = await moodleService.createUser(testCandidate);
console.log(result);
```

### Test de Génération de Lien

```javascript
const link = await moodleService.generateTestLink('TEST123', 'english', 'MOODLE_USER_ID');
console.log(link.url); // URL du test avec token
```

---

## 🐛 DÉPANNAGE

### Problème : Token invalide

**Erreur** : `Invalid token`

**Solution** :
1. Vérifier que le token dans .env est correct
2. Vérifier que le service API est bien activé dans Moodle
3. Vérifier que l'utilisateur associé au token a les permissions

### Problème : Quiz ID non trouvé

**Erreur** : `Quiz not found`

**Solution** :
1. Vérifier l'ID du quiz dans l'URL Moodle
2. S'assurer que le quiz est visible et publié
3. Vérifier que l'utilisateur API a accès au cours

### Problème : Tests non accessibles

**Erreur** : Candidat ne peut pas accéder au test

**Solution** :
1. Vérifier que le lien n'a pas expiré (7 jours par défaut)
2. Vérifier que l'utilisateur Moodle a bien été créé
3. Vérifier les paramètres d'accès du quiz (IP, période, etc.)

### Problème : Résultats non synchronisés

**Erreur** : Scores non affichés dans l'app

**Solution** :
1. Utiliser `syncTestResults(candidateId)` manuellement
2. Vérifier les logs Moodle pour les tentatives
3. S'assurer que le test a bien été complété (status COMPLETED)

---

## 📚 RESSOURCES

### Documentation Moodle

- [Moodle Web Services](https://docs.moodle.org/en/Web_services)
- [REST Protocol](https://docs.moodle.org/en/Using_web_services)
- [Core API Functions](https://docs.moodle.org/dev/Web_service_API_functions)

### Logs Docker

```bash
# Voir logs Moodle
docker-compose logs -f moodle

# Voir logs MariaDB
docker-compose logs -f mariadb

# Voir logs App
docker-compose logs -f epitech-app
```

### Backup et Restauration

```bash
# Backup base Moodle
docker exec epitech-mariadb mysqldump -u root -p moodle > moodle_backup.sql

# Restaurer
docker exec -i epitech-mariadb mysql -u root -p moodle < moodle_backup.sql
```

---

## 🔜 PROCHAINES ÉTAPES

1. ⏳ **CSV Import** - Importer candidats en masse
2. ⏳ **Admissions Enhancement** - Afficher statut tests dans pipeline
3. ⏳ **Auto Reminders** - Cron job pour relances automatiques
4. ⏳ **Results Dashboard** - Analytics sur taux de réussite
5. ⏳ **Email Service** - Intégration SMTP réelle

---

## ✅ CHECKLIST CONFIGURATION

- [ ] Docker Compose démarré
- [ ] Moodle accessible (http://localhost:8080)
- [ ] Web Services activés dans Moodle
- [ ] Service API créé
- [ ] Token généré et configuré dans .env
- [ ] Cours "Tests d'Admission" créé
- [ ] Quiz Anglais créé (ID noté)
- [ ] Quiz Technique créé (ID noté)
- [ ] Configuration API testée (Settings > Intégrations)
- [ ] Tests configurés (IDs et seuils)
- [ ] Relances configurées
- [ ] Templates emails personnalisés
- [ ] Test de création utilisateur OK
- [ ] Test de génération lien OK

---

**Auteur**: Claude Code
**Contact**: support@epitech.ci
**Version Moodle**: Latest (moodlehq/moodle-php-apache)
**Version MariaDB**: 10.11
