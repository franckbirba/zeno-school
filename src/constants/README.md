# Architecture des Statuts et Traductions

## Vue d'ensemble

Ce système sépare les **identifiants techniques** (IDs de statuts) des **labels affichés** pour permettre l'internationalisation et faciliter la maintenance.

## Structure

### 1. Constantes (`/src/constants/admissionStatus.js`)

Définit les identifiants techniques des statuts qui ne changent jamais :

```javascript
export const ADMISSION_STATUS = {
  LEAD: 'lead',
  PREREGISTERED: 'preregistered',
  TESTS_SENT: 'tests_sent',
  TESTS_PASSED: 'tests_passed',
  INTERVIEW: 'interview',
  ADMITTED: 'admitted',
  ENROLLED: 'enrolled',
  REJECTED: 'rejected',
};
```

**Avantages** :
- IDs techniques stables (ne changent jamais dans la base de données)
- Autocomplete dans l'IDE
- Erreurs de frappe détectées à la compilation
- Refactoring facile

### 2. Traductions (`/src/i18n/`)

Les labels, descriptions et icônes sont séparés par langue :

**`/src/i18n/fr.js`** :
```javascript
export const fr = {
  admissionStatus: {
    [ADMISSION_STATUS.LEAD]: {
      label: 'Leads',
      description: 'Nouveaux contacts',
      icon: '🔵',
    },
    // ...
  },
};
```

**Pour ajouter une nouvelle langue** :
1. Créer `/src/i18n/en.js` (ou autre langue)
2. Copier la structure de `fr.js`
3. Traduire les labels et descriptions
4. Importer dans `/src/i18n/index.js`

### 3. Hook de traduction (`useTranslation`)

Utilisation dans les composants React :

```javascript
import { useTranslation } from '../i18n';
import { ADMISSION_STATUS } from '../constants/admissionStatus';

function MyComponent() {
  const { getStatusLabel, getStatusInfo } = useTranslation();

  // Obtenir juste le label
  const label = getStatusLabel(ADMISSION_STATUS.LEAD); // "Leads"

  // Obtenir toutes les infos
  const info = getStatusInfo(ADMISSION_STATUS.LEAD);
  // { label: "Leads", description: "Nouveaux contacts", icon: "🔵" }
}
```

## Fonctions utilitaires

### Vérifications de statut

```javascript
import { isSuccessStatus, isActiveStatus, isTerminalStatus } from '../constants/admissionStatus';

// Vérifier si un candidat est accepté
if (isSuccessStatus(candidate.status)) {
  // admitted ou enrolled
}

// Vérifier si une candidature est en cours
if (isActiveStatus(candidate.status)) {
  // Ni rejected, ni enrolled
}

// Vérifier si c'est un statut final
if (isTerminalStatus(candidate.status)) {
  // enrolled ou rejected
}
```

### Navigation dans le pipeline

```javascript
import { getNextStatus, getPreviousStatus } from '../constants/admissionStatus';

// Obtenir le statut suivant
const next = getNextStatus(ADMISSION_STATUS.LEAD);
// → 'preregistered'

// Obtenir le statut précédent
const prev = getPreviousStatus(ADMISSION_STATUS.TESTS_PASSED);
// → 'tests_sent'
```

## Migration depuis l'ancien code

### ❌ Avant (hardcodé)
```javascript
if (candidate.status === 'admitted') {
  // ...
}

const acceptedCount = candidates.filter(c => c.status === 'admitted' || c.status === 'enrolled').length;
```

### ✅ Après (avec constantes)
```javascript
import { ADMISSION_STATUS, isSuccessStatus } from '../constants/admissionStatus';

if (candidate.status === ADMISSION_STATUS.ADMITTED) {
  // ...
}

const acceptedCount = candidates.filter(c => isSuccessStatus(c.status)).length;
```

## Exemple complet

```javascript
import { useState } from 'react';
import { ADMISSION_STATUS, isSuccessStatus } from '../constants/admissionStatus';
import { useTranslation } from '../i18n';

function CandidateList({ candidates }) {
  const { getStatusInfo } = useTranslation();

  const acceptedCandidates = candidates.filter(c => isSuccessStatus(c.status));

  return (
    <div>
      <h2>Candidats acceptés: {acceptedCandidates.length}</h2>
      {candidates.map(candidate => {
        const statusInfo = getStatusInfo(candidate.status);
        return (
          <div key={candidate.id}>
            <span>{statusInfo.icon}</span>
            <span>{statusInfo.label}</span>
            <span>{candidate.firstName} {candidate.lastName}</span>
          </div>
        );
      })}
    </div>
  );
}
```

## Notes importantes

1. **Toujours utiliser les constantes** au lieu de strings hardcodées
2. **Ne jamais modifier les IDs** des statuts (ce sont des identifiants techniques)
3. **Les traductions peuvent changer** sans affecter le code
4. **Pour ajouter un nouveau statut** :
   - Ajouter la constante dans `admissionStatus.js`
   - Ajouter les traductions dans `fr.js` (et autres langues)
   - Mettre à jour `STATUS_PROGRESSION` si nécessaire
   - Mettre à jour les groupes (`SUCCESS_STATUSES`, etc.) si applicable
