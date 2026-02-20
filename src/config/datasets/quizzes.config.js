/**
 * Quizzes Dataset Configuration
 * Gestion des QCM et tests d'admission
 */
export const quizzesConfig = {
  // === IDENTITY ===
  id: 'quizzes',
  entityType: 'quiz',
  label: 'Quiz',
  labelPlural: 'Quiz',
  icon: 'ClipboardList',

  // === ROUTES ===
  basePath: '/quiz-management',
  detailPath: '/quiz-management/quizzes/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'quizzes',
    fetchAction: 'fetchQuizzes',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'name',
      label: 'Nom',
      sortable: true,
    },
    {
      key: 'type',
      label: 'Type',
      render: 'typeBadge',
      renderConfig: {
        admission: { label: 'Admission', variant: 'primary' },
        technical: { label: 'Technique', variant: 'info' },
        language: { label: 'Langue', variant: 'warning' },
        other: { label: 'Autre', variant: 'default' },
      },
    },
    {
      key: 'questionsCount',
      label: 'Questions',
      align: 'center',
      render: 'count',
    },
    {
      key: 'duration',
      label: 'Duree',
      align: 'center',
      render: 'duration',
    },
    {
      key: 'passingScore',
      label: 'Score min.',
      align: 'center',
      render: 'percentage',
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        draft: { label: 'Brouillon', variant: 'default' },
        published: { label: 'Publie', variant: 'success' },
        archived: { label: 'Archive', variant: 'error' },
      },
    },
  ],

  // === FILTERS ===
  filters: [
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      options: [
        { value: '', label: 'Tous les statuts' },
        { value: 'draft', label: 'Brouillons' },
        { value: 'published', label: 'Publies' },
        { value: 'archived', label: 'Archives' },
      ],
    },
    {
      id: 'type',
      label: 'Type',
      field: 'type',
      type: 'select',
      options: [
        { value: '', label: 'Tous les types' },
        { value: 'admission', label: 'Admission' },
        { value: 'technical', label: 'Technique' },
        { value: 'language', label: 'Langue' },
        { value: 'other', label: 'Autre' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un quiz...',
    fields: ['name', 'description'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/quiz-management/quizzes/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
      {
        id: 'create',
        label: 'Nouveau Quiz',
        icon: 'Plus',
        variant: 'primary',
        navigateTo: '/quiz-management/quizzes/new',
      },
    ],
    row: [
      {
        id: 'delete',
        label: 'Supprimer',
        icon: 'Trash2',
        handler: 'deleteQuiz',
        variant: 'danger',
      },
    ],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total', icon: 'ClipboardList', color: 'primary' },
    {
      key: 'custom',
      label: 'Publies',
      icon: 'CheckCircle',
      color: 'green',
      compute: (data) => data.filter((q) => q.status === 'published').length,
    },
    {
      key: 'custom',
      label: 'Brouillons',
      icon: 'FileText',
      color: 'orange',
      compute: (data) => data.filter((q) => q.status === 'draft').length,
    },
  ],

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/quizzes',
    fields: [
      { csvKey: 'Nom', modelKey: 'name', label: 'Nom', required: true, example: 'Test admission 2025' },
      { csvKey: 'Description', modelKey: 'description', label: 'Description', example: 'Test general d\'admission' },
      { csvKey: 'Type', modelKey: 'type', label: 'Type : admission, technical, language, other', required: true, example: 'admission' },
      { csvKey: 'Specialite', modelKey: 'specialty', label: 'Specialite : coding, cybersecurity, data, cloud', example: '' },
      { csvKey: 'Duree (s)', modelKey: 'duration', label: 'Duree en secondes', required: true, example: '3600' },
      { csvKey: 'Score de passage', modelKey: 'passingScore', label: 'Score de passage (%)', required: true, example: '70' },
      { csvKey: 'Tentatives max', modelKey: 'maxAttempts', label: 'Tentatives max', example: '2' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut : draft, published, archived', example: 'draft' },
    ],
    transform: (mapped) => {
      const result = { ...mapped };
      if (result.duration) result.duration = parseInt(result.duration) || 3600;
      if (result.passingScore) result.passingScore = parseInt(result.passingScore) || 70;
      if (result.maxAttempts) result.maxAttempts = parseInt(result.maxAttempts) || 2;
      return result;
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'name', label: 'Nom' },
      { key: 'type', label: 'Type' },
      { key: 'specialty', label: 'Specialite' },
      { key: 'duration', label: 'Duree (s)' },
      { key: 'passingScore', label: 'Score de passage' },
      { key: 'maxAttempts', label: 'Tentatives max' },
      { key: 'status', label: 'Statut' },
      { key: 'questionsCount', label: 'Nb questions' },
    ],
  },
};

