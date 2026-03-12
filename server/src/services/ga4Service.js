import IntegrationConfig from '../models/IntegrationConfig.js';
import { trackBatch } from './trackingService.js';

/**
 * GA4 Data API Service
 *
 * Pulls analytics data from Google Analytics 4 using the Data API.
 * Requires a Google Cloud service account with GA4 Reporting API access.
 *
 * IntegrationConfig { key: 'ga4' } should contain:
 * - propertyId: GA4 property ID (e.g., '123456789')
 * - serviceAccountKey: JSON string of the service account key
 *
 * Dependencies: npm install @google-analytics/data
 */

async function getConfig() {
  const integration = await IntegrationConfig.findOne({ key: 'ga4', active: true });
  if (!integration) throw new Error('GA4 integration not configured');
  return integration.config;
}

async function getClient() {
  const config = await getConfig();

  // Dynamic import to avoid requiring the package if not used
  const { BetaAnalyticsDataClient } = await import('@google-analytics/data');

  const credentials = typeof config.serviceAccountKey === 'string'
    ? JSON.parse(config.serviceAccountKey)
    : config.serviceAccountKey;

  return {
    client: new BetaAnalyticsDataClient({ credentials }),
    propertyId: config.propertyId,
  };
}

/**
 * Test the GA4 connection
 */
export async function testConnection() {
  const { client, propertyId } = await getClient();

  const [response] = await client.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate: '1daysAgo', endDate: 'today' }],
    metrics: [{ name: 'activeUsers' }],
  });

  return {
    connected: true,
    activeUsers: response.rows?.[0]?.metricValues?.[0]?.value || 0,
  };
}

/**
 * Get traffic sources for a date range
 */
export async function getTrafficSources(startDate, endDate) {
  const { client, propertyId } = await getClient();

  const [response] = await client.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate, endDate }],
    dimensions: [
      { name: 'sessionSource' },
      { name: 'sessionMedium' },
      { name: 'sessionCampaignName' },
    ],
    metrics: [
      { name: 'sessions' },
      { name: 'totalUsers' },
      { name: 'newUsers' },
      { name: 'bounceRate' },
    ],
    orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
    limit: 50,
  });

  return (response.rows || []).map(row => ({
    source: row.dimensionValues[0]?.value,
    medium: row.dimensionValues[1]?.value,
    campaign: row.dimensionValues[2]?.value,
    sessions: parseInt(row.metricValues[0]?.value || 0),
    users: parseInt(row.metricValues[1]?.value || 0),
    newUsers: parseInt(row.metricValues[2]?.value || 0),
    bounceRate: parseFloat(row.metricValues[3]?.value || 0),
  }));
}

/**
 * Get top landing pages
 */
export async function getLandingPages(startDate, endDate) {
  const { client, propertyId } = await getClient();

  const [response] = await client.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate, endDate }],
    dimensions: [{ name: 'landingPage' }],
    metrics: [
      { name: 'sessions' },
      { name: 'totalUsers' },
      { name: 'averageSessionDuration' },
      { name: 'bounceRate' },
    ],
    orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
    limit: 20,
  });

  return (response.rows || []).map(row => ({
    page: row.dimensionValues[0]?.value,
    sessions: parseInt(row.metricValues[0]?.value || 0),
    users: parseInt(row.metricValues[1]?.value || 0),
    avgDuration: parseFloat(row.metricValues[2]?.value || 0),
    bounceRate: parseFloat(row.metricValues[3]?.value || 0),
  }));
}

/**
 * Get user journey: pages visited before a conversion event
 * @param {string} conversionEvent - e.g. 'form_submit', 'candidater_click'
 */
export async function getUserJourney(startDate, endDate, conversionEvent = 'form_submit') {
  const { client, propertyId } = await getClient();

  const [response] = await client.runReport({
    property: `properties/${propertyId}`,
    dateRanges: [{ startDate, endDate }],
    dimensions: [
      { name: 'pagePath' },
      { name: 'eventName' },
    ],
    metrics: [
      { name: 'eventCount' },
      { name: 'totalUsers' },
    ],
    dimensionFilter: {
      filter: {
        fieldName: 'eventName',
        stringFilter: { value: conversionEvent },
      },
    },
    orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }],
    limit: 30,
  });

  return (response.rows || []).map(row => ({
    page: row.dimensionValues[0]?.value,
    event: row.dimensionValues[1]?.value,
    count: parseInt(row.metricValues[0]?.value || 0),
    users: parseInt(row.metricValues[1]?.value || 0),
  }));
}

/**
 * Pull daily GA4 stats and create TrackingEvents
 * Intended to run daily via cron
 */
export async function syncDailyStats(date) {
  const dateStr = date || new Date(Date.now() - 86400000).toISOString().split('T')[0]; // yesterday

  console.log(`[GA4] Syncing stats for ${dateStr}...`);

  try {
    const [sources, pages] = await Promise.all([
      getTrafficSources(dateStr, dateStr),
      getLandingPages(dateStr, dateStr),
    ]);

    const events = [];

    // Track traffic sources
    for (const src of sources) {
      events.push({
        category: 'ga4',
        action: 'traffic_source',
        actorType: 'anonymous',
        metadata: {
          source: src.source,
          medium: src.medium,
          campaign: src.campaign,
          sessions: src.sessions,
          users: src.users,
          newUsers: src.newUsers,
          bounceRate: src.bounceRate,
        },
        timestamp: new Date(dateStr),
      });
    }

    // Track top landing pages
    for (const page of pages) {
      events.push({
        category: 'ga4',
        action: 'landing_page',
        actorType: 'anonymous',
        metadata: {
          page: page.page,
          sessions: page.sessions,
          users: page.users,
          avgDuration: page.avgDuration,
          bounceRate: page.bounceRate,
        },
        timestamp: new Date(dateStr),
      });
    }

    if (events.length > 0) {
      await trackBatch(events);
    }

    console.log(`[GA4] Synced ${events.length} events for ${dateStr}`);
    return { date: dateStr, events: events.length };
  } catch (error) {
    console.error('[GA4] Sync error:', error.message);
    throw error;
  }
}
