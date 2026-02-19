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
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/career/offers/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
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

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/job-offers',
    fields: [
      { csvKey: 'Titre', modelKey: 'title', label: 'Titre du poste', required: true, example: 'Developpeur React Junior' },
      { csvKey: 'Entreprise', modelKey: 'company', label: 'Entreprise', required: true, example: 'MTN CI' },
      { csvKey: 'Localisation', modelKey: 'location', label: 'Localisation', example: 'Abidjan' },
      { csvKey: 'Type', modelKey: 'type', label: 'Type (stage, cdi, cdd, alternance, freelance)', example: 'stage' },
      { csvKey: 'Secteur', modelKey: 'sector', label: 'Secteur', example: 'Tech' },
      { csvKey: 'Description', modelKey: 'description', label: 'Description', required: true, example: 'Stage de 6 mois en developpement web' },
      { csvKey: 'Competences', modelKey: 'requirements', label: 'Competences requises (separees par |)', example: 'React|Node.js|MongoDB' },
      { csvKey: 'Salaire', modelKey: 'salary', label: 'Salaire', example: '200000 FCFA/mois' },
      { csvKey: 'Duree', modelKey: 'duration', label: 'Duree', example: '6 mois' },
      { csvKey: 'Date Limite', modelKey: 'deadline', label: 'Date limite', example: '2026-04-30' },
      { csvKey: 'Contact', modelKey: 'contact', label: 'Contact', required: true, example: 'rh@mtn.ci' },
      { csvKey: 'Active', modelKey: 'isActive', label: 'Active (oui/non)', example: 'oui' },
    ],
    transform: (mapped) => {
      const result = { ...mapped };
      // Split pipe-separated requirements
      if (result.requirements && typeof result.requirements === 'string') {
        result.requirements = result.requirements.split('|').map(s => s.trim()).filter(Boolean);
      }
      // Parse boolean
      if (result.isActive !== undefined) {
        const val = result.isActive.toLowerCase();
        result.isActive = val === 'oui' || val === 'true' || val === '1';
      } else {
        result.isActive = true;
      }
      return result;
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'title', label: 'Titre' },
      { key: 'company', label: 'Entreprise' },
      { key: 'location', label: 'Localisation' },
      { key: 'type', label: 'Type' },
      { key: 'sector', label: 'Secteur' },
      { key: 'salary', label: 'Salaire' },
      { key: 'duration', label: 'Duree' },
      { key: 'deadline', label: 'Date limite', format: 'date' },
      { key: 'contact', label: 'Contact' },
      { key: 'isActive', label: 'Active', format: 'boolean' },
      { key: 'applications', label: 'Candidatures' },
    ],
    filename: 'offres_emploi',
    sheetName: 'Offres',
  },
};
