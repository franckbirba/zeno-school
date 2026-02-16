/**
 * Rooms Dataset Configuration
 */
export const roomsConfig = {
  // === IDENTITY ===
  id: 'rooms',
  entityType: 'room',
  label: 'Salle',
  labelPlural: 'Salles',
  icon: 'DoorOpen',

  // === ROUTES ===
  basePath: '/rooms',
  detailPath: '/rooms/:id',
  createPath: '/rooms/new',
  editPath: '/rooms/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'rooms',
    fetchAction: 'fetchRooms',
    createAction: 'addRoom',
    updateAction: 'updateRoom',
    deleteAction: 'deleteRoom',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'planning', label: 'Planning', component: 'RoomPlanningView', default: true },
    { id: 'table', label: 'Liste', component: 'TableView' },
    { id: 'grid', label: 'Grille', component: 'GridView' },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'name',
      label: 'Salle',
      width: '25%',
      sortable: true,
      truncate: false,
      render: 'text',
    },
    {
      key: 'code',
      label: 'Code',
      width: '9%',
      sortable: true,
      render: 'badge',
      renderConfig: {
        variant: 'default',
      },
    },
    {
      key: 'buildingName',
      label: 'Batiment',
      width: '18%',
      sortable: true,
      muted: true,
      responsive: 'md',
    },
    {
      key: 'floor',
      label: 'Etage',
      width: '7%',
      muted: true,
      responsive: 'lg',
    },
    {
      key: 'capacity',
      label: 'Capacite',
      width: '9%',
      align: 'center',
      sortable: true,
      render: 'number',
    },
    {
      key: 'type',
      label: 'Type',
      width: '12%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        classroom: { label: 'Salle de cours', variant: 'info' },
        amphitheater: { label: 'Amphi', variant: 'purple' },
        lab: { label: 'Laboratoire', variant: 'success' },
        meeting: { label: 'Reunion', variant: 'warning' },
        coworking: { label: 'Coworking', variant: 'default' },
        other: { label: 'Autre', variant: 'default' },
      },
      responsive: 'lg',
    },
    {
      key: 'status',
      label: 'Statut',
      width: '10%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        available: { label: 'Disponible', variant: 'success' },
        occupied: { label: 'Occupee', variant: 'warning' },
        maintenance: { label: 'Maintenance', variant: 'error' },
        reserved: { label: 'Reservee', variant: 'info' },
      },
      responsive: 'xl',
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'roomCard',
    icon: 'DoorOpen',
    titleField: 'name',
    subtitleField: 'code',
    fields: [
      { key: 'buildingName', icon: 'Building2' },
      { key: 'floor', icon: 'Layers' },
      { key: 'capacity', icon: 'Users', label: 'places' },
    ],
  },

  // === FILTERS ===
  filters: [
    {
      id: 'building',
      label: 'Batiment',
      field: 'buildingName',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les batiments',
    },
    {
      id: 'type',
      label: 'Type',
      field: 'type',
      type: 'select',
      options: [
        { value: '', label: 'Tous les types' },
        { value: 'classroom', label: 'Salle de cours' },
        { value: 'amphitheater', label: 'Amphitheatre' },
        { value: 'lab', label: 'Laboratoire' },
        { value: 'meeting', label: 'Reunion' },
        { value: 'coworking', label: 'Coworking' },
        { value: 'other', label: 'Autre' },
      ],
    },
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      options: [
        { value: '', label: 'Tous les statuts' },
        { value: 'available', label: 'Disponible' },
        { value: 'occupied', label: 'Occupee' },
        { value: 'maintenance', label: 'Maintenance' },
        { value: 'reserved', label: 'Reservee' },
      ],
    },
    {
      id: 'capacity',
      label: 'Capacite',
      field: 'capacity',
      filterType: 'range',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher une salle...',
    fields: ['name', 'code', 'buildingName'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      {
        id: 'add',
        label: 'Nouvelle salle',
        icon: 'Plus',
        variant: 'primary-solid',
        navigateTo: '/rooms/new',
      },
    ],
    row: [
      { id: 'edit', icon: 'Edit2', navigateTo: '/rooms/:id/edit' },
      { id: 'delete', icon: 'Trash2', handler: 'delete' },
    ],
  },

  // === STATS ===
  stats: [
    {
      id: 'total',
      label: 'Total salles',
      icon: 'DoorOpen',
      color: 'primary',
      compute: (data) => data.length,
    },
    {
      id: 'available',
      label: 'Disponibles',
      icon: 'CheckCircle',
      color: 'green',
      compute: (data) => data.filter(r => r.status === 'available').length,
    },
    {
      id: 'capacity',
      label: 'Capacite totale',
      icon: 'Users',
      color: 'purple',
      compute: (data) => data.reduce((sum, r) => sum + (r.capacity || 0), 0),
    },
  ],
};
