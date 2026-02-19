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
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/alumni/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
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

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/alumni',
    fields: [
      { csvKey: 'Prenom', modelKey: 'firstName', label: 'Prenom', required: true, example: 'Fatou' },
      { csvKey: 'Nom', modelKey: 'lastName', label: 'Nom', required: true, example: 'Diallo' },
      { csvKey: 'Email', modelKey: 'email', label: 'Email', required: true, example: 'fatou.diallo@company.com' },
      { csvKey: 'Telephone', modelKey: 'phone', label: 'Telephone', example: '+225 07 11 11 11' },
      { csvKey: 'LinkedIn', modelKey: 'linkedin', label: 'LinkedIn', example: 'linkedin.com/in/fatou-diallo' },
      { csvKey: 'Annee Diplome', modelKey: 'graduationYear', label: 'Annee de diplome', required: true, example: '2023' },
      { csvKey: 'Promotion', modelKey: 'promotion', label: 'Promotion', example: 'Promo 2023' },
      { csvKey: 'Poste', modelKey: 'currentPosition', label: 'Poste actuel', example: 'Developpeur Full Stack' },
      { csvKey: 'Entreprise', modelKey: 'company', label: 'Entreprise', example: 'Jumia' },
      { csvKey: 'Secteur', modelKey: 'sector', label: 'Secteur', example: 'E-commerce' },
      { csvKey: 'Localisation', modelKey: 'location', label: 'Localisation', example: 'Lagos' },
      { csvKey: 'Pays', modelKey: 'country', label: 'Pays', example: 'Nigeria' },
      { csvKey: 'Competences', modelKey: 'skills', label: 'Competences', fieldType: 'chips', example: 'React, Node.js' },
      { csvKey: 'Mentor', modelKey: 'isMentor', label: 'Mentor', example: 'oui' },
      { csvKey: 'Bio', modelKey: 'bio', label: 'Biographie', example: '' },
    ],
    transform: (mapped) => {
      const result = { ...mapped };
      if (result.graduationYear) result.graduationYear = Number(result.graduationYear) || 0;
      if (typeof result.skills === 'string' && result.skills) {
        result.skills = result.skills.split(',').map(s => s.trim()).filter(Boolean);
      }
      if (result.isMentor !== undefined) {
        result.isMentor = ['oui', 'yes', '1', 'true'].includes(String(result.isMentor).toLowerCase());
      }
      return result;
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'firstName', label: 'Prenom' },
      { key: 'lastName', label: 'Nom' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Telephone' },
      { key: 'linkedin', label: 'LinkedIn' },
      { key: 'graduationYear', label: 'Annee de diplome' },
      { key: 'promotion', label: 'Promotion' },
      { key: 'currentPosition', label: 'Poste actuel' },
      { key: 'company', label: 'Entreprise' },
      { key: 'sector', label: 'Secteur' },
      { key: 'location', label: 'Localisation' },
      { key: 'country', label: 'Pays' },
      { key: 'isMentor', label: 'Mentor', format: 'boolean' },
    ],
    filename: 'alumni',
    sheetName: 'Alumni',
  },
};
