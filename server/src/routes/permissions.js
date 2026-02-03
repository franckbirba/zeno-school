import express from 'express';
import RolePermission from '../models/RolePermission.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// All permission routes require authentication
router.use(authenticateToken);

/**
 * GET /api/permissions
 * Get all role permissions
 * Only admin/director can view all permissions
 */
router.get('/', requireRole('admin', 'director'), async (req, res) => {
  try {
    const permissions = await RolePermission.find().sort({ role: 1 });

    // If no permissions in DB, return defaults
    if (permissions.length === 0) {
      const defaults = Object.entries(RolePermission.DEFAULT_PERMISSIONS).map(([role, perms]) => ({
        role,
        permissions: perms,
        isSystemRole: role === 'admin' || role === 'director',
        isDefault: true,
      }));
      return res.json({ data: defaults });
    }

    res.json({ data: permissions });
  } catch (error) {
    console.error('Error fetching permissions:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/permissions/:role
 * Get permissions for a specific role
 */
router.get('/:role', requireRole('admin', 'director'), async (req, res) => {
  try {
    const { role } = req.params;
    const permissions = await RolePermission.getPermissionsForRole(role);

    res.json({
      data: {
        role,
        permissions,
        isSystemRole: role === 'admin' || role === 'director',
      }
    });
  } catch (error) {
    console.error('Error fetching role permissions:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/permissions/:role
 * Update permissions for a role
 * Only admin can modify permissions
 */
router.put('/:role', requireRole('admin'), async (req, res) => {
  try {
    const { role } = req.params;
    const { permissions } = req.body;

    if (!Array.isArray(permissions)) {
      return res.status(400).json({ error: 'permissions must be an array' });
    }

    // Validate role
    const validRoles = ['pedagogy', 'daf', 'admissions', 'staff', 'student'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        error: 'Cannot modify this role',
        message: role === 'admin' || role === 'director'
          ? 'System roles cannot be modified'
          : 'Invalid role',
      });
    }

    const updated = await RolePermission.updateRolePermissions(
      role,
      permissions,
      req.user.id
    );

    res.json({
      data: updated,
      message: `Permissions updated for role: ${role}`,
    });
  } catch (error) {
    console.error('Error updating permissions:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/permissions/reset/:role
 * Reset a role's permissions to defaults
 */
router.post('/reset/:role', requireRole('admin'), async (req, res) => {
  try {
    const { role } = req.params;

    if (role === 'admin' || role === 'director') {
      return res.status(400).json({ error: 'Cannot reset system role permissions' });
    }

    const defaultPerms = RolePermission.DEFAULT_PERMISSIONS[role];
    if (!defaultPerms) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const updated = await RolePermission.findOneAndUpdate(
      { role },
      {
        permissions: defaultPerms,
        updatedBy: req.user.id,
      },
      { upsert: true, new: true }
    );

    res.json({
      data: updated,
      message: `Permissions reset to defaults for role: ${role}`,
    });
  } catch (error) {
    console.error('Error resetting permissions:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/permissions/initialize
 * Initialize default permissions in database
 * Useful for first-time setup
 */
router.post('/initialize', requireRole('admin'), async (req, res) => {
  try {
    await RolePermission.initializeDefaults();
    const permissions = await RolePermission.find().sort({ role: 1 });

    res.json({
      data: permissions,
      message: 'Default permissions initialized',
    });
  } catch (error) {
    console.error('Error initializing permissions:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/permissions/check/:permission
 * Check if current user has a specific permission
 */
router.get('/check/:permission', async (req, res) => {
  try {
    const { permission } = req.params;
    const userRole = req.user.role;

    const hasPermission = await RolePermission.hasPermission(userRole, permission);

    res.json({
      data: {
        permission,
        role: userRole,
        granted: hasPermission,
      }
    });
  } catch (error) {
    console.error('Error checking permission:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/permissions/modules
 * Get list of all permission modules and their permissions
 */
router.get('/modules/list', async (req, res) => {
  try {
    const modules = [
      {
        id: 'students',
        label: 'Étudiants',
        permissions: [
          { id: 'students.view', label: 'Consulter' },
          { id: 'students.create', label: 'Créer' },
          { id: 'students.edit', label: 'Modifier' },
          { id: 'students.delete', label: 'Supprimer' },
        ]
      },
      {
        id: 'candidates',
        label: 'Candidats',
        permissions: [
          { id: 'candidates.view', label: 'Consulter' },
          { id: 'candidates.create', label: 'Créer' },
          { id: 'candidates.edit', label: 'Modifier' },
          { id: 'candidates.delete', label: 'Supprimer' },
          { id: 'candidates.pipeline', label: 'Pipeline' },
        ]
      },
      {
        id: 'grades',
        label: 'Notes',
        permissions: [
          { id: 'grades.view', label: 'Consulter' },
          { id: 'grades.create', label: 'Saisir' },
          { id: 'grades.edit', label: 'Modifier' },
          { id: 'grades.delete', label: 'Supprimer' },
          { id: 'grades.export', label: 'Exporter' },
        ]
      },
      {
        id: 'attendance',
        label: 'Assiduité',
        permissions: [
          { id: 'attendance.view', label: 'Consulter' },
          { id: 'attendance.create', label: 'Saisir' },
          { id: 'attendance.edit', label: 'Modifier' },
          { id: 'attendance.perdiem', label: 'Per diem' },
        ]
      },
      {
        id: 'modules',
        label: 'Modules',
        permissions: [
          { id: 'modules.view', label: 'Consulter' },
          { id: 'modules.create', label: 'Créer' },
          { id: 'modules.edit', label: 'Modifier' },
          { id: 'modules.delete', label: 'Supprimer' },
        ]
      },
      {
        id: 'planning',
        label: 'Planning',
        permissions: [
          { id: 'planning.view', label: 'Consulter' },
          { id: 'planning.create', label: 'Créer' },
          { id: 'planning.edit', label: 'Modifier' },
          { id: 'planning.delete', label: 'Supprimer' },
        ]
      },
      {
        id: 'finance',
        label: 'Finance',
        permissions: [
          { id: 'finance.view', label: 'Consulter' },
          { id: 'finance.payments', label: 'Paiements' },
          { id: 'finance.validate', label: 'Valider' },
          { id: 'finance.reports', label: 'Rapports' },
        ]
      },
      {
        id: 'events',
        label: 'Événements',
        permissions: [
          { id: 'events.view', label: 'Consulter' },
          { id: 'events.create', label: 'Créer' },
          { id: 'events.edit', label: 'Modifier' },
          { id: 'events.delete', label: 'Supprimer' },
        ]
      },
      {
        id: 'documents',
        label: 'Documents',
        permissions: [
          { id: 'documents.view', label: 'Consulter' },
          { id: 'documents.upload', label: 'Uploader' },
          { id: 'documents.templates', label: 'Templates' },
          { id: 'documents.contracts', label: 'Contrats' },
        ]
      },
      {
        id: 'inventory',
        label: 'Inventaire',
        permissions: [
          { id: 'inventory.view', label: 'Consulter' },
          { id: 'inventory.create', label: 'Créer' },
          { id: 'inventory.edit', label: 'Modifier' },
          { id: 'inventory.delete', label: 'Supprimer' },
        ]
      },
      {
        id: 'settings',
        label: 'Paramètres',
        permissions: [
          { id: 'settings.view', label: 'Consulter' },
          { id: 'settings.users', label: 'Utilisateurs' },
          { id: 'settings.roles', label: 'Rôles' },
          { id: 'settings.integrations', label: 'Intégrations' },
        ]
      },
    ];

    res.json({ data: modules });
  } catch (error) {
    console.error('Error fetching modules:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
