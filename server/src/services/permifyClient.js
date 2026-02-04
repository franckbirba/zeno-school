/**
 * Permify Client - Authorization Service
 *
 * This client connects to the Permify service for centralized authorization.
 * Permify is inspired by Google Zanzibar and supports RBAC, ABAC, and ReBAC.
 */

import * as permify from '@permify/permify-node';

const PERMIFY_ENDPOINT = process.env.PERMIFY_ENDPOINT || 'localhost:3478';
// Force insecure mode unless explicitly set to 'false'
const PERMIFY_INSECURE = process.env.PERMIFY_INSECURE !== 'false';

let client = null;

/**
 * Get or create the Permify gRPC client
 * @returns {Object} Permify gRPC client
 */
export function getPermifyClient() {
  if (!client) {
    console.log(`[Permify] Creating client to ${PERMIFY_ENDPOINT} (insecure: ${PERMIFY_INSECURE})`);
    client = permify.grpc.newClient({
      endpoint: PERMIFY_ENDPOINT,
      cert: undefined,
      insecure: PERMIFY_INSECURE,
    });
    console.log(`[Permify] Client connected to ${PERMIFY_ENDPOINT}`);
  }
  return client;
}

/**
 * Check if Permify service is healthy
 * @returns {Promise<boolean>}
 */
export async function checkPermifyHealth() {
  try {
    const client = getPermifyClient();
    // Try to list tenants as a health check
    await client.tenancy.list({});
    return true;
  } catch (error) {
    console.error('[Permify] Health check failed:', error.message);
    return false;
  }
}

/**
 * Initialize Permify connection and optionally the schema
 * This is called at server startup
 *
 * @param {boolean} initSchema - Whether to initialize the schema (default: false)
 * @returns {Promise<{healthy: boolean, message: string}>}
 */
export async function initializePermify(initSchema = false) {
  const PERMIFY_ENABLED = process.env.PERMIFY_ENABLED !== 'false';

  if (!PERMIFY_ENABLED) {
    console.log('[Permify] Authorization service is disabled');
    return { healthy: false, message: 'Permify is disabled' };
  }

  try {
    // Check if Permify is available
    const healthy = await checkPermifyHealth();

    if (healthy) {
      console.log('[Permify] Authorization service is healthy');

      if (initSchema) {
        // Dynamically import to avoid circular dependencies
        const { initializePermify: initSchema } = await import(
          '../abilities/initPermify.js'
        );
        await initSchema();
      }

      return { healthy: true, message: 'Permify is ready' };
    } else {
      console.warn(
        '[Permify] Service not available - authorization checks will be skipped'
      );
      return { healthy: false, message: 'Permify is not available' };
    }
  } catch (error) {
    console.error('[Permify] Initialization error:', error.message);
    return { healthy: false, message: error.message };
  }
}

export default getPermifyClient;
