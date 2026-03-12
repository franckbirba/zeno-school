import express from 'express';
import { authenticateToken, optionalAuth, requireRole } from '../middleware/auth.js';
import {
  trackBatch,
  getCandidateEvents,
  getSessionTimeline,
  getFunnelStats,
  getEmailStats,
  getWhatsAppStats,
  getDashboardStats,
  aggregateDailySummary,
} from '../services/trackingService.js';

const router = express.Router();

// POST /api/tracking/events — batch events from frontend (optionalAuth for anonymous tracking)
router.post('/events', optionalAuth, async (req, res) => {
  try {
    const { events } = req.body;
    if (!Array.isArray(events) || events.length === 0) {
      return res.status(400).json({ error: 'events array is required' });
    }

    // Cap batch size to prevent abuse
    const batch = events.slice(0, 100);

    await trackBatch(batch, {
      actorId: req.user?.id,
      actorType: req.user?.role === 'candidate' ? 'candidate' : req.user?.role ? 'staff' : 'anonymous',
      actorEmail: req.user?.email,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    });

    res.json({ received: batch.length });
  } catch (error) {
    console.error('[Tracking] Error receiving events:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/tracking/candidate/:id — candidate timeline
router.get('/candidate/:id', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { category, limit, offset } = req.query;
    const result = await getCandidateEvents(req.params.id, {
      category,
      limit: parseInt(limit) || 100,
      offset: parseInt(offset) || 0,
    });
    res.json(result);
  } catch (error) {
    console.error('[Tracking] Error fetching candidate events:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/tracking/sessions/:sessionId — session timeline
router.get('/sessions/:sessionId', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const events = await getSessionTimeline(req.params.sessionId);
    res.json(events);
  } catch (error) {
    console.error('[Tracking] Error fetching session timeline:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/tracking/funnel — global funnel stats
router.get('/funnel', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const funnel = await getFunnelStats({ startDate, endDate });
    res.json(funnel);
  } catch (error) {
    console.error('[Tracking] Error computing funnel:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/tracking/campaigns/:id/funnel — campaign-specific funnel
router.get('/campaigns/:id/funnel', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const funnel = await getFunnelStats({ campaignId: req.params.id, startDate, endDate });
    res.json(funnel);
  } catch (error) {
    console.error('[Tracking] Error computing campaign funnel:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/tracking/dashboard — aggregated KPIs
router.get('/dashboard', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const stats = await getDashboardStats({ startDate, endDate });
    res.json(stats);
  } catch (error) {
    console.error('[Tracking] Error computing dashboard stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/tracking/email-stats — email stats (Sarbacane + Resend)
router.get('/email-stats', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { startDate, endDate, provider } = req.query;
    const stats = await getEmailStats({ startDate, endDate, provider });
    res.json(stats);
  } catch (error) {
    console.error('[Tracking] Error computing email stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/tracking/whatsapp-stats — WhatsApp stats
router.get('/whatsapp-stats', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const stats = await getWhatsAppStats({ startDate, endDate });
    res.json(stats);
  } catch (error) {
    console.error('[Tracking] Error computing WhatsApp stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/tracking/aggregate — trigger daily aggregation (admin only)
router.post('/aggregate', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { date } = req.body;
    const targetDate = date ? new Date(date) : new Date();
    const count = await aggregateDailySummary(targetDate);
    res.json({ aggregated: count, date: targetDate.toISOString().slice(0, 10) });
  } catch (error) {
    console.error('[Tracking] Error aggregating:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
