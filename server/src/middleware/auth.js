import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Candidate from '../models/Candidate.js';
import RolePermission from '../models/RolePermission.js';
import Team from '../models/Team.js';
import Partner from '../models/Partner.js';
import Alumni from '../models/Alumni.js';
import Parent from '../models/Parent.js';
import { isTokenBlacklisted } from '../services/tokenBlacklist.js';

// Dev mode: map portal roles to their Mongoose model + entity creation defaults
const PORTAL_ROLE_CONFIG = {
  partner: {
    Model: Partner,
    emailField: 'contactEmail',
    buildDefaults: (decoded) => ({
      contactFirstName: decoded.firstName || decoded.name?.split(' ')[0] || 'Admin',
      contactLastName: decoded.lastName || decoded.name?.split(' ').slice(1).join(' ') || 'Dev',
      contactEmail: decoded.email,
      companyName: 'Dev Mode Company',
      companyType: 'company',
      role: 'partner',
    }),
  },
  alumni: {
    Model: Alumni,
    emailField: 'email',
    buildDefaults: (decoded) => ({
      firstName: decoded.firstName || decoded.name?.split(' ')[0] || 'Admin',
      lastName: decoded.lastName || decoded.name?.split(' ').slice(1).join(' ') || 'Dev',
      email: decoded.email,
      graduationYear: new Date().getFullYear(),
      promotion: 'Dev Mode',
      role: 'alumni',
    }),
  },
  parent: {
    Model: Parent,
    emailField: 'email',
    buildDefaults: (decoded) => ({
      firstName: decoded.firstName || decoded.name?.split(' ')[0] || 'Admin',
      lastName: decoded.lastName || decoded.name?.split(' ').slice(1).join(' ') || 'Dev',
      email: decoded.email,
      password: 'dev-mode-no-login',
      role: 'parent',
      students: [],
    }),
  },
  student: {
    Model: Student,
    emailField: 'email',
    buildDefaults: (decoded) => ({
      firstName: decoded.firstName || decoded.name?.split(' ')[0] || 'Admin',
      lastName: decoded.lastName || decoded.name?.split(' ').slice(1).join(' ') || 'Dev',
      email: decoded.email,
      matricule: `DEV-${Date.now()}`,
      phone: '0000000000',
      role: 'student',
      status: 'active',
    }),
  },
};

// Page-level access: maps group IDs → individual page IDs (mirrors frontend Sidebar.jsx)
const GROUP_TO_PAGES = {
  'pedagogy':     ['students', 'promotions', 'modules', 'projects', 'grades', 'epitech-grading', 'attendance', 'pedagogical-team', 'teachers', 'tig-management', 'class-councils', 'disciplinary-councils', 'pedagogical-analytics'],
  'project-mgmt': ['planning', 'retro-planning', 'team-dashboard', 'planning-templates'],
  'admissions':   ['admissions-pipeline', 'enrollments', 'interview-slots', 'quiz-management'],
  'crm':          ['crm-contacts', 'templates', 'documents', 'file-explorer', 'template-builder', 'document-validation'],
  'campus':       ['events', 'rooms', 'buildings', 'inventory'],
  'career':       ['career-center', 'alumni', 'achievements'],
  'finance':      ['finance-dashboard', 'finance-payments', 'finance-schedule', 'finance-import'],
  'reports':      ['reports-analytics'],
};

// Shared rights → pages they grant access to (alternative to team modules)
// A user with a right (directly or via team) can access these pages even without the team module.
const RIGHT_TO_PAGES = {
  'crm':       ['crm-contacts', 'templates', 'documents', 'file-explorer', 'template-builder', 'document-validation'],
  'projects':  ['planning', 'retro-planning', 'team-dashboard', 'planning-templates'],
  'documents': ['documents', 'file-explorer', 'template-builder', 'document-validation'],
  'reports':   ['reports-analytics'],
  'marketing': ['marketing-dashboard', 'marketing-pipeline', 'marketing-funnels', 'marketing-personas', 'marketing-analytics', 'marketing-social-seo', 'marketing-email', 'marketing-utm', 'marketing-utm-links', 'marketing-journey', 'marketing-architecture'],
  // import_export is enforced separately via requireRight('import_export') on specific routes
};

