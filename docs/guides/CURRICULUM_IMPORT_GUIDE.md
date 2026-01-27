# Guide d'Import/Export de Cursus

## Vue d'ensemble

Le système d'import/export permet de gérer des cursus complets (modules, phases, barèmes) via des fichiers JSON, facilitant ainsi la configuration rapide de nouveaux programmes sans passer par l'interface manuelle.

## Workflow complet

### 1. Préparation du cursus

```mermaid
graph LR
    A[Créer JSON] --> B[Importer via Settings]
    B --> C[Assigner pédagogos]
    C --> D[Créer promotion]
    D --> E[Lancer planification]
```

### 2. Étapes détaillées

#### Étape 1 : Créer le fichier JSON

1. Téléchargez le schéma exemple depuis `Paramètres > Import/Export > Télécharger le schéma JSON exemple`
2. Copiez le schéma et adaptez-le à votre cursus
3. Remplissez toutes les informations requises

#### Étape 2 : Importer le cursus

1. Allez dans `Paramètres > Import / Export`
2. Cliquez sur "Cliquez pour sélectionner un fichier JSON"
3. Sélectionnez votre fichier JSON
4. Vérifiez le message de succès avec le résumé de l'import

#### Étape 3 : Assigner les pédagogues

1. Allez dans `Modules`
2. Pour chaque module importé :
   - Cliquez sur "Modifier"
   - Allez dans "Équipe Pédagogique"
   - Assignez les pédagogues correspondants
   - Enregistrez

#### Étape 4 : Créer une promotion

1. Allez dans `Promotions`
2. Cliquez sur "Nouvelle Promotion"
3. Sélectionnez le cursus importé
4. Remplissez les informations de la promotion
5. Créez la promotion

#### Étape 5 : Lancer la planification

1. Dans `Promotions`, sélectionnez votre promotion
2. Cliquez sur "Lancer la planification"
3. Les événements seront générés automatiquement selon les phases définies

## Format JSON

### Structure générale

```json
{
  "cursus": {
    "id": "CUR-UNIQUE-ID",
    "code": "CODE-001",
    "name": "Nom du Cursus",
    "description": "Description détaillée",
    "duration": "X semaines",
    "level": "Bac+3/5",
    "color": "bg-gradient-to-br from-blue-500 to-indigo-600",
    "createdAt": "2025-12-12"
  },
  "modules": [ /* ... */ ]
}
```

### Structure d'un module

```json
{
  "id": "MOD-UNIQUE-ID",
  "code": "MODULE-CODE",
  "name": "Nom du Module",
  "category": "programming",
  "cursusId": "CUR-UNIQUE-ID",
  "semester": "S1",
  "credits": 5,
  "hours": 40,
  "description": "Description",
  "objectives": ["Objectif 1", "Objectif 2"],
  "gradingScale": [ /* ... */ ],
  "phases": [ /* ... */ ]
}
```

### Catégories disponibles

- `programming` - Programmation
- `security` - Cybersécurité
- `data` - Data Science
- `cloud` - Cloud Computing
- `devops` - DevOps
- `ai` - Intelligence Artificielle
- `web` - Développement Web
- `mobile` - Développement Mobile
- `project` - Gestion de Projet
- `soft_skills` - Compétences Transversales

### Structure du barème

```json
{
  "name": "Nom de l'évaluation",
  "weight": 40,
  "type": "tp"
}
```

**Types d'évaluation :**
- `tp` - Travaux Pratiques
- `project` - Projet
- `exam` - Examen
- `defense` - Soutenance
- `participation` - Participation

**Important :** La somme des poids doit être égale à 100.

### Structure d'une phase

```json
{
  "name": "Nom de la phase",
  "type": "course",
  "hours": 8,
  "description": "Description de la phase",
  "recurrence": "once",
  "startDate": "2026-01-15",
  "_startDateNote": "OPTIONNEL - voir section 'Dates automatiques' ci-dessous",
  "defenseSlotDuration": 0,
  "workMode": "individual",
  "isPeriod": false
}
```

