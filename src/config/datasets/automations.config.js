/**
 * Automations Dataset Configuration
 * Marketing automation workflows
 */
export const automationsConfig = {
  // === IDENTITY ===
  id: 'automations',
  entityType: 'automation',
  label: 'Automation',
  labelPlural: 'Automations',
  icon: 'Zap',

  // === ROUTES ===
  basePath: '/marketing/automations',
  detailPath: '/marketing/automations/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'automations',
    fetchAction: 'fetchAutomations',
    updateAction: 'updateAutomation',
    deleteAction: 'deleteAutomation',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView' },
    { id: 'grid', label: 'Grille', component: 'GridView', default: true },
  ],

  // === GRID CARD CONFIG ===
  cardConfig: {
    titleFields: ['name'],
    subtitleField: 'description',
    metaFields: [
      { field: 'triggerLabel', icon: 'Zap' },
      { field: 'entityType', icon: 'Database' },
    ],
  },

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'name',
      label: 'Nom',
      width: '25%',
      sortable: true,
    },
    {
      key: 'triggerLabel',
      label: 'Declencheur',
      width: '18%',
    },
    {
      key: 'status',
      label: 'Statut',
      width: '10%',
      render: 'statusBadge',
      renderConfig: {
        active: { label: 'Active', variant: 'success' },
        paused: { label: 'En pause', variant: 'warning' },
        draft: { label: 'Brouillon', variant: 'default' },
        archived: { label: 'Archivee', variant: 'muted' },
      },
    },
    {
      key: 'entityType',
      label: 'Entite',
      width: '10%',
    },
    {
      key: 'actionsCount',
      label: 'Actions',
      width: '8%',
      sortable: true,
    },
    {
      key: 'executionsCount',
      label: 'Executions',
      width: '10%',
      sortable: true,
    },
    {
      key: 'lastRunAt',
      label: 'Derniere execution',
      width: '14%',
      format: 'dateRelative',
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
        { value: 'active', label: 'Active' },
        { value: 'paused', label: 'En pause' },
        { value: 'draft', label: 'Brouillon' },
        { value: 'archived', label: 'Archivee' },
      ],
      allLabel: 'Tous les statuts',
    },
    {
      id: 'entityType',
      label: 'Entite',
      field: 'entityType',
      type: 'select',
      options: [
        { value: 'candidate', label: 'Candidat' },
        { value: 'student', label: 'Etudiant' },
        { value: 'contact', label: 'Contact' },
        { value: 'payment', label: 'Paiement' },
      ],
      allLabel: 'Toutes les entites',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher une automation...',
    fields: ['name', 'description', 'tags'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/marketing/automations/import' },
      { id: 'add', label: 'Nouvelle automation', icon: 'Plus', variant: 'primary-solid', navigateTo: '/marketing/automations/new' },
    ],
  },

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/automations',
    fields: [
      { csvKey: 'Nom', modelKey: 'name', label: 'Nom de l\'automation', required: true, example: 'Relance candidats inactifs' },
      { csvKey: 'Description', modelKey: 'description', label: 'Description', required: false, example: 'Envoie un email de relance apres 7 jours sans activite' },
      { csvKey: 'Entite', modelKey: 'entityType', label: 'Type d\'entite cible', required: false, example: 'candidate' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut (draft/active/paused)', required: false, example: 'draft' },
      { csvKey: 'Declencheur', modelKey: 'triggerType', label: 'Type de declencheur', required: false, example: 'status_change' },
    ],
  },
};
