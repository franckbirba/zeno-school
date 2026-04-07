/**
 * Initialize Permify Schema and Tenant
 *
 * This module handles the initialization of Permify authorization service.
 * It creates the tenant and writes the authorization schema.
 */

import { getPermifyClient } from '../services/permifyClient.js';
import { zenoSchema } from './schema.js';

const TENANT_ID = process.env.PERMIFY_TENANT || 'zeno';

/**
 * Create the tenant if it doesn't exist
 * @returns {Promise<void>}
 */
async function ensureTenant() {
  const client = getPermifyClient();

  try {
    // Check if tenant exists
    const tenants = await client.tenancy.list({});
    const exists = tenants.tenants?.some((t) => t.id === TENANT_ID);

    if (!exists) {
      await client.tenancy.create({
        id: TENANT_ID,
        name: 'Zeno School Management',
      });
      console.log(`[Permify] Tenant '${TENANT_ID}' created`);
    } else {
      console.log(`[Permify] Tenant '${TENANT_ID}' already exists`);
    }
  } catch (error) {
    // Tenant might already exist, which is fine
    if (!error.message?.includes('already exists')) {
      throw error;
    }
    console.log(`[Permify] Tenant '${TENANT_ID}' already exists`);
  }
}

/**
 * Write the authorization schema to Permify
 * @returns {Promise<string>} Schema version
 */
async function writeSchema() {
  const client = getPermifyClient();

  try {
    const response = await client.schema.write({
      tenantId: TENANT_ID,
      schema: zenoSchema,
    });

    console.log(`[Permify] Schema written successfully (version: ${response.schemaVersion})`);
    return response.schemaVersion;
  } catch (error) {
    console.error('[Permify] Failed to write schema:', error.message);
    throw error;
  }
}

/**
 * Get the current schema version
 * @returns {Promise<string|null>}
 */
export async function getSchemaVersion() {
  const client = getPermifyClient();

  try {
    const response = await client.schema.read({
      tenantId: TENANT_ID,
      metadata: {},
    });
    return response.schemaVersion || null;
  } catch (error) {
    return null;
  }
}

/**
 * Initialize Permify with the Zeno schema
 * This should be called once at application startup.
 *
 * @returns {Promise<{ tenantId: string, schemaVersion: string }>}
 */
export async function initializePermify() {
  console.log('[Permify] Initializing authorization service...');

  // Ensure tenant exists
  await ensureTenant();

  // Write schema
  const schemaVersion = await writeSchema();

  console.log('[Permify] Initialization complete');

  return {
    tenantId: TENANT_ID,
    schemaVersion,
  };
}

/**
 * Check if Permify is initialized
 * @returns {Promise<boolean>}
 */
export async function isPermifyInitialized() {
  const version = await getSchemaVersion();
  return version !== null;
}

export default initializePermify;
