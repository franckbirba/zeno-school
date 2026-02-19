/**
 * Projects Dataset Configuration
 */
export const projectsConfig = {
  // === IDENTITY ===
  id: 'projects',
  entityType: 'project',
  label: 'Projet',
  labelPlural: 'Projets Étudiants',
  icon: 'Target',

  // === ROUTES ===
  basePath: '/projects',
  detailPath: '/projects/:id',
  createPath: '/projects/new',
  editPath: '/projects/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'appStore',
    dataKey: 'projects',
    fetchAction: null, // Local store, no fetch needed
    createAction: 'addProject',
    updateAction: 'updateProject',
    deleteAction: 'deleteProject',
    // Dependencies for enrichment
    dependencies: [
      { dataKey: 'promotions', fetchAction: null },
      { dataKey: 'students', fetchAction: null },
    ],
    // Enrich projects with computed fields
    enricher: (project, store) => {
      const promotions = store.promotions || [];
      const students = store.students || [];
      const projectId = project._id || project.id;

      // Get promotion info
      const promotion = promotions.find(p =>
        String(p._id || p.id) === String(project.promotionId)
      );

      // Get project students
      const projectStudents = students.filter(s =>
        project.students?.includes(s._id || s.id)
      );

      // Calculate progress from milestones
      const milestones = project.milestones || [];
      const progress = milestones.length > 0
        ? Math.round((milestones.filter(m => m.completed).length / milestones.length) * 100)
        : 0;

      return {
        ...project,
        promotionName: promotion?.name || project.promotionName,
        studentsCount: projectStudents.length,
        progress,
        milestonesCount: milestones.length,
        completedMilestones: milestones.filter(m => m.completed).length,
      };
    },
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
      label: 'Projet',
      sortable: true,
      render: 'projectInfo',
      renderConfig: {
        nameField: 'name',
        descriptionField: 'description',
      },
    },
    {
      key: 'type',
      label: 'Type',
      align: 'center',
      render: 'typeBadge',
      renderConfig: {
        individual: { label: 'Individuel', variant: 'default' },
        team: { label: 'Équipe', variant: 'info' },
        hackathon: { label: 'Hackathon', variant: 'purple' },
        thesis: { label: 'Mémoire', variant: 'warning' },
        internship: { label: 'Stage', variant: 'success' },
      },
    },
    {
      key: 'promotionName',
      label: 'Promotion',
      sortable: true,
      link: {
        entityType: 'promotion',
        idField: 'promotionId',
      },
    },
    {
      key: 'studentsCount',
      label: 'Membres',
      align: 'center',
      render: 'count',
    },
    {
      key: 'progress',
      label: 'Progression',
      align: 'center',
      render: 'progressBar',
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        planning: { label: 'Planification', variant: 'info' },
        in_progress: { label: 'En cours', variant: 'warning' },
        review: { label: 'En révision', variant: 'purple' },
        completed: { label: 'Terminé', variant: 'success' },
        archived: { label: 'Archivé', variant: 'default' },
      },
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'projectCard',
  },

  // === FILTERS ===
  filters: [
    {
      id: 'promotion',
      label: 'Promotion',
      field: 'promotionId',
      type: 'select',
      optionsSource: {
        store: 'appStore',
        dataKey: 'promotions',
        valueField: 'id',
        labelField: 'name',
      },
    },
    {
      id: 'type',
      label: 'Type',
      field: 'type',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les types',
      labelMap: {
        individual: 'Individuel',
        team: 'Équipe',
        hackathon: 'Hackathon',
        thesis: 'Mémoire',
        internship: 'Stage',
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
        planning: 'Planification',
        in_progress: 'En cours',
        review: 'En révision',
        completed: 'Terminé',
        archived: 'Archivé',
      },
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un projet...',
    fields: ['name', 'description', 'team'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/projects/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
      {
        id: 'add',
        label: 'Nouveau projet',
        icon: 'Plus',
        variant: 'primary-solid',
        navigateTo: '/projects/new',
      },
    ],
    row: [
      { id: 'edit', icon: 'Edit2', navigateTo: '/projects/:id/edit' },
      { id: 'delete', icon: 'Trash2', confirm: true },
    ],
  },

  // === DEEP LINKS ===
  links: {
    promotion: {
      idField: 'promotionId',
      labelField: 'promotionName',
    },
  },

  // === DETAIL PAGE CONFIG ===
  detail: {
    tabs: [
      { id: 'overview', label: 'Vue d\'ensemble', icon: 'Eye' },
      { id: 'team', label: 'Équipe', icon: 'Users' },
      { id: 'milestones', label: 'Jalons', icon: 'Target' },
      { id: 'evaluations', label: 'Évaluations', icon: 'Award' },
    ],
    stats: [
      { key: 'studentsCount', label: 'Membres', color: 'blue' },
      { key: 'progress', label: 'Progression', format: 'percent', color: 'green' },
      { key: 'milestonesCount', label: 'Jalons', color: 'purple' },
    ],
    header: {
      titleField: 'name',
      subtitleField: 'team',
    },
  },

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/projects',
    fields: [
      { csvKey: 'Nom', modelKey: 'name', label: 'Nom du projet', required: true, example: 'My RPG' },
      { csvKey: 'Description', modelKey: 'description', label: 'Description du projet', example: 'Creation d\'un RPG en C' },
      { csvKey: 'Type', modelKey: 'type', label: 'Type : individual, team, hackathon, thesis, internship', required: true, example: 'team' },
      { csvKey: 'Promotion', modelKey: 'promotionName', label: 'Nom de la promotion', example: 'Promo 2026' },
      { csvKey: 'Equipe', modelKey: 'team', label: 'Nom de l\'equipe', example: 'Les Devs' },
      { csvKey: 'Date Debut', modelKey: 'startDate', label: 'Date de debut (YYYY-MM-DD)', example: '2026-01-15' },
      { csvKey: 'Date Fin', modelKey: 'endDate', label: 'Date de fin (YYYY-MM-DD)', example: '2026-03-15' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut : planning, in_progress, review, completed, archived', example: 'planning' },
    ],
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'name', label: 'Nom' },
      { key: 'description', label: 'Description' },
      { key: 'type', label: 'Type' },
      { key: 'promotionName', label: 'Promotion' },
      { key: 'team', label: 'Equipe' },
      { key: 'studentsCount', label: 'Nb Membres' },
      { key: 'progress', label: 'Progression (%)' },
      { key: 'status', label: 'Statut' },
    ],
    filename: 'projets-etudiants',
    sheetName: 'Projets',
  },
};