// Lazy getter — evaluated at first call (after dotenv.config() has run in index.js)
function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    console.error('❌ FATAL: JWT_SECRET environment variable is not set. Refusing to start.');
    process.exit(1);
  }
  return secret;
}
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Generate JWT token
export function generateToken(user) {
  return jwt.sign(
    {
      id: user._id || user.id,
      email: user.email,
      role: user.role,
      type: user.type || 'user', // user, student, candidate, parent, partner
      teams: user.teams || [],   // team slugs for page-level access control
    },
    getJwtSecret(),
    { expiresIn: JWT_EXPIRES_IN }
  );
}

// Verify JWT token middleware
export async function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    const token = (authHeader && authHeader.split(' ')[1]) || req.cookies?.zeno_token; // Bearer TOKEN or cookie fallback

    if (!token) {
      return res.status(401).json({ error: 'Token d\'authentification requis' });
    }

    // Check if token has been blacklisted (logout)
    if (await isTokenBlacklisted(token)) {
      return res.status(401).json({ error: 'Token révoqué' });
    }

    const decoded = jwt.verify(token, getJwtSecret());

    // Dev role switcher: honor X-Dev-Role header ONLY when:
    // 1. NOT in production
    // 2. The original JWT role is admin/director (only admins can switch roles)
    const devRole = req.headers['x-dev-role'];
    if (devRole && process.env.NODE_ENV !== 'production' &&
        (decoded.role === 'admin' || decoded.role === 'director')) {
      decoded._originalRole = decoded.role; // preserve original for audit
      decoded.role = devRole;

      // For portal roles in dev mode, find or create a matching entity
      // so that portal routes (which do Model.findById(req.user.id)) can resolve
      const portalConfig = PORTAL_ROLE_CONFIG[devRole];
      if (portalConfig) {
        try {
          const { Model, emailField, buildDefaults } = portalConfig;
          let entity = await Model.findOne({ [emailField]: decoded.email });
          if (!entity) {
            // Prefer a seeded demo entity (with rich data) over creating a blank one
            entity = await Model.findOne({ _isDemo: true }).sort({ _id: 1 });
          }
          if (!entity) {
            entity = await Model.create(buildDefaults(decoded));
            console.log(`[Auth] Dev mode: created ${devRole} entity for ${decoded.email} → ${entity._id}`);
          }
          decoded._originalId = decoded.id;
          decoded.id = entity._id.toString();
          decoded._devModeEntity = true;
        } catch (err) {
          console.warn('[Auth] Dev mode entity provisioning failed:', err.message);
        }
      }
    }

    // Attach user info to request + raw token for blacklisting on logout
    req.user = decoded;
    req.token = token;

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expiré' });
    }
    return res.status(403).json({ error: 'Token invalide' });
  }
}

// Role-based access control middleware
export function requireRole(...allowedRoles) {
  // Support both array and variadic arguments
  const roles = Array.isArray(allowedRoles[0]) ? allowedRoles[0] : allowedRoles;

  return (req, res, next) => {
    if (!req.user) {
      console.log('❌ requireRole: No user in request');
      return res.status(401).json({ error: 'Non authentifié' });
    }

    console.log('🔐 requireRole check:', {
      userRole: req.user.role,
      allowedRoles: roles,
      isAllowed: roles.includes(req.user.role)
    });

    if (!roles.includes(req.user.role)) {
      console.log('❌ Access denied:', req.user.role, 'not in', roles);
      return res.status(403).json({
        error: 'Accès non autorisé',
        required: roles,
        current: req.user.role
      });
    }

    console.log('✅ Access granted for role:', req.user.role);
    next();
  };
}

