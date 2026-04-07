/**
 * Campaigns Dataset Configuration
 * Admission campaigns management
 */
export const campaignsConfig = {
  // === IDENTITY ===
  id: 'campaigns',
  entityType: 'campaign',
  label: 'Campagne',
  labelPlural: 'Campagnes',
  icon: 'Target',

  // === ROUTES ===
  basePath: '/campaigns',
  detailPath: '/campaigns/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'campaigns',
    fetchAction: 'fetchCampaigns',
    updateAction: 'updateCampaign',
    deleteAction: 'deleteCampaign',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
    { id: 'kanban', label: 'Kanban', component: 'KanbanView' },
  ],

  // === KANBAN CONFIG ===
  kanban: {
    groupField: 'status',
    stages: [
      { id: 'draft', label: 'Brouillon', icon: 'FileEdit', color: 'gray' },
      { id: 'active', label: 'Active', icon: 'Play', color: 'green' },
      { id: 'paused', label: 'En pause', icon: 'Pause', color: 'amber' },
      { id: 'completed', label: 'Terminee', icon: 'CheckCircle', color: 'blue' },
      { id: 'archived', label: 'Archivee', icon: 'Archive', color: 'gray' },
    ],
    cardConfig: {
      titleFields: ['name'],
      subtitleField: 'description',
      metaFields: [
        { field: 'channels', icon: 'Radio' },
      ],
      dateField: 'startDate',
    },
  },

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'name',
      label: 'Campagne',
      width: '25%',
      sortable: true,
    },
    {
      key: 'status',
      label: 'Statut',
      width: '12%',
      render: 'statusBadge',
      renderConfig: {
        draft: { label: 'Brouillon', variant: 'default' },
        active: { label: 'Active', variant: 'success' },
        paused: { label: 'En pause', variant: 'warning' },
        completed: { label: 'Terminee', variant: 'info' },
        archived: { label: 'Archivee', variant: 'default' },
      },
    },
    {
      key: 'startDate',
      label: 'Debut',
      width: '10%',
      format: 'date',
      sortable: true,
    },
    {
      key: 'endDate',
      label: 'Fin',
      width: '10%',
      format: 'date',
      sortable: true,
    },
    {
      key: 'stats.totalLeads',
      label: 'Leads',
      width: '8%',
      sortable: true,
    },
    {
      key: 'stats.totalCandidates',
      label: 'Candidats',
      width: '8%',
      sortable: true,
    },
    {
      key: 'stats.totalAdmitted',
      label: 'Admis',
      width: '8%',
      sortable: true,
    },
    {
      key: 'stats.conversionRate',
      label: 'Conversion',
      width: '8%',
      format: 'percent',
      sortable: true,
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
        { value: 'draft', label: 'Brouillon' },
        { value: 'active', label: 'Active' },
        { value: 'paused', label: 'En pause' },
        { value: 'completed', label: 'Terminee' },
        { value: 'archived', label: 'Archivee' },
      ],
      allLabel: 'Tous les statuts',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher une campagne...',
    fields: ['name', 'description', 'tags'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/campaigns/import' },
      { id: 'add', label: 'Nouvelle campagne', icon: 'Plus', variant: 'primary-solid', navigateTo: '/campaigns/new' },
    ],
  },

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/campaigns',
    fields: [
      { csvKey: 'Campagne', modelKey: 'name', label: 'Nom de la campagne', required: true, example: 'JPO Mars 2026' },
      { csvKey: 'Description', modelKey: 'description', label: 'Description', required: false, example: 'Journee portes ouvertes campus Abidjan' },
      { csvKey: 'Type', modelKey: 'type', label: 'Type de campagne', required: false, example: 'event' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut', required: false, example: 'draft' },
      { csvKey: 'Date debut', modelKey: 'startDate', label: 'Date de debut', required: false, example: '2026-03-15' },
      { csvKey: 'Date fin', modelKey: 'endDate', label: 'Date de fin', required: false, example: '2026-03-30' },
      { csvKey: 'Budget', modelKey: 'budget', label: 'Budget (FCFA)', required: false, example: '500000' },
      { csvKey: 'Audience', modelKey: 'targetAudience', label: 'Audience cible', required: false, example: 'Lyceens terminale Abidjan' },
    ],
  },
};