#### 📅 Dates automatiques vs manuelles

**Deux modes de fonctionnement** :

**Mode 1 : Dates automatiques (RECOMMANDÉ)**
- ✅ Ne pas mettre de `startDate` dans les phases
- ✅ Seule la date de début de la promotion est requise
- ✅ Les phases se succèdent automatiquement selon leur ordre dans le tableau
- ✅ Le drag & drop réorganise la chronologie
- ✅ Plus simple à maintenir

```json
"phases": [
  {
    "name": "Phase 1",
    "type": "course",
    "hours": 8,
    "recurrence": "once"
    // Pas de startDate → commence à la date de début de la promo
  },
  {
    "name": "Phase 2",
    "type": "tp",
    "hours": 4,
    "recurrence": "daily",
    "recurrencePattern": { "occurrences": 5, "weekdays": [1,2,3,4,5] }
    // Pas de startDate → commence le lendemain de la fin de Phase 1
  }
]
```

**Mode 2 : Dates manuelles**
- Mettre une `startDate` explicite pour chaque phase
- Utile pour des plannings avec dates fixes
- Ignorer l'ordre des phases dans le tableau

```json
"phases": [
  {
    "name": "Masterclass",
    "type": "masterclass",
    "hours": 3,
    "startDate": "2026-02-20",
    "recurrence": "once"
  }
]
```

**Mode mixte** : Vous pouvez mélanger les deux modes dans le même module.

#### Types de phases

- `course` - Cours magistral
- `tp` - Travaux Pratiques
- `defense` - Soutenance
- `exam` - Examen
- `meeting` - Réunion / Workshop
- `period` - Période (en autonomie)
- `online` - Formation en ligne
- `kickoff` - Lancement de module
- `bootcamp` - Bootcamp intensif
- `masterclass` - Intervention d'expert
- `intervention` - Conférence / Présentation
- `other` - Autre

#### Types de récurrence

- `once` - Une seule fois
- `daily` - Quotidien
- `weekly` - Hebdomadaire
- `biweekly` - Bi-hebdomadaire
- `monthly` - Mensuel

#### Pattern de récurrence

Pour les récurrences autres que `once` :

```json
{
  "recurrencePattern": {
    "frequency": 1,
    "weekdays": [1, 2, 3, 4, 5],
    "occurrences": 5
  }
}
```

- `frequency` : Tous les X jours/semaines selon la récurrence
- `weekdays` : Jours de la semaine (1=Lundi, 7=Dimanche)
- `occurrences` : Nombre total d'occurrences

#### Modes de travail

- `individual` - Individuel
- `pair` - En binôme
- `small_group` - Petit groupe (3-5 personnes)
- `large_group` - Grand groupe (6+ personnes)

#### Soutenances

Pour les phases de type `defense`, spécifiez :
- `defenseSlotDuration` : Durée d'un créneau en minutes (ex: 30)

L'attribution automatique des créneaux se fera lors de la création de l'événement dans le planning.

### Champs spéciaux

#### `isPeriod`

Mettre à `true` pour les périodes en autonomie qui ne nécessitent pas de réservation de salle (ex: formation Coursera en ligne).

## Validation

Le système valide automatiquement :

✅ Champs requis (id, code, name, etc.)
✅ Cohérence des IDs (pas de doublons)
✅ Types valides (catégorie, type de phase, récurrence, etc.)
✅ Barème totalisant 100%
✅ Format des dates (YYYY-MM-DD)
✅ Présence de pattern pour récurrences non-once

## Exemples

### Exemple 1 : Module court avec cours et TP

