/**
 * Zeno Authorization Schema for Permify
 *
 * This schema defines the authorization model using Permify's DSL.
 * It implements ReBAC (Relationship-Based Access Control) inspired by Google Zanzibar.
 *
 * Note: Permify only supports single-level relation traversal.
 * Multi-level access (e.g., org admin) is handled by adding direct relations.
 */

export const zenoSchema = `
entity user {}

entity app_permission {
    relation holder @user
}

entity organization {
    relation admin @user
    relation director @user
    relation staff @user

    permission manage = admin or director
    permission view = admin or director or staff
}

entity role {
    relation member @user
    relation has_permission @app_permission

    permission assigned = member
}

entity promotion {
    relation manager @user
    relation student @user
    relation admin @user

    permission manage = manager or admin
    permission view = manager or student or admin
    permission edit = manager or admin
}

entity student {
    relation owner @user
    relation manager @user
    relation admin @user

    permission view = owner or manager or admin
    permission edit = manager or admin
    permission delete = admin
}

entity grade {
    relation owner @user
    relation manager @user
    relation creator @user
    relation admin @user

    permission view = owner or manager or admin
    permission create = manager or admin
    permission edit = creator or manager or admin
    permission delete = admin
    permission export = manager or admin
}

entity attendance {
    relation owner @user
    relation manager @user
    relation recorder @user
    relation admin @user

    permission view = owner or manager or admin
    permission create = manager or recorder or admin
    permission edit = recorder or manager or admin
    permission perdiem = manager or admin
}

entity payment {
    relation owner @user
    relation daf @user
    relation admin @user

    permission view = owner or daf or admin
    permission create = daf or admin
    permission edit = daf or admin
    permission validate = daf or admin
    permission export = daf or admin
}

entity candidate {
    relation owner @user
    relation admissions @user
    relation admin @user

    permission view = owner or admissions or admin
    permission edit = admissions or admin
    permission delete = admin
    permission pipeline = admissions or admin
}

entity module {
    relation pedagogy @user
    relation instructor @user
    relation admin @user

    permission view = pedagogy or instructor or admin
    permission create = pedagogy or admin
    permission edit = pedagogy or instructor or admin
    permission delete = admin
}

entity planning {
    relation viewer @user
    relation editor @user
    relation admin @user

    permission view = viewer or editor or admin
    permission create = editor or admin
    permission edit = editor or admin
    permission delete = admin
}

entity event {
    relation organizer @user
    relation participant @user
    relation admin @user

    permission view = organizer or participant or admin
    permission create = organizer or admin
    permission edit = organizer or admin
    permission delete = admin
}

entity document {
    relation owner @user
    relation viewer @user
    relation admin @user

    permission view = owner or viewer or admin
    permission upload = owner or admin
    permission delete = owner or admin
    permission templates = admin
    permission contracts = admin
}

entity inventory {
    relation staff @user
    relation admin @user

    permission view = staff or admin
    permission create = staff or admin
    permission edit = staff or admin
    permission delete = admin
}

entity settings {
    relation admin @user

    permission view = admin
    permission users = admin
    permission roles = admin
    permission integrations = admin
}

entity nav_page {
    relation viewer @user

    permission view = viewer
}
`;

/**
 * Available roles in the system with their descriptions
 */
export const ROLES = {
  admin: {
    name: 'admin',
    description: 'Administrateur système avec accès complet',
    isSystemRole: true,
  },
  director: {
    name: 'director',
    description: 'Directeur avec accès complet',
    isSystemRole: true,
  },
  pedagogy: {
    name: 'pedagogy',
    description: 'Équipe pédagogique - gestion des étudiants, notes, présences',
    isSystemRole: false,
  },
  daf: {
    name: 'daf',
    description: 'Direction Administrative et Financière - gestion des paiements',
    isSystemRole: false,
  },
  admissions: {
    name: 'admissions',
    description: 'Équipe admissions - gestion des candidatures',
    isSystemRole: false,
  },
  staff: {
    name: 'staff',
    description: 'Personnel général avec accès limité',
    isSystemRole: false,
  },
  student: {
    name: 'student',
    description: 'Étudiant - accès à ses propres données',
    isSystemRole: false,
  },
  parent: {
    name: 'parent',
    description: 'Parent - accès aux données de ses enfants',
    isSystemRole: false,
  },
  candidate: {
    name: 'candidate',
    description: 'Candidat - accès à sa candidature',
    isSystemRole: false,
  },
  partner: {
    name: 'partner',
    description: 'Partenaire entreprise - accès limité',
    isSystemRole: false,
  },
};

/**
 * Entity types that can be used in permission checks
 */
export const ENTITIES = [
  'user',
  'organization',
  'role',
  'promotion',
  'student',
  'grade',
  'attendance',
  'payment',
  'candidate',
  'module',
  'planning',
  'event',
  'document',
  'inventory',
  'settings',
  'nav_page',
];

/**
 * Common permissions by entity
 */
export const PERMISSIONS = {
  student: ['view', 'edit', 'delete'],
  grade: ['view', 'create', 'edit', 'delete', 'export'],
  attendance: ['view', 'create', 'edit', 'perdiem'],
  payment: ['view', 'create', 'edit', 'validate', 'export'],
  candidate: ['view', 'edit', 'delete', 'pipeline'],
  module: ['view', 'create', 'edit', 'delete'],
  planning: ['view', 'create', 'edit', 'delete'],
  event: ['view', 'create', 'edit', 'delete'],
  document: ['view', 'upload', 'delete', 'templates', 'contracts'],
  inventory: ['view', 'create', 'edit', 'delete'],
  settings: ['view', 'users', 'roles', 'integrations'],
};

export default zenoSchema;
