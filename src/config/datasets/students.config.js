/**
 * Students Dataset Configuration
 */
export const studentsConfig = {
  // === IDENTITY ===
  id: 'students',
  entityType: 'student',
  label: 'Etudiant',
  labelPlural: 'Etudiants',
  icon: 'Users',

  // === ROUTES ===
  basePath: '/students',
  detailPath: '/students/:id',
  createPath: '/students/new',
  editPath: '/students/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'students',
    fetchAction: 'fetchStudents',
    createAction: 'addStudent',
    updateAction: 'updateStudent',
    deleteAction: 'deleteStudent',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
    { id: 'grid', label: 'Grille', component: 'GridView' },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'student',
      label: 'Etudiant',
      width: '25%',
      sortKey: 'lastName',
      render: 'avatarText',
      truncate: false,
      renderConfig: {
        firstNameField: 'firstName',
        lastNameField: 'lastName',
        subtitleField: 'matricule',
      },
    },
    {
      key: 'promoName',
      label: 'Promotion',
      width: '20%',
      sortable: true,
      link: {
        entityType: 'promotion',
        idField: 'promotionId',
      },
    },
    {
      key: 'gpa',
      label: 'GPA',
      width: '8%',
      align: 'center',
      sortable: true,
      format: 'decimal:2',
      responsive: 'md',
    },
    {
      key: 'attendanceRate',
      label: 'Presence',
      width: '9%',
      align: 'center',
      sortable: true,
      render: 'percent',
      responsive: 'md',
    },
    {
      key: 'credits',
      label: 'Credits',
      width: '10%',
      align: 'center',
      render: 'credits',
      renderConfig: {
        currentField: 'credits',
        totalField: 'totalCredits',
      },
      responsive: 'lg',
    },
    {
      key: 'tuitionStatus',
      label: 'Paiement',
      width: '10%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        paid: { label: 'Solde', variant: 'success' },
        partial: { label: 'Partiel', variant: 'warning' },
        late: { label: 'En retard', variant: 'error' },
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
        active: { label: 'Actif', variant: 'success' },
        inactive: { label: 'Inactif', variant: 'default' },
        suspended: { label: 'Suspendu', variant: 'error' },
        graduated: { label: 'Diplome', variant: 'info' },
        dismissed: { label: 'Exclus', variant: 'error' },
        on_leave: { label: 'En conge', variant: 'warning' },
        pending: { label: 'En attente', variant: 'warning' },
      },
      responsive: 'xl',
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'studentCard',
  },

  // === FILTERS ===
  filters: [
    {
      id: 'promotion',
      label: 'Promotion',
      field: 'promotionId',
      type: 'select',
      optionsSource: {
        store: 'apiStore',
        dataKey: 'promotions',
        valueField: '_id',
        labelField: 'name',
      },
    },
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les statuts',
      labelMap: {
        active: 'Actif',
        inactive: 'Inactif',
        suspended: 'Suspendu',
        graduated: 'Diplome',
        dismissed: 'Exclus',
        on_leave: 'En conge',
        pending: 'En attente',
      },
    },
    {
      id: 'gpa',
      label: 'GPA',
      field: 'gpa',
      filterType: 'range',
    },
    {
      id: 'attendanceRate',
      label: 'Presence',
      field: 'attendanceRate',
      filterType: 'range',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher...',
    fields: ['firstName', 'lastName', 'matricule', 'email'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      {
        id: 'export',
        label: 'Exporter',
        icon: 'Download',
        variant: 'secondary',
        handler: 'exportToExcel',
      },
      {
        id: 'add',
        label: 'Ajouter',
        icon: 'Plus',
        variant: 'primary-solid',
        navigateTo: '/students/new',
      },
    ],
    row: [
      { id: 'edit', icon: 'Edit2', navigateTo: '/students/:id/edit' },
      { id: 'delete', icon: 'Trash2', confirm: true },
    ],
  },

  // === DEEP LINKS ===
  links: {
    promotion: {
      idField: 'promotionId',
      labelField: 'promoName',
    },
  },

  // === DETAIL PAGE CONFIG ===
  detail: {
    tabs: [
      { id: 'overview', label: 'Vue d\'ensemble', icon: 'Eye' },
      { id: 'pedagogical', label: 'Carnet Pedagogique', icon: 'BookOpen' },
      { id: 'projects', label: 'Projets', icon: 'Target' },
      { id: 'finance', label: 'Finance', icon: 'DollarSign' },
    ],
    stats: [
      { key: 'gpa', label: 'GPA', format: 'decimal:2', color: 'primary' },
      { key: 'attendanceRate', label: 'Presence', format: 'percent', color: 'auto' },
      { key: 'credits', label: 'Credits', format: 'credits' },
    ],
    header: {
      titleFields: ['firstName', 'lastName'],
      subtitleField: 'matricule',
      avatarFields: ['firstName', 'lastName'],
    },
  },
};
