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
  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/interview-slots/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
      {
        id: 'create',
        label: 'Creer des creneaux',
        icon: 'Plus',
        variant: 'primary',
        navigateTo: '/interview-slots/new',
      },
    ],
    row: [
      {
        id: 'cancelBooking',
        label: 'Annuler reservation',
        icon: 'XCircle',
        handler: 'cancelInterviewBooking',
        variant: 'danger',
        condition: (item) => item.status === 'booked',
      },
      {
        id: 'delete',
        label: 'Supprimer',
        icon: 'Trash2',
        handler: 'deleteInterviewSlot',
        variant: 'danger',
        condition: (item) => item.status === 'available',
      },
    ],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total creneaux', icon: 'Calendar', color: 'primary' },
    {
      key: 'custom',
      label: 'Disponibles',
      icon: 'CheckCircle',
      color: 'green',
      compute: (data) => data.filter((s) => s.status === 'available').length,
    },
    {
      key: 'custom',
      label: 'Reserves',
      icon: 'User',
      color: 'purple',
      compute: (data) => data.filter((s) => s.status === 'booked').length,
    },
    {
      key: 'custom',
      label: 'Completes',
      icon: 'CheckCircle',
      color: 'gray',
      compute: (data) => data.filter((s) => s.status === 'completed').length,
    },
  ],

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/interview-slots',
    fields: [
      { csvKey: 'Titre', modelKey: 'title', label: 'Titre de la session', required: true, example: 'Entretien cohorte SN 5' },
      { csvKey: 'Date', modelKey: 'date', label: 'Date (YYYY-MM-DD)', required: true, example: '2025-06-15' },
      { csvKey: 'Heure debut', modelKey: 'startTime', label: 'Heure de debut (HH:MM)', required: true, example: '09:00' },
      { csvKey: 'Heure fin', modelKey: 'endTime', label: 'Heure de fin (HH:MM)', required: true, example: '09:30' },
      { csvKey: 'Lieu', modelKey: 'location', label: 'Salle', required: true, example: 'Salle A' },
      { csvKey: 'Type', modelKey: 'type', label: 'Type : motivation, technical, project_defense', example: 'motivation' },
      { csvKey: 'Lien visio', modelKey: 'meetingLink', label: 'Lien de visioconference', example: '' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut : available, booked, completed', example: 'available' },
    ],
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'title', label: 'Session' },
      { key: 'date', label: 'Date' },
      { key: 'startTime', label: 'Heure debut' },
      { key: 'endTime', label: 'Heure fin' },
      { key: 'location', label: 'Lieu' },
      { key: 'type', label: 'Type' },
      { key: 'candidateName', label: 'Candidat' },
      { key: 'candidateEmail', label: 'Email candidat' },
      { key: 'status', label: 'Statut' },
    ],
  },
};
