/**
 * Class Councils Dataset Configuration
 */
export const classCouncilsConfig = {
  // === IDENTITY ===
  id: 'classCouncils',
  entityType: 'classCouncil',
  label: 'Conseil de Classe',
  labelPlural: 'Conseils de Classe',
  icon: 'Users',

  // === ROUTES ===
  basePath: '/class-councils',
  detailPath: '/class-councils/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'classCouncils',
    fetchAction: 'fetchClassCouncils',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'sessionCode',
      label: 'Session',
      sortable: true,
    },
    {
      key: 'promotionName',
      label: 'Promotion',
      sortable: true,
    },
    {
      key: 'academicYear',
      label: 'Annee',
      align: 'center',
    },
    {
      key: 'semester',
      label: 'Semestre',
      align: 'center',
    },
    {
      key: 'scheduledDate',
      label: 'Date',
      render: 'date',
      sortable: true,
    },
    {
      key: 'studentCases',
      label: 'Etudiants',
      align: 'center',
      render: 'count',
      renderConfig: {
        accessor: 'length',
      },
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        scheduled: { label: 'Planifie', variant: 'info' },
        in_progress: { label: 'En cours', variant: 'warning' },
        completed: { label: 'Termine', variant: 'success' },
        cancelled: { label: 'Annule', variant: 'default' },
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
      optionsFromData: true,
      allLabel: 'Tous les statuts',
      labelMap: {
        scheduled: 'Planifie',
        in_progress: 'En cours',
        completed: 'Termine',
        cancelled: 'Annule',
      },
    },
    {
      id: 'semester',
      label: 'Semestre',
      field: 'semester',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les semestres',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher par code ou promotion...',
    fields: ['sessionCode', 'promotionName', 'program'],
  },

  // === ACTIONS ===
  // Note: Header actions handled by wrapper page (ClassCouncilsDataset.jsx)
  actions: {
    header: [],
    row: [
      { id: 'view', icon: 'Eye', modal: 'CouncilDetailModal' },
    ],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total Conseils', icon: 'Users', color: 'primary' },
    { key: 'scheduled', label: 'Planifies', icon: 'Calendar', color: 'blue' },
    { key: 'in_progress', label: 'En cours', icon: 'Play', color: 'orange' },
    { key: 'completed', label: 'Termines', icon: 'CheckCircle', color: 'green' },
  ],
};
