# Portail Candidat - Guide d'intégration

## Vue d'ensemble

Le portail candidat permet aux futurs étudiants de compléter leur processus de candidature de manière unifiée avec la charte AEIG, sans rupture d'expérience. Il intègre :

- **Formulaire de préinscription** (Formbricks)
- **Test d'évaluation technique** (Moodle)
- **Suivi de progression** avec étapes validées
- **Soumission finale** de la candidature

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│ Email d'invitation                                       │
│ → Lien: /signup?token=xxx&email=candidate@email.com    │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│ CandidateSignup.jsx                                     │
│ - Vérification du token d'invitation                    │
│ - Création du compte candidat                           │
│ - Auto-connexion après inscription                      │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│ CandidatePortal.jsx (role: 'candidate')                │
│                                                          │
│ Étape 1: Formulaire de préinscription (Formbricks)     │
│ Étape 2: Test d'évaluation (Moodle Embed)              │
│ Étape 3: Validation et soumission finale               │
└─────────────────────────────────────────────────────────┘
```

## Composants créés

### 1. `CandidateSignup.jsx`

**Emplacement**: `src/pages/CandidateSignup.jsx`

**Route**: `/signup?token=xxx&email=xxx`

**Fonctionnalités**:
- Récupération du token d'invitation depuis l'URL
- Formulaire d'inscription avec validation
- Création du compte candidat dans `authStore`
- Auto-connexion après inscription réussie
- Redirection vers le portail candidat

**Champs du formulaire**:
- Prénom / Nom
- Email (pré-rempli depuis l'invitation)
- Téléphone
- Mot de passe (minimum 8 caractères)
- Confirmation mot de passe

### 2. `CandidatePortal.jsx`

**Emplacement**: `src/pages/CandidatePortal.jsx`

**Accès**: Automatique pour les utilisateurs avec `role: 'candidate'`

**Fonctionnalités**:
- Affichage de la progression (% complété)
- Navigation entre les 3 étapes
- Intégration Formbricks pour le formulaire
- Intégration Moodle pour le test
- Soumission finale de candidature

**Étapes**:

1. **Formulaire de préinscription** (Step 1)
   - Composant `<FormbricksForm />`
   - Survey ID depuis `formbricks.surveyIds.admission`
   - Auto-passage à l'étape 2 après complétion

2. **Test d'évaluation** (Step 2)
   - Composant `<MoodleEmbed />`
   - Quiz Moodle intégré en iframe
   - Auto-passage à l'étape 3 après complétion

3. **Validation finale** (Step 3)
   - Récapitulatif des étapes complétées
   - Bouton de soumission
   - Message de confirmation et prochaines étapes

### 3. `MoodleEmbed.jsx`

**Emplacement**: `src/components/MoodleEmbed.jsx`

**Props**:
```jsx
<MoodleEmbed
  quizId={1}                    // ID du quiz Moodle
  userId={user?.id}             // ID du candidat
  onComplete={handleComplete}   // Callback à la fin