```json
{
  "id": "MOD-INTRO-PYTHON",
  "code": "PY-101",
  "name": "Introduction à Python",
  "category": "programming",
  "cursusId": "CUR-DATA-2026",
  "semester": "S1",
  "credits": 3,
  "hours": 20,
  "description": "Découverte du langage Python",
  "objectives": [
    "Maîtriser la syntaxe Python",
    "Manipuler les structures de données"
  ],
  "gradingScale": [
    { "name": "Exercices", "weight": 60, "type": "tp" },
    { "name": "Projet final", "weight": 40, "type": "project" }
  ],
  "phases": [
    {
      "name": "Cours d'introduction",
      "type": "course",
      "hours": 4,
      "description": "Syntaxe et concepts de base",
      "recurrence": "once",
      "startDate": "2026-02-01",
      "defenseSlotDuration": 0,
      "workMode": "individual"
    },
    {
      "name": "Exercices pratiques",
      "type": "tp",
      "hours": 3,
      "description": "TP quotidiens - 4 jours",
      "recurrence": "daily",
      "recurrencePattern": {
        "frequency": 1,
        "weekdays": [1, 2, 3, 4],
        "occurrences": 4
      },
      "startDate": "2026-02-03",
      "defenseSlotDuration": 0,
      "workMode": "pair"
    }
  ]
}
```

### Exemple 2 : Module avec soutenances

```json
{
  "id": "MOD-PROJECT-FINAL",
  "code": "PROJ-999",
  "name": "Projet de fin d'études",
  "category": "project",
  "cursusId": "CUR-DATA-2026",
  "semester": "S2",
  "credits": 12,
  "hours": 80,
  "description": "Projet professionnel complet",
  "objectives": ["Gérer un projet réel", "Livrer une solution"],
  "gradingScale": [
    { "name": "Livrables", "weight": 50, "type": "project" },
    { "name": "Soutenance", "weight": 40, "type": "defense" },
    { "name": "Documentation", "weight": 10, "type": "project" }
  ],
  "phases": [
    {
      "name": "Développement",
      "type": "tp",
      "hours": 15,
      "description": "Travail sur le projet - 4 semaines",
      "recurrence": "weekly",
      "recurrencePattern": {
        "frequency": 1,
        "weekdays": [1, 2, 3, 4, 5],
        "occurrences": 4
      },
      "startDate": "2026-06-01",
      "defenseSlotDuration": 0,
      "workMode": "small_group"
    },
    {
      "name": "Soutenances finales",
      "type": "defense",
      "hours": 8,
      "description": "Présentations devant jury",
      "recurrence": "once",
      "startDate": "2026-06-29",
      "defenseSlotDuration": 45,
      "workMode": "small_group"
    }
  ]
}
```

## Export de cursus existants

Vous pouvez exporter n'importe quel cursus déjà configuré :

1. Allez dans `Paramètres > Import / Export`
2. Section "Exporter un cursus"
3. Sélectionnez le cursus dans la liste
4. Cliquez sur "Exporter au format JSON"
5. Le fichier JSON sera téléchargé

Ceci est utile pour :
- Sauvegarder vos configurations
- Partager des cursus avec d'autres campus
- Créer des variations d'un cursus existant

## Dépannage

### Erreur : "Un cursus avec l'ID existe déjà"

**Solution :** Changez l'ID du cursus dans le JSON. Les IDs doivent être uniques.

### Erreur : "La somme des poids doit être 100"

**Solution :** Vérifiez le `gradingScale` et assurez-vous que la somme des `weight` = 100.

### Erreur : "recurrencePattern.occurrences est requis"

**Solution :** Pour les récurrences `daily`, `weekly`, etc., le pattern avec `occurrences` est obligatoire.

### Erreur : "doit être au format YYYY-MM-DD"

**Solution :** Les dates doivent être au format `2026-01-15` (année-mois-jour avec 4 chiffres pour l'année).

## Fichiers de référence

- `/public/curriculum-schema-example.json` - Schéma complet documenté
- `/public/SN-001_curriculum_example.json` - Exemple réel (Cursus Sécurité Numérique)

## Support

Pour toute question ou problème avec l'import/export, consultez la documentation ou contactez l'équipe technique.
