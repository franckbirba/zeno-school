/**
 * Retro Projects Dataset Configuration
 * Liste des projets de retro-planning
 */
export const retroProjectsConfig = {
  // === IDENTITY ===
  id: 'retroProjects',
  entityType: 'retroProject',
  label: 'Projet',
  labelPlural: 'Projets Rétro-Planning',
  icon: 'GanttChartSquare',

  // === ROUTES ===
  basePath: '/retro-planning',
  detailPath: '/retro-planning/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'retroProjects',
    fetchAction: 'fetchRetroProjects',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
    { id: 'grid', label: 'Grille', component: 'GridView' },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'name',
      label: 'Projet',
      sortable: true,
      primary: true,
      width: '25%',
    },
    {
      key: 'status',
      label: 'Statut',
      width: '12%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        'en cours': { label: 'En cours', variant: 'info' },
        'terminé': { label: 'Terminé', variant: 'success' },
        'suspendu': { label: 'Suspendu', variant: 'warning' },
      },
    },
    {
      key: 'startDate',
      label: 'Début',
      width: '12%',
      format: 'date',
      sortable: true,
    },
    {
      key: 'endDate',
      label: 'Fin',
      width: '12%',
      format: 'date',
      sortable: true,
    },
    {
      key: 'manager',
      label: 'Responsable',
      width: '15%',
      sortable: true,
    },
    {
      key: 'description',
      label: 'Description',
      width: '24%',
      muted: true,
    },
  ],

  // === GRID CARD ===
  gridCard: {
    titleField: 'name',
    subtitleField: 'description',
    metaFields: [
      { field: 'status', icon: 'Activity' },
      { field: 'manager', icon: 'User' },
    ],
    dateField: 'startDate',
  },

  // === FILTERS ===
  filters: [
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      options: [
        { value: '', label: 'Tous les statuts' },
        { value: 'en cours', label: 'En cours' },
        { value: 'terminé', label: 'Terminé' },
        { value: 'suspendu', label: 'Suspendu' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un projet...',
    fields: ['name', 'description', 'manager'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      {
        id: 'create',
        label: 'Nouveau Projet',
        icon: 'Plus',
        variant: 'primary',
        navigateTo: '/retro-planning/new',
      },
    ],
    row: [
      {
        id: 'view',
        label: 'Voir',
        icon: 'Eye',
        navigateTo: '/retro-planning/:id',
      },
      {
        id: 'delete',
        label: 'Supprimer',
        icon: 'Trash2',
        handler: 'deleteRetroProject',
        variant: 'danger',
      },
    ],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total', icon: 'GanttChartSquare', color: 'blue' },
    {
      key: 'custom',
      label: 'En cours',
      icon: 'PlayCircle',
      color: 'primary',
      compute: (data) => data.filter((p) => p.status === 'en cours').length,
    },
    {
      key: 'custom',
      label: 'Termines',
      icon: 'CheckCircle2',
      color: 'green',
      compute: (data) => data.filter((p) => p.status === 'terminé').length,
    },
  ],
};
