/**
 * Events Dataset Configuration
 */
export const eventsConfig = {
  // === IDENTITY ===
  id: 'events',
  entityType: 'event',
  label: 'Evenement',
  labelPlural: 'Evenements',
  icon: 'Calendar',

  // === ROUTES ===
  basePath: '/events',
  detailPath: '/events/:id',
  createPath: '/events/new',
  editPath: '/events/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'events',
    fetchAction: 'fetchEvents',
    createAction: 'addEvent',
    updateAction: 'updateEvent',
    deleteAction: 'deleteEvent',
  },

  // === DEFAULT SORT ===
  defaultSort: { key: 'startDate', direction: 'desc' },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'grid', label: 'Grille', component: 'GridView', default: true },
    { id: 'table', label: 'Liste', component: 'TableView' },
    { id: 'calendar', label: 'Calendrier', component: 'CalendarView' },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'name',
      label: 'Evenement',
      width: '28%',
      sortable: true,
      truncate: false,
      render: 'text',
      computeValue: (row) => row.name || row.title,
    },
    {
      key: 'type',
      label: 'Type',
      width: '11%',
      sortable: true,
      render: 'statusBadge',
      renderConfig: {
        conference: { label: 'Conference', variant: 'info' },
        workshop: { label: 'Workshop', variant: 'purple' },
        hackathon: { label: 'Hackathon', variant: 'warning' },
        career: { label: 'Career Fair', variant: 'success' },
        social: { label: 'Social', variant: 'purple' },
        meeting: { label: 'Reunion', variant: 'default' },
      },
      responsive: 'md',
    },
    {
      key: 'startDate',
      label: 'Date',
      width: '11%',
      sortable: true,
      render: 'date',
      computeValue: (row) => row.startDate || row.date,
    },
    {
      key: 'time',
      label: 'Horaires',
      width: '11%',
      muted: true,
      computeValue: (row) => `${row.startTime} - ${row.endTime}`,
      responsive: 'lg',
    },
    {
      key: 'location',
      label: 'Lieu',
      width: '18%',
      muted: true,
      computeValue: (row) => row.location || row.venue || row.roomName || '-',
      responsive: 'md',
    },
    {
      key: 'attendees',
      label: 'Participants',
      width: '9%',
      align: 'center',
      sortable: true,
      render: 'number',
      responsive: 'lg',
    },
    {
      key: 'status',
      label: 'Statut',
      width: '9%',
      align: 'center',
      render: 'custom',
      renderConfig: {
        computeVariant: (row) => {
          const eventDate = new Date(row.startDate || row.date);
          const now = new Date();
          if (eventDate >= now) {
            return { label: 'A venir', variant: 'success' };
          }
          return { label: 'Termine', variant: 'default' };
        },
      },
      responsive: 'xl',
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'eventCard',
    icon: 'Calendar',
    titleField: 'name',
    subtitleField: 'type',
    fields: [
      { key: 'startDate', icon: 'Calendar', format: 'date' },
      { key: 'time', icon: 'Clock', computed: (row) => `${row.startTime} - ${row.endTime}` },
      { key: 'location', icon: 'MapPin' },
    ],
  },

  // === CALENDAR VIEW CONFIG ===
  calendarView: {
    dateField: 'startDate',
    titleField: 'name',
    colorField: 'type',
    colors: {
      conference: 'blue',
      workshop: 'purple',
      hackathon: 'orange',
      career: 'green',
      social: 'pink',
      meeting: 'gray',
    },
  },

  // === FILTERS ===
  filters: [
    {
      id: 'type',
      label: 'Type',
      field: 'type',
      type: 'select',
      options: [
        { value: '', label: 'Tous les types' },
        { value: 'conference', label: 'Conference' },
        { value: 'workshop', label: 'Workshop' },
        { value: 'hackathon', label: 'Hackathon' },
        { value: 'career', label: 'Career Fair' },
        { value: 'social', label: 'Social' },
        { value: 'meeting', label: 'Reunion' },
      ],
    },
    {
      id: 'timeframe',
      label: 'Periode',
      field: 'timeframe',
      type: 'select',
      options: [
        { value: '', label: 'Tous' },
        { value: 'upcoming', label: 'A venir' },
        { value: 'past', label: 'Passes' },
        { value: 'thisMonth', label: 'Ce mois' },
      ],
      customFilter: (item, value) => {
        const eventDate = new Date(item.startDate || item.date);
        const now = new Date();
        switch (value) {
          case 'upcoming':
            return eventDate >= now;
          case 'past':
            return eventDate < now;
          case 'thisMonth':
            return eventDate.getMonth() === now.getMonth() &&
                   eventDate.getFullYear() === now.getFullYear();
          default:
            return true;
        }
      },
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un evenement...',
    fields: ['name', 'title', 'description', 'location', 'venue'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/events/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
      {
        id: 'add',
        label: 'Nouvel evenement',
        icon: 'Plus',
        variant: 'primary-solid',
        navigateTo: '/events/new',
      },
    ],
    row: [
      { id: 'edit', icon: 'Edit2', navigateTo: '/events/:id/edit' },
      { id: 'delete', icon: 'Trash2', handler: 'delete' },
    ],
  },

  // === STATS ===
  stats: [
    {
      id: 'total',
      label: 'Total evenements',
      icon: 'CalendarDays',
      color: 'blue',
      compute: (data) => data.length,
    },
    {
      id: 'upcoming',
      label: 'A venir',
      icon: 'Clock',
      color: 'emerald',
      compute: (data) => data.filter(e => new Date(e.startDate || e.date) >= new Date()).length,
    },
    {
      id: 'thisMonth',
      label: 'Ce mois-ci',
      icon: 'Calendar',
      color: 'purple',
      compute: (data) => {
        const now = new Date();
        return data.filter(e => {
          const eventDate = new Date(e.startDate || e.date);
          return eventDate.getMonth() === now.getMonth() &&
                 eventDate.getFullYear() === now.getFullYear();
        }).length;
      },
    },
  ],

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/events',
    fields: [
      { csvKey: 'Nom', modelKey: 'name', label: 'Nom', required: true, example: 'Hackathon IA' },
      { csvKey: 'Description', modelKey: 'description', label: 'Description', example: 'Competition d\'intelligence artificielle' },
      { csvKey: 'Type', modelKey: 'type', label: 'Type : workshop, seminar, conference, hackathon, meetup, social, career_fair, career, meeting, other', required: true, example: 'hackathon' },
      { csvKey: 'Date Debut', modelKey: 'startDate', label: 'Date de debut', required: true, example: '2026-03-15' },
      { csvKey: 'Date Fin', modelKey: 'endDate', label: 'Date de fin', required: true, example: '2026-03-16' },
      { csvKey: 'Heure Debut', modelKey: 'startTime', label: 'Heure de debut', example: '09:00' },
      { csvKey: 'Heure Fin', modelKey: 'endTime', label: 'Heure de fin', example: '18:00' },
      { csvKey: 'Lieu', modelKey: 'location', label: 'Lieu', example: 'Campus Epitech Abidjan' },
      { csvKey: 'Capacite', modelKey: 'capacity', label: 'Capacite', example: '50' },
      { csvKey: 'Organisateur', modelKey: 'organizer', label: 'Organisateur', example: 'Club Tech' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut : draft, published, ongoing, completed, cancelled', example: 'draft' },
    ],
    transform: (mapped) => {
      const result = { ...mapped };
      if (result.capacity) result.capacity = Number(result.capacity) || 0;
      return result;
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'name', label: 'Nom' },
      { key: 'type', label: 'Type' },
      { key: 'startDate', label: 'Date de debut', format: 'date' },
      { key: 'endDate', label: 'Date de fin', format: 'date' },
      { key: 'startTime', label: 'Heure de debut' },
      { key: 'endTime', label: 'Heure de fin' },
      { key: 'location', label: 'Lieu' },
      { key: 'capacity', label: 'Capacite' },
      { key: 'registered', label: 'Inscrits' },
      { key: 'attended', label: 'Participants' },
      { key: 'organizer', label: 'Organisateur' },
      { key: 'status', label: 'Statut' },
    ],
    filename: 'evenements',
    sheetName: 'Evenements',
  },
};
