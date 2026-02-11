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
  // Use modal for detail view instead of navigation
  detailModal: 'EventDetailModal',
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
      {
        id: 'add',
        label: 'Nouvel evenement',
        icon: 'Plus',
        variant: 'primary-solid',
        navigateTo: '/events/new',
      },
    ],
    row: [
      { id: 'view', icon: 'Eye', modal: 'EventDetailModal' },
      { id: 'edit', icon: 'Edit2', modal: 'EventModal' },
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
};
