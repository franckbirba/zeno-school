/**
 * Abilities Module - Permify Authorization
 *
 * This module exports all authorization-related utilities.
 */

export { default as zenoSchema, ROLES, ENTITIES, PERMISSIONS } from './schema.js';
export { initializePermify, isPermifyInitialized, getSchemaVersion } from './initPermify.js';
