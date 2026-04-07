import { syncCampaignStats, getCampaigns } from '../services/sarbacaneService.js';

/**
 * Sarbacane daily sync job
 * Pulls campaign stats from Sarbacane API and creates TrackingEvents
 *
 * Usage with node-cron:
 *   import cron from 'node-cron';
 *   import { runSarbacaneSync } from './jobs/sarbacaneSync.js';
 *   cron.schedule('0 2 * * *', runSarbacaneSync); // daily at 2 AM
 *
 * Or run manually:
 *   POST /api/sarbacane/sync
 */
export async function runSarbacaneSync() {
  console.log('[SarbacaneSync] Starting daily sync...');

  try {
    // Get campaigns from the last 30 days
    const endDate = new Date();
    const startDate = new Date(Date.now() - 30 * 86400000);

    const campaigns = await getCampaigns({
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    });

    if (!campaigns || campaigns.length === 0) {
      console.log('[SarbacaneSync] No campaigns found in date range');
      return { synced: 0 };
    }

    let synced = 0;
    let errors = 0;

    for (const campaign of campaigns) {
      try {
        await syncCampaignStats(campaign.id || campaign._id);
        synced++;
      } catch (error) {
        errors++;
        console.error(`[SarbacaneSync] Error syncing campaign ${campaign.id}:`, error.message);
      }
    }

    console.log(`[SarbacaneSync] Done. Synced: ${synced}, Errors: ${errors}`);
    return { synced, errors, total: campaigns.length };
  } catch (error) {
    console.error('[SarbacaneSync] Fatal error:', error);
    throw error;
  }
}
