/**
 * Promotions Dataset Configuration
 */
export const promotionsConfig = {
  // === IDENTITY ===
  id: 'promotions',
  entityType: 'promotion',
  label: 'Promotion',
  labelPlural: 'Promotions',
  icon: 'GraduationCap',

  // === ROUTES ===
  basePath: '/promotions',
  detailPath: '/promotions/:id',
  createPath: '/promotions/new',
  editPath: '/promotions/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'promotions',
    fetchAction: 'fetchPromotions',
    createAction: 'addPromotion',
    updateAction: 'updatePromotion',
    deleteAction: 'deletePromotion',
    // Dependencies needed for enrichment
    dependencies: [
      { dataKey: 'students', fetchAction: 'fetchStudents' },
      { dataKey: 'cursus', fetchAction: 'fetchCursus' },
    ],
    // Enrich promotions with computed fields
    enricher: (promotion, store) => {
      const students = store.students || [];
      const cursus = store.cursus || [];
      const promotionId = promotion._id || promotion.id;

      // Get students in this promotion
      const promotionStudents = students.filter(s =>
        String(s.promotionId) === String(promotionId)
      );

      // Get cursus info
      const promotionCursus = cursus.find(c =>
        String(c._id || c.id) === String(promotion.cursusId)
      );

      // Calculate stats
      const activeStudents = promotionStudents.filter(s => s.status === 'active');
      const totalGpa = promotionStudents.reduce((sum, s) => sum + (s.gpa || 0), 0);
      const totalCredits = promotionStudents.reduce((sum, s) => sum + (s.credits || 0), 0);

      return {
        ...promotion,
        studentsCount: promotionStudents.length,
        activeCount: activeStudents.length,
        gpaAverage: promotionStudents.length > 0
          ? totalGpa / promotionStudents.length
          : 0,
        averageCredits: promotionStudents.length > 0
          ? Math.round(totalCredits / promotionStudents.length)
          : 0,
        cursusName: promotionCursus?.name || promotion.cursusName,
        cursusColor: promotionCursus?.color,
      };
    },
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
    { id: 'grid', label: 'Grille', component: 'GridView' },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'name',
      label: 'Promotion',
      width: '30%',
      sortable: true,
      render: 'promotionName',
      truncate: false,
    },
    {
      key: 'year',
      label: 'Annee',
      width: '7%',
      align: 'center',
      sortable: true,
      responsive: 'md',
    },
    {
      key: 'cursusName',
      label: 'Cursus',
      width: '20%',
      sortable: true,
      render: 'cursusBadge',
      renderConfig: {
        colorField: 'cursusColor',
        labelField: 'cursusName',
      },
      link: {
        entityType: 'cursus',
        idField: 'cursusId',
      },
    },
    {
      key: 'studentsCount',
      label: 'Etudiants',
      width: '8%',
      align: 'center',
      render: 'count',
      responsive: 'lg',
    },
    {
      key: 'startDate',
      label: 'Debut',
      width: '10%',
      align: 'center',
      format: 'date',
      responsive: 'lg',
    },
    {
      key: 'status',
      label: 'Statut',
      width: '9%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        active: { label: 'Active', variant: 'success' },
        planned: { label: 'Planifiee', variant: 'info' },
        completed: { label: 'Terminee', variant: 'default' },
        archived: { label: 'Archivee', variant: 'muted' },
      },
      responsive: 'xl',
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'promotionCard',
  },

  // === FILTERS ===
  filters: [
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les statuts',
      labelMap: {
        active: 'Active',
        planned: 'Planifiee',
        completed: 'Terminee',
        archived: 'Archivee',
      },
    },
    {
      id: 'year',
      label: 'Annee',
      field: 'year',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Toutes les annees',
    },
    {
      id: 'cursus',
      label: 'Cursus',
      field: 'cursusId',
      type: 'select',
      optionsSource: {
        store: 'apiStore',
        dataKey: 'cursus',
        valueField: '_id',
        labelField: 'name',
      },
    },
    {
      id: 'studentsCount',
      label: 'Nb etudiants',
      field: 'studentsCount',
      filterType: 'range',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher une promotion...',
    fields: ['name', 'code'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/promotions/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
      {
        id: 'add',
        label: 'Nouvelle promotion',
        icon: 'Plus',
        variant: 'primary-solid',
        navigateTo: '/promotions/new',
      },
    ],
    row: [
      { id: 'edit', icon: 'Edit2', navigateTo: '/promotions/:id/edit' },
      { id: 'delete', icon: 'Trash2', confirm: true },
    ],
  },

  // === DEEP LINKS ===
  links: {
    cursus: {
      idField: 'cursusId',
      labelField: 'cursusName',
    },
  },

  // === DETAIL PAGE CONFIG ===
  detail: {
    tabs: [
      { id: 'overview', label: 'Vue d\'ensemble', icon: 'Eye' },
      { id: 'students', label: 'Etudiants', icon: 'Users' },
      { id: 'planning', label: 'Planning', icon: 'Calendar' },
      { id: 'stats', label: 'Statistiques', icon: 'BarChart' },
    ],
    stats: [
      { key: 'studentsCount', label: 'Etudiants', color: 'primary' },
      { key: 'gpaAverage', label: 'GPA Moyen', format: 'decimal:2' },
      { key: 'attendanceRate', label: 'Presence', format: 'percent' },
    ],
    header: {
      titleField: 'name',
      subtitleField: 'code',
    },
  },

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/promotions',
    fields: [
      { csvKey: 'Code', modelKey: 'code', label: 'Code', example: 'PROMO-2026' },
      { csvKey: 'Nom', modelKey: 'name', label: 'Nom', required: true, example: 'Promo 2026' },
      { csvKey: 'Annee', modelKey: 'year', label: 'Annee', required: true, example: '2026' },
      { csvKey: 'Programme', modelKey: 'program', label: 'Programme', example: 'Bachelor' },
      { csvKey: 'Date Debut', modelKey: 'startDate', label: 'Date de debut', required: true, example: '2026-09-01' },
      { csvKey: 'Date Fin', modelKey: 'endDate', label: 'Date de fin', required: true, example: '2027-06-30' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut (planned, active, completed, archived)', example: 'active' },
      { csvKey: 'Capacite', modelKey: 'capacity', label: 'Capacite', example: '30' },
      { csvKey: 'Coordinateur', modelKey: 'coordinator', label: 'Coordinateur', example: 'Jean Martin' },
      { csvKey: 'Description', modelKey: 'description', label: 'Description', example: 'Promotion 2026-2027' },
    ],
    transform: (mapped) => {
      const result = { ...mapped };
      if (result.year) result.year = Number(result.year) || new Date().getFullYear();
      if (result.capacity) result.capacity = Number(result.capacity) || 30;
      return result;
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'code', label: 'Code' },
      { key: 'name', label: 'Nom' },
      { key: 'year', label: 'Annee' },
      { key: 'program', label: 'Programme' },
      { key: 'cursusName', label: 'Cursus' },
      { key: 'startDate', label: 'Date de debut', format: 'date' },
      { key: 'endDate', label: 'Date de fin', format: 'date' },
      { key: 'status', label: 'Statut' },
      { key: 'capacity', label: 'Capacite' },
      { key: 'studentsCount', label: 'Nb etudiants' },
      { key: 'coordinator', label: 'Coordinateur' },
    ],
    filename: 'promotions',
    sheetName: 'Promotions',
  },
};
