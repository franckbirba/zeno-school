import IntegrationConfig from '../models/IntegrationConfig.js';

const GRAPH_API_VERSION = 'v21.0';
const GRAPH_API_BASE = `https://graph.facebook.com/${GRAPH_API_VERSION}`;

/**
 * Get WhatsApp config from IntegrationConfig
 * Expected config: { phoneNumberId, businessAccountId, accessToken, webhookVerifyToken }
 */
async function getConfig() {
  const config = await IntegrationConfig.findOne({ key: 'whatsapp', active: true });
  if (!config || !config.configured) {
    throw new Error('WhatsApp Cloud API is not configured');
  }
  return config.config;
}

/**
 * Make a request to the Meta Graph API
 */
async function graphRequest(path, { method = 'GET', body, accessToken } = {}) {
  const url = `${GRAPH_API_BASE}${path}`;
  const options = {
    method,
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  };
  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok) {
    const errorMsg = data?.error?.message || response.statusText;
    console.error('[WhatsApp] Graph API error:', data);
    throw new Error(`WhatsApp API error: ${errorMsg}`);
  }

  return data;
}

/**
 * Test the WhatsApp connection
 */
export async function testConnection() {
  const config = await getConfig();
  const data = await graphRequest(`/${config.phoneNumberId}`, {
    accessToken: config.accessToken,
  });
  return {
    success: true,
    phoneNumber: data.display_phone_number,
    qualityRating: data.quality_rating,
    verifiedName: data.verified_name,
  };
}

/**
 * Send a template message (for initiating conversations outside 24h window)
 * Templates must be pre-approved by Meta
 *
 * @param {string} to - Recipient phone number (international format, e.g. '2250700000000')
 * @param {string} templateName - Name of the approved template
 * @param {string} languageCode - Template language (e.g. 'fr')
 * @param {Array} components - Template component parameters
 */
export async function sendTemplateMessage(to, templateName, languageCode = 'fr', components = []) {
  const config = await getConfig();

  const body = {
    messaging_product: 'whatsapp',
    to,
    type: 'template',
    template: {
      name: templateName,
      language: { code: languageCode },
    },
  };

  if (components.length > 0) {
    body.template.components = components;
  }

  const data = await graphRequest(`/${config.phoneNumberId}/messages`, {
    method: 'POST',
    body,
    accessToken: config.accessToken,
  });

  console.log(`[WhatsApp] Template message sent to ${to}, message ID: ${data.messages?.[0]?.id}`);
  return {
    success: true,
    messageId: data.messages?.[0]?.id,
    contacts: data.contacts,
  };
}

/**
 * Send a free-form text message (only within 24h conversation window)
 *
 * @param {string} to - Recipient phone number
 * @param {string} text - Message text
 */
export async function sendTextMessage(to, text) {
  const config = await getConfig();

  const data = await graphRequest(`/${config.phoneNumberId}/messages`, {
    method: 'POST',
    body: {
      messaging_product: 'whatsapp',
      to,
      type: 'text',
      text: { body: text },
    },
    accessToken: config.accessToken,
  });

  console.log(`[WhatsApp] Text message sent to ${to}, message ID: ${data.messages?.[0]?.id}`);
  return {
    success: true,
    messageId: data.messages?.[0]?.id,
  };
}

/**
 * Get approved message templates from Meta
 */
export async function getMessageTemplates() {
  const config = await getConfig();

  const data = await graphRequest(
    `/${config.businessAccountId}/message_templates?limit=100`,
    { accessToken: config.accessToken }
  );

  return data.data || [];
}

/**
 * Mark a message as read
 */
export async function markAsRead(messageId) {
  const config = await getConfig();

  await graphRequest(`/${config.phoneNumberId}/messages`, {
    method: 'POST',
    body: {
      messaging_product: 'whatsapp',
      status: 'read',
      message_id: messageId,
    },
    accessToken: config.accessToken,
  });
}

/**
 * Get webhook verify token for Meta webhook setup
 */
export async function getWebhookVerifyToken() {
  const config = await getConfig();
  return config.webhookVerifyToken;
}
