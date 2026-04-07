/**
 * Permissions Routes - Full Permify Integration
 *
 * Manages role permissions directly via Permify.
 * No more MongoDB dependency for permissions.
 */

import express from 'express';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import {
  getAllRolePermissions,
  getRolePermissions,
  updateRolePermissions,
  resetRolePermissions,
  initializeRolePermissions,
  roleHasPermission,
  DEFAULT_ROLE_PERMISSIONS,
  SYSTEM_ROLES,
  ALL_ROLES,
} from '../services/permifyRoleService.js';
import { checkPermifyHealth } from '../services/permifyClient.js';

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
    const permissions = await getAllRolePermissions();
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

    if (!ALL_ROLES.includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const permissions = await getRolePermissions(role);

    res.json({
      data: {
        role,
        permissions,
        isSystemRole: SYSTEM_ROLES.includes(role),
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
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        permissions: { type: "array", items: { type: "string" } }
      }
    }}}
  } */
  try {
    const { role } = req.params;
    const { permissions } = req.body;

    if (!Array.isArray(permissions)) {
      return res.status(400).json({ error: 'permissions must be an array' });
    }

    // Validate role
    if (SYSTEM_ROLES.includes(role)) {
      return res.status(400).json({
        error: 'Cannot modify this role',
        message: 'System roles cannot be modified',
      });
    }

    if (!ALL_ROLES.includes(role)) {
      return res.status(400).json({
        error: 'Invalid role',
      });
    }

    const updated = await updateRolePermissions(role, permissions, req.user.id);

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
  // #swagger.requestBody = false
  try {
    const { role } = req.params;

    if (SYSTEM_ROLES.includes(role)) {
      return res.status(400).json({ error: 'Cannot reset system role permissions' });
    }

    if (!ALL_ROLES.includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const updated = await resetRolePermissions(role, req.user.id);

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
 * Initialize default permissions in Permify
 * Useful for first-time setup
 */
router.post('/initialize', requireRole('admin'), async (req, res) => {
  // #swagger.requestBody = false
  try {
    const result = await initializeRolePermissions();
    const permissions = await getAllRolePermissions();

    res.json({
      data: permissions,
      initialized: result.initialized,
      message: 'Default permissions initialized in Permify',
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

    const hasPermission = await roleHasPermission(userRole, permission);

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
 * GET /api/permissions/modules/list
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

/**
 * GET /api/permissions/status
 * Get Permify authorization service status
 */
router.get('/status', requireRole('admin', 'director'), async (req, res) => {
  try {
    const healthy = await checkPermifyHealth();
    res.json({
      data: {
        enabled: true,
        healthy,
        backend: 'permify',
        endpoint: process.env.PERMIFY_ENDPOINT || 'localhost:3478',
        tenant: process.env.PERMIFY_TENANT || 'zeno',
        message: healthy ? 'Permify is ready' : 'Permify is not available',
      }
    });
  } catch (error) {
    console.error('Error fetching Permify status:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/permissions/defaults
 * Get default permissions for all roles
 */
router.get('/defaults', requireRole('admin', 'director'), async (req, res) => {
  try {
    res.json({ data: DEFAULT_ROLE_PERMISSIONS });
  } catch (error) {
    console.error('Error fetching defaults:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
