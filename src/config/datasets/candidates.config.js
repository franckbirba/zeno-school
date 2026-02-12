/**
 * Candidates Dataset Configuration
 * Pipeline admissions - Kanban, List and Planning views
 */
export const candidatesConfig = {
  // === IDENTITY ===
  id: 'candidates',
  entityType: 'candidate',
  label: 'Candidat',
  labelPlural: 'Candidats',
  icon: 'Users',

  // === ROUTES ===
  basePath: '/admissions',
  detailPath: '/admissions/candidates/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'candidates',
    fetchAction: 'fetchCandidates',
    updateAction: 'updateCandidate',
    deleteAction: 'deleteCandidate',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'kanban', label: 'Kanban', component: 'KanbanView', default: true },
    { id: 'table', label: 'Liste', component: 'TableView' },
    { id: 'planning', label: 'Planning', component: 'PlanningView' },
  ],

  // === KANBAN CONFIG ===
  kanban: {
    groupField: 'stage',
    fallbackGroupField: 'status',
    stages: [
      { id: 'lead', label: 'Leads', icon: 'UserPlus', color: 'blue' },
      { id: 'preregistered', label: 'Pre-inscrits', icon: 'ClipboardCheck', color: 'primary' },
      { id: 'tests_failed', label: 'Tests echoues', icon: 'XCircle', color: 'orange' },
      { id: 'interview', label: 'Entretien', icon: 'MessageSquare', color: 'amber' },
      { id: 'admitted', label: 'Admis', icon: 'CheckCircle', color: 'green' },
      { id: 'rejected', label: 'Refuses', icon: 'XOctagon', color: 'red' },
    ],
    perColumnLimit: 20,
    draggable: true,
    cardConfig: {
      titleFields: ['firstName', 'lastName'],
      subtitleField: 'email',
      metaFields: [
        { field: 'program', icon: 'GraduationCap' },
      ],
      dateField: 'appliedAt',
      fallbackDateField: 'createdAt',
      badgeField: 'testScore',
      badgeConfig: { threshold: 70, format: 'percent' },
    },
  },

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'candidate',
      label: 'Candidat',
      width: '25%',
      sortKey: 'lastName',
      render: 'avatarText',
      truncate: false,
      renderConfig: {
        firstNameField: 'firstName',
        lastNameField: 'lastName',
        subtitleField: 'email',
      },
    },
    {
      key: 'program',
      label: 'Programme',
      width: '15%',
      sortable: true,
    },
    {
      key: 'stage',
      label: 'Statut',
      width: '12%',
      render: 'statusBadge',
      renderConfig: {
        lead: { label: 'Lead', variant: 'info' },
        preregistered: { label: 'Pre-inscrit', variant: 'info' },
        tests_failed: { label: 'Tests echoues', variant: 'warning' },
        interview: { label: 'Entretien', variant: 'warning' },
        admitted: { label: 'Admis', variant: 'success' },
        rejected: { label: 'Refuse', variant: 'error' },
      },
    },
    {
      key: 'source',
      label: 'Source',
      width: '12%',
      sortable: true,
    },
    {
      key: 'appliedAt',
      label: 'Date',
      width: '10%',
      format: 'date',
      sortable: true,
    },
  ],

  // === FILTERS ===
  filters: [
    {
      id: 'program',
      label: 'Programme',
      field: 'program',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les programmes',
    },
    {
      id: 'source',
      label: 'Source',
      field: 'source',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Toutes les sources',
    },
    {
      id: 'stage',
      label: 'Statut',
      field: 'stage',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les statuts',
      labelMap: {
        lead: 'Lead',
        preregistered: 'Pre-inscrit',
        tests_failed: 'Tests echoues',
        interview: 'Entretien',
        admitted: 'Admis',
        rejected: 'Refuse',
      },
    },
    {
      id: 'gender',
      label: 'Genre',
      field: 'gender',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les genres',
    },
    {
      id: 'country',
      label: 'Pays',
      field: 'country',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les pays',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un candidat...',
    fields: ['firstName', 'lastName', 'email', 'phone'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'add', label: 'Ajouter', icon: 'Plus', variant: 'primary-solid', handler: 'addCandidate' },
      { id: 'import', icon: 'Upload', variant: 'secondary', handler: 'importCSV' },
      { id: 'sync', icon: 'RefreshCw', variant: 'secondary', handler: 'syncAirtable' },
      { id: 'analytics', icon: 'BarChart2', variant: 'ghost', handler: 'showAnalytics' },
      { id: 'settings', icon: 'Settings', variant: 'ghost', handler: 'showSettings' },
    ],
  },

  // === PAGE SIZE ===
  pageSize: 50,
};
