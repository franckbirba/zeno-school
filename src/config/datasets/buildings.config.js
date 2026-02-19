/**
 * Buildings Dataset Configuration
 */
export const buildingsConfig = {
  // === IDENTITY ===
  id: 'buildings',
  entityType: 'building',
  label: 'Batiment',
  labelPlural: 'Batiments',
  icon: 'Building2',

  // === ROUTES ===
  basePath: '/buildings',
  detailPath: '/buildings/:id',
  createPath: '/buildings/new',
  editPath: '/buildings/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'buildings',
    fetchAction: 'fetchBuildings',
    createAction: 'addBuilding',
    updateAction: 'updateBuilding',
    deleteAction: 'deleteBuilding',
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
      label: 'Nom',
      sortable: true,
      render: 'text',
    },
    {
      key: 'code',
      label: 'Code',
      sortable: true,
      render: 'badge',
      renderConfig: {
        variant: 'default',
      },
    },
    {
      key: 'address',
      label: 'Adresse',
      muted: true,
    },
    {
      key: 'floorsCount',
      label: 'Etages',
      align: 'center',
      render: 'number',
      computed: (row) => row.floors?.length || 0,
    },
    {
      key: 'active',
      label: 'Statut',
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
    template: 'buildingCard',
    icon: 'Building2',
    titleField: 'name',
    subtitleField: 'code',
    fields: [
      { key: 'address', icon: 'MapPin' },
      { key: 'floorsCount', label: 'Etages', computed: (row) => row.floors?.length || 0 },
    ],
  },

  // === FILTERS ===
  filters: [
    {
      id: 'status',
      label: 'Statut',
      field: 'active',
      type: 'select',
      options: [
        { value: '', label: 'Tous' },
        { value: 'true', label: 'Actifs' },
        { value: 'false', label: 'Inactifs' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un batiment...',
    fields: ['name', 'code', 'address'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/buildings/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
      {
        id: 'add',
        label: 'Nouveau batiment',
        icon: 'Plus',
        variant: 'primary-solid',
        navigateTo: '/buildings/new',
      },
    ],
    row: [
      { id: 'edit', icon: 'Edit2', navigateTo: '/buildings/:id/edit' },
      { id: 'delete', icon: 'Trash2', handler: 'delete' },
    ],
  },

  // === STATS ===
  stats: [
    {
      id: 'total',
      label: 'Batiments',
      icon: 'Building2',
      color: 'primary',
      compute: (data) => data.length,
    },
    {
      id: 'floors',
      label: 'Etages au total',
      icon: 'Layers',
      color: 'green',
      compute: (data) => data.reduce((acc, b) => acc + (b.floors?.length || 0), 0),
    },
    {
      id: 'active',
      label: 'Actifs',
      icon: 'CheckCircle',
      color: 'orange',
      compute: (data) => data.filter(b => b.active !== false).length,
    },
  ],

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/buildings',
    fields: [
      { csvKey: 'Code', modelKey: 'code', label: 'Code', required: true, example: 'BAT-A' },
      { csvKey: 'Nom', modelKey: 'name', label: 'Nom', required: true, example: 'Batiment Principal' },
      { csvKey: 'Adresse', modelKey: 'address', label: 'Adresse', example: 'Zone 4, Marcory' },
      { csvKey: 'Description', modelKey: 'description', label: 'Description', example: 'Batiment administratif' },
      { csvKey: 'Actif', modelKey: 'active', label: 'Actif (oui/non)', example: 'oui' },
      { csvKey: 'Contact', modelKey: 'contactPerson', label: 'Personne de contact', example: 'Jean Martin' },
      { csvKey: 'Telephone', modelKey: 'contactPhone', label: 'Telephone', example: '+225 07 00 00 00' },
      { csvKey: 'Email', modelKey: 'contactEmail', label: 'Email', example: 'admin@epitech.bj' },
    ],
    transform: (mapped) => {
      const result = { ...mapped };
      if (result.active !== undefined) {
        const val = result.active.toLowerCase();
        result.active = val === 'oui' || val === 'true' || val === '1';
      }
      return result;
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'code', label: 'Code' },
      { key: 'name', label: 'Nom' },
      { key: 'address', label: 'Adresse' },
      { key: 'active', label: 'Actif', format: 'boolean' },
      { key: 'contactPerson', label: 'Contact' },
      { key: 'contactPhone', label: 'Telephone' },
      { key: 'contactEmail', label: 'Email' },
    ],
    filename: 'batiments',
    sheetName: 'Batiments',
  },
};