/>
```

**Fonctionnalités**:
- Iframe sécurisée avec sandbox
- Header avec logo et bouton "Ouvrir en plein écran"
- État de chargement et gestion d'erreurs
- Message de complétion avec validation visuelle
- Communication PostMessage pour détecter la fin du quiz

## Flux d'invitation

### 1. Génération de l'invitation (côté admin)

```javascript
// Dans la page Admissions ou CRM
const sendInvitation = async (candidateEmail) => {
  const token = generateSecureToken(); // Générer un token unique
  const invitationLink = `${window.location.origin}/signup?token=${token}&email=${candidateEmail}`;

  // Envoyer l'email avec le lien
  await sendEmail({
    to: candidateEmail,
    subject: 'Invitation à candidater chez AEIG',
    body: `
      <h2>Bienvenue chez AEIG !</h2>
      <p>Vous avez été invité(e) à compléter votre candidature.</p>
      <p>Cliquez sur le lien ci-dessous pour commencer :</p>
      <a href="${invitationLink}">Créer mon compte candidat</a>
    `
  });
};
```

### 2. Réception et inscription

1. Candidat clique sur le lien d'invitation
2. Redirigé vers `/signup?token=xxx&email=xxx`
3. Email pré-rempli et désactivé
4. Complète le formulaire d'inscription
5. Compte créé avec `role: 'candidate'`
6. Auto-connexion et redirection vers le portail

### 3. Parcours candidat

1. **Première connexion** → Affichage de Step 1 (Formulaire)
2. **Complétion du formulaire** → Auto-passage à Step 2
3. **Complétion du test Moodle** → Auto-passage à Step 3
4. **Soumission finale** → Message de confirmation
5. **Email de confirmation** envoyé automatiquement

## Configuration requise

### 1. Formbricks

Dans **Settings → Integrations → Formbricks**, configurer :

```
Environment ID: cmk7hnesz0009mr017rm5utdk
API Key: fbk_p3IKSrWZebskIZO26j5vxlNMge2s4akrESTemnT-oHk
Survey IDs:
  - Admission: [SURVEY_ID_ADMISSION]
  - Satisfaction: [SURVEY_ID_SATISFACTION]
  - Feedback: [SURVEY_ID_FEEDBACK]
```

### 2. Moodle

Dans **Settings → Integrations → Moodle**, configurer :

```
Base URL: http://localhost:8082
API URL: http://localhost:8082/webservice/rest/server.php
Token: [MOODLE_TOKEN]
```

Créer un quiz spécifique pour les candidats et noter son ID.

## Personnalisation

### Charte graphique AEIG

Les composants utilisent la charte actuelle :
- **Primary**: Indigo/Blue (`from-primary-500 to-violet-600`)
- **Success**: Emerald (`emerald-500`)
- **Warning**: Amber (`amber-500`)

Pour personnaliser, modifier les couleurs dans :
- `tailwind.config.js` (couleurs primary)
- Classes Tailwind dans les composants

### Étapes personnalisées

Pour ajouter/modifier des étapes dans `CandidatePortal.jsx`:

```javascript
const steps = [
  {
    id: 1,
    title: 'Formulaire de préinscription',
    description: 'Complétez votre dossier',
    icon: FileText,
    component: 'formbricks',
  },
  {
    id: 2,
    title: 'Test technique',
    description: 'Évaluation de compétences',
    icon: GraduationCap,
    component: 'moodle',
  },
  // Ajouter une nouvelle étape ici
];
```

## AuthStore - Gestion des candidats

### Structure du candidat

```javascript
{
  id: 'candidate_1234567890',
  firstName: 'Jean',
  lastName: 'Kouassi',
  email: 'jean.kouassi@email.com',
  phone: '+225 XX XX XX XX XX',
  role: 'candidate',
  invitationToken: 'xxx',
  createdAt: '2026-01-09T...',
  status: 'pending', // pending | submitted | accepted | rejected
  completedSteps: {
    registration: true,
    form: false,
    test: false,
    submission: false,
  }
}
```

### Actions disponibles

```javascript
const {
  registerCandidate,  // Créer un nouveau candidat
  login,              // Connexion (staff ou candidat)
  logout,             // Déconnexion
  candidates          // Liste de tous les candidats
} = useAuthStore();
```

## Intégration avec le backend

### Synchronisation des candidats

Pour synchroniser avec un backend réel :

```javascript
// Dans authStore.js - registerCandidate
const registerCandidate = async (candidateData) => {
  // Appel API
  const response = await fetch('/api/candidates/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(candidateData)
  });

  const newCandidate = await response.json();

  // Mise à jour du store
  set(state => ({
    candidates: [...state.candidates, newCandidate]
  }));
};
```

### Synchronisation Formbricks → Backend

Utiliser le service `formbricks.js`:

```javascript
import { syncResponsesToCandidates } from '../services/formbricks';
import { useAdmissionsStore } from '../store/admissionsStore';

