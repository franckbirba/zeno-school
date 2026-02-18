/**
 * Grade Modules Dataset Configuration
 * Used by the Grades page "Par Module" tab — grid of module cards enriched with grade stats
 */
export const gradeModulesConfig = {
  // === IDENTITY ===
  id: 'gradeModules',
  entityType: 'module',
  label: 'Module',
  labelPlural: 'Modules',
  icon: 'BookOpen',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'modules',
    fetchAction: 'fetchModules',
    dependencies: [
      { dataKey: 'grades', fetchAction: 'fetchGrades' },
      { dataKey: 'promotions', fetchAction: 'fetchPromotions' },
    ],
    enricher: (module, store) => {
      const grades = store.grades || [];
      const moduleId = module._id || module.id;
      const moduleGrades = grades.filter(g => g.moduleId === moduleId);
      const avgGrade = moduleGrades.length > 0
        ? moduleGrades.reduce((sum, g) => sum + (g.percentage || g.grade), 0) / moduleGrades.length
        : null;

      return {
        ...module,
        gradeCount: moduleGrades.length,
        avgGrade,
      };
    },
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'grid', label: 'Grille', component: 'GridView', default: true },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'gradeModuleCard',
    columns: 3,
  },

  // === FILTERS ===
  filters: [
    {
      id: 'promotion',
      label: 'Promotion',
      field: 'cursusId',
      type: 'select',
      optionsSource: {
        store: 'apiStore',
        dataKey: 'promotions',
        valueField: 'cursusId',
        labelField: 'name',
      },
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un module...',
    fields: ['name', 'code'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'import', label: 'Import Tesseract', icon: 'Upload', variant: 'secondary', navigateTo: '/grades/import' },
    ],
  },
};
