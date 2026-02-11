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
  // Note: Uses enrollmentStore which is separate from apiStore
  // The wrapper component handles data fetching
  dataSource: {
    store: 'enrollmentStore',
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
  // Header actions handled by wrapper page
  actions: {
    header: [],
    row: [],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total', icon: 'ClipboardList', color: 'gray' },
    { key: 'admitted', label: 'Admis (a inscrire)', icon: 'Clock', color: 'amber' },
    { key: 'in_progress', label: 'En cours', icon: 'Clock', color: 'blue' },
    { key: 'completed', label: 'Inscrits', icon: 'CheckCircle', color: 'green' },
    { key: 'abandoned', label: 'Abandonnes', icon: 'XCircle', color: 'red' },
  ],
};
