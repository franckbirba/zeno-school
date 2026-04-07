/**
 * Meeting Slots Dataset Configuration
 * Gestion des creneaux de rendez-vous
 */
export const meetingSlotsConfig = {
  // === IDENTITY ===
  id: 'meetingSlots',
  entityType: 'meetingSlot',
  label: 'Rendez-vous',
  labelPlural: 'Rendez-vous',
  icon: 'CalendarCheck',

  // === ROUTES ===
  basePath: '/meeting-slots',
  detailPath: '/meeting-slots/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'meetingSlots',
    fetchAction: 'fetchMeetingSlots',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView' },
    { id: 'calendar', label: 'Calendrier', component: 'CalendarView', default: true },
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
      key: 'sessionTitle',
      label: 'Session',
      sortable: true,
    },
    {
      key: 'meetingType',
      label: 'Type',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        interview: { label: 'Entretien', variant: 'purple' },
        'parent-teacher': { label: 'Parent-Prof', variant: 'blue' },
        partner: { label: 'Partenaire', variant: 'cyan' },
        orientation: { label: 'Orientation', variant: 'amber' },
        staff: { label: 'Staff', variant: 'default' },
        general: { label: 'General', variant: 'slate' },
      },
    },
    {
      key: 'location',
      label: 'Lieu',
      render: 'location',
    },
    {
      key: 'participant.name',
      label: 'Participant',
      render: 'text',
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        available: { label: 'Disponible', variant: 'success' },
        invited: { label: 'Invite', variant: 'blue' },
        booked: { label: 'Reserve', variant: 'purple' },
        confirmed: { label: 'Confirme', variant: 'cyan' },
        completed: { label: 'Complete', variant: 'default' },
        cancelled: { label: 'Annule', variant: 'error' },
        'no-show': { label: 'Absent', variant: 'warning' },
      },
    },
  ],

  // === CALENDAR VIEW CONFIG ===
  calendarView: {
    dateField: 'date',
    titleField: 'sessionTitle',
    colorField: 'meetingType',
    colors: {
      interview: 'blue',
      'parent-teacher': 'green',
      partner: 'orange',
      orientation: 'purple',
      staff: 'gray',
      general: 'pink',
    },
  },

  // === FILTERS ===
  filters: [
    {
      id: 'meetingType',
      label: 'Type',
      field: 'meetingType',
      type: 'select',
      options: [
        { value: '', label: 'Tous les types' },
        { value: 'interview', label: 'Entretien' },
        { value: 'parent-teacher', label: 'Parent-Prof' },
        { value: 'partner', label: 'Partenaire' },
        { value: 'orientation', label: 'Orientation' },
        { value: 'staff', label: 'Staff' },
        { value: 'general', label: 'General' },
      ],
    },
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      options: [
        { value: '', label: 'Tous les statuts' },
        { value: 'available', label: 'Disponibles' },
        { value: 'invited', label: 'Invites' },
        { value: 'booked', label: 'Reserves' },
        { value: 'confirmed', label: 'Confirmes' },
        { value: 'completed', label: 'Completes' },
        { value: 'cancelled', label: 'Annules' },
        { value: 'no-show', label: 'Absents' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher...',
    fields: ['sessionTitle', 'participant.name', 'participant.email', 'location'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/meeting-slots/import' },
      {
        id: 'create',
        label: 'Nouveau rendez-vous',
        icon: 'Plus',
        variant: 'primary',
        navigateTo: '/meeting-slots/new',
      },
    ],
    row: [],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total rendez-vous', icon: 'CalendarCheck', color: 'primary' },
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
      compute: (data) => data.filter((s) => s.status === 'booked' || s.status === 'confirmed').length,
    },
    {
      key: 'custom',
      label: 'Completes',
      icon: 'CheckCircle',
      color: 'gray',
      compute: (data) => data.filter((s) => s.status === 'completed').length,
    },
  ],

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'sessionTitle', label: 'Session' },
      { key: 'date', label: 'Date' },
      { key: 'startTime', label: 'Heure debut' },
      { key: 'endTime', label: 'Heure fin' },
      { key: 'meetingType', label: 'Type' },
      { key: 'location', label: 'Lieu' },
      { key: 'participant.name', label: 'Participant' },
      { key: 'participant.email', label: 'Email participant' },
      { key: 'status', label: 'Statut' },
    ],
  },

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/meeting-slots',
    fields: [
      { csvKey: 'Titre', modelKey: 'title', label: 'Titre du rendez-vous', required: true, example: 'Entretien admission Tek3' },
      { csvKey: 'Description', modelKey: 'description', label: 'Description', required: false, example: 'Entretien de motivation avec le candidat' },
      { csvKey: 'Date', modelKey: 'date', label: 'Date du rendez-vous', required: false, example: '2026-04-10' },
      { csvKey: 'Heure debut', modelKey: 'startTime', label: 'Heure de debut', required: false, example: '09:00' },
      { csvKey: 'Heure fin', modelKey: 'endTime', label: 'Heure de fin', required: false, example: '09:30' },
      { csvKey: 'Lieu', modelKey: 'location', label: 'Lieu', required: false, example: 'Salle A3 - Campus Abidjan' },
      { csvKey: 'Duree', modelKey: 'duration', label: 'Duree (minutes)', required: false, example: '30' },
      { csvKey: 'Places max', modelKey: 'maxBookings', label: 'Nombre max de reservations', required: false, example: '1' },
      { csvKey: 'Type', modelKey: 'type', label: 'Type de rendez-vous', required: false, example: 'interview' },
    ],
  },
};
