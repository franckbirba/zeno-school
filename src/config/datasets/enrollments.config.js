/**
 * Enrollments Dataset Configuration
 * Pipeline d'inscription post-admission
 */
export const enrollmentsConfig = {
  // === IDENTITY ===
  id: 'enrollments',
  entityType: 'enrollment',
  label: 'Inscription',
  labelPlural: 'Inscriptions',
  icon: 'ClipboardList',

  // === ROUTES ===
  basePath: '/enrollments',
  detailPath: '/enrollments/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'enrollments',
    fetchAction: 'fetchEnrollments',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'candidateName',
      label: 'Candidat',
      sortable: true,
      render: 'custom', // Custom render in wrapper
    },
    {
      key: 'program',
      label: 'Programme',
      sortable: true,
    },
    {
      key: 'progress',
      label: 'Progression',
      align: 'center',
      render: 'progressBar',
    },
    {
      key: 'currentStep',
      label: 'Etape',
      muted: true,
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        pending: { label: 'En attente', variant: 'default' },
        in_progress: { label: 'En cours', variant: 'info' },
        completed: { label: 'Inscrit', variant: 'success' },
        abandoned: { label: 'Abandonne', variant: 'error' },
        cancelled: { label: 'Annule', variant: 'default' },
        admitted: { label: 'Admis', variant: 'warning' },
      },
    },
    {
      key: 'createdAt',
      label: 'Date',
      render: 'date',
      muted: true,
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
        { value: '', label: 'Tous' },
        { value: 'admitted', label: 'Admis (a inscrire)' },
        { value: 'in_progress', label: 'En cours' },
        { value: 'completed', label: 'Inscrits' },
        { value: 'abandoned', label: 'Abandonnes' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un candidat...',
    fields: ['candidateSnapshot.firstName', 'candidateSnapshot.lastName', 'candidateSnapshot.email'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/enrollments/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
    ],
    row: [
      {
        id: 'view',
        label: 'Voir',
        icon: 'Eye',
        navigateTo: '/enrollments/:id',
      },
    ],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total', icon: 'ClipboardList', color: 'gray' },
    {
      key: 'custom',
      label: 'En cours',
      icon: 'Clock',
      color: 'blue',
      compute: (data) => data.filter((e) => e.status === 'in_progress').length,
    },
    {
      key: 'custom',
      label: 'Inscrits',
      icon: 'CheckCircle',
      color: 'green',
      compute: (data) => data.filter((e) => e.status === 'completed').length,
    },
    {
      key: 'custom',
      label: 'Abandonnes',
      icon: 'XCircle',
      color: 'red',
      compute: (data) => data.filter((e) => e.status === 'abandoned').length,
    },
  ],

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/enrollments',
    fields: [
      { csvKey: 'Candidate ID', modelKey: 'candidateId', label: 'ID du candidat (ObjectId)', required: true, example: '507f1f77bcf86cd799439011' },
      { csvKey: 'Cursus ID', modelKey: 'cursusId', label: 'ID du cursus (ObjectId)', required: true, example: '507f1f77bcf86cd799439012' },
      { csvKey: 'Promotion ID', modelKey: 'promotionId', label: 'ID de la promotion (ObjectId)', example: '507f1f77bcf86cd799439013' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut : pending, in_progress, completed, abandoned, cancelled', example: 'pending' },
      { csvKey: 'Assigne a', modelKey: 'assignedTo', label: 'Personne en charge', example: 'Admin' },
    ],
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'candidateName', label: 'Candidat' },
      { key: 'candidateSnapshot.email', label: 'Email' },
      { key: 'program', label: 'Programme' },
      { key: 'status', label: 'Statut' },
      { key: 'progress', label: 'Progression (%)' },
      { key: 'currentStep', label: 'Etape' },
      { key: 'createdAt', label: 'Date' },
    ],
  },
};
