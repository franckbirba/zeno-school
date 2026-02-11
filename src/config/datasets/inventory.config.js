/**
 * Inventory Dataset Configuration
 */
export const inventoryConfig = {
  // === IDENTITY ===
  id: 'inventory',
  entityType: 'inventoryItem',
  label: 'Equipement',
  labelPlural: 'Inventaire',
  icon: 'Package',

  // === ROUTES ===
  basePath: '/inventory',
  detailPath: '/inventory/:id',
  createPath: '/inventory/new',
  editPath: '/inventory/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'inventory',
    fetchAction: 'fetchInventory',
    createAction: 'addInventoryItem',
    updateAction: 'updateInventoryItem',
    deleteAction: 'deleteInventoryItem',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'grid', label: 'Grille', component: 'GridView', default: true },
    { id: 'table', label: 'Liste', component: 'TableView' },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'name',
      label: 'Equipement',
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
      key: 'category',
      label: 'Categorie',
      sortable: true,
      render: 'statusBadge',
      renderConfig: {
        computer: { label: 'Ordinateur', variant: 'info' },
        laptop: { label: 'Portable', variant: 'info' },
        printer: { label: 'Imprimante', variant: 'default' },
        projector: { label: 'Videoprojecteur', variant: 'purple' },
        screen: { label: 'Ecran', variant: 'info' },
        network: { label: 'Reseau', variant: 'success' },
        server: { label: 'Serveur', variant: 'default' },
        audiovisual: { label: 'Audiovisuel', variant: 'purple' },
        climate: { label: 'Climatisation', variant: 'info' },
        furniture: { label: 'Mobilier', variant: 'warning' },
        whiteboard: { label: 'Tableau', variant: 'success' },
        security: { label: 'Securite', variant: 'error' },
        other: { label: 'Autre', variant: 'default' },
      },
    },
    {
      key: 'brand',
      label: 'Marque',
      muted: true,
    },
    {
      key: 'roomName',
      label: 'Emplacement',
      muted: true,
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        operational: { label: 'Operationnel', variant: 'success' },
        in_use: { label: 'En utilisation', variant: 'info' },
        maintenance: { label: 'Maintenance', variant: 'warning' },
        repair: { label: 'En reparation', variant: 'warning' },
        broken: { label: 'Hors service', variant: 'error' },
        retired: { label: 'Retire', variant: 'default' },
        storage: { label: 'Stockage', variant: 'default' },
      },
    },
    {
      key: 'condition',
      label: 'Condition',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        new: { label: 'Neuf', variant: 'success' },
        excellent: { label: 'Excellent', variant: 'success' },
        good: { label: 'Bon', variant: 'info' },
        fair: { label: 'Correct', variant: 'warning' },
        poor: { label: 'Mauvais', variant: 'error' },
        damaged: { label: 'Endommage', variant: 'error' },
      },
    },
    {
      key: 'purchasePrice',
      label: 'Prix',
      align: 'right',
      sortable: true,
      render: 'currency',
      renderConfig: {
        currency: 'FCFA',
      },
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'inventoryCard',
    icon: 'Package',
    titleField: 'name',
    subtitleField: 'code',
    fields: [
      { key: 'roomName', icon: 'MapPin' },
      { key: 'brand', icon: 'Tag' },
    ],
  },

  // === FILTERS ===
  filters: [
    {
      id: 'category',
      label: 'Categorie',
      field: 'category',
      type: 'select',
      options: [
        { value: '', label: 'Toutes categories' },
        { value: 'computer', label: 'Ordinateurs' },
        { value: 'laptop', label: 'Portables' },
        { value: 'printer', label: 'Imprimantes' },
        { value: 'projector', label: 'Videoprojecteurs' },
        { value: 'screen', label: 'Ecrans' },
        { value: 'network', label: 'Reseau' },
        { value: 'server', label: 'Serveurs' },
        { value: 'audiovisual', label: 'Audiovisuel' },
        { value: 'climate', label: 'Climatisation' },
        { value: 'furniture', label: 'Mobilier' },
        { value: 'whiteboard', label: 'Tableaux' },
        { value: 'security', label: 'Securite' },
        { value: 'other', label: 'Autres' },
      ],
    },
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      options: [
        { value: '', label: 'Tous statuts' },
        { value: 'operational', label: 'Operationnel' },
        { value: 'in_use', label: 'En utilisation' },
        { value: 'maintenance', label: 'Maintenance' },
        { value: 'repair', label: 'En reparation' },
        { value: 'broken', label: 'Hors service' },
        { value: 'retired', label: 'Retire' },
        { value: 'storage', label: 'Stockage' },
      ],
    },
    {
      id: 'purchasePrice',
      label: 'Prix',
      field: 'purchasePrice',
      filterType: 'range',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher par nom, code, marque...',
    fields: ['name', 'code', 'brand', 'serialNumber'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      {
        id: 'export',
        label: 'Exporter',
        icon: 'Download',
        variant: 'secondary',
        handler: 'exportInventory',
      },
      {
        id: 'add',
        label: 'Ajouter',
        icon: 'Plus',
        variant: 'primary-solid',
        navigateTo: '/inventory/new',
      },
    ],
    row: [
      { id: 'edit', icon: 'Edit2', navigateTo: '/inventory/:id/edit' },
      { id: 'delete', icon: 'Trash2', handler: 'delete' },
    ],
  },

  // === STATS ===
  stats: [
    {
      id: 'total',
      label: 'Total equipements',
      icon: 'Package',
      color: 'blue',
      compute: (data) => data.reduce((sum, i) => sum + (i.quantity || 1), 0),
    },
    {
      id: 'operational',
      label: 'Operationnels',
      icon: 'CheckCircle',
      color: 'green',
      compute: (data) => data.filter(i => i.status === 'operational').reduce((sum, i) => sum + (i.quantity || 1), 0),
    },
    {
      id: 'maintenance',
      label: 'En maintenance',
      icon: 'Wrench',
      color: 'orange',
      compute: (data) => data.filter(i => ['maintenance', 'repair'].includes(i.status)).reduce((sum, i) => sum + (i.quantity || 1), 0),
    },
    {
      id: 'totalValue',
      label: 'Valeur totale',
      icon: 'BarChart3',
      color: 'purple',
      compute: (data) => {
        const total = data.reduce((sum, i) => sum + ((i.purchasePrice || 0) * (i.quantity || 1)), 0);
        return total > 1000000
          ? `${(total / 1000000).toFixed(1)}M FCFA`
          : `${(total / 1000).toFixed(0)}K FCFA`;
      },
    },
  ],
};
