/**
 * Interview Slots Dataset Configuration
 * Gestion des creneaux d'entretien
 */
export const interviewSlotsConfig = {
  // === IDENTITY ===
  id: 'interviewSlots',
  entityType: 'interviewSlot',
  label: 'Creneau',
  labelPlural: 'Creneaux d\'entretien',
  icon: 'Calendar',

  // === ROUTES ===
  basePath: '/interview-slots',
  detailPath: '/interview-slots/:id',

  // === DATA SOURCE ===
  // Data fetched via API in wrapper component
  dataSource: {
    store: 'apiStore',
    dataKey: 'interviewSlots',
    fetchAction: 'fetchInterviewSlots',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'date',
      label: 'Date',
      sortable: true,
      render: 'dateWithIcon',
    },
    {
      key: 'time',
      label: 'Horaire',
      render: 'timeRange',
    },
    {
      key: 'title',
      label: 'Session',
      sortable: true,
    },
    {
      key: 'location',
      label: 'Lieu',
      render: 'location',
    },
    {
      key: 'candidateName',
      label: 'Candidat',
      render: 'candidateInfo',
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        available: { label: 'Disponible', variant: 'success' },
        booked: { label: 'Reserve', variant: 'purple' },
        completed: { label: 'Complete', variant: 'default' },
        cancelled: { label: 'Annule', variant: 'error' },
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
      options: [
        { value: '', label: 'Tous les statuts' },
        { value: 'available', label: 'Disponibles' },
        { value: 'booked', label: 'Reserves' },
        { value: 'completed', label: 'Completes' },
      ],
    },
    {
      id: 'type',
      label: 'Type',
      field: 'type',
      type: 'select',
      options: [
        { value: '', label: 'Tous les types' },
        { value: 'motivation', label: 'Motivation' },
        { value: 'technical', label: 'Technique' },
        { value: 'project_defense', label: 'Soutenance' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher...',
    fields: ['title', 'candidateName', 'candidateEmail', 'location'],
  },

  // === ACTIONS ===
  // Header actions handled by wrapper page
  actions: {
    header: [],
    row: [],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total creneaux', icon: 'Calendar', color: 'primary' },
    { key: 'available', label: 'Disponibles', icon: 'CheckCircle', color: 'green' },
    { key: 'booked', label: 'Reserves', icon: 'User', color: 'purple' },
    { key: 'completed', label: 'Completes', icon: 'CheckCircle', color: 'gray' },
  ],
};
