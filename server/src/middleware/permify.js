/**
 * Permify Authorization Middleware
 *
 * This middleware provides authorization checks using Permify service.
 * It implements ReBAC (Relationship-Based Access Control) for fine-grained permissions.
 */

import * as permify from '@permify/permify-node';
import { getPermifyClient } from '../services/permifyClient.js';

const TENANT_ID = process.env.PERMIFY_TENANT || 'zeno';
const PERMIFY_ENABLED = process.env.PERMIFY_ENABLED !== 'false';

/**
 * Check if a user has permission to perform an action on an entity
 *
 * @param {string} permission - The permission to check (e.g., 'view', 'edit')
 * @param {string} entityType - The entity type (e.g., 'student', 'grade')
 * @param {Function|string} getEntityId - Entity ID or function to get it from request
 * @returns {Function} Express middleware
 *
 * @example
 * // Check if user can view a specific student
 * router.get('/:id', checkPermission('view', 'student', (req) => req.params.id))
 *
 * @example
 * // Check if user can create grades (entity ID is the promotion)
 * router.post('/', checkPermission('create', 'grade', (req) => req.body.promotionId))
 */
export function checkPermission(permission, entityType, getEntityId) {
  return async (req, res, next) => {
    // Skip if Permify is disabled (for development/testing)
    if (!PERMIFY_ENABLED) {
      console.warn('[Permify] Authorization disabled - skipping permission check');
      return next();
    }

    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Non authentifié' });
      }

      // Get entity ID from request
      const entityId =
        typeof getEntityId === 'function' ? getEntityId(req) : getEntityId;

      if (!entityId) {
        return res.status(400).json({ error: 'ID de ressource manquant' });
      }

      const client = getPermifyClient();

      const response = await client.permission.check({
        tenantId: TENANT_ID,
        metadata: {
          schemaVersion: '',
          snapToken: '',
          depth: 20,
        },
        entity: {
          type: entityType,
          id: String(entityId),
        },
        permission: permission,
        subject: {
          type: 'user',
          id: String(userId),
        },
      });

      if (
        response.can === permify.grpc.base.CheckResult.CHECK_RESULT_ALLOWED
      ) {
        // Permission granted
        next();
      } else {
        res.status(403).json({
          error: 'Accès non autorisé',
          details: {
            permission,
            entityType,
            entityId,
          },
        });
      }
    } catch (error) {
      console.error('[Permify] Permission check error:', error);

      // In case of Permify service error, fail open or closed based on config
      if (process.env.PERMIFY_FAIL_OPEN === 'true') {
        console.warn('[Permify] Service error - failing open');
        return next();
      }

      res.status(500).json({
        error: 'Erreur de vérification des permissions',
        message: error.message,
      });
    }
  };
}

/**
 * Check multiple permissions (ALL must be granted)
 *
 * @param {Array<{permission: string, entityType: string, getEntityId: Function|string}>} checks
 * @returns {Function} Express middleware
 */
export function checkAllPermissions(checks) {
  return async (req, res, next) => {
    if (!PERMIFY_ENABLED) {
      return next();
    }

    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Non authentifié' });
      }

      const client = getPermifyClient();

      for (const check of checks) {
        const entityId =
          typeof check.getEntityId === 'function'
            ? check.getEntityId(req)
            : check.getEntityId;

        const response = await client.permission.check({
          tenantId: TENANT_ID,
          metadata: { depth: 20 },
          entity: { type: check.entityType, id: String(entityId) },
          permission: check.permission,
          subject: { type: 'user', id: String(userId) },
        });

        if (
          response.can !== permify.grpc.base.CheckResult.CHECK_RESULT_ALLOWED
        ) {
          return res.status(403).json({
            error: 'Accès non autorisé',
            details: {
              permission: check.permission,
              entityType: check.entityType,
            },
          });
        }
      }

      next();
    } catch (error) {
      console.error('[Permify] Permission check error:', error);
      res.status(500).json({ error: 'Erreur de vérification des permissions' });
    }
  };
}

/**
 * Check multiple permissions (ANY can be granted)
 *
 * @param {Array<{permission: string, entityType: string, getEntityId: Function|string}>} checks
 * @returns {Function} Express middleware
 */
export function checkAnyPermission(checks) {
  return async (req, res, next) => {
    if (!PERMIFY_ENABLED) {
      return next();
    }

    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Non authentifié' });
      }

      const client = getPermifyClient();

      for (const check of checks) {
        const entityId =
          typeof check.getEntityId === 'function'
            ? check.getEntityId(req)
            : check.getEntityId;

        const response = await client.permission.check({
          tenantId: TENANT_ID,
          metadata: { depth: 20 },
          entity: { type: check.entityType, id: String(entityId) },
          permission: check.permission,
          subject: { type: 'user', id: String(userId) },
        });

        if (
          response.can === permify.grpc.base.CheckResult.CHECK_RESULT_ALLOWED
        ) {
          return next(); // At least one permission granted
        }
      }

      res.status(403).json({ error: 'Accès non autorisé' });
    } catch (error) {
      console.error('[Permify] Permission check error:', error);
      res.status(500).json({ error: 'Erreur de vérification des permissions' });
    }
  };
}

/**
 * Get all entities a user has access to
 *
 * @param {string} userId - User ID
 * @param {string} permission - Permission to check
 * @param {string} entityType - Entity type to look up
 * @returns {Promise<string[]>} Array of entity IDs the user can access
 *
 * @example
 * // Get all students the user can view
 * const studentIds = await getAccessibleEntities(userId, 'view', 'student');
 */
