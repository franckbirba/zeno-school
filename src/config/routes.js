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

  // Pedagogy section
  students: {
    path: '/students',
    label: 'Étudiants',
    breadcrumb: ['Pédagogie', 'Étudiants'],
  },
  'student-profile': {
    path: '/students/:id',
    label: 'Profil Étudiant',
    breadcrumb: ['Pédagogie', 'Étudiants', 'Profil'],
  },
  promotions: {
    path: '/promotions',
    label: 'Promotions',
    breadcrumb: ['Pédagogie', 'Promotions'],
  },
  modules: {
    path: '/modules',
    label: 'Modules & Cursus',
    breadcrumb: ['Pédagogie', 'Modules & Cursus'],
  },
  projects: {
    path: '/projects',
    label: 'Projets Étudiants',
    breadcrumb: ['Pédagogie', 'Projets'],
  },
  grades: {
    path: '/grades',
    label: 'Notation',
    breadcrumb: ['Pédagogie', 'Notation'],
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
  teachers: {
    path: '/teachers',
    label: 'Enseignants',
    breadcrumb: ['Pédagogie', 'Enseignants'],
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

  // Admissions section
  admissions: {
    path: '/admissions',
    label: 'Pipeline Admissions',
    breadcrumb: ['Admissions', 'Pipeline'],
  },
  'candidate-detail': {
    path: '/admissions/candidates/:id',
    label: 'Fiche Candidat',
    breadcrumb: ['Admissions', 'Pipeline', 'Candidat'],
  },
  enrollments: {
    path: '/enrollments',
    label: 'Inscriptions',
    breadcrumb: ['Admissions', 'Inscriptions'],
  },
  'interview-slots': {
    path: '/interview-slots',
    label: 'Créneaux d\'entretien',
    breadcrumb: ['Admissions', 'Créneaux d\'entretien'],
  },
  'quiz-management': {
    path: '/quiz-management',
    label: 'QCM & Tests',
    breadcrumb: ['Admissions', 'QCM & Tests'],
  },
  templates: {
    path: '/templates',
    label: 'Templates Messages',
    breadcrumb: ['Admissions', 'Templates Messages'],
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
  },
  rooms: {
    path: '/rooms',
    label: 'Salles',
    breadcrumb: ['Campus', 'Salles'],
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
  achievements: {
    path: '/achievements',
    label: 'Achievements',
    breadcrumb: ['Carrière', 'Achievements'],
  },

  // Finance & Reports
  finance: {
    path: '/finance',
    label: 'Finance',
    breadcrumb: ['Finance'],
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

  // Settings
  'data-import': {
    path: '/data-import',
    label: 'Import/Export',
    breadcrumb: ['Import/Export'],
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
