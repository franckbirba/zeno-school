# 📋 Système de gestion des inscriptions - Epitech Africa

## Vue d'ensemble

Système complet de gestion des inscriptions post-admission avec tracking de progression, détection des abandons, et analyse des points de friction dans le processus.

---

## 🎯 Objectifs

1. **Collecter les données sensibles** de manière sécurisée et progressive
2. **Suivre la progression** de chaque candidat en temps réel
3. **Identifier les abandons** et comprendre leurs raisons
4. **Détecter les candidats à risque** avant qu'ils n'abandonnent
5. **Optimiser le processus** grâce à l'analyse des données

---

## 📊 Architecture du système

### 1. Statuts d'inscription

```
accepted → enrollment_started → enrollment_in_progress → enrollment_completed → enrolled
                                           ↓
                                  enrollment_abandoned
```

### 2. Formulaire multi-étapes

Le formulaire est divisé en **5 étapes** pour réduire la complexité perçue :

| Étape | Nom | Progression | Contenu |
|-------|-----|-------------|---------|
| 1 | **Identité & Contact** | 20% | Nom, prénom, date de naissance, contact, adresse |
| 2 | **Informations académiques** | 40% | Diplômes, établissement, spécialisation |
| 3 | **Documents obligatoires** | 60% | Upload CNI, photo, acte de naissance, diplômes |
| 4 | **Informations financières** | 80% | Plan de paiement, tuteur légal/responsable |
| 5 | **Validation finale** | 100% | Récapitulatif, conditions générales |

### 3. Documents requis

**Obligatoires** :
- ✅ Pièce d'identité (CNI ou Passeport)
- ✅ Photo d'identité récente
- ✅ Acte de naissance
- ✅ Diplôme ou relevé de notes

**Optionnels** :
- Certificat médical
- Justificatif de domicile

---

## 💾 Modèle de données

### Enrollment (Inscription)

```javascript
{
  id: "ENR-001",
  candidateId: "CAND-015",
  firstName: "Estelle",
  lastName: "ASSI",
  email: "estelle.assi@gmail.com",
  program: "bachelor_info",

  // Progression
  status: "in_progress", // completed, abandoned
  progressPercentage: 60,
  currentStep: 3,
  completedSteps: [1, 2],

  // Timestamps
  startedAt: "2025-01-06T10:00:00Z",
  lastSavedAt: "2025-01-14T16:30:00Z",
  completedAt: null,

  // Form data
  birthDate: "1999-03-15",
  birthPlace: "Abidjan, Côte d'Ivoire",
  gender: "F",
  nationality: "Ivoirienne",
  address: "Rue 12, Cocody",
  city: "Abidjan",
  country: "Côte d'Ivoire",

  lastDiploma: "BAC",
  lastSchool: "Lycée Classique d'Abidjan",
  graduationYear: 2024,

  documents: {
    id_card: { fileName: "cni_estelle.pdf", uploadedAt: "2025-01-08" },
    photo: { fileName: "photo_estelle.jpg", uploadedAt: "2025-01-08" },
    // ...
  },

  paymentPlan: "installments", // or "full"
  guardianName: "Jean ASSI",
  guardianPhone: "+225 07 XX XX XX XX",
  guardianRelation: "parent",
}
```

### Abandonment (Abandon)

```javascript
{
  id: "ABD-001",
  candidateId: "CAND-010",
  candidateName: "Yves BAMBA",
  email: "yves.bamba@epitech.com",
  program: "bachelor_info",

  // Abandon context
  abandonedAt: "2025-01-12T11:45:00Z",
  currentStep: 3,
  progressPercentage: 60,
  timeSpent: 35, // minutes
  completedSteps: [1, 2],

  // Reasons
  reason: "missing_documents", // voir liste ci-dessous
  details: "Ne trouve pas son acte de naissance",
}
```

---

## 🚨 Détection des abandons

### Raisons d'abandon trackées

| Code | Label | Description |
|------|-------|-------------|
| `too_complex` | Formulaire trop complexe | UX à simplifier |
| `missing_documents` | Documents manquants | Assistance documentaire requise |
| `payment_issue` | Problème de paiement | Plans de paiement flexibles |
| `changed_mind` | Changement d'avis | Relance motivation |
| `technical_issue` | Problème technique | Bug à corriger |
| `accepted_elsewhere` | Accepté ailleurs | Perte de lead |
| `financial_difficulty` | Difficultés financières | Proposer bourses/aides |
| `other` | Autre raison | À analyser |

