import express from 'express';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import {
  testConnection,
  getCampaigns,
  getCampaignStats,
  syncCampaignStats,
} from '../services/sarbacaneService.js';

const router = express.Router();
router.use(authenticateToken);

// GET /api/sarbacane/campaigns — list recent campaigns
router.get('/campaigns', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { limit, offset } = req.query;
    const campaigns = await getCampaigns({
      limit: parseInt(limit) || 20,
      offset: parseInt(offset) || 0,
    });
    res.json(campaigns);
  } catch (error) {
    console.error('[Sarbacane] Error fetching campaigns:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/sarbacane/campaigns/:id/stats — campaign stats
router.get('/campaigns/:id/stats', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const stats = await getCampaignStats(req.params.id);
    res.json(stats);
  } catch (error) {
    console.error('[Sarbacane] Error fetching campaign stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/sarbacane/sync — force sync stats to TrackingEvent
router.post('/sync', requireRole('admin'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        campaignId: { type: "string" }
      }
    }}}
  } */
  try {
    const { campaignId } = req.body;
    if (!campaignId) {
      return res.status(400).json({ error: 'campaignId is required' });
    }
    const result = await syncCampaignStats(campaignId);
    res.json(result);
  } catch (error) {
    console.error('[Sarbacane] Error syncing stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/sarbacane/test — test connection
router.post('/test', requireRole('admin'), async (req, res) => {
  // #swagger.requestBody = false
  try {
    const result = await testConnection();
    res.json(result);
  } catch (error) {
    console.error('[Sarbacane] Connection test failed:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
