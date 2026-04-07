/**
 * Grade Students Dataset Configuration
 * Used by the Grades page "Par Etudiant" tab — table of students with grade stats
 */
export const gradeStudentsConfig = {
  // === IDENTITY ===
  id: 'gradeStudents',
  entityType: 'student',
  label: 'Etudiant',
  labelPlural: 'Etudiants',
  icon: 'Users',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'students',
    fetchAction: 'fetchStudents',
    dependencies: [
      { dataKey: 'grades', fetchAction: 'fetchGrades' },
      { dataKey: 'modules', fetchAction: 'fetchModules' },
      { dataKey: 'promotions', fetchAction: 'fetchPromotions' },
    ],
    enricher: (student, store) => {
      const grades = store.grades || [];
      const modules = store.modules || [];
      const promotions = store.promotions || [];
      const studentId = student._id || student.id;
      const studentGrades = grades.filter(g => g.studentId === studentId);
      const promo = promotions.find(p =>
        String(p._id || p.id) === String(student.promotionId)
      );

      // Build module lookup for credits
      const moduleMap = {};
      modules.forEach(m => { moduleMap[m._id || m.id] = m; });

      // Compute GPA: average of all numeric grades
      const numericGrades = studentGrades
        .map(g => g.grade)
        .filter(v => v != null && !isNaN(v));
      const gpa = numericGrades.length > 0
        ? numericGrades.reduce((a, b) => a + b, 0) / numericGrades.length
        : null;

      // Compute credits: sum of credits from validated modules (grade >= 10)
      const validatedGrades = studentGrades.filter(g => g.grade != null && g.grade >= 10);
      const earnedCredits = validatedGrades.reduce((sum, g) => {
        const mod = moduleMap[g.moduleId];
        return sum + (mod?.credits || 0);
      }, 0);

      // Total possible credits from the student's cursus modules
      const cursusModules = promo?.cursusId
        ? modules.filter(m => m.cursusId === promo.cursusId)
        : [];
      const totalCredits = cursusModules.reduce((sum, m) => sum + (m.credits || 0), 0);

      return {
        ...student,
        promoName: promo?.name || student.promoName || '',
        modulesGraded: studentGrades.length,
        gpa: gpa != null ? parseFloat(gpa.toFixed(2)) : null,
        credits: earnedCredits,
        totalCredits: totalCredits || null,
      };
    },
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'student',
      label: 'Etudiant',
      width: '40%',
      sortable: true,
      sortField: 'lastName',
      render: 'avatarText',
      truncate: false,
      renderConfig: {
        firstNameField: 'firstName',
        lastNameField: 'lastName',
        subtitleField: 'email',
      },
    },
    {
      key: 'promoName',
      label: 'Promotion',
      width: '25%',
      sortable: true,
      render: 'cursusBadge',
      renderConfig: {
        colorField: 'cursusColor',
        labelField: 'promoName',
      },
    },
    {
      key: 'gpa',
      label: 'GPA',
      width: '15%',
      align: 'center',
      sortable: true,
      render: 'decimal',
      renderConfig: { decimals: 2 },
    },
    {
      key: 'credits',
      label: 'Credits',
      width: '20%',
      align: 'center',
      render: 'credits',
      renderConfig: {
        currentField: 'credits',
        totalField: 'totalCredits',
      },
    },
  ],

  // === FILTERS ===
  filters: [
    {
      id: 'promotion',
      label: 'Promotion',
      field: 'promotionId',
      type: 'select',
      optionsSource: {
        store: 'apiStore',
        dataKey: 'promotions',
        valueField: '_id',
        labelField: 'name',
      },
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un etudiant...',
    fields: ['firstName', 'lastName', 'matricule'],
  },

  // === PAGE SIZE ===
};
