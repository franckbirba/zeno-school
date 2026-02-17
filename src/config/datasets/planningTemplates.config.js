/**
 * Planning Templates Dataset Configuration
 * Gestion des modèles de rétro-planning
 */
export const planningTemplatesConfig = {
  // === IDENTITY ===
  id: 'planningTemplates',
  entityType: 'planningTemplate',
  label: 'Modèle',
  labelPlural: 'Modèles de Planning',
  icon: 'LayoutTemplate',

  // === ROUTES ===
  basePath: '/planning-templates',
  detailPath: '/planning-templates/:id',
  editPath: '/planning-templates/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'planningTemplates',
    fetchAction: 'fetchPlanningTemplates',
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
      label: 'Nom du modèle',
      sortable: true,
      primary: true,
      width: '30%',
    },
    {
      key: 'description',
      label: 'Description',
      width: '35%',
      muted: true,
    },
    {
      key: 'duration',
      label: 'Durée',
      width: '12%',
      align: 'center',
    },
    {
      key: 'usageCount',
      label: 'Utilisations',
      width: '10%',
      align: 'center',
      render: 'custom',
      renderFn: (item) => item.usageCount || 0,
    },
    {
      key: 'isActive',
      label: 'Statut',
      width: '13%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        true: { label: 'Actif', variant: 'success' },
        false: { label: 'Inactif', variant: 'default' },
      },
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'planningTemplateCard',
  },

  // === FILTERS ===
  filters: [
    {
      id: 'isActive',
      label: 'Statut',
      field: 'isActive',
      type: 'select',
      options: [
        { value: '', label: 'Tous les statuts' },
        { value: 'true', label: 'Actif' },
        { value: 'false', label: 'Inactif' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un modèle...',
    fields: ['name', 'description'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      {
        id: 'create',
        label: 'Nouveau Modèle',
        icon: 'Plus',
        variant: 'primary',
        navigateTo: '/planning-templates/new',
      },
    ],
    row: [
      {
        id: 'edit',
        label: 'Modifier',
        icon: 'Edit2',
        navigateTo: '/planning-templates/:id/edit',
      },
      {
        id: 'duplicate',
        label: 'Dupliquer',
        icon: 'Copy',
        handler: 'duplicateTemplate',
      },
      {
        id: 'delete',
        label: 'Supprimer',
        icon: 'Trash2',
        handler: 'deleteTemplate',
        variant: 'danger',
      },
    ],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total', icon: 'LayoutTemplate', color: 'blue' },
    { key: 'active', label: 'Actifs', icon: 'CheckCircle', color: 'green' },
  ],
};
