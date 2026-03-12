/**
 * Route configuration for the application
 * Maps module IDs to URL paths and provides navigation metadata
 */

// Route definitions with metadata for breadcrumbs and navigation
export const ROUTES = {
  // Dashboard
  dashboard: {
    path: '/',
    label: 'Tableau de bord',
    breadcrumb: ['Tableau de bord'],
  },

  // Messages (unified for all teams)
  messages: {
    path: '/messages',
    label: 'Messages',
    breadcrumb: ['Messages'],
  },

  // Pedagogy section
  students: {
    path: '/students',
    label: 'Étudiants',
    breadcrumb: ['Pédagogie', 'Étudiants'],
  },
  'student-new': {
    path: '/students/new',
    label: 'Nouvel Étudiant',
    breadcrumb: ['Pédagogie', 'Étudiants', 'Nouveau'],
    parent: 'students',
  },
  'student-profile': {
    path: '/students/:id',
    label: 'Profil Étudiant',
    breadcrumb: ['Pédagogie', 'Étudiants', 'Profil'],
    parent: 'students',
    entityType: 'student',
  },
  'student-edit': {
    path: '/students/:id/edit',
    label: 'Modifier Étudiant',
    breadcrumb: ['Pédagogie', 'Étudiants', 'Modifier'],
    parent: 'students',
    entityType: 'student',
  },
  'student-pedagogical': {
    path: '/students/:id/pedagogical',
    label: 'Carnet Pédagogique',
    breadcrumb: ['Pédagogie', 'Étudiants', 'Carnet'],
    parent: 'student-profile',
    entityType: 'student',
  },
  // Pedagogical record forms
  'pedagogical-comment-new': {
    path: '/students/:id/pedagogical/comments/new',
    label: 'Nouveau Commentaire',
    breadcrumb: ['Pédagogie', 'Étudiants', 'Carnet', 'Commentaire'],
    parent: 'student-pedagogical',
    entityType: 'student',
  },
  'pedagogical-sanction-new': {
    path: '/students/:id/pedagogical/sanctions/new',
    label: 'Nouvelle Sanction',
    breadcrumb: ['Pédagogie', 'Étudiants', 'Carnet', 'Sanction'],
    parent: 'student-pedagogical',
    entityType: 'student',
  },
  'pedagogical-tig-new': {
    path: '/students/:id/pedagogical/tig/new',
    label: 'Nouveau TIG',
    breadcrumb: ['Pédagogie', 'Étudiants', 'Carnet', 'TIG'],
    parent: 'student-pedagogical',
    entityType: 'student',
  },
  'pedagogical-tig-activity': {
    path: '/students/:id/pedagogical/tig/:tigId/activity',
    label: 'Activité TIG',
    breadcrumb: ['Pédagogie', 'Étudiants', 'Carnet', 'Activité TIG'],
    parent: 'student-pedagogical',
    entityType: 'student',
  },
  'pedagogical-convocation-new': {
    path: '/students/:id/pedagogical/convocations/new',
    label: 'Nouvelle Convocation',
    breadcrumb: ['Pédagogie', 'Étudiants', 'Carnet', 'Convocation'],
    parent: 'student-pedagogical',
    entityType: 'student',
  },
  'pedagogical-alert-new': {
    path: '/students/:id/pedagogical/alerts/new',
    label: 'Nouvelle Alerte',
    breadcrumb: ['Pédagogie', 'Étudiants', 'Carnet', 'Alerte'],
    parent: 'student-pedagogical',
    entityType: 'student',
  },
  'pedagogical-tracking-new': {
    path: '/students/:id/pedagogical/tracking/new',
    label: 'Nouveau Suivi',
    breadcrumb: ['Pédagogie', 'Étudiants', 'Carnet', 'Suivi'],
    parent: 'student-pedagogical',
    entityType: 'student',
  },
  promotions: {
    path: '/promotions',
    label: 'Promotions',
    breadcrumb: ['Pédagogie', 'Promotions'],
  },
  'promotion-detail': {
    path: '/promotions/:id',
    label: 'Détail Promotion',
    breadcrumb: ['Pédagogie', 'Promotions', 'Détail'],
    parent: 'promotions',
    entityType: 'promotion',
  },
  modules: {
    path: '/modules',
    label: 'Modules & Cursus',
    breadcrumb: ['Pédagogie', 'Modules & Cursus'],
  },
  'module-detail': {
    path: '/modules/:id',
    label: 'Détail Module',
    breadcrumb: ['Pédagogie', 'Modules', 'Détail'],
    parent: 'modules',
    entityType: 'module',
  },
  'module-new': {
    path: '/modules/new',
    label: 'Nouveau Module',
    breadcrumb: ['Pédagogie', 'Modules', 'Nouveau'],
    parent: 'modules',
  },
  'module-edit': {
    path: '/modules/:id/edit',
    label: 'Modifier Module',
    breadcrumb: ['Pédagogie', 'Modules', 'Modifier'],
    parent: 'modules',
    entityType: 'module',
  },
  'cursus-detail': {
    path: '/cursus/:id',
    label: 'Détail Cursus',
    breadcrumb: ['Pédagogie', 'Cursus', 'Détail'],
    parent: 'modules',
    entityType: 'cursus',
  },
  'cursus-new': {
    path: '/cursus/new',
    label: 'Nouveau Cursus',
    breadcrumb: ['Pédagogie', 'Cursus', 'Nouveau'],
    parent: 'modules',
  },
  'cursus-edit': {
    path: '/cursus/:id/edit',
    label: 'Modifier Cursus',
    breadcrumb: ['Pédagogie', 'Cursus', 'Modifier'],
    parent: 'modules',
    entityType: 'cursus',
  },
  projects: {
    path: '/projects',
    label: 'Projets Étudiants',
    breadcrumb: ['Pédagogie', 'Projets'],
  },
  'project-detail': {
    path: '/projects/:id',
    label: 'Détail Projet',
    breadcrumb: ['Pédagogie', 'Projets', 'Détail'],
    parent: 'projects',
    entityType: 'project',
  },
  grades: {
    path: '/grades',
    label: 'Notation',
    breadcrumb: ['Pédagogie', 'Notation'],
  },
  'student-grades': {
    path: '/grades/students/:studentId',
    label: 'Relevé de notes',
    breadcrumb: ['Pédagogie', 'Notation', 'Relevé'],
    parent: 'grades',
  },
  'grade-entry': {
    path: '/grades/modules/:moduleId/entry',
    label: 'Saisie de notes',
    breadcrumb: ['Pédagogie', 'Notation', 'Saisie'],
    parent: 'grades',
  },
  'competency-grade-entry': {
    path: '/grades/modules/:moduleId/competency-entry',
    label: 'Saisie compétences',
    breadcrumb: ['Pédagogie', 'Notation', 'Compétences'],
    parent: 'grades',
  },
  'epitech-grading': {
    path: '/epitech-grading',
    label: 'Notation Epitech',
    breadcrumb: ['Pédagogie', 'Notation Epitech'],
  },
  attendance: {
    path: '/attendance',
    label: 'Assiduité',
    breadcrumb: ['Pédagogie', 'Assiduité'],
  },
  'pedagogical-team': {
    path: '/pedagogical-team',
    label: 'Équipe Pédagogique',
    breadcrumb: ['Pédagogie', 'Équipe Pédagogique'],
  },
  'pedagogical-team-detail': {
    path: '/pedagogical-team/:id',
    label: 'Profil Membre',
    breadcrumb: ['Pédagogie', 'Équipe Pédagogique', 'Profil'],
    parent: 'pedagogical-team',
    entityType: 'pedago',
  },
  'pedagogical-team-new': {
    path: '/pedagogical-team/new',
    label: 'Nouveau Membre',
    breadcrumb: ['Pédagogie', 'Équipe Pédagogique', 'Nouveau'],
    parent: 'pedagogical-team',
  },
  'pedagogical-team-edit': {
    path: '/pedagogical-team/:id/edit',
    label: 'Modifier Membre',
    breadcrumb: ['Pédagogie', 'Équipe Pédagogique', 'Modifier'],
    parent: 'pedagogical-team',
    entityType: 'pedago',
  },
  teachers: {
    path: '/teachers',
    label: 'Enseignants',
    breadcrumb: ['Pédagogie', 'Enseignants'],
  },
  'teacher-detail': {
    path: '/teachers/:id',
    label: 'Profil Enseignant',
    breadcrumb: ['Pédagogie', 'Enseignants', 'Profil'],
    parent: 'teachers',
    entityType: 'teacher',
  },
  planning: {
    path: '/planning',
    label: 'Planning',
    breadcrumb: ['Pédagogie', 'Planning'],
  },
  'retro-planning': {
    path: '/retro-planning',
    label: 'Rétro Planning',
    breadcrumb: ['Pédagogie', 'Rétro Planning'],
  },
  'retro-project-new': {
    path: '/retro-planning/new',
    label: 'Nouveau Projet',
    breadcrumb: ['Pédagogie', 'Rétro Planning', 'Nouveau Projet'],
    parent: 'retro-planning',
  },
  'retro-project-detail': {
    path: '/retro-planning/:id',
    label: 'Détail Projet',
    breadcrumb: ['Pédagogie', 'Rétro Planning', 'Détail'],
    parent: 'retro-planning',
    entityType: 'retroProject',
  },
  'team-dashboard': {
    path: '/team-dashboard',
    label: 'Dashboard Équipe',
    breadcrumb: ['Pédagogie', 'Dashboard Équipe'],
  },
  'template-editor': {
    path: '/template-editor',
    label: 'Templates Rétro Planning',
    breadcrumb: ['Pédagogie', 'Templates Rétro Planning'],
  },
  'planning-templates': {
    path: '/planning-templates',
    label: 'Modèles de Planning',
    breadcrumb: ['Pédagogie', 'Modèles de Planning'],
  },
  'planning-template-new': {
    path: '/planning-templates/new',
    label: 'Nouveau Modèle',
    breadcrumb: ['Pédagogie', 'Modèles de Planning', 'Nouveau'],
    parent: 'planning-templates',
  },
  'planning-template-edit': {
    path: '/planning-templates/:id/edit',
    label: 'Modifier Modèle',
    breadcrumb: ['Pédagogie', 'Modèles de Planning', 'Modifier'],
    parent: 'planning-templates',
  },
  'tig-management': {
    path: '/tig-management',
    label: 'Gestion TIG',
    breadcrumb: ['Pédagogie', 'Gestion TIG'],
  },
  'class-councils': {
    path: '/class-councils',
    label: 'Conseils de Classe',
    breadcrumb: ['Pédagogie', 'Conseils de Classe'],
  },
  'disciplinary-councils': {
    path: '/disciplinary-councils',
    label: 'Conseils de Discipline',
    breadcrumb: ['Pédagogie', 'Conseils de Discipline'],
  },
  'disciplinary-council-new': {
    path: '/disciplinary-councils/new',
    label: 'Nouvel Incident',
    breadcrumb: ['Pédagogie', 'Conseils de Discipline', 'Nouveau'],
    parent: 'disciplinary-councils',
  },
  'class-council-new': {
    path: '/class-councils/new',
    label: 'Nouveau Conseil de Classe',
    breadcrumb: ['Pédagogie', 'Conseils de Classe', 'Nouveau'],
    parent: 'class-councils',
  },
  'tig-assign-new': {
    path: '/tig-management/new',
    label: 'Assigner un TIG',
    breadcrumb: ['Pédagogie', 'Gestion TIG', 'Nouveau'],
    parent: 'tig-management',
  },
  'teacher-intervention-new': {
    path: '/teachers/:id/interventions/new',
    label: 'Nouvelle Intervention',
    breadcrumb: ['Pédagogie', 'Enseignants', 'Intervention'],
    parent: 'teacher-detail',
    entityType: 'teacher',
  },
  'teacher-evaluation-new': {
    path: '/teachers/:id/evaluations/new',
    label: 'Nouvelle Évaluation',
    breadcrumb: ['Pédagogie', 'Enseignants', 'Évaluation'],
    parent: 'teacher-detail',
    entityType: 'teacher',
  },

  // Admissions section
  admissions: {
    path: '/admissions',
    label: 'Pipeline Admissions',
    breadcrumb: ['Admissions', 'Pipeline'],
  },
  'candidate-new': {
    path: '/admissions/candidates/new',
    label: 'Nouveau Candidat',
    breadcrumb: ['Admissions', 'Pipeline', 'Nouveau'],
    parent: 'admissions',
  },
  'candidate-detail': {
    path: '/admissions/candidates/:id',
    label: 'Fiche Candidat',
    breadcrumb: ['Admissions', 'Pipeline', 'Candidat'],
    parent: 'admissions',
    entityType: 'candidate',
  },
  'admissions-process-templates': {
    path: '/admissions/process-templates',
    label: 'Templates de Processus',
    breadcrumb: ['Admissions', 'Templates'],
    parent: 'admissions',
  },
  'admissions-analytics': {
    path: '/admissions/analytics',
    label: 'Analytique Admissions',
    breadcrumb: ['Admissions', 'Analytique'],
    parent: 'admissions',
  },
  'campaign-new': {
    path: '/campaigns/new',
    label: 'Nouvelle Campagne',
    breadcrumb: ['Admissions', 'Campagnes', 'Nouvelle Campagne'],
    parent: 'admissions',
  },
  'campaign-detail': {
    path: '/campaigns/:id',
    label: 'Détail Campagne',
    breadcrumb: ['Admissions', 'Campagnes', 'Détail'],
    parent: 'admissions',
    entityType: 'campaign',
  },
  enrollments: {
    path: '/enrollments',
    label: 'Inscriptions',
    breadcrumb: ['Admissions', 'Inscriptions'],
  },
  'enrollment-detail': {
    path: '/enrollments/:id',
    label: 'Détail Inscription',
    breadcrumb: ['Admissions', 'Inscriptions', 'Détail'],
    parent: 'enrollments',
  },
  'enrollments-import': {
    path: '/enrollments/import',
    label: 'Import Inscriptions',
    breadcrumb: ['Admissions', 'Inscriptions', 'Import'],
    parent: 'enrollments',
  },
  'interview-slots': {
    path: '/interview-slots',
    label: 'Créneaux d\'entretien',
    breadcrumb: ['Admissions', 'Créneaux d\'entretien'],
  },
  'interview-slot-new': {
    path: '/interview-slots/new',
    label: 'Nouveaux Créneaux',
    breadcrumb: ['Admissions', 'Créneaux d\'entretien', 'Nouveau'],
    parent: 'interview-slots',
  },
  'interview-slot-detail': {
    path: '/interview-slots/:id',
    label: 'Detail Creneau',
    breadcrumb: ['Admissions', 'Creneaux d\'entretien', 'Detail'],
    parent: 'interview-slots',
    entityType: 'interviewSlot',
  },
  'interview-slots-import': {
    path: '/interview-slots/import',
    label: 'Import Creneaux',
    breadcrumb: ['Admissions', 'Creneaux d\'entretien', 'Import'],
    parent: 'interview-slots',
  },
  'quiz-management': {
    path: '/quiz-management',
    label: 'QCM & Tests',
    breadcrumb: ['Admissions', 'QCM & Tests'],
  },
  'quiz-new': {
    path: '/quiz-management/quizzes/new',
    label: 'Nouveau Quiz',
    breadcrumb: ['Admissions', 'QCM & Tests', 'Nouveau Quiz'],
    parent: 'quiz-management',
  },
  'quiz-edit': {
    path: '/quiz-management/quizzes/:id/edit',
    label: 'Modifier Quiz',
    breadcrumb: ['Admissions', 'QCM & Tests', 'Modifier'],
    parent: 'quiz-management',
  },
  'question-new': {
    path: '/quiz-management/questions/new',
    label: 'Nouvelle Question',
    breadcrumb: ['Admissions', 'QCM & Tests', 'Nouvelle Question'],
    parent: 'quiz-management',
  },
  'question-edit': {
    path: '/quiz-management/questions/:id/edit',
    label: 'Modifier Question',
    breadcrumb: ['Admissions', 'QCM & Tests', 'Modifier'],
    parent: 'quiz-management',
  },
  'quizzes-import': {
    path: '/quiz-management/quizzes/import',
    label: 'Import Quiz',
    breadcrumb: ['Admissions', 'QCM & Tests', 'Import Quiz'],
    parent: 'quiz-management',
  },
  'questions-import': {
    path: '/quiz-management/questions/import',
    label: 'Import Questions',
    breadcrumb: ['Admissions', 'QCM & Tests', 'Import Questions'],
    parent: 'quiz-management',
  },
  templates: {
    path: '/templates',
    label: 'Templates Messages',
    breadcrumb: ['Admissions', 'Templates Messages'],
  },
  'templates-import': {
    path: '/templates/import',
    label: 'Importer des Templates',
    breadcrumb: ['Admissions', 'Templates Messages', 'Importer'],
    parent: 'templates',
  },
  'template-new': {
    path: '/templates/new',
    label: 'Nouveau Template',
    breadcrumb: ['Admissions', 'Templates Messages', 'Nouveau'],
    parent: 'templates',
  },
  'template-edit': {
    path: '/templates/:id/edit',
    label: 'Modifier Template',
    breadcrumb: ['Admissions', 'Templates Messages', 'Modifier'],
    parent: 'templates',
  },

  // CRM section
  crm: {
    path: '/crm',
    label: 'Contacts',
    breadcrumb: ['CRM', 'Contacts'],
  },
  'contact-detail': {
    path: '/crm/:id',
    label: 'Fiche Contact',
    breadcrumb: ['CRM', 'Contacts', 'Fiche'],
    parent: 'crm',
    entityType: 'contact',
  },
  documents: {
    path: '/documents',
    label: 'Documents & Templates',
    breadcrumb: ['CRM', 'Documents'],
  },
  'file-explorer': {
    path: '/file-explorer',
    label: 'Explorateur Fichiers',
    breadcrumb: ['CRM', 'Explorateur'],
  },
  'file-explorer-folder': {
    path: '/file-explorer/folder/:folderId',
    label: 'Dossier',
    breadcrumb: ['CRM', 'Explorateur'],
    parent: 'file-explorer',
  },
  'file-explorer-detail': {
    path: '/file-explorer/:id',
    label: 'Détail Document',
    breadcrumb: ['CRM', 'Explorateur', 'Détail'],
    parent: 'file-explorer',
    entityType: 'explorerDocument',
  },
  'file-explorer-upload': {
    path: '/file-explorer/upload',
    label: 'Upload',
    breadcrumb: ['CRM', 'Explorateur', 'Upload'],
    parent: 'file-explorer',
  },
  'file-explorer-folder-new': {
    path: '/file-explorer/folders/new',
    label: 'Nouveau Dossier',
    breadcrumb: ['CRM', 'Explorateur', 'Nouveau Dossier'],
    parent: 'file-explorer',
  },
  'file-explorer-folder-edit': {
    path: '/file-explorer/folders/:id/edit',
    label: 'Modifier Dossier',
    breadcrumb: ['CRM', 'Explorateur', 'Modifier Dossier'],
    parent: 'file-explorer',
  },
  'template-builder': {
    path: '/template-builder',
    label: 'PDF Template Builder',
    breadcrumb: ['CRM', 'PDF Builder'],
  },
  'document-validation': {
    path: '/document-validation',
    label: 'Validation Documents',
    breadcrumb: ['CRM', 'Validation'],
  },
  'document-validation-detail': {
    path: '/document-validation/:id',
    label: 'Detail Document',
    breadcrumb: ['CRM', 'Validation', 'Detail'],
    parent: 'document-validation',
  },

  // Campus section
  events: {
    path: '/events',
    label: 'Événements',
    breadcrumb: ['Campus', 'Événements'],
  },
  'event-detail': {
    path: '/events/:id',
    label: 'Détail Événement',
    breadcrumb: ['Campus', 'Événements', 'Détail'],
    parent: 'events',
    entityType: 'event',
  },
  rooms: {
    path: '/rooms',
    label: 'Salles',
    breadcrumb: ['Campus', 'Salles'],
  },
  'room-detail': {
    path: '/rooms/:id',
    label: 'Détail Salle',
    breadcrumb: ['Campus', 'Salles', 'Détail'],
    parent: 'rooms',
    entityType: 'room',
  },
  buildings: {
    path: '/buildings',
    label: 'Bâtiments',
    breadcrumb: ['Campus', 'Bâtiments'],
  },
  inventory: {
    path: '/inventory',
    label: 'Inventaire',
    breadcrumb: ['Campus', 'Inventaire'],
  },

  // Career section
  'career-center': {
    path: '/career',
    label: 'Career Center',
    breadcrumb: ['Carrière', 'Career Center'],
  },
  alumni: {
    path: '/alumni',
    label: 'Réseau Alumni',
    breadcrumb: ['Carrière', 'Alumni'],
  },
  'alumni-detail': {
    path: '/alumni/:id',
    label: 'Profil Alumni',
    breadcrumb: ['Carrière', 'Alumni', 'Profil'],
    parent: 'alumni',
    entityType: 'alumni',
  },
  'alumni-edit': {
    path: '/alumni/:id/edit',
    label: 'Modifier Alumni',
    breadcrumb: ['Carrière', 'Alumni', 'Modifier'],
    parent: 'alumni',
    entityType: 'alumni',
  },
  'alumni-new': {
    path: '/alumni/new',
    label: 'Nouvel Alumni',
    breadcrumb: ['Carrière', 'Alumni', 'Nouveau'],
    parent: 'alumni',
  },
  'experience-new': {
    path: '/alumni/:alumniId/experiences/new',
    label: 'Nouvelle Expérience',
    breadcrumb: ['Carrière', 'Alumni', 'Expérience'],
    parent: 'alumni-detail',
  },
  'experience-edit': {
    path: '/alumni/:alumniId/experiences/:experienceId/edit',
    label: 'Modifier Expérience',
    breadcrumb: ['Carrière', 'Alumni', 'Expérience'],
    parent: 'alumni-detail',
  },
  achievements: {
    path: '/achievements',
    label: 'Achievements',
    breadcrumb: ['Carrière', 'Achievements'],
  },

  // Finance & Reports
  finance: {
    path: '/finance',
    label: 'Paiements',
    breadcrumb: ['Finance', 'Paiements'],
  },
  'finance-analytics': {
    path: '/finance/analytics',
    label: 'Dashboard Finance',
    breadcrumb: ['Finance', 'Dashboard'],
  },
  'import-payments': {
    path: '/finance/import',
    label: 'Import Donnees',
    breadcrumb: ['Finance', 'Import'],
    parent: 'finance',
  },
  'import-balances': {
    path: '/finance/import/balances',
    label: 'Import Soldes',
    breadcrumb: ['Finance', 'Import', 'Soldes'],
    parent: 'import-payments',
  },
  'import-payments-csv': {
    path: '/finance/import/payments',
    label: 'Import Paiements',
    breadcrumb: ['Finance', 'Import', 'Paiements'],
    parent: 'import-payments',
  },
  'import-schedule': {
    path: '/finance/import/schedule',
    label: 'Import Echeancier',
    breadcrumb: ['Finance', 'Import', 'Echeancier'],
    parent: 'import-payments',
  },
  'installment-schedule': {
    path: '/finance/schedule',
    label: 'Echeancier',
    breadcrumb: ['Finance', 'Echeancier'],
    parent: 'finance',
  },
  'installment-new': {
    path: '/finance/installments/new',
    label: 'Nouvelle Échéance',
    breadcrumb: ['Finance', 'Echeancier', 'Nouvelle'],
    parent: 'installment-schedule',
  },
  'installment-detail': {
    path: '/finance/installments/:id',
    label: 'Détail Échéance',
    breadcrumb: ['Finance', 'Echeancier', 'Détail'],
    parent: 'installment-schedule',
  },
  'finance-student': {
    path: '/finance/students/:id',
    label: 'Scolarite Etudiant',
    breadcrumb: ['Finance', 'Etudiant'],
    parent: 'finance',
    entityType: 'student',
  },
  reports: {
    path: '/reports',
    label: 'Rapports',
    breadcrumb: ['Rapports'],
  },
  'pedagogical-analytics': {
    path: '/pedagogical-analytics',
    label: 'Analytics Pédagogiques',
    breadcrumb: ['Analytics Pédagogiques'],
  },

  // Generic Import (per-entity)
  'students-import': {
    path: '/students/import',
    label: 'Import Étudiants',
    breadcrumb: ['Pédagogie', 'Étudiants', 'Import'],
    parent: 'students',
  },
  'teachers-import': {
    path: '/teachers/import',
    label: 'Import Enseignants',
    breadcrumb: ['Pédagogie', 'Enseignants', 'Import'],
    parent: 'teachers',
  },
  'promotions-import': {
    path: '/promotions/import',
    label: 'Import Promotions',
    breadcrumb: ['Pédagogie', 'Promotions', 'Import'],
    parent: 'promotions',
  },
  'events-import': {
    path: '/events/import',
    label: 'Import Événements',
    breadcrumb: ['Campus', 'Événements', 'Import'],
    parent: 'events',
  },
  'candidates-import': {
    path: '/candidates/import',
    label: 'Import Candidats',
    breadcrumb: ['Admissions', 'Candidats', 'Import'],
    parent: 'candidates',
  },
  'payments-import': {
    path: '/finance/payments/import',
    label: 'Import Paiements',
    breadcrumb: ['Finance', 'Paiements', 'Import'],
    parent: 'payments',
  },
  'alumni-import': {
    path: '/alumni/import',
    label: 'Import Alumni',
    breadcrumb: ['Carrière', 'Alumni', 'Import'],
    parent: 'alumni',
  },
  'inventory-import': {
    path: '/inventory/import',
    label: 'Import Inventaire',
    breadcrumb: ['Logistique', 'Inventaire', 'Import'],
    parent: 'inventory',
  },
  'modules-import': {
    path: '/modules/import',
    label: 'Import Modules',
    breadcrumb: ['Pédagogie', 'Modules', 'Import'],
    parent: 'modules',
  },
  'rooms-import': {
    path: '/rooms/import',
    label: 'Import Salles',
    breadcrumb: ['Campus', 'Salles', 'Import'],
    parent: 'rooms',
  },
  'buildings-import': {
    path: '/buildings/import',
    label: 'Import Bâtiments',
    breadcrumb: ['Campus', 'Bâtiments', 'Import'],
    parent: 'buildings',
  },
  'jobOffers-import': {
    path: '/career/offers/import',
    label: 'Import Offres',
    breadcrumb: ['Carrière', 'Offres', 'Import'],
    parent: 'career-center',
  },
  'grades-import': {
    path: '/grades/import',
    label: 'Import Notes Tesseract',
    breadcrumb: ['Pédagogie', 'Notation', 'Import'],
    parent: 'grades',
  },
  'contacts-import': {
    path: '/crm/contacts/import',
    label: 'Import Contacts',
    breadcrumb: ['CRM', 'Contacts', 'Import'],
    parent: 'crm',
  },
  'cursus-import': {
    path: '/cursus/import',
    label: 'Import Cursus',
    breadcrumb: ['Pédagogie', 'Cursus', 'Import'],
    parent: 'modules',
  },
  'forms-manager': {
    path: '/forms-manager',
    label: 'Formulaires',
    breadcrumb: ['Formulaires'],
  },
  settings: {
    path: '/settings',
    label: 'Paramètres',
    breadcrumb: ['Paramètres'],
  },

  // Analytics
  analytics: {
    path: '/analytics',
    label: 'Analytics',
    breadcrumb: ['Analytics'],
  },
};