export async function getAccessibleEntities(userId, permission, entityType) {
  if (!PERMIFY_ENABLED) {
    return []; // Return empty - caller should handle this case
  }

  try {
    const client = getPermifyClient();

    const response = await client.permission.lookupEntity({
      tenantId: TENANT_ID,
      metadata: { depth: 20 },
      entityType: entityType,
      permission: permission,
      subject: {
        type: 'user',
        id: String(userId),
      },
    });

    return response.entityIds || [];
  } catch (error) {
    console.error('[Permify] Lookup entity error:', error);
    return [];
  }
}

/**
 * Get all users who have a specific permission on an entity
 *
 * @param {string} permission - Permission to check
 * @param {string} entityType - Entity type
 * @param {string} entityId - Entity ID
 * @returns {Promise<string[]>} Array of user IDs with the permission
 */
export async function getSubjectsWithPermission(
  permission,
  entityType,
  entityId
) {
  if (!PERMIFY_ENABLED) {
    return [];
  }

  try {
    const client = getPermifyClient();

    const response = await client.permission.lookupSubject({
      tenantId: TENANT_ID,
      metadata: { depth: 20 },
      entity: {
        type: entityType,
        id: String(entityId),
      },
      permission: permission,
      subjectReference: {
        type: 'user',
      },
    });

    return response.subjectIds || [];
  } catch (error) {
    console.error('[Permify] Lookup subject error:', error);
    return [];
  }
}

/**
 * Create a relationship between entities
 *
 * @param {string} entityType - Entity type (e.g., 'student')
 * @param {string} entityId - Entity ID
 * @param {string} relation - Relation name (e.g., 'owner')
 * @param {string} subjectType - Subject type (e.g., 'user')
 * @param {string} subjectId - Subject ID
 * @returns {Promise<string>} Snap token
 */
export async function createRelation(
  entityType,
  entityId,
  relation,
  subjectType,
  subjectId
) {
  const client = getPermifyClient();

  try {
    const response = await client.data.writeRelationships({
      tenantId: TENANT_ID,
      metadata: {},
      tuples: [
        {
          entity: {
            type: entityType,
            id: String(entityId),
          },
          relation: relation,
          subject: {
            type: subjectType,
            id: String(subjectId),
          },
        },
      ],
    });

    console.log(
      `[Permify] Relation created: ${entityType}:${entityId}#${relation}@${subjectType}:${subjectId}`
    );
    return response.snapToken;
  } catch (error) {
    console.error('[Permify] Create relation error:', error);
    throw error;
  }
}

/**
 * Delete a relationship between entities
 *
 * @param {string} entityType - Entity type
 * @param {string} entityId - Entity ID
 * @param {string} relation - Relation name
 * @param {string} subjectType - Subject type
 * @param {string} subjectId - Subject ID
 * @returns {Promise<string>} Snap token
 */
export async function deleteRelation(
  entityType,
  entityId,
  relation,
  subjectType,
  subjectId
) {
  const client = getPermifyClient();

  try {
    const response = await client.data.deleteRelationships({
      tenantId: TENANT_ID,
      filter: {
        entity: {
          type: entityType,
          ids: [String(entityId)],
        },
        relation: relation,
        subject: {
          type: subjectType,
          ids: [String(subjectId)],
        },
      },
    });

    console.log(
      `[Permify] Relation deleted: ${entityType}:${entityId}#${relation}@${subjectType}:${subjectId}`
    );
    return response.snapToken;
  } catch (error) {
    console.error('[Permify] Delete relation error:', error);
    throw error;
  }
}

/**
 * Read all relationships for an entity
 *
 * @param {string} entityType - Entity type
 * @param {string} entityId - Entity ID
 * @returns {Promise<Array>} Array of relationships
 */
export async function getRelationships(entityType, entityId) {
  const client = getPermifyClient();

  try {
    const response = await client.data.readRelationships({
      tenantId: TENANT_ID,
      metadata: {},
      filter: {
        entity: {
          type: entityType,
          ids: [String(entityId)],
        },
      },
    });

    return response.tuples || [];
  } catch (error) {
    console.error('[Permify] Read relationships error:', error);
    return [];
  }
}

/**
 * Check permission directly (not as middleware)
 *
 * @param {string} userId - User ID
 * @param {string} permission - Permission to check
 * @param {string} entityType - Entity type
 * @param {string} entityId - Entity ID
 * @returns {Promise<boolean>}
 */
export async function hasPermission(userId, permission, entityType, entityId) {
  if (!PERMIFY_ENABLED) {
    return true; // Allow all when disabled
  }

  try {
    const client = getPermifyClient();

    const response = await client.permission.check({
      tenantId: TENANT_ID,
      metadata: { depth: 20 },
      entity: { type: entityType, id: String(entityId) },
      permission: permission,
      subject: { type: 'user', id: String(userId) },
    });

    return response.can === permify.grpc.base.CheckResult.CHECK_RESULT_ALLOWED;
  } catch (error) {
    console.error('[Permify] hasPermission error:', error);
    return false;
  }
}

export default {
  checkPermission,
  checkAllPermissions,
  checkAnyPermission,
  getAccessibleEntities,
  getSubjectsWithPermission,
  createRelation,
  deleteRelation,
  getRelationships,
  hasPermission,
};
