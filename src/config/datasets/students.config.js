/**
 * Students Dataset Configuration
 */
export const studentsConfig = {
  // === IDENTITY ===
  id: 'students',
  entityType: 'student',
  label: 'Etudiant',
  labelPlural: 'Etudiants',
  icon: 'Users',

  // === ROUTES ===
  basePath: '/students',
  detailPath: '/students/:id',
  createPath: '/students/new',
  editPath: '/students/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'students',
    fetchAction: 'fetchStudents',
    createAction: 'addStudent',
    updateAction: 'updateStudent',
    deleteAction: 'deleteStudent',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
    { id: 'grid', label: 'Grille', component: 'GridView' },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'student',
      label: 'Etudiant',
      width: '25%',
      sortKey: 'lastName',
      render: 'avatarText',
      truncate: false,
      renderConfig: {
        firstNameField: 'firstName',
        lastNameField: 'lastName',
        subtitleField: 'matricule',
      },
    },
    {
      key: 'promoName',
      label: 'Promotion',
      width: '20%',
      sortable: true,
      link: {
        entityType: 'promotion',
        idField: 'promotionId',
      },
    },
    {
      key: 'gpa',
      label: 'GPA',
      width: '8%',
      align: 'center',
      sortable: true,
      format: 'decimal:2',
      responsive: 'md',
    },
    {
      key: 'attendanceRate',
      label: 'Presence',
      width: '9%',
      align: 'center',
      sortable: true,
      render: 'percent',
      responsive: 'md',
    },
    {
      key: 'credits',
      label: 'Credits',
      width: '10%',
      align: 'center',
      render: 'credits',
      renderConfig: {
        currentField: 'credits',
        totalField: 'totalCredits',
      },
      responsive: 'lg',
    },
    {
      key: 'tuitionStatus',
      label: 'Paiement',
      width: '10%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        paid: { label: 'Solde', variant: 'success' },
        partial: { label: 'Partiel', variant: 'warning' },
        late: { label: 'En retard', variant: 'error' },
      },
      responsive: 'lg',
    },
    {
      key: 'status',
      label: 'Statut',
      width: '10%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        active: { label: 'Actif', variant: 'success' },
        inactive: { label: 'Inactif', variant: 'default' },
        suspended: { label: 'Suspendu', variant: 'error' },
        graduated: { label: 'Diplome', variant: 'info' },
        dismissed: { label: 'Exclus', variant: 'error' },
        on_leave: { label: 'En conge', variant: 'warning' },
        pending: { label: 'En attente', variant: 'warning' },
      },
      responsive: 'xl',
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'studentCard',
  },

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
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les statuts',
      labelMap: {
        active: 'Actif',
        inactive: 'Inactif',
        suspended: 'Suspendu',
        graduated: 'Diplome',
        dismissed: 'Exclus',
        on_leave: 'En conge',
        pending: 'En attente',
      },
    },
    {
      id: 'gpa',
      label: 'GPA',
      field: 'gpa',
      filterType: 'range',
    },
    {
      id: 'attendanceRate',
      label: 'Presence',
      field: 'attendanceRate',
      filterType: 'range',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher...',
    fields: ['firstName', 'lastName', 'matricule', 'email'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      {
        id: 'import',
        label: 'Importer',
        icon: 'Upload',
        variant: 'secondary',
        navigateTo: '/students/import',
      },
      {
        id: 'export',
        label: 'Exporter',
        icon: 'Download',
        variant: 'secondary',
        handler: 'exportToExcel',
      },
      {
        id: 'add',
        label: 'Ajouter',
        icon: 'Plus',
        variant: 'primary-solid',
        navigateTo: '/students/new',
      },
    ],
    row: [
      { id: 'edit', icon: 'Edit2', navigateTo: '/students/:id/edit' },
      { id: 'delete', icon: 'Trash2', confirm: true },
    ],
  },

  // === DEEP LINKS ===
  links: {
    promotion: {
      idField: 'promotionId',
      labelField: 'promoName',
    },
  },

  // === DETAIL PAGE CONFIG ===
  detail: {
    tabs: [
      { id: 'overview', label: 'Vue d\'ensemble', icon: 'Eye' },
      { id: 'pedagogical', label: 'Carnet Pedagogique', icon: 'BookOpen' },
      { id: 'projects', label: 'Projets', icon: 'Target' },
      { id: 'finance', label: 'Finance', icon: 'DollarSign' },
    ],
    stats: [
      { key: 'gpa', label: 'GPA', format: 'decimal:2', color: 'primary' },
      { key: 'attendanceRate', label: 'Presence', format: 'percent', color: 'auto' },
      { key: 'credits', label: 'Credits', format: 'credits' },
    ],
    header: {
      titleFields: ['firstName', 'lastName'],
      subtitleField: 'matricule',
      avatarFields: ['firstName', 'lastName'],
    },
  },

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/students',
    fields: [
      { csvKey: 'Login', modelKey: 'matricule', label: 'Matricule', required: true },
      { csvKey: 'Prenom', modelKey: 'firstName', label: 'Prenom', required: true },
      { csvKey: 'Nom', modelKey: 'lastName', label: 'Nom', required: true },
      { csvKey: 'Prenom Usage', modelKey: 'preferredName', label: "Prenom d'usage" },
      { csvKey: 'Email', modelKey: 'email', label: 'Email', required: true },
      { csvKey: 'Telephone', modelKey: 'phone', label: 'Telephone', required: true },
      { csvKey: 'Date Naissance', modelKey: 'birthDate', label: 'Date de naissance' },
      { csvKey: 'Lieu Naissance', modelKey: 'birthPlace', label: 'Lieu de naissance' },
      { csvKey: 'Genre', modelKey: 'gender', label: 'Genre' },
      { csvKey: 'Nationalite', modelKey: 'nationality', label: 'Nationalite' },
      { csvKey: 'Adresse', modelKey: 'address', label: 'Adresse' },
      { csvKey: 'Ville', modelKey: 'city', label: 'Ville' },
      { csvKey: 'Pays', modelKey: 'country', label: 'Pays' },
      { csvKey: 'Promotion', modelKey: 'promoName', label: 'Promotion' },
      { csvKey: 'Section', modelKey: 'section', label: 'Section' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut' },
      // Bac
      { csvKey: 'Type Bac', modelKey: 'bac.type', label: 'Type de Bac' },
      { csvKey: 'Serie Bac', modelKey: 'bac.series', label: 'Serie Bac' },
      { csvKey: 'Specialite Bac', modelKey: 'bac.specialty', label: 'Specialite Bac' },
      { csvKey: 'Numero Table', modelKey: 'bac.number', label: 'Numero de table' },
      { csvKey: 'Annee Bac', modelKey: 'bac.year', label: 'Annee du Bac' },
      { csvKey: 'Nationalite Bac', modelKey: 'bac.nationality', label: 'Nationalite du Bac' },
      { csvKey: 'Lycee', modelKey: 'bac.highSchool.name', label: 'Lycee' },
      { csvKey: 'Ville Lycee', modelKey: 'bac.highSchool.city', label: 'Ville du lycee' },
      { csvKey: 'Pays Lycee', modelKey: 'bac.highSchool.country', label: 'Pays du lycee' },
      // Higher Education
      { csvKey: 'Etudes Sup', modelKey: 'higherEducation.hasStudies', label: 'Etudes superieures' },
      { csvKey: 'Formation', modelKey: 'higherEducation.program', label: 'Formation' },
      { csvKey: 'Diplome', modelKey: 'higherEducation.diploma', label: 'Diplome' },
      { csvKey: 'Universite', modelKey: 'higherEducation.university.name', label: 'Universite' },
      { csvKey: 'Ville Universite', modelKey: 'higherEducation.university.city', label: 'Ville universite' },
      { csvKey: 'Pays Universite', modelKey: 'higherEducation.university.country', label: 'Pays universite' },
      // Financial Guardian
      { csvKey: 'Ref Financier Nom', modelKey: 'financialGuardian.name', label: 'Ref. financier (nom)' },
      { csvKey: 'Ref Financier Relation', modelKey: 'financialGuardian.relation', label: 'Ref. financier (relation)' },
      { csvKey: 'Ref Financier Emploi', modelKey: 'financialGuardian.job', label: 'Ref. financier (emploi)' },
      { csvKey: 'Ref Financier Tel', modelKey: 'financialGuardian.phone', label: 'Ref. financier (tel)' },
      { csvKey: 'Ref Financier Email', modelKey: 'financialGuardian.email', label: 'Ref. financier (email)' },
      // Legal Guardian
      { csvKey: 'Ref Pedagogique Nom', modelKey: 'legalGuardian.name', label: 'Ref. pedagogique (nom)' },
      { csvKey: 'Ref Pedagogique Relation', modelKey: 'legalGuardian.relation', label: 'Ref. pedagogique (relation)' },
      { csvKey: 'Ref Pedagogique Emploi', modelKey: 'legalGuardian.job', label: 'Ref. pedagogique (emploi)' },
      { csvKey: 'Ref Pedagogique Tel', modelKey: 'legalGuardian.phone', label: 'Ref. pedagogique (tel)' },
      { csvKey: 'Ref Pedagogique Email', modelKey: 'legalGuardian.email', label: 'Ref. pedagogique (email)' },
      // Health & Preferences
      { csvKey: 'Allergies', modelKey: 'allergies', label: 'Allergies' },
      { csvKey: 'Sport', modelKey: 'sportsPreference', label: 'Preference sportive' },
    ],
    // Unflatten dot-notation keys into nested objects
    transform: (mapped) => {
      const result = {};
      for (const [key, value] of Object.entries(mapped)) {
        if (key.includes('.')) {
          const parts = key.split('.');
          let current = result;
          for (let i = 0; i < parts.length - 1; i++) {
            current[parts[i]] = current[parts[i]] || {};
            current = current[parts[i]];
          }
          current[parts[parts.length - 1]] = value;
        } else {
          result[key] = value;
        }
      }
      // Convert boolean string
      if (result.higherEducation?.hasStudies) {
        result.higherEducation.hasStudies = ['oui', 'yes', '1', 'true'].includes(
          String(result.higherEducation.hasStudies).toLowerCase()
        );
      }
      return result;
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'matricule', label: 'Matricule' },
      { key: 'firstName', label: 'Prenom' },
      { key: 'lastName', label: 'Nom' },
      { key: 'preferredName', label: "Prenom d'usage" },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Telephone' },
      { key: 'gender', label: 'Genre' },
      { key: 'birthDate', label: 'Date de naissance', format: 'date' },
      { key: 'birthPlace', label: 'Lieu de naissance' },
      { key: 'nationality', label: 'Nationalite' },
      { key: 'address', label: 'Adresse' },
      { key: 'city', label: 'Ville' },
      { key: 'country', label: 'Pays' },
      { key: 'promoName', label: 'Promotion' },
      { key: 'section', label: 'Section' },
      { key: 'status', label: 'Statut' },
      { key: 'gpa', label: 'GPA' },
      { key: 'credits', label: 'Credits' },
      { key: 'attendanceRate', label: 'Presence (%)' },
      { key: 'tuitionStatus', label: 'Scolarite' },
    ],
    filename: 'etudiants',
    sheetName: 'Etudiants',
  },
};
