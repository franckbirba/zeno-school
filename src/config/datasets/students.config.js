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
    dependencies: [
      { dataKey: 'promotions', fetchAction: 'fetchPromotions' },
      { dataKey: 'cursus', fetchAction: 'fetchCursus' },
    ],
    enricher: (student, store) => {
      const promotions = store.promotions || [];
      const cursus = store.cursus || [];
      const promo = promotions.find(p => String(p._id || p.id) === String(student.promotionId));
      const studentCursus = promo ? cursus.find(c => String(c._id || c.id) === String(promo.cursusId)) : null;
      return {
        ...student,
        cursusColor: studentCursus?.color,
      };
    },
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView' },
    { id: 'grid', label: 'Grille', component: 'GridView', pageSize: 9, default: true },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'student',
      label: 'Etudiant',
      width: '40%',
      sortKey: 'lastName',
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
      width: '15%',
      sortable: true,
      render: 'cursusBadge',
      renderConfig: {
        colorField: 'cursusColor',
        labelField: 'promoName',
      },
      link: {
        entityType: 'promotion',
        idField: 'promotionId',
      },
    },
    {
      key: 'gpa',
      label: 'GPA',
      width: '10%',
      align: 'center',
      sortable: true,
      render: 'decimal',
      renderConfig: { decimals: 2 },
    },
    {
      key: 'attendanceRate',
      label: 'Presence',
      width: '20%',
      sortable: true,
      render: 'percent',
    },
    {
      key: 'credits',
      label: 'Credits',
      width: '15%',
      align: 'center',
      render: 'credits',
      renderConfig: {
        currentField: 'credits',
        totalField: 'totalCredits',
      },
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'studentCard',
    columns: 3,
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
      options: [
        { value: '', label: 'Tous les statuts' },
        { value: 'active', label: 'Actif' },
        { value: 'inactive', label: 'Inactif' },
        { value: 'suspended', label: 'Suspendu' },
        { value: 'graduated', label: 'Diplome' },
        { value: 'excluded', label: 'Exclus' },
        { value: 'abandoned', label: 'Abandonne' },
        { value: 'withdrawn', label: 'Retire' },
        { value: 'transferred', label: 'Transfere' },
        { value: 'deferred', label: 'Differe' },
      ],
    },
    {
      id: 'tuitionStatus',
      label: 'Paiement',
      field: 'tuitionStatus',
      type: 'select',
      options: [
        { value: '', label: 'Tous les paiements' },
        { value: 'paid', label: 'Soldé' },
        { value: 'partial', label: 'Partiel' },
        { value: 'late', label: 'En retard' },
      ],
    },
    {
      id: 'gpa',
      label: 'Filtre GPA',
      field: 'gpa',
      filterType: 'range',
    },
    {
      id: 'attendanceRate',
      label: 'Filtre Présence',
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
    row: [],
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
      { csvKey: 'Login', modelKey: 'matricule', label: 'Matricule', required: true, example: 'john.doe@epitech' },
      { csvKey: 'Prenom', modelKey: 'firstName', label: 'Prenom', required: true, example: 'Jean' },
      { csvKey: 'Nom', modelKey: 'lastName', label: 'Nom', required: true, example: 'Dupont' },
      { csvKey: 'Prenom Usage', modelKey: 'preferredName', label: "Prenom d'usage", example: 'Johnny' },
      { csvKey: 'Email', modelKey: 'email', label: 'Email', required: true, example: 'jean.dupont@epitech.bj' },
      { csvKey: 'Telephone', modelKey: 'phone', label: 'Telephone', required: true, example: '+229 97 00 00 00' },
      { csvKey: 'Date Naissance', modelKey: 'birthDate', label: 'Date de naissance', example: '2000-01-15' },
      { csvKey: 'Lieu Naissance', modelKey: 'birthPlace', label: 'Lieu de naissance', example: 'Cotonou' },
      { csvKey: 'Genre', modelKey: 'gender', label: 'Genre (M ou F)', example: 'M' },
      { csvKey: 'Nationalite', modelKey: 'nationality', label: 'Nationalite', example: 'Beninoise' },
      { csvKey: 'Adresse', modelKey: 'address', label: 'Adresse', example: '123 Rue du Commerce' },
      { csvKey: 'Ville', modelKey: 'city', label: 'Ville', example: 'Abidjan' },
      { csvKey: 'Pays', modelKey: 'country', label: 'Pays', example: "Cote d'Ivoire" },
      { csvKey: 'Promotion', modelKey: 'promoName', label: 'Nom de la promotion', example: 'Promo 2026' },
      { csvKey: 'Section', modelKey: 'section', label: 'Section', example: 'A' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut (active, inactive, suspended, abandoned, withdrawn, transferred, excluded, graduated, deferred)', example: 'active' },
      // Bac
      { csvKey: 'Type Bac', modelKey: 'bac.type', label: 'Type de Bac', example: 'General' },
      { csvKey: 'Serie Bac', modelKey: 'bac.series', label: 'Serie Bac', example: 'D' },
      { csvKey: 'Specialite Bac', modelKey: 'bac.specialty', label: 'Specialite Bac', example: 'Scientifique' },
      { csvKey: 'Numero Table', modelKey: 'bac.number', label: 'Numero de table', example: '12345' },
      { csvKey: 'Annee Bac', modelKey: 'bac.year', label: 'Annee du Bac', example: '2022' },
      { csvKey: 'Nationalite Bac', modelKey: 'bac.nationality', label: 'Nationalite du Bac', example: 'Beninoise' },
      { csvKey: 'Lycee', modelKey: 'bac.highSchool.name', label: 'Lycee', example: 'Lycee Behanzin' },
      { csvKey: 'Ville Lycee', modelKey: 'bac.highSchool.city', label: 'Ville du lycee', example: 'Porto-Novo' },
      { csvKey: 'Pays Lycee', modelKey: 'bac.highSchool.country', label: 'Pays du lycee', example: 'Benin' },
      // Higher Education
      { csvKey: 'Etudes Sup', modelKey: 'higherEducation.hasStudies', label: 'A des etudes superieures (oui/non)', example: 'oui' },
      { csvKey: 'Formation', modelKey: 'higherEducation.program', label: 'Formation', example: 'Licence Informatique' },
      { csvKey: 'Diplome', modelKey: 'higherEducation.diploma', label: 'Diplome', example: 'Licence' },
      { csvKey: 'Universite', modelKey: 'higherEducation.university.name', label: 'Universite', example: 'UAC' },
      { csvKey: 'Ville Universite', modelKey: 'higherEducation.university.city', label: 'Ville universite', example: 'Abomey-Calavi' },
      { csvKey: 'Pays Universite', modelKey: 'higherEducation.university.country', label: 'Pays universite', example: 'Benin' },
      // Financial Guardian
      { csvKey: 'Ref Financier Nom', modelKey: 'financialGuardian.name', label: 'Ref. financier (nom)', example: 'Marie Dupont' },
      { csvKey: 'Ref Financier Relation', modelKey: 'financialGuardian.relation', label: 'Ref. financier (relation)', example: 'Mere' },
      { csvKey: 'Ref Financier Emploi', modelKey: 'financialGuardian.job', label: 'Ref. financier (emploi)', example: 'Commercante' },
      { csvKey: 'Ref Financier Tel', modelKey: 'financialGuardian.phone', label: 'Ref. financier (tel)', example: '+229 97 11 11 11' },
      { csvKey: 'Ref Financier Email', modelKey: 'financialGuardian.email', label: 'Ref. financier (email)', example: 'marie@email.com' },
      // Legal Guardian
      { csvKey: 'Ref Pedagogique Nom', modelKey: 'legalGuardian.name', label: 'Ref. pedagogique (nom)', example: 'Paul Dupont' },
      { csvKey: 'Ref Pedagogique Relation', modelKey: 'legalGuardian.relation', label: 'Ref. pedagogique (relation)', example: 'Pere' },
      { csvKey: 'Ref Pedagogique Emploi', modelKey: 'legalGuardian.job', label: 'Ref. pedagogique (emploi)', example: 'Ingenieur' },
      { csvKey: 'Ref Pedagogique Tel', modelKey: 'legalGuardian.phone', label: 'Ref. pedagogique (tel)', example: '+229 97 22 22 22' },
      { csvKey: 'Ref Pedagogique Email', modelKey: 'legalGuardian.email', label: 'Ref. pedagogique (email)', example: 'paul@email.com' },
      // Health & Preferences
      { csvKey: 'Allergies', modelKey: 'allergies', label: 'Allergies', example: 'Arachides' },
      { csvKey: 'Sport', modelKey: 'sportsPreference', label: 'Preference sportive', example: 'Football' },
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
