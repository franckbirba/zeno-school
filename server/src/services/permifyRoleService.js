/**
 * Permify Role Service
 *
 * Manages role permissions directly in Permify.
 * Replaces the legacy MongoDB RolePermission model.
 *
 * Permission format: "module.action" (e.g., "students.view", "grades.create")
 * Storage: Each permission is stored as a relation on the role entity
 */

import { getPermifyClient, checkPermifyHealth } from './permifyClient.js';

const TENANT_ID = process.env.PERMIFY_TENANT || 'zeno';

/**
 * Default permissions per role
 * Used when initializing or resetting roles
 */
export const DEFAULT_ROLE_PERMISSIONS = {
  admin: ['all'],
  director: ['all'],
  pedagogy: [
    'students.view', 'students.create', 'students.edit',
    'grades.view', 'grades.create', 'grades.edit', 'grades.export',
    'attendance.view', 'attendance.create', 'attendance.edit', 'attendance.perdiem',
    'modules.view', 'modules.create', 'modules.edit',
    'planning.view', 'planning.create', 'planning.edit',
    'events.view', 'events.create', 'events.edit',
    'documents.view', 'documents.upload',
  ],
  daf: [
    'students.view',
    'finance.view', 'finance.payments', 'finance.validate', 'finance.reports',
    'documents.view', 'documents.upload', 'documents.contracts',
  ],
  admissions: [
    'candidates.view', 'candidates.create', 'candidates.edit', 'candidates.pipeline',
    'events.view', 'events.create',
    'documents.view', 'documents.upload',
  ],
  staff: [
    'students.view',
    'events.view',
    'documents.view',
    'inventory.view', 'inventory.create', 'inventory.edit',
  ],
  student: [
    'grades.view',
    'attendance.view',
    'planning.view',
    'events.view',
    'documents.view',
  ],
};

/**
 * System roles that cannot be modified
 */
export const SYSTEM_ROLES = ['admin', 'director'];

/**
 * All available roles
 */
export const ALL_ROLES = ['admin', 'director', 'pedagogy', 'daf', 'admissions', 'staff', 'student'];

/**
 * Get permissions for a specific role from Permify
 *
 * @param {string} role - Role name
 * @returns {Promise<string[]>} - Array of permission strings
 */
export async function getRolePermissions(role) {
  // System roles always have all permissions
  if (SYSTEM_ROLES.includes(role)) {
    return ['all'];
  }

  const healthy = await checkPermifyHealth();
  if (!healthy) {
    // Fallback to defaults if Permify is not available
    return DEFAULT_ROLE_PERMISSIONS[role] || [];
  }

  try {
    const client = getPermifyClient();

    // Read all relationships for this role
    const response = await client.data.readRelationships({
      tenantId: TENANT_ID,
      metadata: {},
      filter: {
        entity: {
          type: 'role',
          ids: [role],
        },
        relation: 'has_permission',
      },
    });

    // Extract permission IDs from subjects
    const permissions = (response.tuples || []).map(tuple => tuple.subject.id);

    // If no permissions stored, return defaults
    if (permissions.length === 0) {
      return DEFAULT_ROLE_PERMISSIONS[role] || [];
    }

    return permissions;
  } catch (error) {
    console.error(`[PermifyRoleService] Error getting permissions for ${role}:`, error.message);
    return DEFAULT_ROLE_PERMISSIONS[role] || [];
  }
}

/**
 * Get all role permissions
 *
 * @returns {Promise<Array<{role: string, permissions: string[], isSystemRole: boolean}>>}
 */
export async function getAllRolePermissions() {
  const results = [];

  for (const role of ALL_ROLES) {
    const permissions = await getRolePermissions(role);
    results.push({
      role,
      permissions,
      isSystemRole: SYSTEM_ROLES.includes(role),
    });
  }

  return results;
}

/**
 * Update permissions for a role
 *
 * @param {string} role - Role name
 * @param {string[]} permissions - New permissions
 * @param {string} updatedBy - User ID who made the change
 * @returns {Promise<{role: string, permissions: string[], updatedBy: string}>}
 */
export async function updateRolePermissions(role, permissions, updatedBy) {
  // Cannot modify system roles
  if (SYSTEM_ROLES.includes(role)) {
    throw new Error('Cannot modify system role permissions');
  }

  // Validate role
  if (!ALL_ROLES.includes(role)) {
    throw new Error(`Invalid role: ${role}`);
  }

  const healthy = await checkPermifyHealth();
  if (!healthy) {
    throw new Error('Permify service is not available');
  }

  const client = getPermifyClient();

  try {
    // Step 1: Delete all existing permissions for this role
    await client.data.deleteRelationships({
      tenantId: TENANT_ID,
      filter: {
        entity: {
          type: 'role',
          ids: [role],
        },
        relation: 'has_permission',
      },
    });

    // Step 2: Create new permission relationships
    if (permissions.length > 0) {
      const tuples = permissions.map(perm => ({
        entity: { type: 'role', id: role },
        relation: 'has_permission',
        subject: { type: 'app_permission', id: perm },
      }));

      await client.data.writeRelationships({
        tenantId: TENANT_ID,
        metadata: {},
        tuples,
      });
    }

    console.log(`[PermifyRoleService] Updated ${role} with ${permissions.length} permissions`);

    return {
      role,
      permissions,
      updatedBy,
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error(`[PermifyRoleService] Error updating ${role}:`, error.message);
    throw error;
  }
}

/**
 * Reset a role's permissions to defaults
 *
 * @param {string} role - Role name
 * @param {string} updatedBy - User ID who made the change
 * @returns {Promise<{role: string, permissions: string[]}>}
 */
export async function resetRolePermissions(role, updatedBy) {
  const defaultPerms = DEFAULT_ROLE_PERMISSIONS[role];
  if (!defaultPerms) {
    throw new Error(`No default permissions for role: ${role}`);
  }

  return updateRolePermissions(role, defaultPerms, updatedBy);
}

/**
 * Check if a role has a specific permission
 *
 * @param {string} role - Role name
 * @param {string} permission - Permission string (e.g., "students.view")
 * @returns {Promise<boolean>}
 */
export async function roleHasPermission(role, permission) {
  // System roles have all permissions
  if (SYSTEM_ROLES.includes(role)) {
    return true;
  }

  const permissions = await getRolePermissions(role);

  // Check for 'all' permission
  if (permissions.includes('all')) {
    return true;
  }

  return permissions.includes(permission);
}

/**
 * Initialize default permissions in Permify for all roles
 *
 * @returns {Promise<{initialized: string[]}>}
 */
export async function initializeRolePermissions() {
  const initialized = [];

  for (const [role, permissions] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
    // Skip system roles (they always have 'all')
    if (SYSTEM_ROLES.includes(role)) continue;

    try {
      await updateRolePermissions(role, permissions, 'system');
      initialized.push(role);
    } catch (error) {
      console.error(`[PermifyRoleService] Failed to initialize ${role}:`, error.message);
    }
  }

  return { initialized };
}

export default {
  getRolePermissions,
  getAllRolePermissions,
  updateRolePermissions,
  resetRolePermissions,
  roleHasPermission,
  initializeRolePermissions,
  DEFAULT_ROLE_PERMISSIONS,
  SYSTEM_ROLES,
  ALL_ROLES,
};
