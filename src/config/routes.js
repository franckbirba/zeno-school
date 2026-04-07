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

  // App dashboards
  'pedagogy-dashboard': {
    path: '/pedagogy-dashboard',
    label: 'Tableau de bord Pédagogie',
    breadcrumb: ['Pédagogie', 'Tableau de bord'],
  },
  'admissions-dashboard': {
    path: '/admissions-dashboard',
    label: 'Tableau de bord Admissions',
    breadcrumb: ['Admissions', 'Tableau de bord'],
  },
  'campus-dashboard': {
    path: '/campus-dashboard',
    label: 'Tableau de bord Campus',
    breadcrumb: ['Campus', 'Tableau de bord'],
  },
  'career-dashboard': {
    path: '/career-dashboard',
    label: 'Tableau de bord Carrière',
    breadcrumb: ['Carrière', 'Tableau de bord'],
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
    label: 'Modules',
    breadcrumb: ['Pédagogie', 'Modules'],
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
  cursus: {
    path: '/cursus',
    label: 'Cursus',
    breadcrumb: ['Pédagogie', 'Cursus'],
  },
  'cursus-detail': {
    path: '/cursus/:id',
    label: 'Détail Cursus',
    breadcrumb: ['Pédagogie', 'Cursus', 'Détail'],
    parent: 'cursus',
    entityType: 'cursus',
  },
  'cursus-new': {
    path: '/cursus/new',
    label: 'Nouveau Cursus',
    breadcrumb: ['Pédagogie', 'Cursus', 'Nouveau'],
    parent: 'cursus',
  },
  'cursus-edit': {
    path: '/cursus/:id/edit',
    label: 'Modifier Cursus',
    breadcrumb: ['Pédagogie', 'Cursus', 'Modifier'],
    parent: 'cursus',
    entityType: 'cursus',
  },
  projects: {
    path: '/projects',
    label: 'Projets Étudiants',
    breadcrumb: ['Pédagogie', 'Projets'],
  },
  'project-import': {
    path: '/projects/import',
    label: 'Import Projets',
    breadcrumb: ['Pédagogie', 'Projets', 'Import CSV'],
    parent: 'projects',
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
  'grade-module-detail': {
    path: '/grades/modules/:code',
    label: 'Détail Module',
    breadcrumb: ['Pédagogie', 'Notation', 'Module'],
    parent: 'grades',
  },
  'bareme-entry': {
    path: '/grades/modules/:code/baremes/:baremeId/entry',
    label: 'Saisie Barème',
    breadcrumb: ['Pédagogie', 'Notation', 'Module', 'Barème'],
    parent: 'grade-module-detail',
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
  'tig-detail': {
    path: '/tig-management/:id',
    label: 'Détail TIG',
    breadcrumb: ['Pédagogie', 'Gestion TIG', 'Détail'],
    parent: 'tig-management',
    entityType: 'tig',
  },
  'class-councils': {
    path: '/class-councils',
    label: 'Conseils de Classe',
    breadcrumb: ['Pédagogie', 'Conseils de Classe'],
  },
  'class-council-detail': {
    path: '/class-councils/:id',
    label: 'Détail Conseil de Classe',
    breadcrumb: ['Pédagogie', 'Conseils de Classe', 'Détail'],
    parent: 'class-councils',
    entityType: 'classCouncil',
  },
  'disciplinary-councils': {
    path: '/disciplinary-councils',
    label: 'Conseils de Discipline',
    breadcrumb: ['Pédagogie', 'Conseils de Discipline'],
  },
  'disciplinary-council-detail': {
    path: '/disciplinary-councils/:id',
    label: 'Détail Conseil de Discipline',
    breadcrumb: ['Pédagogie', 'Conseils de Discipline', 'Détail'],
    parent: 'disciplinary-councils',
    entityType: 'disciplinaryCouncil',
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
  'class-council-edit': {
    path: '/class-councils/:id/edit',
    label: 'Modifier le Conseil de Classe',
    breadcrumb: ['Pédagogie', 'Conseils de Classe', 'Modifier'],
    parent: 'class-councils',
  },
  'class-council-session': {
    path: '/class-councils/:id/session',
    label: 'Séance de délibération',
    breadcrumb: ['Pédagogie', 'Conseils de Classe', 'Séance'],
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
  'meeting-slots': {
    path: '/meeting-slots',
    label: 'Rendez-vous',
    breadcrumb: ['Campus', 'Rendez-vous'],
  },
  'meeting-slot-detail': {
    path: '/meeting-slots/:id',
    label: 'Detail Rendez-vous',
    breadcrumb: ['Campus', 'Rendez-vous', 'Detail'],
    parent: 'meeting-slots',
    entityType: 'meetingSlot',
  },
  'meeting-slot-new': {
    path: '/meeting-slots/new',
    label: 'Nouveau Rendez-vous',
    breadcrumb: ['Campus', 'Rendez-vous', 'Nouveau'],
    parent: 'meeting-slots',
  },
  'meeting-slot-edit': {
    path: '/meeting-slots/:id/edit',
    label: 'Modifier Rendez-vous',
    breadcrumb: ['Campus', 'Rendez-vous', 'Modifier'],
    parent: 'meeting-slots',
    entityType: 'meetingSlot',
  },
  'meeting-slot-invite': {
    path: '/meeting-slots/invite',
    label: 'Envoyer des invitations',
    breadcrumb: ['Campus', 'Rendez-vous', 'Invitations'],
    parent: 'meeting-slots',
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

  // Partners
  partners: {
    path: '/partners',
    label: 'Partenaires',
    breadcrumb: ['CRM', 'Partenaires'],
  },
  'partner-detail': {
    path: '/partners/:id',
    label: 'Detail Partenaire',
    breadcrumb: ['CRM', 'Partenaires', 'Detail'],
    parent: 'partners',
    entityType: 'partner',
  },
  'partner-new': {
    path: '/partners/new',
    label: 'Nouveau Partenaire',
    breadcrumb: ['CRM', 'Partenaires', 'Nouveau'],
    parent: 'partners',
  },
  'partner-edit': {
    path: '/partners/:id/edit',
    label: 'Modifier Partenaire',
    breadcrumb: ['CRM', 'Partenaires', 'Modifier'],
    parent: 'partners',
    entityType: 'partner',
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
  internships: {
    path: '/internships',
    label: 'Stages & Conventions',
    breadcrumb: ['Carrière', 'Stages'],
  },
  'internship-detail': {
    path: '/internships/:id',
    label: 'Détail Stage',
    breadcrumb: ['Carrière', 'Stages', 'Détail'],
    parent: 'internships',
    entityType: 'internship',
  },
  'internship-new': {
    path: '/internships/new',
    label: 'Nouveau Stage',
    breadcrumb: ['Carrière', 'Stages', 'Nouveau'],
    parent: 'internships',
  },
  'internship-edit': {
    path: '/internships/:id/edit',
    label: 'Modifier Stage',
    breadcrumb: ['Carrière', 'Stages', 'Modifier'],
    parent: 'internships',
    entityType: 'internship',
  },
  'dropout-scoring': {
    path: '/dropout-scoring',
    label: 'Scoring Décrochage',
    breadcrumb: ['Pédagogie', 'Décrochage'],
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
  'installment-edit': {
    path: '/finance/installments/:id/edit',
    label: 'Modifier Échéance',
    breadcrumb: ['Finance', 'Echeancier', 'Modifier'],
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
    label: 'Formulaires (ancien)',
    breadcrumb: ['Formulaires'],
  },
  forms: {
    path: '/forms',
    label: 'Formulaires',
    breadcrumb: ['Formulaires'],
  },
  'form-new': {
    path: '/forms/new',
    label: 'Nouveau Formulaire',
    breadcrumb: ['Formulaires', 'Nouveau'],
    parent: 'forms',
  },
  'form-detail': {
    path: '/forms/:id',
    label: 'Detail Formulaire',
    breadcrumb: ['Formulaires', 'Detail'],
    parent: 'forms',
    entityType: 'form',
  },
  'form-edit': {
    path: '/forms/:id/edit',
    label: 'Modifier Formulaire',
    breadcrumb: ['Formulaires', 'Modifier'],
    parent: 'forms',
    entityType: 'form',
  },
  'form-preview': {
    path: '/forms/:id/preview',
    label: 'Aperçu Formulaire',
    breadcrumb: ['Formulaires', 'Aperçu'],
    parent: 'forms',
    entityType: 'form',
  },
  // Partner Portal
  'partner-portal': {
    path: '/partner-portal',
    label: 'Portail Partenaire',
    breadcrumb: ['Portail Partenaire'],
  },
  'partner-portal-dashboard': {
    path: '/partner-portal/dashboard',
    label: 'Tableau de bord',
    breadcrumb: ['Portail Partenaire', 'Tableau de bord'],
    parent: 'partner-portal',
  },
  'partner-portal-meetings': {
    path: '/partner-portal/meetings',
    label: 'Rendez-vous',
    breadcrumb: ['Portail Partenaire', 'Rendez-vous'],
    parent: 'partner-portal',
  },
  'partner-portal-profile': {
    path: '/partner-portal/profile',
    label: 'Profil',
    breadcrumb: ['Portail Partenaire', 'Profil'],
    parent: 'partner-portal',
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

  // Marketing Intelligence
  'marketing-dashboard': {
    path: '/marketing/dashboard',
    label: 'Dashboard Marketing',
    breadcrumb: ['Marketing', 'Dashboard'],
  },
  'marketing-pipeline': {
    path: '/marketing/pipeline',
    label: 'Pipeline Marketing',
    breadcrumb: ['Marketing', 'Pipeline'],
    parent: 'marketing-dashboard',
  },
  'marketing-funnels': {
    path: '/marketing/funnels',
    label: 'Funnels',
    breadcrumb: ['Marketing', 'Funnels'],
    parent: 'marketing-dashboard',
  },
  'marketing-personas': {
    path: '/marketing/personas',
    label: 'Personas',
    breadcrumb: ['Marketing', 'Personas'],
    parent: 'marketing-dashboard',
  },
  'marketing-analytics': {
    path: '/marketing/analytics',
    label: 'Analytics GA4',
    breadcrumb: ['Marketing', 'Analytics GA4'],
    parent: 'marketing-dashboard',
  },
  'marketing-social-seo': {
    path: '/marketing/social-seo',
    label: 'Social & SEO',
    breadcrumb: ['Marketing', 'Social & SEO'],
    parent: 'marketing-dashboard',
  },
  'instagram-import': {
    path: '/marketing/social-seo/instagram/import',
    label: 'Import Instagram',
    breadcrumb: ['Marketing', 'Social & SEO', 'Instagram', 'Import'],
    parent: 'marketing-social-seo',
  },
  'linkedin-import': {
    path: '/marketing/social-seo/linkedin/import',
    label: 'Import LinkedIn',
    breadcrumb: ['Marketing', 'Social & SEO', 'LinkedIn', 'Import'],
    parent: 'marketing-social-seo',
  },
  'facebook-import': {
    path: '/marketing/social-seo/facebook/import',
    label: 'Import Facebook',
    breadcrumb: ['Marketing', 'Social & SEO', 'Facebook', 'Import'],
    parent: 'marketing-social-seo',
  },
  'tiktok-import': {
    path: '/marketing/social-seo/tiktok/import',
    label: 'Import TikTok',
    breadcrumb: ['Marketing', 'Social & SEO', 'TikTok', 'Import'],
    parent: 'marketing-social-seo',
  },
  'youtube-import': {
    path: '/marketing/social-seo/youtube/import',
    label: 'Import YouTube',
    breadcrumb: ['Marketing', 'Social & SEO', 'YouTube', 'Import'],
    parent: 'marketing-social-seo',
  },
  'gbp-import': {
    path: '/marketing/social-seo/gbp/import',
    label: 'Import Avis Google',
    breadcrumb: ['Marketing', 'Social & SEO', 'Avis Google', 'Import'],
    parent: 'marketing-social-seo',
  },
  'marketing-automations': {
    path: '/marketing/automations',
    label: 'Automations',
    breadcrumb: ['Marketing', 'Automations'],
    parent: 'marketing-dashboard',
  },
  'marketing-automation-new': {
    path: '/marketing/automations/new',
    label: 'Nouvelle Automation',
    breadcrumb: ['Marketing', 'Automations', 'Nouvelle'],
    parent: 'marketing-automations',
  },
  'marketing-automation-detail': {
    path: '/marketing/automations/:id',
    label: 'Detail Automation',
    breadcrumb: ['Marketing', 'Automations', 'Detail'],
    parent: 'marketing-automations',
    entityType: 'automation',
  },
  'marketing-automation-edit': {
    path: '/marketing/automations/:id/edit',
    label: 'Modifier Automation',
    breadcrumb: ['Marketing', 'Automations', 'Modifier'],
    parent: 'marketing-automations',
    entityType: 'automation',
  },
  'marketing-email': {
    path: '/marketing/email',
    label: 'Email Automation',
    breadcrumb: ['Marketing', 'Email'],
    parent: 'marketing-dashboard',
  },
  'marketing-utm': {
    path: '/marketing/utm-builder',
    label: 'UTM Builder',
    breadcrumb: ['Marketing', 'UTM Builder'],
    parent: 'marketing-dashboard',
  },
  'marketing-utm-links': {
    path: '/marketing/utm-links',
    label: 'Liens UTM',
    breadcrumb: ['Marketing', 'Liens UTM'],
    parent: 'marketing-dashboard',
  },
  'marketing-utm-link-detail': {
    path: '/marketing/utm-links/:id',
    label: 'Detail Lien UTM',
    breadcrumb: ['Marketing', 'Liens UTM', 'Detail'],
    parent: 'marketing-utm-links',
    entityType: 'utmLink',
  },
  'marketing-journey': {
    path: '/marketing/journey',
    label: 'Parcours Unifié',
    breadcrumb: ['Marketing', 'Parcours Unifié'],
    parent: 'marketing-dashboard',
  },
  'marketing-architecture': {
    path: '/marketing/architecture',
    label: 'Architecture & Mémo',
    breadcrumb: ['Marketing', 'Architecture'],
    parent: 'marketing-dashboard',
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
