import express from 'express';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import IntegrationConfig from '../models/IntegrationConfig.js';

const router = express.Router();
router.use(authenticateToken);
router.use(requireRole('admin', 'director', 'pedagogy', 'staff', 'admissions'));

const METRICOOL_API = 'https://app.metricool.com/api/v2';

/**
 * Helper: get Metricool config from DB
 */
async function getMetricoolConfig() {
  const config = await IntegrationConfig.findOne({ key: 'metricool' });
  if (!config?.configured || !config?.config?.userToken) {
    return null;
  }
  return config.config;
}

/**
 * Helper: call Metricool API
 */
async function metricoolFetch(endpoint, { userToken, userId }, query = {}) {
  const url = new URL(`${METRICOOL_API}${endpoint}`);
  url.searchParams.set('user_token', userToken);
  if (userId) url.searchParams.set('user_id', userId);
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  }

  const response = await fetch(url.toString(), {
    headers: { 'Accept': 'application/json' },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Metricool API ${response.status}: ${text}`);
  }

  return response.json();
}

// GET /api/metricool/test — test connection
router.get('/test', async (req, res) => {
  try {
    const config = await getMetricoolConfig();
    if (!config) {
      return res.status(400).json({ success: false, error: 'Metricool non configure' });
    }

    const data = await metricoolFetch('/profile/brands', config);
    res.json({
      success: true,
      message: `Connexion reussie ! ${Array.isArray(data) ? data.length : 0} marque(s) trouvee(s).`,
      brands: data,
    });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// GET /api/metricool/brands — list connected brands/profiles
router.get('/brands', async (req, res) => {
  try {
    const config = await getMetricoolConfig();
    if (!config) return res.status(400).json({ error: 'Metricool non configure' });

    const data = await metricoolFetch('/profile/brands', config);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/metricool/social-stats — social media stats for all platforms
router.get('/social-stats', async (req, res) => {
  try {
    const config = await getMetricoolConfig();
    if (!config) return res.status(400).json({ error: 'Metricool non configure' });

    const { startDate, endDate, brandId } = req.query;
    const query = {};
    if (startDate) query.init_date = startDate;
    if (endDate) query.end_date = endDate;
    if (brandId) query.brand_id = brandId;

    // Fetch stats for each social network in parallel
    const [instagram, facebook, linkedin, tiktok, twitter] = await Promise.allSettled([
      metricoolFetch('/stats/instagram', config, query),
      metricoolFetch('/stats/facebook', config, query),
      metricoolFetch('/stats/linkedin', config, query),
      metricoolFetch('/stats/tiktok', config, query),
      metricoolFetch('/stats/twitter', config, query),
    ]);

    res.json({
      instagram: instagram.status === 'fulfilled' ? instagram.value : null,
      facebook: facebook.status === 'fulfilled' ? facebook.value : null,
      linkedin: linkedin.status === 'fulfilled' ? linkedin.value : null,
      tiktok: tiktok.status === 'fulfilled' ? tiktok.value : null,
      twitter: twitter.status === 'fulfilled' ? twitter.value : null,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/metricool/seo — SEO/Google Analytics data via Metricool
router.get('/seo', async (req, res) => {
  try {
    const config = await getMetricoolConfig();
    if (!config) return res.status(400).json({ error: 'Metricool non configure' });

    const { startDate, endDate, brandId } = req.query;
    const query = {};
    if (startDate) query.init_date = startDate;
    if (endDate) query.end_date = endDate;
    if (brandId) query.brand_id = brandId;

    const data = await metricoolFetch('/stats/website', config, query);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/metricool/competitors — competitor analysis
router.get('/competitors', async (req, res) => {
  try {
    const config = await getMetricoolConfig();
    if (!config) return res.status(400).json({ error: 'Metricool non configure' });

    const { brandId } = req.query;
    const query = brandId ? { brand_id: brandId } : {};

    const data = await metricoolFetch('/competitors', config, query);
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