// Synchroniser toutes les réponses vers le pipeline d'admission
const results = await syncResponsesToCandidates(
  formbricks.surveyIds.admission,
  async (candidate) => {
    await addCandidate({
      ...candidate,
      stage: 'lead',
      source: 'formbricks',
    });
  }
);
```

## Sécurité

### Validation du token d'invitation

```javascript
// Implémenter une validation serveur du token
const validateInvitationToken = async (token) => {
  const response = await fetch(`/api/invitations/validate?token=${token}`);
  const { valid, email } = await response.json();
  return { valid, email };
};
```

### Protection des routes

L'accès au portail candidat est automatique pour `role: 'candidate'` dans `App.jsx`:

```javascript
// App.jsx
if (user?.role === 'candidate') {
  return <CandidatePortal />;
}
```

## Notifications email

### Template d'invitation

```html
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Invitation AEIG</title>
</head>
<body style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
  <div style="background: linear-gradient(to right, #6366f1, #8b5cf6); padding: 30px; text-align: center;">
    <h1 style="color: white; margin: 0;">AEIG</h1>
    <p style="color: rgba(255,255,255,0.9); margin: 5px 0;">African Excellence & Innovation Group</p>
  </div>

  <div style="padding: 30px; background: #f9fafb;">
    <h2>Vous êtes invité(e) à candidater !</h2>
    <p>Bonjour,</p>
    <p>Nous avons le plaisir de vous inviter à compléter votre dossier de candidature pour rejoindre AEIG.</p>

    <p style="margin: 30px 0;">
      <a href="{{INVITATION_LINK}}"
         style="background: linear-gradient(to right, #6366f1, #8b5cf6);
                color: white;
                padding: 15px 30px;
                text-decoration: none;
                border-radius: 10px;
                display: inline-block;">
        Créer mon compte candidat
      </a>
    </p>

    <p style="color: #6b7280; font-size: 14px;">
      Ce lien est valide pendant 7 jours. Si vous n'avez pas demandé cette invitation, vous pouvez ignorer cet email.
    </p>
  </div>

  <div style="padding: 20px; text-align: center; color: #6b7280; font-size: 12px;">
    © 2026 AEIG - Tous droits réservés
  </div>
</body>
</html>
```

### Template de confirmation

Après soumission de la candidature, envoyer un email de confirmation automatique.

## Tests

### Test du flow complet

1. Générer un lien d'invitation avec token
2. Accéder à `/signup?token=test123&email=test@example.com`
3. Remplir le formulaire et créer le compte
4. Vérifier la redirection vers le portail
5. Compléter le formulaire Formbricks (Step 1)
6. Passer le test Moodle (Step 2)
7. Soumettre la candidature (Step 3)
8. Vérifier l'email de confirmation

### Test sans token

Accéder à `/signup` sans paramètres → Redirection vers `/`

## Prochaines étapes

1. **Backend API** : Implémenter les endpoints pour :
   - Génération de tokens d'invitation
   - Validation des tokens
   - Enregistrement des candidats
   - Envoi d'emails

2. **Dashboard admin** : Ajouter une vue pour :
   - Gérer les invitations
   - Voir les candidats en cours
   - Suivre la progression de chaque candidat

3. **Notifications** : Configurer les emails transactionnels pour :
   - Invitation
   - Confirmation d'inscription
   - Rappels si formulaire non complété
   - Confirmation de soumission

4. **Analytics** : Tracker :
   - Taux de conversion invitation → inscription
   - Temps moyen de complétion
   - Taux d'abandon par étape

## Support

Pour toute question ou problème :
- Email : support@aeig.ci
- Documentation Formbricks : [FORMBRICKS_INTEGRATION.md](./FORMBRICKS_INTEGRATION.md)
