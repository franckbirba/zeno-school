import { calculateModuleHours } from '../../pages/pedagogy/modules/components/constants';

/**
 * Modules Dataset Configuration
 */
export const modulesConfig = {
  // === IDENTITY ===
  id: 'modules',
  entityType: 'module',
  label: 'Module',
  labelPlural: 'Modules & Cursus',
  icon: 'BookOpen',

  // === ROUTES ===
  basePath: '/modules',
  detailPath: '/modules/:id',
  createPath: '/modules/new',
  editPath: '/modules/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'modules',
    fetchAction: 'fetchModules',
    createAction: 'addModule',
    updateAction: 'updateModule',
    deleteAction: 'deleteModule',
    // Dependencies needed for enrichment
    dependencies: [
      { dataKey: 'cursus', fetchAction: 'fetchCursus' },
    ],
    // Enrich modules with computed fields
    enricher: (module, store) => {
      const cursus = store.cursus || [];
      const moduleCursus = cursus.find(c =>
        String(c._id || c.id) === String(module.cursusId)
      );
      return {
        ...module,
        // Compute hours from phases or hours object
        hours: calculateModuleHours(module),
        // Add cursus name and color for display
        cursusName: moduleCursus?.name || module.cursusName,
        cursusColor: moduleCursus?.color,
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
      label: 'Module',
      width: '28%',
      sortable: true,
      truncate: false,
      render: 'moduleInfo',
      renderConfig: {
        nameField: 'name',
        codeField: 'code',
      },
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
      key: 'category',
      label: 'Categorie',
      width: '11%',
      render: 'categoryBadge',
      responsive: 'md',
    },
    {
      key: 'semester',
      label: 'Semestre',
      width: '8%',
      align: 'center',
      responsive: 'lg',
    },
    {
      key: 'credits',
      label: 'Credits',
      width: '6%',
      align: 'center',
      sortable: true,
      responsive: 'lg',
    },
    {
      key: 'hours',
      label: 'Heures',
      width: '6%',
      align: 'center',
      render: 'hours',
      responsive: 'xl',
    },
    {
      key: 'status',
      label: 'Statut',
      width: '9%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        active: { label: 'Actif', variant: 'success' },
        draft: { label: 'Brouillon', variant: 'warning' },
        archived: { label: 'Archive', variant: 'default' },
      },
      responsive: 'xl',
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'moduleCard',
  },

  // === FILTERS ===
  filters: [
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
      id: 'category',
      label: 'Categorie',
      field: 'category',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Toutes categories',
      labelMap: {
        core: 'Fondamentaux',
        technical: 'Technique',
        'soft-skills': 'Soft Skills',
        project: 'Projet',
        elective: 'Optionnel',
      },
    },
    {
      id: 'semester',
      label: 'Semestre',
      field: 'semester',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous semestres',
      labelMap: {
        S1: 'Semestre 1',
        S2: 'Semestre 2',
        S3: 'Semestre 3',
        S4: 'Semestre 4',
        S5: 'Semestre 5',
        S6: 'Semestre 6',
      },
    },
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous statuts',
      labelMap: {
        active: 'Actif',
        draft: 'Brouillon',
        archived: 'Archive',
      },
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un module...',
    fields: ['name', 'code', 'description'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      {
        id: 'add',
        label: 'Nouveau module',
        icon: 'Plus',
        variant: 'primary-solid',
        navigateTo: '/modules/new',
      },
    ],
    row: [
      { id: 'edit', icon: 'Edit2', navigateTo: '/modules/:id/edit' },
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
      { id: 'content', label: 'Contenu', icon: 'FileText' },
      { id: 'phases', label: 'Phases', icon: 'Layers' },
      { id: 'grades', label: 'Notes', icon: 'ClipboardCheck' },
    ],
    stats: [
      { key: 'credits', label: 'Credits', color: 'purple' },
      { key: 'hours', label: 'Heures', color: 'blue' },
      { key: 'phasesCount', label: 'Phases', color: 'green' },
    ],
    header: {
      titleField: 'name',
      subtitleField: 'code',
    },
  },
};
