/**
 * Job Offers Dataset Configuration
 * Career center - internship and job offer tracking
 */
export const jobOffersConfig = {
  // === IDENTITY ===
  id: 'jobOffers',
  entityType: 'jobOffer',
  label: 'Offre',
  labelPlural: 'Offres d\'emploi',
  icon: 'Briefcase',

  // === ROUTES ===
  basePath: '/career',
  detailPath: '/career/offers/:id',
  createPath: '/career/offers/new',
  editPath: '/career/offers/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'appStore',
    dataKey: 'jobOffers',
    fetchAction: null, // Uses local state
    createAction: 'addJobOffer',
    updateAction: 'updateJobOffer',
    deleteAction: 'deleteJobOffer',
  },

  // === STATS ===
  stats: [
    {
      id: 'active',
      label: 'Offres actives',
      icon: 'Briefcase',
      color: 'blue',
      compute: (data) => data.filter(o => o.isActive).length,
    },
    {
      id: 'applications',
      label: 'Candidatures',
      icon: 'FileText',
      color: 'purple',
      compute: (data) => data.reduce((sum, o) => sum + (o.applications || 0), 0),
    },
    {
      id: 'internships',
      label: 'Stages',
      icon: 'GraduationCap',
      color: 'green',
      compute: (data) => data.filter(o => o.type === 'internship').length,
    },
    {
      id: 'jobs',
      label: 'Emplois',
      icon: 'Building2',
      color: 'orange',
      compute: (data) => data.filter(o => ['cdi', 'cdd'].includes(o.type)).length,
    },
  ],

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'grid', label: 'Grille', component: 'GridView', default: true },
    { id: 'table', label: 'Liste', component: 'TableView' },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'title',
      label: 'Poste',
      sortable: true,
      render: 'titleWithSubtitle',
      renderConfig: {
        titleField: 'title',
        subtitleField: 'company',
      },
    },
    {
      key: 'type',
      label: 'Type',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        internship: { label: 'Stage', variant: 'info' },
        alternance: { label: 'Alternance', variant: 'purple' },
        cdi: { label: 'CDI', variant: 'success' },
        cdd: { label: 'CDD', variant: 'warning' },
        freelance: { label: 'Freelance', variant: 'error' },
      },
    },
    {
      key: 'location',
      label: 'Localisation',
      sortable: true,
    },
    {
      key: 'sector',
      label: 'Secteur',
      sortable: true,
    },
    {
      key: 'applications',
      label: 'Candidatures',
      align: 'center',
      render: 'count',
    },
    {
      key: 'deadline',
      label: 'Date limite',
      align: 'center',
      format: 'date',
      sortable: true,
    },
    {
      key: 'isActive',
      label: 'Statut',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        true: { label: 'Active', variant: 'success' },
        false: { label: 'Fermee', variant: 'default' },
      },
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'jobOfferCard',
    titleField: 'title',
    subtitleField: 'company',
    badgeField: 'type',
    badgeConfig: {
      internship: { label: 'Stage', variant: 'info' },
      alternance: { label: 'Alternance', variant: 'purple' },
      cdi: { label: 'CDI', variant: 'success' },
      cdd: { label: 'CDD', variant: 'warning' },
      freelance: { label: 'Freelance', variant: 'error' },
    },
    infoFields: [
      { key: 'location', icon: 'MapPin' },
      { key: 'duration', icon: 'Clock' },
      { key: 'salary', icon: 'DollarSign' },
    ],
    tagsField: 'requirements',
    statsFields: [
      { key: 'applications', label: 'candidatures', icon: 'Users' },
    ],
  },

  // === FILTERS ===
  filters: [
    {
      id: 'type',
      label: 'Type',
      field: 'type',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les types',
      labelMap: {
        internship: 'Stage',
        alternance: 'Alternance',
        cdi: 'CDI',
        cdd: 'CDD',
        freelance: 'Freelance',
      },
    },
    {
      id: 'sector',
      label: 'Secteur',
      field: 'sector',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les secteurs',
    },
    {
      id: 'isActive',
      label: 'Statut',
      field: 'isActive',
      type: 'select',
      options: [
        { value: '', label: 'Tous les statuts' },
        { value: 'true', label: 'Active' },
        { value: 'false', label: 'Fermee' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher une offre...',
    fields: ['title', 'company', 'location', 'description'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      {
        id: 'add',
        label: 'Nouvelle offre',
        icon: 'Plus',
        variant: 'primary-solid',
        navigateTo: '/career/offers/new',
      },
    ],
    row: [
      { id: 'edit', icon: 'Edit2', navigateTo: '/career/offers/:id/edit' },
      { id: 'delete', icon: 'Trash2', confirm: true },
    ],
  },
};
