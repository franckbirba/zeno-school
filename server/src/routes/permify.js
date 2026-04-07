/**
 * Permify Admin Routes
 *
 * These routes allow administrators to manage the Permify authorization service.
 */

import express from 'express';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { getPermifyClient, checkPermifyHealth, initializePermify } from '../services/permifyClient.js';
import { initializePermify as initSchema, getSchemaVersion } from '../abilities/initPermify.js';
import { ROLES, ENTITIES, PERMISSIONS } from '../abilities/schema.js';
import {
  createRelation,
  deleteRelation,
  getRelationships,
  hasPermission,
} from '../middleware/permify.js';

const router = express.Router();
const TENANT_ID = process.env.PERMIFY_TENANT || 'zeno';

/**
 * GET /api/permify/health
 * Check Permify service health
 */
router.get('/health', async (req, res) => {
  try {
    const healthy = await checkPermifyHealth();
    const schemaVersion = await getSchemaVersion();

    res.json({
      healthy,
      schemaVersion,
      endpoint: process.env.PERMIFY_ENDPOINT || 'localhost:3478',
      tenant: TENANT_ID,
      enabled: process.env.PERMIFY_ENABLED !== 'false',
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/permify/initialize
 * Initialize or update the Permify schema
 * Requires admin role
 */
router.post(
  '/initialize',
  authenticateToken,
  requireRole('admin', 'director'),
  async (req, res) => {
    // #swagger.requestBody = false
    try {
      const result = await initSchema();
      res.json({
        success: true,
        ...result,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * GET /api/permify/schema
 * Get the current schema version and info
 */
router.get(
  '/schema',
  authenticateToken,
  requireRole('admin', 'director'),
  async (req, res) => {
    try {
      const schemaVersion = await getSchemaVersion();
      res.json({
        schemaVersion,
        roles: ROLES,
        entities: ENTITIES,
        permissions: PERMISSIONS,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * GET /api/permify/relations/:entityType/:entityId
 * Get all relationships for an entity
 */
router.get(
  '/relations/:entityType/:entityId',
  authenticateToken,
  requireRole('admin', 'director'),
  async (req, res) => {
    try {
      const { entityType, entityId } = req.params;
      const relationships = await getRelationships(entityType, entityId);
      res.json({ relationships });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * POST /api/permify/relations
 * Create a new relationship
 * Body: { entityType, entityId, relation, subjectType, subjectId }
 */
router.post(
  '/relations',
  authenticateToken,
  requireRole('admin', 'director'),
  async (req, res) => {
    /* #swagger.requestBody = {
      required: true,
      content: { "application/json": { schema: {
        type: "object",
        properties: {
          entityType: { type: "string" },
          entityId: { type: "string" },
          relation: { type: "string" },
          subjectType: { type: "string" },
          subjectId: { type: "string" }
        }
      }}}
    } */
    try {
      const { entityType, entityId, relation, subjectType, subjectId } = req.body;

      if (!entityType || !entityId || !relation || !subjectType || !subjectId) {
        return res.status(400).json({
          error: 'Missing required fields',
          required: ['entityType', 'entityId', 'relation', 'subjectType', 'subjectId'],
        });
      }

      const snapToken = await createRelation(
        entityType,
        entityId,
        relation,
        subjectType,
        subjectId
      );

      res.json({
        success: true,
        snapToken,
        relation: {
          entity: `${entityType}:${entityId}`,
          relation,
          subject: `${subjectType}:${subjectId}`,
        },
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * DELETE /api/permify/relations
 * Delete a relationship
 * Body: { entityType, entityId, relation, subjectType, subjectId }
 */
router.delete(
  '/relations',
  authenticateToken,
  requireRole('admin', 'director'),
  async (req, res) => {
    try {
      const { entityType, entityId, relation, subjectType, subjectId } = req.body;

      if (!entityType || !entityId || !relation || !subjectType || !subjectId) {
        return res.status(400).json({
          error: 'Missing required fields',
        });
      }

      const snapToken = await deleteRelation(
        entityType,
        entityId,
        relation,
        subjectType,
        subjectId
      );

      res.json({
        success: true,
        snapToken,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * POST /api/permify/check
 * Check if a user has a permission
 * Body: { userId, permission, entityType, entityId }
 */
router.post(
  '/check',
  authenticateToken,
  requireRole('admin', 'director'),
  async (req, res) => {
    /* #swagger.requestBody = {
      required: true,
      content: { "application/json": { schema: {
        type: "object",
        properties: {
          userId: { type: "string" },
          permission: { type: "string" },
          entityType: { type: "string" },
          entityId: { type: "string" }
        }
      }}}
    } */
    try {
      const { userId, permission, entityType, entityId } = req.body;

      if (!userId || !permission || !entityType || !entityId) {
        return res.status(400).json({
          error: 'Missing required fields',
          required: ['userId', 'permission', 'entityType', 'entityId'],
        });
      }

      const allowed = await hasPermission(userId, permission, entityType, entityId);

      res.json({
        userId,
        permission,
        entity: `${entityType}:${entityId}`,
        allowed,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * GET /api/permify/my-permissions
 * Get permissions for the current user on a specific entity
 */
router.get(
  '/my-permissions/:entityType/:entityId',
  authenticateToken,
  async (req, res) => {
    try {
      const { entityType, entityId } = req.params;
      const userId = req.user.id;

      const entityPermissions = PERMISSIONS[entityType] || [];
      const userPermissions = {};

      for (const perm of entityPermissions) {
        userPermissions[perm] = await hasPermission(userId, perm, entityType, entityId);
      }

      res.json({
        entityType,
        entityId,
        permissions: userPermissions,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

export default router;
