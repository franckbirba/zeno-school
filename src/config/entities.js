/**
 * Entity Registry - Central configuration for all entity types
 *
 * This module defines all entity types in the application with their:
 * - Route paths (base and detail)
 * - Label extraction logic
 * - Icon mapping
 * - Color theming
 *
 * Used by EntityLink component for deep-linking and navigation
 */

export const ENTITY_TYPES = {
  // === PEDAGOGY ===
  student: {
    basePath: '/students',
    detailPath: '/students/:id',
    labelField: (entity) => `${entity.firstName} ${entity.lastName}`,
    icon: 'Users',
    color: 'primary',
  },
  promotion: {
    basePath: '/promotions',
    detailPath: '/promotions/:id',
    labelField: 'name',
    icon: 'GraduationCap',
    color: 'violet',
  },
  module: {
    basePath: '/modules',
    detailPath: '/modules/:id',
    labelField: 'name',
    icon: 'BookOpen',
    color: 'blue',
  },
  cursus: {
    basePath: '/cursus',
    detailPath: '/cursus/:id',
    labelField: 'name',
    icon: 'Layers',
    color: 'purple',
  },
  project: {
    basePath: '/projects',
    detailPath: '/projects/:id',
    labelField: 'name',
    icon: 'Target',
    color: 'cyan',
  },
  teacher: {
    basePath: '/teachers',
    detailPath: '/teachers/:id',
    labelField: (entity) => `${entity.firstName} ${entity.lastName}`,
    icon: 'UserCheck',
    color: 'indigo',
  },

  // === ADMISSIONS ===
  interviewSlot: {
    basePath: '/interview-slots',
    detailPath: '/interview-slots/:id',
    labelField: 'title',
    icon: 'Calendar',
    color: 'blue',
  },
  candidate: {
    basePath: '/admissions',
    detailPath: '/admissions/candidates/:id',
    labelField: (entity) => `${entity.firstName} ${entity.lastName}`,
    icon: 'UserCircle',
    color: 'orange',
  },
  campaign: {
    basePath: '/campaigns',
    detailPath: '/campaigns/:id',
    labelField: 'name',
    icon: 'Target',
    color: 'indigo',
  },

  meetingSlot: {
    basePath: '/meeting-slots',
    detailPath: '/meeting-slots/:id',
    labelField: 'sessionTitle',
    icon: 'CalendarCheck',
    color: 'violet',
  },

  // === CAMPUS ===
  room: {
    basePath: '/rooms',
    detailPath: '/rooms/:id',
    labelField: 'name',
    icon: 'Building2',
    color: 'amber',
  },
  event: {
    basePath: '/events',
    detailPath: '/events/:id',
    labelField: 'title',
    icon: 'Calendar',
    color: 'emerald',
  },
  building: {
    basePath: '/buildings',
    detailPath: '/buildings/:id',
    labelField: 'name',
    icon: 'Building',
    color: 'slate',
  },

  // === PROJECT MANAGEMENT ===
  retroProject: {
    basePath: '/retro-planning',
    detailPath: '/retro-planning/:id',
    labelField: 'name',
    icon: 'GanttChartSquare',
    color: 'violet',
  },

  // === PARTNERS ===
  partner: {
    basePath: '/partners',
    detailPath: '/partners/:id',
    labelField: 'companyName',
    icon: 'Building2',
    color: 'amber',
  },

  // === CRM ===
  explorerDocument: {
    basePath: '/file-explorer',
    detailPath: '/file-explorer/:id',
    labelField: 'filename',
    icon: 'File',
    color: 'blue',
  },
  folder: {
    basePath: '/file-explorer',
    detailPath: null,
    labelField: 'name',
    icon: 'Folder',
    color: 'amber',
  },
  contact: {
    basePath: '/crm',
    detailPath: '/crm/:id',
    labelField: (entity) => entity.fullName || `${entity.firstName} ${entity.lastName}`,
    icon: 'Users',
    color: 'slate',
  },

  // === CAREER ===
  alumni: {
    basePath: '/alumni',
    detailPath: '/alumni/:id',
    labelField: (entity) => `${entity.firstName} ${entity.lastName}`,
    icon: 'Award',
    color: 'emerald',
  },
  internship: {
    basePath: '/internships',
    detailPath: '/internships/:id',
    labelField: 'title',
    icon: 'Briefcase',
    color: 'teal',
  },

  // === PEDAGOGY (councils) ===
  tig: {
    basePath: '/tig-management',
    detailPath: '/tig-management/:id',
    labelField: (entity) => `TIG - ${entity.studentName || 'Etudiant'}`,
    icon: 'ClipboardCheck',
    color: 'orange',
  },
  classCouncil: {
    basePath: '/class-councils',
    detailPath: '/class-councils/:id',
    labelField: 'sessionCode',
    icon: 'Users',
    color: 'blue',
  },
  disciplinaryCouncil: {
    basePath: '/disciplinary-councils',
    detailPath: '/disciplinary-councils/:id',
    labelField: 'sessionCode',
    icon: 'Gavel',
    color: 'red',
  },

  // === PEDAGOGY (additional) ===
  automation: {
    basePath: '/marketing/automations',
    detailPath: '/marketing/automations/:id',
    labelField: 'name',
    icon: 'Zap',
    color: 'amber',
  },

  form: {
    basePath: '/forms',
    detailPath: '/forms/:id',
    labelField: 'title',
    icon: 'FileText',
    color: 'violet',
  },

  pedago: {
    basePath: '/pedagogical-team',
    detailPath: '/pedagogical-team/:id',
    labelField: (entity) => `${entity.firstName} ${entity.lastName}`,
    icon: 'Users',
    color: 'teal',
  },

  utmLink: {
    basePath: '/marketing/utm-links',
    detailPath: '/marketing/utm-links/:id',
    labelField: (entity) => entity.label || `${entity.utm_source} / ${entity.utm_campaign}`,
    icon: 'Link2',
    color: 'sky',
  },
};

/**
 * Get the detail page path for an entity
 * @param {string} type - Entity type key (e.g., 'student', 'promotion')
 * @param {string} id - Entity ID
 * @returns {string} Path to the entity's detail page
 */
export function getEntityPath(type, id) {
  const config = ENTITY_TYPES[type];
  if (!config) {
    return '#';
  }
  return config.detailPath.replace(':id', id);
}

/**
 * Get the base (list) path for an entity type
 * @param {string} type - Entity type key
 * @returns {string} Path to the entity's list page
 */
export function getEntityBasePath(type) {
  return ENTITY_TYPES[type]?.basePath || '#';
}

/**
 * Extract the display label from an entity
 * @param {string} type - Entity type key
 * @param {object} entity - Entity data object
 * @returns {string} Human-readable label for the entity
 */
export function getEntityLabel(type, entity) {
  const config = ENTITY_TYPES[type];
  if (!config || !entity) return '';

  if (typeof config.labelField === 'function') {
    return config.labelField(entity);
  }
  return entity[config.labelField] || '';
}

/**
 * Get the icon name for an entity type
 * @param {string} type - Entity type key
 * @returns {string|null} Lucide icon name
 */
export function getEntityIcon(type) {
  return ENTITY_TYPES[type]?.icon || null;
}

/**
 * Get the color theme for an entity type
 * @param {string} type - Entity type key
 * @returns {string} Color name
 */
export function getEntityColor(type) {
  return ENTITY_TYPES[type]?.color || 'gray';
}

/**
 * Check if an entity type is registered
 * @param {string} type - Entity type key
 * @returns {boolean}
 */
export function isEntityType(type) {
  return type in ENTITY_TYPES;
}