/**
 * Get the path for a route, optionally with parameters
 * @param {string} routeId - The route identifier
 * @param {object} params - URL parameters to substitute
 * @returns {string} The constructed path
 */
export function getPath(routeId, params = {}) {
  const route = ROUTES[routeId];
  if (!route) return '/';

  let path = route.path;
  Object.entries(params).forEach(([key, value]) => {
    path = path.replace(`:${key}`, value);
  });
  return path;
}

/**
 * Get route info from current pathname
 * @param {string} pathname - Current URL pathname
 * @returns {object|null} Route info or null
 */
export function getRouteFromPath(pathname) {
  // First check exact matches
  for (const [id, route] of Object.entries(ROUTES)) {
    if (route.path === pathname) {
      return { id, ...route };
    }
  }

  // Then check parameterized routes
  for (const [id, route] of Object.entries(ROUTES)) {
    if (route.path.includes(':')) {
      const pattern = route.path.replace(/:[^/]+/g, '[^/]+');
      const regex = new RegExp(`^${pattern}$`);
      if (regex.test(pathname)) {
        return { id, ...route };
      }
    }
  }

  return null;
}

/**
 * Get the module ID from a path (for sidebar highlighting)
 * @param {string} pathname - Current URL pathname
 * @returns {string} The module ID
 */
export function getModuleFromPath(pathname) {
  // Handle root
  if (pathname === '/') return 'dashboard';

  // Get base path (first segment)
  const segments = pathname.split('/').filter(Boolean);
  const basePath = '/' + segments[0];

  // Find matching route
  for (const [id, route] of Object.entries(ROUTES)) {
    if (route.path === basePath || route.path.startsWith(basePath + '/')) {
      // For nested routes, return the parent module
      if (route.path.includes('/:')) {
        // Find the parent route without parameters
        const parentPath = route.path.split('/:')[0];
        for (const [parentId, parentRoute] of Object.entries(ROUTES)) {
          if (parentRoute.path === parentPath) {
            return parentId;
          }
        }
      }
      return id;
    }
  }

  return 'dashboard';
}
