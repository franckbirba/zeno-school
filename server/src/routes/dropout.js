import express from 'express';
import mongoose from 'mongoose';
import DropoutAlert from '../models/DropoutAlert.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';
import { computeDropoutScore, runBatchScoring } from '../services/dropoutScoringService.js';

const router = express.Router();
router.use(authenticateToken);

// ObjectId validation (H1)
router.param('id', (req, res, next, id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: 'Invalid ID format' });
  next();
});
router.param('studentId', (req, res, next, id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ error: 'Invalid student ID format' });
  next();
});

// GET dropout alerts (paginated, filterable)
router.get('/', async (req, res) => {
  /* #swagger.tags = ['Dropout']
     #swagger.summary = 'List dropout alerts' */
  try {
    const { promotionId, level, status, assignedCoach, isLatest } = req.query;
    const filter = {};
    // Type-cast filter values (H2)
    if (promotionId) filter.promotionId = String(promotionId);
    if (level) filter.level = String(level);
    if (status) filter.status = String(status);
    if (assignedCoach) filter.assignedCoach = String(assignedCoach);
    filter.isLatest = isLatest !== 'false'; // default true

    const pag = getPagination(req.query);
    const [items, total] = await Promise.all([
      DropoutAlert.find(filter)
        .populate('studentId', 'firstName lastName matricule email promotionId promoName')
        .populate('assignedCoach', 'firstName lastName')
        .sort({ score: -1 })
        .skip(pag.skip)
        .limit(pag.limit),
      DropoutAlert.countDocuments(filter),
    ]);

    // Summary stats
    const statsFilter = { ...filter };
    delete statsFilter.level;
    const [low, medium, high, critical] = await Promise.all([
      DropoutAlert.countDocuments({ ...statsFilter, level: 'low' }),
      DropoutAlert.countDocuments({ ...statsFilter, level: 'medium' }),
      DropoutAlert.countDocuments({ ...statsFilter, level: 'high' }),
      DropoutAlert.countDocuments({ ...statsFilter, level: 'critical' }),
    ]);

    res.json({
      ...paginatedResponse(items, total, pag),
      stats: { low, medium, high, critical },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET score history for a student (sparkline data)
router.get('/student/:studentId/history', async (req, res) => {
  /* #swagger.tags = ['Dropout']
     #swagger.summary = 'Score history for sparkline' */
  try {
    const history = await DropoutAlert.find({ studentId: req.params.studentId })
      .select('score level computedAt trend')
      .sort({ computedAt: -1 })
      .limit(30);

    res.json(history);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH update alert (assign coach, change status)
router.patch('/:id', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.tags = ['Dropout']
     #swagger.summary = 'Update alert status or assign coach' */
  try {
    const alert = await DropoutAlert.findById(req.params.id);
    if (!alert) return res.status(404).json({ error: 'Alert not found' });

    const { status, assignedCoach } = req.body;
    if (status) alert.status = status;
    if (assignedCoach) alert.assignedCoach = assignedCoach;
    await alert.save();

    res.json(alert);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST log an intervention
router.post('/:id/interventions', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.tags = ['Dropout']
     #swagger.summary = 'Log a coach intervention' */
  try {
    const alert = await DropoutAlert.findById(req.params.id);
    if (!alert) return res.status(404).json({ error: 'Alert not found' });

    // Allowlist — prevent mass assignment (M5)
    const { type: interventionType, notes: interventionNotes, outcome, date } = req.body;
    alert.interventions.push({
      type: interventionType,
      notes: interventionNotes,
      outcome,
      performedBy: req.user ? `${req.user.firstName} ${req.user.lastName}` : 'Unknown',
      date: date || new Date(),
    });
    if (alert.status === 'new') alert.status = 'acknowledged';
    await alert.save();

    res.json(alert);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST compute score for a single student
router.post('/compute/:studentId', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.tags = ['Dropout']
     #swagger.summary = 'Compute dropout score for one student' */
  try {
    const result = await computeDropoutScore(req.params.studentId);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST batch scoring for a promotion (admin)
router.post('/compute-batch', requireRole('admin', 'director'), async (req, res) => {
  /* #swagger.tags = ['Dropout']
     #swagger.summary = 'Run batch scoring for a promotion' */
  try {
    const { promotionId } = req.body;
    if (!promotionId) return res.status(400).json({ error: 'promotionId required' });

    const results = await runBatchScoring(promotionId);
    res.json({
      processed: results.length,
      high: results.filter(r => r.level === 'high').length,
      critical: results.filter(r => r.level === 'critical').length,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