// Permission-based access control
// Checks permissions from RolePermission model (database)
export function requirePermission(permission) {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Non authentifié' });
    }

    try {
      const userRole = req.user.role;

      // Admin and director always have all permissions
      if (userRole === 'admin' || userRole === 'director') {
        return next();
      }

      // Check permission from database
      const hasPermission = await RolePermission.hasPermission(userRole, permission);

      if (!hasPermission) {
        console.log(`❌ Permission denied: ${userRole} does not have '${permission}'`);
        return res.status(403).json({
          error: 'Permission insuffisante',
          required: permission,
          role: userRole,
        });
      }

      console.log(`✅ Permission granted: ${userRole} has '${permission}'`);
      next();
    } catch (error) {
      console.error('Error checking permission:', error);
      res.status(500).json({ error: error.message });
    }
  };
}

// Check multiple permissions (user must have ALL)
export function requireAllPermissions(...permissions) {
  const perms = Array.isArray(permissions[0]) ? permissions[0] : permissions;

  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Non authentifié' });
    }

    try {
      const userRole = req.user.role;

      // Admin and director always have all permissions
      if (userRole === 'admin' || userRole === 'director') {
        return next();
      }

      // Check all permissions
      for (const permission of perms) {
        const hasPermission = await RolePermission.hasPermission(userRole, permission);
        if (!hasPermission) {
          return res.status(403).json({
            error: 'Permission insuffisante',
            required: perms,
            missing: permission,
            role: userRole,
          });
        }
      }

      next();
    } catch (error) {
      console.error('Error checking permissions:', error);
      res.status(500).json({ error: error.message });
    }
  };
}

// Check multiple permissions (user must have ANY)
export function requireAnyPermission(...permissions) {
  const perms = Array.isArray(permissions[0]) ? permissions[0] : permissions;

  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Non authentifié' });
    }

    try {
      const userRole = req.user.role;

      // Admin and director always have all permissions
      if (userRole === 'admin' || userRole === 'director') {
        return next();
      }

      // Check if user has any of the permissions
      for (const permission of perms) {
        const hasPermission = await RolePermission.hasPermission(userRole, permission);
        if (hasPermission) {
          return next();
        }
      }

      return res.status(403).json({
        error: 'Permission insuffisante',
        required: `Au moins une parmi: ${perms.join(', ')}`,
        role: userRole,
      });
    } catch (error) {
      console.error('Error checking permissions:', error);
      res.status(500).json({ error: error.message });
    }
  };
}

// Page-based access control — checks if user's teams grant access to a specific page
// pageId must match the IDs defined in GROUP_TO_PAGES (e.g. 'students', 'admissions-pipeline')
export function requirePageAccess(pageId) {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Non authentifié' });
    }

    const { role } = req.user;

    // Admin and director bypass all page checks
    if (role === 'admin' || role === 'director') {
      return next();
    }

    // Non-staff roles have no staff page access
    const staffRoles = ['pedagogy', 'daf', 'admissions', 'staff'];
    if (!staffRoles.includes(role)) {
      return res.status(403).json({ error: 'Accès non autorisé' });
    }

    try {
      // Get team slugs from JWT (or fall back to DB lookup for old tokens)
      let teamSlugs = req.user.teams;
      if (!teamSlugs || teamSlugs.length === 0) {
        const dbUser = await User.findById(req.user.id).select('teams rights').lean();
        teamSlugs = dbUser?.teams || [];
        // Attach fresh rights for the right check below
        req._dbUserRights = dbUser?.rights || [];
      }

      if (teamSlugs.length === 0) {
        return res.status(403).json({ error: 'Aucune équipe assignée' });
      }

      // Fetch modules AND rights for user's teams
      const teams = await Team.find({ slug: { $in: teamSlugs } }).select('modules rights').lean();
      const moduleSet = new Set(teams.flatMap(t => t.modules || []));

      // 1. Direct page ID match via team modules
      if (moduleSet.has(pageId)) return next();

      // 2. GROUP_TO_PAGES backward compat: group ID → page IDs
      for (const [group, pages] of Object.entries(GROUP_TO_PAGES)) {
        if (moduleSet.has(group) && pages.includes(pageId)) return next();
      }

      // 3. RIGHT_TO_PAGES: check if user's effective rights grant access to this page
      // Effective rights = user.rights + all team.rights
      const effectiveRights = new Set(req._dbUserRights || []);
      for (const team of teams) {
        for (const r of (team.rights || [])) {
          effectiveRights.add(r);
        }
      }
      // If we didn't already fetch user rights from DB, do it now
      if (!req._dbUserRights) {
        const dbUser = await User.findById(req.user.id).select('rights').lean();
        for (const r of (dbUser?.rights || [])) {
          effectiveRights.add(r);
        }
      }
      for (const [right, pages] of Object.entries(RIGHT_TO_PAGES)) {
        if (effectiveRights.has(right) && pages.includes(pageId)) return next();
      }

      console.log(`❌ Page access denied: ${role} (teams: ${teamSlugs}) → ${pageId}`);
      return res.status(403).json({
        error: 'Accès non autorisé à cette page',
        page: pageId,
      });
    } catch (error) {
      console.error('Error checking page access:', error);
      res.status(500).json({ error: error.message });
    }
  };
}

