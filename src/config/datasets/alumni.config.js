/**
 * Alumni Dataset Configuration
 * Alumni network management
 */
export const alumniConfig = {
  // === IDENTITY ===
  id: 'alumni',
  entityType: 'alumni',
  label: 'Alumni',
  labelPlural: 'Alumni',
  icon: 'Users',

  // === ROUTES ===
  basePath: '/alumni',
  detailPath: '/alumni/:id',
  createPath: '/alumni/new',
  editPath: '/alumni/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'alumni',
    fetchAction: 'fetchAlumni',
    createAction: 'addAlumni',
    updateAction: 'updateAlumni',
    deleteAction: 'deleteAlumni',
    // Dependencies needed for enrichment
    dependencies: [
      { dataKey: 'cursus', fetchAction: 'fetchCursus' },
      { dataKey: 'promotions', fetchAction: 'fetchPromotions' },
    ],
    // Enrich alumni with cursus color from their promotion
    enricher: (alumni, store) => {
      const promotions = store.promotions || [];
      const cursusList = store.cursus || [];

      // Find promotion
      const promotion = promotions.find(p =>
        String(p._id || p.id) === String(alumni.promotionId)
      );

      // Find cursus from promotion
      const alumniCursus = promotion
        ? cursusList.find(c => String(c._id || c.id) === String(promotion.cursusId))
        : null;

      return {
        ...alumni,
        cursusId: promotion?.cursusId || alumni.cursusId,
        cursusName: alumniCursus?.name || alumni.cursusName,
        cursusColor: alumniCursus?.color,
      };
    },
  },

  // === STATS ===
  stats: [
    {
      id: 'total',
      label: 'Total alumni',
      icon: 'Users',
      color: 'blue',
      compute: (data) => data.length,
    },
    {
      id: 'mentors',
      label: 'Mentors disponibles',
      icon: 'Star',
      color: 'orange',
      compute: (data) => data.filter(a => a.isMentor).length,
    },
    {
      id: 'countries',
      label: 'Pays representes',
      icon: 'Globe',
      color: 'green',
      compute: (data) => [...new Set(data.map(a => a.country))].length,
    },
    {
      id: 'international',
      label: 'A l\'international',
      icon: 'TrendingUp',
      color: 'purple',
      compute: (data) => data.filter(a => a.country !== 'CI').length,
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
      key: 'fullName',
      label: 'Alumni',
      sortKey: 'lastName',
      render: 'avatarText',
      renderConfig: {
        firstNameField: 'firstName',
        lastNameField: 'lastName',
        subtitleField: 'promotion',
      },
    },
    {
      key: 'currentPosition',
      label: 'Poste',
      sortable: true,
    },
    {
      key: 'company',
      label: 'Entreprise',
      sortable: true,
    },
    {
      key: 'sector',
      label: 'Secteur',
      sortable: true,
    },
    {
      key: 'location',
      label: 'Localisation',
      sortable: true,
    },
    {
      key: 'country',
      label: 'Pays',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        CI: { label: 'CI', variant: 'default' },
        FR: { label: 'FR', variant: 'info' },
        SN: { label: 'SN', variant: 'success' },
        MA: { label: 'MA', variant: 'warning' },
        US: { label: 'US', variant: 'purple' },
        CA: { label: 'CA', variant: 'error' },
        GB: { label: 'GB', variant: 'info' },
        AE: { label: 'AE', variant: 'warning' },
        BJ: { label: 'BJ', variant: 'success' },
        TG: { label: 'TG', variant: 'info' },
        BF: { label: 'BF', variant: 'warning' },
        ML: { label: 'ML', variant: 'default' },
        CM: { label: 'CM', variant: 'success' },
        GA: { label: 'GA', variant: 'info' },
      },
    },
    {
      key: 'cursusName',
      label: 'Cursus',
      sortable: true,
      render: 'cursusBadge',
      renderConfig: {
        colorField: 'cursusColor',
        labelField: 'cursusName',
      },
    },
    {
      key: 'promotion',
      label: 'Promotion',
      sortable: true,
      render: 'entityLink',
      renderConfig: {
        entityType: 'promotion',
        idField: 'promotionId',
        labelField: 'promotion',
      },
    },
    {
      key: 'isMentor',
      label: 'Mentor',
      align: 'center',
      render: 'boolean',
      renderConfig: {
        trueLabel: 'Oui',
        trueVariant: 'warning',
        falseLabel: 'Non',
        falseVariant: 'default',
      },
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'alumniCard',
    avatarFields: ['firstName', 'lastName'],
    titleFields: ['firstName', 'lastName'],
    subtitleField: 'promotion',
    badgeField: 'country',
    infoFields: [
      { key: 'currentPosition', icon: 'Briefcase', bold: true },
      { key: 'company', icon: 'Building2' },
      { key: 'location', icon: 'MapPin' },
    ],
    tagsField: 'skills',
    mentorBadge: {
      field: 'isMentor',
      label: 'Mentor',
      icon: 'Star',
      variant: 'warning',
    },
    achievementsField: 'achievements',
  },

  // === FILTERS ===
  filters: [
    {
      id: 'promotion',
      label: 'Promotion',
      field: 'promotion',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Toutes promotions',
    },
    {
      id: 'cursusName',
      label: 'Cursus',
      field: 'cursusName',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous cursus',
    },
    {
      id: 'country',
      label: 'Pays',
      field: 'country',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous pays',
      labelMap: {
        CI: 'Cote d\'Ivoire',
        FR: 'France',
        SN: 'Senegal',
        MA: 'Maroc',
        US: 'Etats-Unis',
        CA: 'Canada',
        GB: 'Royaume-Uni',
        AE: 'Emirats Arabes Unis',
        BJ: 'Benin',
        TG: 'Togo',
        BF: 'Burkina Faso',
        ML: 'Mali',
        CM: 'Cameroun',
        GA: 'Gabon',
        CG: 'Congo',
        GN: 'Guinee',
        NE: 'Niger',
        TD: 'Tchad',
      },
    },
    {
      id: 'sector',
      label: 'Secteur',
      field: 'sector',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous secteurs',
    },
    {
      id: 'isMentor',
      label: 'Mentor',
      field: 'isMentor',
      type: 'select',
      options: [
        { value: '', label: 'Tous' },
        { value: 'true', label: 'Mentors uniquement' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un alumni...',
    fields: ['firstName', 'lastName', 'company', 'currentPosition', 'skills'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      {
        id: 'add',
        label: 'Ajouter un alumni',
        icon: 'Plus',
        variant: 'primary-solid',
        navigateTo: '/alumni/new',
      },
    ],
    row: [
      { id: 'edit', icon: 'Edit2', navigateTo: '/alumni/:id/edit' },
      { id: 'contact', icon: 'Mail', handler: 'contactAlumni' },
      { id: 'delete', icon: 'Trash2', confirm: true },
    ],
  },

  // === DETAIL PAGE CONFIG ===
  detail: {
    tabs: [
      { id: 'overview', label: 'Profil', icon: 'User' },
      { id: 'career', label: 'Parcours', icon: 'Briefcase' },
      { id: 'mentoring', label: 'Mentorat', icon: 'Star' },
    ],
    header: {
      titleFields: ['firstName', 'lastName'],
      subtitleField: 'currentPosition',
      avatarFields: ['firstName', 'lastName'],
    },
  },
};
