import crypto from 'crypto';
import IntegrationConfig from '../models/IntegrationConfig.js';

/**
 * Webhook signature/token verification middleware.
 *
 * Secrets are read from IntegrationConfig (MongoDB) — the same source
 * configured by admins via the frontend Settings → Integrations page.
 *
 * For services that support HMAC signatures (Resend, WhatsApp/Meta):
 *   verifyWebhookSignature({ header, integrationKey, secretField, algorithm })
 *
 * For services without native signature support (DocuSeal, Sarbacane):
 *   verifyWebhookToken(integrationKey, secretField)
 *   — Expects a shared secret token as query param ?token=<secret> or header X-Webhook-Token
 */

/**
 * Verify HMAC-based webhook signatures.
 * @param {Object} opts
 * @param {string} opts.header          - Request header containing the signature (e.g. 'x-hub-signature-256')
 * @param {string} opts.integrationKey  - IntegrationConfig.key (e.g. 'whatsapp', 'resend')
 * @param {string} opts.secretField     - Field path inside config object (e.g. 'webhookSecret', 'appSecret')
 * @param {string} [opts.algorithm='sha256'] - HMAC algorithm
 * @param {string} [opts.prefix='']     - Prefix to strip/match (e.g. 'sha256=')
 */
export function verifyWebhookSignature({ header, integrationKey, secretField, algorithm = 'sha256', prefix = '' }) {
  return async (req, res, next) => {
    try {
      const integration = await IntegrationConfig.findOne({ key: integrationKey, active: true });
      const signingSecret = integration?.config?.[secretField];

      if (!signingSecret) {
        console.warn(`[WebhookAuth] ${integrationKey}.${secretField} not configured — skipping signature check`);
        return next();
      }

      const signature = req.headers[header.toLowerCase()];
      if (!signature) {
        console.warn(`[WebhookAuth] Missing ${header} header`);
        return res.status(401).json({ error: 'Missing webhook signature' });
      }

      const rawBody = JSON.stringify(req.body);
      const expectedSig = prefix + crypto
        .createHmac(algorithm, signingSecret)
        .update(rawBody, 'utf8')
        .digest('hex');

      const sigValue = signature.startsWith(prefix) ? signature : prefix + signature;

      // Ensure both buffers have equal length for timingSafeEqual
      const expected = Buffer.from(expectedSig);
      const received = Buffer.from(sigValue);
      if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) {
        console.warn(`[WebhookAuth] Invalid signature for ${integrationKey}`);
        return res.status(401).json({ error: 'Invalid webhook signature' });
      }

      next();
    } catch (error) {
      console.error(`[WebhookAuth] Error verifying ${integrationKey} signature:`, error.message);
      return res.status(500).json({ error: 'Webhook verification error' });
    }
  };
}

/**
 * Verify webhook via shared secret token in query string or header.
 * URL format: /webhooks/service?token=<shared-secret>
 * @param {string} integrationKey - IntegrationConfig.key (e.g. 'docuseal', 'sarbacane')
 * @param {string} secretField    - Field path inside config object (e.g. 'webhookSecret')
 */
export function verifyWebhookToken(integrationKey, secretField = 'webhookSecret') {
  return async (req, res, next) => {
    try {
      const integration = await IntegrationConfig.findOne({ key: integrationKey, active: true });
      const expectedToken = integration?.config?.[secretField];

      if (!expectedToken) {
        console.warn(`[WebhookAuth] ${integrationKey}.${secretField} not configured — rejecting request (M6)`);
        return res.status(503).json({ error: 'Webhook authentication not configured' });
      }

      const providedToken = req.query.token || req.headers['x-webhook-token'];
      if (!providedToken) {
        console.warn(`[WebhookAuth] Missing webhook token for ${integrationKey}`);
        return res.status(401).json({ error: 'Missing webhook token' });
      }

      const expected = Buffer.from(expectedToken);
      const received = Buffer.from(String(providedToken));
      if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) {
        console.warn(`[WebhookAuth] Invalid webhook token for ${integrationKey}`);
        return res.status(401).json({ error: 'Invalid webhook token' });
      }

      next();
    } catch (error) {
      console.error(`[WebhookAuth] Error verifying ${integrationKey} token:`, error.message);
      return res.status(500).json({ error: 'Webhook verification error' });
    }
  };
}