// Page-based access for routes shared between staff and portal users (students/parents/candidates)
// Portal users (own-data access) pass through; staff roles are checked against team page access.
export function requirePageAccessOrSelf(pageId) {
  const SELF_SERVICE_ROLES = ['student', 'parent', 'candidate', 'partner'];
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Non authentifié' });
    }
    // Portal users serve their own data — let through unconditionally
    if (SELF_SERVICE_ROLES.includes(req.user.role) || SELF_SERVICE_ROLES.includes(req.user.type)) {
      return next();
    }
    // Staff roles: delegate to standard page access check
    return requirePageAccess(pageId)(req, res, next);
  };
}

// Right-based access control — checks user.rights + team.rights combined
// A user's effective rights = their own rights + rights from all assigned teams.
export function requireRight(rightName) {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Non authentifié' });
    }

    const { role } = req.user;

    // Admin and director always have all rights
    if (role === 'admin' || role === 'director') {
      return next();
    }

    try {
      // Fetch user from DB to get up-to-date rights and team slugs
      const dbUser = await User.findById(req.user.id).select('rights teams').lean();
      if (!dbUser) {
        return res.status(403).json({ error: 'Utilisateur introuvable' });
      }

      // Combine user's own rights + rights from all assigned teams
      const userRights = new Set(dbUser.rights || []);
      if (dbUser.teams && dbUser.teams.length > 0) {
        const teams = await Team.find({ slug: { $in: dbUser.teams } }).select('rights').lean();
        for (const team of teams) {
          for (const r of (team.rights || [])) {
            userRights.add(r);
          }
        }
      }

      if (!userRights.has(rightName)) {
        console.log(`❌ Right denied: ${role} does not have '${rightName}' (effective: [${[...userRights]}])`);
        return res.status(403).json({
          error: 'Droit insuffisant',
          required: rightName,
        });
      }

      console.log(`✅ Right granted: ${role} has '${rightName}'`);
      next();
    } catch (error) {
      console.error('Error checking right:', error);
      res.status(500).json({ error: error.message });
    }
  };
}

// Optional authentication (doesn't fail if no token)
export async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, getJwtSecret());
      req.user = decoded;
    }

    next();
  } catch (error) {
    // Silently fail, user remains undefined
    next();
  }
}

export default {
  generateToken,
  authenticateToken,
  requireRole,
  requirePermission,
  requireAllPermissions,
  requireAnyPermission,
  requireRight,
  requirePageAccess,
  requirePageAccessOrSelf,
  optionalAuth,
};
