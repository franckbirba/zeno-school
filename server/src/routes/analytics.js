import { Router } from 'express';
import IntegrationConfig from '../models/IntegrationConfig.js';

const router = Router();

// ── Middleware: check GA4 is fully configured before calling the service ──────

async function requireGA4(req, res, next) {
  try {
    const integration = await IntegrationConfig.findOne({ key: 'ga4', active: true });
    if (!integration?.config?.serviceAccountKey) {
      return res.status(503).json({
        error: 'GA4 non configure. Ajoutez le Service Account Key dans Settings > Integrations > Google Analytics.',
        notConfigured: true,
      });
    }
    next();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}

// ── GA4 routes ───────────────────────────────────────────────────────────────

router.get('/ga4/test', requireGA4, async (req, res) => {
  try {
    const { testConnection } = await import('../services/ga4Service.js');
    const result = await testConnection();
    res.json({ success: true, ...result });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

router.get('/ga4/overview', requireGA4, async (req, res) => {
  try {
    const { start, end } = req.query;
    if (!start || !end) {
      return res.status(400).json({ error: 'start and end query params required' });
    }
    const { getOverviewStats } = await import('../services/ga4Service.js');
    const data = await getOverviewStats(start, end);
    res.json(data);
  } catch (error) {
    console.error('[Analytics] GA4 overview error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.get('/ga4/traffic', requireGA4, async (req, res) => {
  try {
    const { start, end } = req.query;
    if (!start || !end) {
      return res.status(400).json({ error: 'start and end query params required' });
    }
    const { getTrafficSources } = await import('../services/ga4Service.js');
    const data = await getTrafficSources(start, end);
    res.json({ sources: data });
  } catch (error) {
    console.error('[Analytics] GA4 traffic error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.get('/ga4/pages', requireGA4, async (req, res) => {
  try {
    const { start, end } = req.query;
    if (!start || !end) {
      return res.status(400).json({ error: 'start and end query params required' });
    }
    const { getLandingPages } = await import('../services/ga4Service.js');
    const data = await getLandingPages(start, end);
    res.json({ pages: data });
  } catch (error) {
    console.error('[Analytics] GA4 pages error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.get('/ga4/events', requireGA4, async (req, res) => {
  try {
    const { start, end } = req.query;
    if (!start || !end) {
      return res.status(400).json({ error: 'start and end query params required' });
    }
    const { getKeyEvents } = await import('../services/ga4Service.js');
    const data = await getKeyEvents(start, end);
    res.json({ events: data });
  } catch (error) {
    console.error('[Analytics] GA4 events error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.get('/ga4/journey', requireGA4, async (req, res) => {
  try {
    const { start, end } = req.query;
    if (!start || !end) {
      return res.status(400).json({ error: 'start and end query params required' });
    }
    const { getFunnel } = await import('../services/ga4Service.js');
    const data = await getFunnel(start, end);
    res.json({ funnel: data });
  } catch (error) {
    console.error('[Analytics] GA4 journey error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
