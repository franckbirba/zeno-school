/**
 * Teachers Dataset Configuration
 */
export const teachersConfig = {
  // === IDENTITY ===
  id: 'teachers',
  entityType: 'teacher',
  label: 'Enseignant',
  labelPlural: 'Enseignants / RH',
  icon: 'UserCog',

  // === ROUTES ===
  basePath: '/teachers',
  detailPath: '/teachers/:id',
  createPath: '/teachers/new',
  editPath: '/teachers/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'appStore',
    dataKey: 'teachers',
    fetchAction: null, // Local store, no fetch needed
    createAction: 'addTeacher',
    updateAction: 'updateTeacher',
    deleteAction: null, // No delete in original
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
      label: 'Enseignant',
      width: '25%',
      sortable: true,
      sortKey: 'lastName',
      truncate: false,
      render: 'avatarText',
      renderConfig: {
        firstNameField: 'firstName',
        lastNameField: 'lastName',
        subtitleField: 'email',
      },
    },
    {
      key: 'specialties',
      label: 'Spécialités',
      width: '20%',
      render: 'tagsList',
      renderConfig: {
        maxTags: 2,
        variant: 'info',
      },
    },
    {
      key: 'contractType',
      label: 'Contrat',
      width: '9%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        vacation: { label: 'Vacation', variant: 'info' },
        cdi: { label: 'CDI', variant: 'purple' },
        cdd: { label: 'CDD', variant: 'info' },
        freelance: { label: 'Freelance', variant: 'purple' },
      },
      responsive: 'md',
    },
    {
      key: 'averageRating',
      label: 'Note',
      width: '7%',
      align: 'center',
      render: 'rating',
      format: 'decimal:1',
      responsive: 'lg',
    },
    {
      key: 'totalHoursCompleted',
      label: 'Heures',
      width: '7%',
      align: 'center',
      render: 'hours',
      responsive: 'lg',
    },
    {
      key: 'hourlyRate',
      label: 'Taux/h',
      width: '9%',
      align: 'center',
      format: 'currency:FCFA',
      responsive: 'xl',
    },
    {
      key: 'availability',
      label: 'Disponibilité',
      width: '11%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        available: { label: 'Disponible', variant: 'success' },
        busy: { label: 'Occupé', variant: 'warning' },
        unavailable: { label: 'Indisponible', variant: 'error' },
      },
      responsive: 'xl',
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'teacherCard',
  },

  // === FILTERS ===
  filters: [
    {
      id: 'contractType',
      label: 'Contrat',
      field: 'contractType',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les contrats',
      labelMap: {
        vacation: 'Vacation',
        cdi: 'CDI',
        cdd: 'CDD',
        freelance: 'Freelance',
      },
    },
    {
      id: 'availability',
      label: 'Disponibilité',
      field: 'availability',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Toutes disponibilités',
      labelMap: {
        available: 'Disponible',
        busy: 'Occupé',
        unavailable: 'Indisponible',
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
      },
    },
    {
      id: 'averageRating',
      label: 'Note moyenne',
      field: 'averageRating',
      filterType: 'range',
    },
    {
      id: 'hourlyRate',
      label: 'Taux horaire',
      field: 'hourlyRate',
      filterType: 'range',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher par nom, email, spécialité...',
    fields: ['firstName', 'lastName', 'email', 'specialties'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'add', label: 'Ajouter', icon: 'Plus', variant: 'primary', navigateTo: '/teachers/new' },
    ],
    row: [
      { id: 'edit', icon: 'Edit2', label: 'Modifier', navigateTo: '/teachers/:id/edit' },
    ],
  },

  // === DETAIL PAGE CONFIG ===
  detail: {
    tabs: [
      { id: 'info', label: 'Informations', icon: 'Users' },
      { id: 'specialties', label: 'Spécialités', icon: 'BookOpen' },
      { id: 'interventions', label: 'Interventions', icon: 'Calendar' },
      { id: 'payments', label: 'Rémunération', icon: 'DollarSign' },
      { id: 'evaluations', label: 'Évaluations', icon: 'Star' },
      { id: 'documents', label: 'Documents', icon: 'FileText' },
    ],
    stats: [
      { key: 'averageRating', label: 'Note moyenne', format: 'decimal:2', color: 'amber' },
      { key: 'totalHoursPlanned', label: 'Heures planifiées', color: 'blue' },
      { key: 'totalHoursCompleted', label: 'Heures réalisées', color: 'green' },
    ],
    header: {
      titleField: 'firstName',
      subtitleField: 'email',
    },
  },
};
