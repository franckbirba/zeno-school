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
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/rooms/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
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

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/rooms',
    fields: [
      { csvKey: 'Code', modelKey: 'code', label: 'Code', required: true, example: 'SALLE-101' },
      { csvKey: 'Nom', modelKey: 'name', label: 'Nom', required: true, example: 'Salle Hub' },
      { csvKey: 'Batiment ID', modelKey: 'buildingId', label: 'ID du batiment', required: true, example: '' },
      { csvKey: 'Code Batiment', modelKey: 'buildingCode', label: 'Code du batiment', example: 'BAT-A' },
      { csvKey: 'Nom Batiment', modelKey: 'buildingName', label: 'Nom du batiment', example: 'Batiment Principal' },
      { csvKey: 'Etage', modelKey: 'floor', label: 'Etage', example: '1' },
      { csvKey: 'Capacite', modelKey: 'capacity', label: 'Capacite', required: true, example: '30' },
      { csvKey: 'Type', modelKey: 'type', label: 'Type : classroom, amphitheater, meeting_room, computer_lab, workshop, conference_room, other', example: 'computer_lab' },
      { csvKey: 'Equipement', modelKey: 'equipment', label: 'Equipement (separes par |)', example: 'Projecteur|Tableaux|Prises' },
      { csvKey: 'Configuration', modelKey: 'configuration', label: 'Configuration', example: 'ilots' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut : available, maintenance, reserved, unavailable', example: 'available' },
    ],
    transform: (mapped) => {
      const result = { ...mapped };
      if (result.capacity) result.capacity = parseInt(result.capacity) || 0;
      // Split pipe-separated equipment
      if (result.equipment && typeof result.equipment === 'string') {
        result.equipment = result.equipment.split('|').map(s => s.trim()).filter(Boolean);
      }
      return result;
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'code', label: 'Code' },
      { key: 'name', label: 'Nom' },
      { key: 'buildingName', label: 'Batiment' },
      { key: 'floor', label: 'Etage' },
      { key: 'capacity', label: 'Capacite' },
      { key: 'type', label: 'Type' },
      { key: 'status', label: 'Statut' },
      { key: 'configuration', label: 'Configuration' },
    ],
    filename: 'salles',
    sheetName: 'Salles',
  },
};