### Candidats à risque

**Critères de détection** :
- ⚠️ >48h sans activité sur inscription en cours
- ⚠️ Bloqué à l'étape 3 (documents) depuis >3 jours
- ⚠️ Progression <40% après 5 jours

**Actions automatiques** :
1. **Email de relance** automatique après 48h d'inactivité
2. **SMS de rappel** après 72h
3. **Appel téléphonique** pour abandons >80% de progression

---

## 📈 Dashboard d'analyse

### Métriques clés

1. **Taux de complétion** : % inscriptions complétées / commencées
2. **Taux d'abandon** : % abandons / total inscriptions
3. **Temps moyen d'inscription** : Durée moyenne pour compléter
4. **Temps moyen avant abandon** : Indicateur de friction
5. **Étape la plus critique** : Étape avec le plus d'abandons

### Graphiques disponibles

**1. Abandons par raison (Pie chart)**
```
Documents manquants: 33% (2 cas)
Problèmes paiement: 17% (1 cas)
Trop complexe: 17% (1 cas)
Accepté ailleurs: 17% (1 cas)
Problème technique: 16% (1 cas)
```

**2. Abandons par étape (Bar chart)**
```
Étape 1 (20%):  █ 1 abandon
Étape 2 (40%):  █ 1 abandon
Étape 3 (60%):  ██ 2 abandons
Étape 4 (80%):  ██ 2 abandons
Étape 5 (100%): 0 abandon
```

**3. Funnel de conversion**
```
Commencé:    11 (100%)
  ↓ -0%
Étape 1:     11 (100%)
  ↓ -9%
Étape 2:     10 (91%)
  ↓ -20%
Étape 3:     8 (73%)
  ↓ -12%
Étape 4:     7 (64%)
  ↓ -86%
Complété:    1 (9%)
```

---

## 🛠️ Fonctionnalités techniques

### 1. Auto-save

- **Fréquence** : Toutes les 30 secondes
- **Événements** : Changement d'étape, upload document
- **Stockage** : localStorage + backend

```javascript
// Auto-save automatique
useEffect(() => {
  const interval = setInterval(() => {
    saveProgress();
  }, 30000);
  return () => clearInterval(interval);
}, [formData]);
```

### 2. Validation par étape

```javascript
const isStepValid = (step) => {
  switch(step) {
    case 1: return formData.firstName && formData.lastName && formData.email;
    case 2: return formData.lastDiploma && formData.lastSchool;
    case 3: return REQUIRED_DOCUMENTS.every(doc => formData.documents[doc.id]);
    case 4: return formData.paymentPlan && formData.guardianName;
    case 5: return true;
  }
};
```

### 3. Upload de documents

- **Formats acceptés** : PDF, JPG, PNG
- **Taille max** : 5MB par fichier
- **Validation** : Côté client et serveur
- **Stockage** : S3 ou équivalent
- **Preview** : Avant validation finale

### 4. Modal d'abandon intelligent

Capture systématiquement :
- **Raison** (sélection obligatoire)
- **Détails** (texte libre optionnel)
- **Contexte** : étape actuelle, temps passé, progression

---

## 📧 Actions de relance

### Email templates

**1. Relance après 48h d'inactivité**
```
Objet: Finalisez votre inscription - Epitech Africa

Bonjour {firstName},

Nous avons remarqué que vous avez commencé votre inscription mais ne l'avez pas encore finalisée.

Votre progression actuelle : {progressPercentage}% (Étape {currentStep}/5)

[Reprendre mon inscription]

Besoin d'aide ? Contactez-nous au +225 XX XX XX XX XX

L'équipe Epitech Africa
```

**2. Alerte documents manquants**
```
Objet: Documents requis pour votre inscription

Bonjour {firstName},

Pour finaliser votre inscription, nous avons besoin des documents suivants :
• {document_list}

Vous pouvez les télécharger directement sur votre espace :
[Accéder à mon dossier]

Besoin d'aide pour obtenir ces documents ? Nous sommes là pour vous accompagner.

L'équipe Epitech Africa
```

**3. Relance abandon (>80% progression)**
```
Objet: Vous êtes presque inscrit ! 🎉

Bonjour {firstName},

Vous avez complété 80% de votre inscription !

Il ne vous reste plus que quelques minutes pour finaliser votre dossier et garantir votre place pour la rentrée.

[Terminer mon inscription]

En cas de difficulté, n'hésitez pas à nous contacter. Nous sommes là pour vous aider.

L'équipe Epitech Africa
```

