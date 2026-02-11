/**
 * TIG (Travaux d'Interet General) Dataset Configuration
 */
export const tigConfig = {
  // === IDENTITY ===
  id: 'tigs',
  entityType: 'tig',
  label: 'TIG',
  labelPlural: 'Travaux d\'Interet General',
  icon: 'ClipboardCheck',

  // === ROUTES ===
  basePath: '/tig-management',
  detailPath: '/tig-management/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'tigs',
    fetchAction: 'fetchTIGs',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'studentName',
      label: 'Etudiant',
      sortable: true,
    },
    {
      key: 'reason',
      label: 'Motif',
      sortable: true,
    },
    {
      key: 'hoursRequired',
      label: 'Heures requises',
      align: 'center',
      render: 'hours',
    },
    {
      key: 'hoursCompleted',
      label: 'Heures effectuees',
      align: 'center',
      render: 'hours',
    },
    {
      key: 'progress',
      label: 'Progression',
      align: 'center',
      render: 'progressBar',
      // Computed from hoursCompleted / hoursRequired
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        assigned: { label: 'Assigne', variant: 'info' },
        in_progress: { label: 'En cours', variant: 'warning' },
        completed: { label: 'Termine', variant: 'success' },
        cancelled: { label: 'Annule', variant: 'default' },
      },
    },
    {
      key: 'deadline',
      label: 'Echeance',
      render: 'date',
    },
  ],

  // === FILTERS ===
  filters: [
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les statuts',
      labelMap: {
        assigned: 'Assigne',
        in_progress: 'En cours',
        completed: 'Termine',
        cancelled: 'Annule',
      },
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher par etudiant ou motif...',
    fields: ['studentName', 'reason', 'studentMatricule'],
  },

  // === ACTIONS ===
  // Note: Header actions handled by wrapper page (TIGDataset.jsx)
  actions: {
    header: [],
    row: [
      { id: 'view', icon: 'Eye', modal: 'TIGDetailModal' },
    ],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total TIG', icon: 'ClipboardCheck', color: 'primary' },
    { key: 'assigned', label: 'Assignes', icon: 'Clock', color: 'blue' },
    { key: 'in_progress', label: 'En cours', icon: 'Clock', color: 'orange' },
    { key: 'completed', label: 'Termines', icon: 'CheckCircle', color: 'green' },
  ],
};
