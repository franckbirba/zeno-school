import IntegrationConfig from '../models/IntegrationConfig.js';

const SARBACANE_API_BASE = 'https://sarbacaneapis.com/v1';

/**
 * Get Sarbacane config from IntegrationConfig
 * Expected config: { apiKey, accountId, webhookSecret }
 */
async function getConfig() {
  const config = await IntegrationConfig.findOne({ key: 'sarbacane', active: true });
  if (!config || !config.configured) {
    throw new Error('Sarbacane is not configured');
  }
  return config.config;
}

/**
 * Make a request to the Sarbacane API
 */
async function sarbacaneRequest(path, { method = 'GET', body } = {}) {
  const config = await getConfig();
  const url = `${SARBACANE_API_BASE}${path}`;

  const options = {
    method,
    headers: {
      'X-AUTH-TOKEN': config.apiKey,
      'Content-Type': 'application/json',
    },
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(url, options);

  if (!response.ok) {
    const errorText = await response.text();
    console.error('[Sarbacane] API error:', response.status, errorText);
    throw new Error(`Sarbacane API error: ${response.status} ${errorText}`);
  }

  // Some endpoints return empty response
  const text = await response.text();
  return text ? JSON.parse(text) : {};
}

/**
 * Test the Sarbacane connection
 */
export async function testConnection() {
  try {
    const data = await sarbacaneRequest('/campaigns?limit=1');
    return { success: true, campaigns: data.length || 0 };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * Send a transactional email via Sarbacane/Tipimail
 */
export async function sendEmail({ to, subject, html, from, fromName }) {
  const config = await getConfig();

  // Sarbacane transactional emails go through Tipimail API
  // If tipimail config is available, use it
  const tipimailKey = config.tipimailApiKey || config.apiKey;
  const tipimailUser = config.tipimailUser || config.accountId;

  const response = await fetch('https://api.tipimail.com/v1/messages/send', {
    method: 'POST',
    headers: {
      'X-Tipimail-ApiUser': tipimailUser,
      'X-Tipimail-ApiKey': tipimailKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      apiKey: tipimailKey,
      to: [{ address: to }],
      msg: {
        from: { address: from || config.fromEmail, personalName: fromName || config.fromName },
        subject,
        html,
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Tipimail send error: ${error}`);
  }

  const data = await response.json();
  console.log(`[Sarbacane] Email sent to ${to} via Tipimail`);
  return { success: true, data };
}

/**
 * Get campaigns from Sarbacane
 */
export async function getCampaigns({ limit = 20, offset = 0 } = {}) {
  return sarbacaneRequest(`/campaigns?limit=${limit}&offset=${offset}`);
}

/**
 * Get stats for a specific campaign
 */
export async function getCampaignStats(campaignId) {
  return sarbacaneRequest(`/campaigns/${campaignId}/statistics`);
}

/**
 * Get contacts who opened a campaign
 */
export async function getCampaignOpeners(campaignId) {
  return sarbacaneRequest(`/campaigns/${campaignId}/statistics/openers`);
}

/**
 * Get contacts who clicked in a campaign
 */
export async function getCampaignClickers(campaignId) {
  return sarbacaneRequest(`/campaigns/${campaignId}/statistics/clickers`);
}

/**
 * Get bounces for a campaign
 */
export async function getCampaignBounces(campaignId) {
  return sarbacaneRequest(`/campaigns/${campaignId}/statistics/bounces`);
}

/**
 * Add a contact to a Sarbacane list
 */
export async function addContactToList(listId, contact) {
  return sarbacaneRequest(`/lists/${listId}/contacts`, {
    method: 'POST',
    body: contact,
  });
}

/**
 * Remove a contact from a Sarbacane list
 */
export async function removeContactFromList(listId, email) {
  return sarbacaneRequest(`/lists/${listId}/contacts/${encodeURIComponent(email)}`, {
    method: 'DELETE',
  });
}

/**
 * Sync campaign stats → TrackingEvent
 * Called by cron job or manual trigger
 */
export async function syncCampaignStats(campaignId) {
  const { trackEvent } = await import('./trackingService.js');

  const stats = await getCampaignStats(campaignId);
  const openers = await getCampaignOpeners(campaignId).catch(() => []);
  const clickers = await getCampaignClickers(campaignId).catch(() => []);

  let created = 0;

  // Track openers
  for (const opener of openers) {
    trackEvent({
      category: 'email',
      action: 'email_opened',
      actorEmail: opener.email,
      metadata: {
        provider: 'sarbacane',
        campaignId,
        campaignName: stats.name,
      },
      timestamp: opener.date ? new Date(opener.date) : new Date(),
    });
    created++;
  }

  // Track clickers
  for (const clicker of clickers) {
    trackEvent({
      category: 'email',
      action: 'email_clicked',
      actorEmail: clicker.email,
      metadata: {
        provider: 'sarbacane',
        campaignId,
        campaignName: stats.name,
        linkClicked: clicker.url,
      },
      timestamp: clicker.date ? new Date(clicker.date) : new Date(),
    });
    created++;
  }

  console.log(`[Sarbacane] Synced ${created} events for campaign ${campaignId}`);
  return { synced: created, stats };
}
