import express from 'express';
import InterviewSession from '../models/InterviewSession.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateToken);
router.use(requirePageAccess('interview-slots'));

/**
 * GET /api/interview-sessions
 * Récupérer toutes les sessions (staff uniquement)
 */
router.get('/', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { isActive, type, year } = req.query;

    const filter = {};
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (type) filter.type = type;
    if (year) filter.year = parseInt(year);

    const sessions = await InterviewSession.find(filter).sort({ createdAt: -1 });

    res.json({
      success: true,
      sessions,
    });
  } catch (error) {
    console.error('[InterviewSessions] Get error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/interview-sessions/:id
 * Récupérer une session par ID
 */
router.get('/:id', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const session = await InterviewSession.findById(req.params.id);

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json({
      success: true,
      session,
    });
  } catch (error) {
    console.error('[InterviewSessions] Get by ID error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/interview-sessions
 * Créer une nouvelle session
 */
router.post('/', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        title: { type: "string" },
        type: { type: "string" },
        defaultDuration: { type: "number" },
        defaultLocation: { type: "string" },
        defaultTimeRange: { type: "object" },
        program: { type: "string" }
      }
    }}}
  } */
  try {
    const { title, type, defaultDuration, defaultLocation, defaultTimeRange, program } = req.body;

    if (!title || !defaultLocation) {
      return res.status(400).json({ error: 'title et defaultLocation sont requis' });
    }

    const session = new InterviewSession({
      title,
      type: type || 'motivation',
      defaultDuration: defaultDuration || 30,
      defaultLocation,
      defaultTimeRange,
      program,
      createdBy: req.user.email || req.user.username,
      year: new Date().getFullYear(),
    });

    await session.save();

    res.status(201).json({
      success: true,
      message: 'Session créée',
      session,
    });
  } catch (error) {
    console.error('[InterviewSessions] Create error:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * PUT /api/interview-sessions/:id
 * Mettre à jour une session
 */
router.put('/:id', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        title: { type: "string" },
        type: { type: "string" },
        defaultDuration: { type: "number" },
        defaultLocation: { type: "string" },
        defaultTimeRange: { type: "object" },
        program: { type: "string" },
        isActive: { type: "boolean" }
      }
    }}}
  } */
  try {
    const { title, type, defaultDuration, defaultLocation, defaultTimeRange, program, isActive } = req.body;

    const session = await InterviewSession.findByIdAndUpdate(
      req.params.id,
      {
        title,
        type,
        defaultDuration,
        defaultLocation,
        defaultTimeRange,
        program,
        isActive,
      },
      { new: true, runValidators: true }
    );

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json({
      success: true,
      message: 'Session mise à jour',
      session,
    });
  } catch (error) {
    console.error('[InterviewSessions] Update error:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * DELETE /api/interview-sessions/:id
 * Supprimer une session (soft delete - marquer comme inactive)
 */
router.delete('/:id', authenticateToken, requireRole('admin', 'director'), async (req, res) => {
  try {
    const session = await InterviewSession.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json({
      success: true,
      message: 'Session désactivée',
      session,
    });
  } catch (error) {
    console.error('[InterviewSessions] Delete error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/interview-sessions/:id/increment-stats
 * Incrémenter les statistiques d'une session
 */
router.post('/:id/increment-stats', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        slotsCreated: { type: "number" },
        slotsBooked: { type: "number" }
      }
    }}}
  } */
  try {
    const { slotsCreated, slotsBooked } = req.body;

    const update = {};
    if (slotsCreated) update.$inc = { totalSlotsCreated: slotsCreated };
    if (slotsBooked) update.$inc = { ...update.$inc, totalSlotsBooked: slotsBooked };

    const session = await InterviewSession.findByIdAndUpdate(
      req.params.id,
      update,
      { new: true }
    );

    if (!session) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json({
      success: true,
      session,
    });
  } catch (error) {
    console.error('[InterviewSessions] Increment stats error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