---

## 🔐 Sécurité & RGPD

### Données sensibles

- **Cryptage** : Toutes les données personnelles en transit (HTTPS) et au repos (AES-256)
- **Accès restreint** : Rôle admin uniquement
- **Logs d'accès** : Traçabilité complète
- **Rétention** : Données supprimées après 2 ans (RGPD)

### Consentements requis

1. ✅ Traitement des données personnelles
2. ✅ Conditions générales d'utilisation
3. ✅ Communication commerciale (opt-in)

### Droits des candidats

- **Droit d'accès** : Consulter ses données
- **Droit de rectification** : Modifier ses informations
- **Droit à l'oubli** : Suppression des données
- **Portabilité** : Export des données (JSON/PDF)

---

## 📊 KPIs & Objectifs

### Objectifs cibles

| KPI | Cible | Actuel |
|-----|-------|--------|
| Taux de complétion | >85% | 20% |
| Taux d'abandon | <15% | 55% |
| Temps moyen inscription | <20 min | 38 min |
| Candidats à risque relancés | 100% | - |
| Taux de conversion relance | >30% | - |

### Plan d'amélioration

**Phase 1** (Court terme) :
- ✅ Simplifier l'étape 1 (réduire champs)
- ✅ Ajouter aide contextuelle par étape
- ✅ Améliorer upload documents (drag & drop)

**Phase 2** (Moyen terme) :
- 🔄 OCR automatique pour extraction données ID
- 🔄 Pré-remplissage depuis dossier admission
- 🔄 Signature électronique des contrats

**Phase 3** (Long terme) :
- 📅 Paiement en ligne intégré
- 📅 Chatbot assistance en temps réel
- 📅 Mobile app native

---

## 🚀 Intégration dans le workflow

```mermaid
graph LR
    A[Candidat accepté] --> B[Email invitation inscription]
    B --> C[Début inscription]
    C --> D{Complétion?}
    D -->|Oui| E[Inscrit]
    D -->|Non >48h| F[Candidat à risque]
    D -->|Abandon| G[Modal abandon]
    F --> H[Relance automatique]
    G --> I[Dashboard abandons]
    H --> C
    I --> J[Analyse & Actions]
```

---

## 📁 Fichiers créés

### Composants

1. **`/src/components/EnrollmentForm.jsx`**
   - Formulaire multi-étapes complet
   - Auto-save intégré
   - Validation par étape
   - Modal d'abandon

2. **`/src/components/EnrollmentDashboard.jsx`**
   - Dashboard analytics
   - Stats abandons
   - Liste candidats à risque
   - Actions de relance

### Données

3. **`/src/data/admissionsMockData.js`** (mis à jour)
   - `mockEnrollments` : 5 inscriptions (1 complétée, 4 en cours dont 2 à risque)
   - `mockEnrollmentAbandonments` : 6 abandons avec raisons variées

### Documentation

4. **`/ENROLLMENT_SYSTEM.md`** (ce fichier)
   - Architecture complète
   - Guide d'utilisation
   - Métriques et KPIs

---

## 💡 Recommandations

### Analyse des données actuelles

**Problèmes identifiés** :
1. ⚠️ **Taux d'abandon élevé à l'étape 3** (documents)
   → Solution : Assistance upload + OCR automatique

2. ⚠️ **33% abandons pour "documents manquants"**
   → Solution : Guide détaillé + contact assistance

3. ⚠️ **17% abandons pour "trop complexe"**
   → Solution : Simplifier étape 1, réduire champs obligatoires

### Actions prioritaires

1. **Immédiat** :
   - Appeler les 2 candidats à risque (>48h sans activité)
   - Envoyer email de relance documents manquants
   - Proposer RDV assistance pour étape 3

2. **Cette semaine** :
   - Analyser abandons "problème technique"
   - Optimiser UX étape 1 (trop de champs)
   - Créer FAQ documents requis

3. **Ce mois** :
   - Implémenter OCR pour CNI
   - Ajouter plans de paiement flexibles
   - Former équipe sur relances

---

## 📞 Support

**Contact équipe technique** :
- 📧 tech@epitech.ci
- 📱 +225 XX XX XX XX XX

**Contact équipe admissions** :
- 📧 admissions@epitech.ci
- 📱 +225 XX XX XX XX XX

---

**Dernière mise à jour** : 16 décembre 2024
**Version** : 1.0.0
**Auteur** : Équipe Tech Epitech Africa
