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
        ? moduleGrades.reduce((sum, g) => sum + (g.percentage || g.grade || 0), 0) / moduleGrades.length
        : null;

      // Pass threshold: 50% (percentage scale) or 10/20 (grade scale)
      const passedCount = moduleGrades.filter(g => {
        if (g.percentage != null) return g.percentage >= 50;
        if (g.grade != null) return g.grade >= 10;
        return false;
      }).length;
      const passRate = moduleGrades.length > 0
        ? Math.round((passedCount / moduleGrades.length) * 100)
        : null;

      // Tesseract letter grade distribution
      const tesseractGrades = moduleGrades.filter(g => g.letterGrade);
      const isTesseract = tesseractGrades.length > 0;
      const letterDistribution = isTesseract
        ? { A: 0, B: 0, C: 0, D: 0, Echec: 0, ...tesseractGrades.reduce((acc, g) => {
            const key = ['A', 'B', 'C', 'D'].includes(g.letterGrade) ? g.letterGrade : 'Echec';
            acc[key] = (acc[key] || 0) + 1;
            return acc;
          }, {}) }
        : null;

      // Ghost count
      const ghostCount = moduleGrades.filter(g => g.ghost).length;

      // Most recent grade timestamp
      const lastGradedAt = moduleGrades.reduce((latest, g) => {
        const ts = g.gradedAt || g.updatedAt || g.createdAt;
        return ts && (!latest || ts > latest) ? ts : latest;
      }, null);

      return {
        ...module,
        gradeCount: moduleGrades.length,
        avgGrade,
        passRate,
        isTesseract,
        letterDistribution,
        ghostCount,
        lastGradedAt,
      };
    },
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'grid', label: 'Grille', component: 'GridView', default: true, pageSize: 9 },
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
    row: [
      { id: 'enter-grades', label: 'Saisir les notes', icon: 'ClipboardEdit' },
    ],
  },
};
