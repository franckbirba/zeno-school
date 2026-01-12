# Moodle English Test Import Instructions

Ce dossier contient les fichiers nécessaires pour créer le test d'anglais dans Moodle.

## Fichiers

1. **english_test_course.csv** - Définition du cours
2. **english_test_questions.gift** - 10 questions du quiz (format GIFT)

## Instructions d'import

### Étape 1: Créer le cours

1. Connectez-vous à Moodle en tant qu'administrateur
2. Allez dans **Administration du site** → **Cours** → **Téléverser des cours**
3. Téléversez le fichier `english_test_course.csv`
4. Cliquez sur **Prévisualiser** puis **Téléverser les cours**
5. Notez l'ID du cours créé (vous le trouverez dans l'URL: `course/view.php?id=XXX`)

### Étape 2: Créer le quiz

1. Entrez dans le cours "English Placement Test"
2. Cliquez sur **Activer le mode édition**
3. Cliquez sur **Ajouter une activité ou une ressource**
4. Sélectionnez **Test** (Quiz)
5. Configurez le quiz:
   - **Nom**: English Placement Test
   - **Description**: A quick 10-question assessment to evaluate your English proficiency
   - **Durée**: 15 minutes
   - **Note maximale**: 10 points
   - **Méthode de notation**: Tentative la plus élevée
6. Cliquez sur **Enregistrer et afficher**

### Étape 3: Importer les questions

1. Dans le quiz, cliquez sur l'onglet **Questions**
2. Cliquez sur **Ajouter** → **depuis la banque de questions**
3. Dans la banque de questions, cliquez sur **Importer**
4. Sélectionnez **Format GIFT** comme format de fichier
5. Téléversez le fichier `english_test_questions.gift`
6. Cliquez sur **Importer**
7. Vérifiez que les 10 questions sont bien importées
8. Ajoutez toutes les questions au quiz

### Étape 4: Récupérer l'ID du quiz pour embedding

1. Depuis la page du quiz, regardez l'URL
2. L'ID du quiz se trouve dans l'URL: `mod/quiz/view.php?id=XXX`
3. Notez cet ID (par exemple: `12`)

### Étape 5: Mettre à jour le portail candidat

Dans le fichier `src/pages/CandidatePortal.jsx`, ligne 114:

```jsx
<MoodleEmbed
  quizId={12}  // ← Remplacez par l'ID du quiz Moodle
  userId={user.id}
  onComplete={handleQuizComplete}
  className="flex-1"
/>
```

## Structure des questions

Le test évalue 4 niveaux:
- **Elementary** (Q1-Q2): Grammaire et vocabulaire de base
- **Pre-Intermediate** (Q3-Q4): Temps verbaux et vocabulaire courant
- **Intermediate** (Q5-Q6): Conditionnel et phrasal verbs
- **Upper-Intermediate** (Q7-Q8): Temps complexes et vocabulaire professionnel
- **Advanced** (Q9-Q10): Structures avancées et nuances

Chaque question vaut 1 point. Score sur 10.

## Barème suggéré

- **0-3**: A1-A2 (Elementary)
- **4-5**: B1 (Intermediate)
- **6-7**: B2 (Upper-Intermediate)
- **8-10**: C1-C2 (Advanced)

## Embedding dans le portail

Le quiz s'affichera automatiquement dans le portail candidat à l'étape 2 grâce au composant `MoodleEmbed`.

Pour que l'embedding fonctionne correctement:
1. Vérifiez que Moodle autorise l'embedding (Administration du site → Sécurité → Sécurité HTTP)
2. Ajoutez votre domaine dans les origines autorisées
3. Configurez `VITE_MOODLE_URL` dans `.env` avec l'URL de votre instance Moodle