/**
 * Questions Dataset Configuration
 * Banque de questions
 */
export const questionsConfig = {
  // === IDENTITY ===
  id: 'questions',
  entityType: 'question',
  label: 'Question',
  labelPlural: 'Questions',
  icon: 'BookOpen',

  // === ROUTES ===
  basePath: '/quiz-management/questions',
  detailPath: '/quiz-management/questions/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'questions',
    fetchAction: 'fetchQuestions',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'text',
      label: 'Question',
      sortable: true,
    },
    {
      key: 'category',
      label: 'Categorie',
      render: 'badge',
    },
    {
      key: 'difficulty',
      label: 'Difficulte',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        easy: { label: 'Facile', variant: 'success' },
        medium: { label: 'Moyen', variant: 'warning' },
        hard: { label: 'Difficile', variant: 'error' },
      },
    },
    {
      key: 'type',
      label: 'Type',
      render: 'text',
    },
  ],

  // === FILTERS ===
  filters: [
    {
      id: 'difficulty',
      label: 'Difficulte',
      field: 'difficulty',
      type: 'select',
      options: [
        { value: '', label: 'Toutes' },
        { value: 'easy', label: 'Facile' },
        { value: 'medium', label: 'Moyen' },
        { value: 'hard', label: 'Difficile' },
      ],
    },
    {
      id: 'type',
      label: 'Type',
      field: 'type',
      type: 'select',
      options: [
        { value: '', label: 'Tous' },
        { value: 'single-choice', label: 'Choix unique' },
        { value: 'multiple-choice', label: 'Choix multiples' },
        { value: 'true-false', label: 'Vrai/Faux' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher une question...',
    fields: ['text', 'category'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/quiz-management/questions/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
      {
        id: 'create',
        label: 'Nouvelle Question',
        icon: 'Plus',
        variant: 'primary',
        navigateTo: '/quiz-management/questions/new',
      },
    ],
    row: [
      {
        id: 'edit',
        label: 'Modifier',
        icon: 'Edit2',
        navigateTo: '/quiz-management/questions/:id/edit',
      },
      {
        id: 'delete',
        label: 'Supprimer',
        icon: 'Trash2',
        handler: 'deleteQuestion',
        variant: 'danger',
      },
    ],
  },

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/questions',
    fields: [
      { csvKey: 'Question', modelKey: 'text', label: 'Texte de la question', required: true, example: 'Quelle est la difference entre TCP et UDP ?' },
      { csvKey: 'Type', modelKey: 'type', label: 'Type : single-choice, multiple-choice, true-false', required: true, example: 'single-choice' },
      { csvKey: 'Categorie', modelKey: 'category', label: 'Categorie', example: 'Reseau' },
      { csvKey: 'Difficulte', modelKey: 'difficulty', label: 'Difficulte : easy, medium, hard', required: true, example: 'medium' },
      { csvKey: 'Points', modelKey: 'points', label: 'Points', example: '1' },
      { csvKey: 'Choix 1', modelKey: 'choice1', label: 'Choix 1', example: 'TCP est oriente connexion' },
      { csvKey: 'Choix 2', modelKey: 'choice2', label: 'Choix 2', example: 'UDP est oriente connexion' },
      { csvKey: 'Choix 3', modelKey: 'choice3', label: 'Choix 3', example: 'Les deux sont identiques' },
      { csvKey: 'Choix 4', modelKey: 'choice4', label: 'Choix 4', example: 'Aucun des deux' },
      { csvKey: 'Reponse correcte', modelKey: 'correctAnswer', label: 'Indice(s) correct(s) (1-4, separes par |)', required: true, example: '1' },
    ],
    transform: (mapped) => {
      const result = { ...mapped };
      if (result.points) result.points = parseInt(result.points) || 1;
      // Build choices array
      const choices = [];
      const correctIndices = (result.correctAnswer || '').split('|').map(i => parseInt(i.trim()));
      for (let i = 1; i <= 4; i++) {
        const text = result[`choice${i}`];
        if (text) choices.push({ text, isCorrect: correctIndices.includes(i) });
        delete result[`choice${i}`];
      }
      result.choices = choices;
      delete result.correctAnswer;
      return result;
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'text', label: 'Question' },
      { key: 'type', label: 'Type' },
      { key: 'category', label: 'Categorie' },
      { key: 'difficulty', label: 'Difficulte' },
      { key: 'points', label: 'Points' },
    ],
  },
};
