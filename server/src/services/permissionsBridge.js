/**
 * Permissions Bridge - Permify Integration
 *
 * This service provides utility functions for permission checks.
 * All permission management is now done directly via Permify.
 *
 * @deprecated The legacy MongoDB RolePermission model is no longer used.
 * Use permifyRoleService.js for role permission management.
 */

import { checkPermifyHealth } from './permifyClient.js';
import { roleHasPermission } from './permifyRoleService.js';

const PERMIFY_ENABLED = process.env.PERMIFY_ENABLED !== 'false';

/**
 * Get Permify sync status
 * @returns {Promise<Object>}
 */
export async function getPermifySyncStatus() {
  if (!PERMIFY_ENABLED) {
    return {
      enabled: false,
      healthy: false,
      message: 'Permify is disabled',
    };
  }

  const healthy = await checkPermifyHealth();

  return {
    enabled: true,
    healthy,
    backend: 'permify',
    endpoint: process.env.PERMIFY_ENDPOINT || 'localhost:3478',
    tenant: process.env.PERMIFY_TENANT || 'zeno',
    message: healthy ? 'Permify is ready' : 'Permify is not available',
  };
}

/**
 * Check if a user with a specific role has a permission
 *
 * @param {string} role - User role
 * @param {string} permission - Permission string (e.g., "students.view")
 * @returns {Promise<boolean>}
 */
export async function checkRolePermission(role, permission) {
  return roleHasPermission(role, permission);
}

/**
 * @deprecated Use permifyRoleService.updateRolePermissions instead
 */
export async function syncRolePermissionsToPermify() {
  console.warn('[PermissionsBridge] syncRolePermissionsToPermify is deprecated. Use permifyRoleService directly.');
  return { synced: true, message: 'Using Permify directly' };
}

export default {
  getPermifySyncStatus,
  checkRolePermission,
  syncRolePermissionsToPermify,
};
