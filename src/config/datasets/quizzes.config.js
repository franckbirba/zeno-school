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
  detailPath: '/quiz-management/:id',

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
    header: [],
    row: [],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total', icon: 'ClipboardList', color: 'primary' },
    { key: 'published', label: 'Publies', icon: 'CheckCircle', color: 'green' },
    { key: 'draft', label: 'Brouillons', icon: 'FileText', color: 'orange' },
  ],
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
    header: [],
    row: [],
  },
};
