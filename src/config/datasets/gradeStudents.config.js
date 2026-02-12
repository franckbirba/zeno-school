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
      { dataKey: 'promotions', fetchAction: 'fetchPromotions' },
    ],
    enricher: (student, store) => {
      const grades = store.grades || [];
      const promotions = store.promotions || [];
      const studentId = student._id || student.id;
      const studentGrades = grades.filter(g => g.studentId === studentId);
      const promo = promotions.find(p =>
        String(p._id || p.id) === String(student.promotionId)
      );

      return {
        ...student,
        promoName: promo?.name || student.promoName || '',
        modulesGraded: studentGrades.length,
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
      width: '30%',
      sortable: true,
      sortField: 'lastName',
      render: 'avatarText',
      renderConfig: {
        titleFields: ['firstName', 'lastName'],
        subtitleField: 'matricule',
        shape: 'square',
      },
    },
    {
      key: 'promoName',
      label: 'Promotion',
      width: '20%',
      sortable: true,
      render: 'entityLink',
      renderConfig: {
        entityType: 'promotion',
        idField: 'promotionId',
        labelField: 'promoName',
        variant: 'subtle',
      },
    },
    {
      key: 'gpa',
      label: 'GPA',
      width: '10%',
      align: 'center',
      sortable: true,
      render: 'decimal',
      renderConfig: {
        decimals: 2,
      },
    },
    {
      key: 'credits',
      label: 'Credits',
      width: '12%',
      align: 'center',
      render: 'credits',
      renderConfig: {
        currentField: 'credits',
        totalField: 'totalCredits',
      },
    },
    {
      key: 'modulesGraded',
      label: 'Modules notes',
      width: '12%',
      align: 'center',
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
  pageSize: 20,
};
