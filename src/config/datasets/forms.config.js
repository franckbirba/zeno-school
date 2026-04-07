/**
 * Forms Dataset Configuration
 * Form builder system — forms, quizzes, surveys
 */
export const formsConfig = {
  // === IDENTITY ===
  id: 'forms',
  entityType: 'form',
  label: 'Formulaire',
  labelPlural: 'Formulaires',
  icon: 'FileText',

  // === ROUTES ===
  basePath: '/forms',
  detailPath: '/forms/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'forms',
    fetchAction: 'fetchForms',
    deleteAction: 'deleteForm',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView' },
    { id: 'grid', label: 'Grille', component: 'GridView', default: true },
  ],

  // === GRID CARD CONFIG ===
  cardConfig: {
    titleFields: ['title'],
    subtitleField: 'description',
    metaFields: [
      { field: 'modeLabel', icon: 'FileText' },
      { field: 'contextLabel', icon: 'Tag' },
    ],
  },

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'title',
      label: 'Titre',
      width: '25%',
      sortable: true,
    },
    {
      key: 'mode',
      label: 'Type',
      width: '10%',
      render: 'statusBadge',
      renderConfig: {
        form: { label: 'Formulaire', variant: 'info' },
        quiz: { label: 'Quiz', variant: 'warning' },
        survey: { label: 'Enquete', variant: 'violet' },
      },
    },
    {
      key: 'context',
      label: 'Contexte',
      width: '12%',
      render: 'statusBadge',
      renderConfig: {
        admission: { label: 'Admission', variant: 'primary' },
        registration: { label: 'Inscription', variant: 'blue' },
        satisfaction: { label: 'Satisfaction', variant: 'emerald' },
        campus_life: { label: 'Vie campus', variant: 'violet' },
        feedback: { label: 'Feedback', variant: 'amber' },
        other: { label: 'Autre', variant: 'default' },
      },
    },
    {
      key: 'status',
      label: 'Statut',
      width: '10%',
      render: 'statusBadge',
      renderConfig: {
        draft: { label: 'Brouillon', variant: 'default' },
        published: { label: 'Publie', variant: 'success' },
        archived: { label: 'Archive', variant: 'muted' },
      },
    },
    {
      key: 'targetRole',
      label: 'Cible',
      width: '10%',
    },
    {
      key: 'stats.totalResponses',
      label: 'Reponses',
      width: '10%',
      sortable: true,
    },
    {
      key: 'updatedAt',
      label: 'Modifie',
      width: '13%',
      format: 'dateRelative',
      sortable: true,
    },
  ],

  // === FILTERS ===
  filters: [
    {
      id: 'mode',
      label: 'Type',
      field: 'mode',
      type: 'select',
      options: [
        { value: 'form', label: 'Formulaire' },
        { value: 'quiz', label: 'Quiz' },
        { value: 'survey', label: 'Enquete' },
      ],
      allLabel: 'Tous les types',
    },
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      options: [
        { value: 'draft', label: 'Brouillon' },
        { value: 'published', label: 'Publie' },
        { value: 'archived', label: 'Archive' },
      ],
      allLabel: 'Tous les statuts',
    },
    {
      id: 'context',
      label: 'Contexte',
      field: 'context',
      type: 'select',
      options: [
        { value: 'admission', label: 'Admission' },
        { value: 'registration', label: 'Inscription' },
        { value: 'satisfaction', label: 'Satisfaction' },
        { value: 'campus_life', label: 'Vie campus' },
        { value: 'feedback', label: 'Feedback' },
        { value: 'other', label: 'Autre' },
      ],
      allLabel: 'Tous les contextes',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un formulaire...',
    fields: ['title', 'description'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/forms/import' },
      { id: 'add', label: 'Nouveau formulaire', icon: 'Plus', variant: 'primary-solid', navigateTo: '/forms/new' },
    ],
  },

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/forms',
    fields: [
      { key: 'title', label: 'Titre', required: true },
      { key: 'description', label: 'Description' },
      { key: 'mode', label: 'Type (form/quiz/survey)' },
      { key: 'context', label: 'Contexte (admission/registration/satisfaction/campus_life/feedback/other)' },
      { key: 'status', label: 'Statut (draft/published/archived)' },
    ],
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'title', label: 'Titre' },
      { key: 'mode', label: 'Type' },
      { key: 'context', label: 'Contexte' },
      { key: 'status', label: 'Statut' },
      { key: 'targetRole', label: 'Cible' },
      { key: 'stats.totalResponses', label: 'Reponses' },
      { key: 'updatedAt', label: 'Modifie le' },
    ],
  },

  // === PAGE SIZE ===
  pageSize: 25,
};
