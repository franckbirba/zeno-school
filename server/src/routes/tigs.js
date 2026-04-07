import express from 'express';
import PedagogicalRecord from '../models/PedagogicalRecord.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();

// All TIG routes require authentication and staff roles
router.use(authenticateToken);
router.use(requireRole('admin', 'director', 'pedagogy', 'staff'));
router.use(requirePageAccess('grades'));

/**
 * List all TIG records across students
 * GET /api/tigs
 */
router.get('/', async (req, res) => {
  // #swagger.tags = ['TIGs']
  // #swagger.summary = 'List all TIG records'
  // #swagger.description = 'Returns TIG entries from all students pedagogical records'
  try {
    const { status, studentId } = req.query;

    const filter = { 'tig.0': { $exists: true } };
    if (studentId) {
      filter.studentId = studentId;
    }

    const records = await PedagogicalRecord.find(filter)
      .populate('studentId', 'firstName lastName email promotionId')
      .lean();

    // Flatten TIG entries with student info
    let tigs = [];
    for (const record of records) {
      for (const tig of record.tig) {
        tigs.push({
          _id: tig._id,
          studentId: record.studentId,
          recordId: record._id,
          ...tig,
        });
      }
    }

    // Filter by status if provided
    if (status) {
      tigs = tigs.filter(t => t.status === status);
    }

    // Sort by creation date descending
    tigs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({
      success: true,
      count: tigs.length,
      tigs,
    });
  } catch (error) {
    console.error('[TIGs] List error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des TIGs' });
  }
});

/**
 * Get a single TIG record
 * GET /api/tigs/:id
 */
router.get('/:id', async (req, res) => {
  // #swagger.tags = ['TIGs']
  // #swagger.summary = 'Get a single TIG record'
  try {
    const { id } = req.params;

    const record = await PedagogicalRecord.findOne({ 'tig._id': id })
      .populate('studentId', 'firstName lastName email promotionId')
      .lean();

    if (!record) {
      return res.status(404).json({ error: 'TIG non trouvé' });
    }

    const tig = record.tig.find(t => t._id.toString() === id);
    if (!tig) {
      return res.status(404).json({ error: 'TIG non trouvé' });
    }

    res.json({
      success: true,
      tig: {
        _id: tig._id,
        studentId: record.studentId,
        recordId: record._id,
        ...tig,
      },
    });
  } catch (error) {
    console.error('[TIGs] Get error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du TIG' });
  }
});

/**
 * Create a TIG record
 * POST /api/tigs
 */
router.post('/', async (req, res) => {
  // #swagger.tags = ['TIGs']
  // #swagger.summary = 'Create a TIG record'
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        studentId: { type: "string" },
        reason: { type: "string" },
        sanctionId: { type: "string" },
        hoursRequired: { type: "number" },
        tigType: { type: "string" },
        assignedBy: { type: "string" },
        assignedById: { type: "string" },
        startDate: { type: "string", format: "date-time" },
        deadline: { type: "string", format: "date-time" },
        notes: { type: "string" }
      },
      required: ["studentId", "reason", "hoursRequired", "assignedBy"]
    }}}
  } */
  try {
    const { studentId, reason, sanctionId, hoursRequired, tigType, assignedBy, assignedById, startDate, deadline, notes } = req.body;

    if (!studentId || !reason || !hoursRequired || !assignedBy) {
      return res.status(400).json({ error: 'studentId, reason, hoursRequired et assignedBy sont requis' });
    }

    let record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      record = new PedagogicalRecord({ studentId });
    }

    const tigEntry = {
      reason,
      sanctionId,
      hoursRequired,
      hoursCompleted: 0,
      status: 'assigned',
      tigType,
      assignedBy,
      assignedById,
      startDate,
      deadline,
      activities: [],
      notes,
    };

    record.tig.push(tigEntry);
    record.lastUpdatedBy = req.user?.email || assignedBy;
    await record.save();

    const created = record.tig[record.tig.length - 1];

    res.status(201).json({
      success: true,
      tig: created,
    });
  } catch (error) {
    console.error('[TIGs] Create error:', error);
    res.status(500).json({ error: 'Erreur lors de la création du TIG' });
  }
});

/**
 * Update a TIG record
 * PUT /api/tigs/:id
 */
router.put('/:id', async (req, res) => {
  // #swagger.tags = ['TIGs']
  // #swagger.summary = 'Update a TIG record'
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        reason: { type: "string" },
        hoursRequired: { type: "number" },
        hoursCompleted: { type: "number" },
        status: { type: "string", enum: ["assigned", "in_progress", "completed", "cancelled"] },
        tigType: { type: "string" },
        startDate: { type: "string", format: "date-time" },
        deadline: { type: "string", format: "date-time" },
        notes: { type: "string" },
        activities: { type: "array" }
      }
    }}}
  } */
  try {
    const { id } = req.params;

    const record = await PedagogicalRecord.findOne({ 'tig._id': id });
    if (!record) {
      return res.status(404).json({ error: 'TIG non trouvé' });
    }

    const tig = record.tig.id(id);
    if (!tig) {
      return res.status(404).json({ error: 'TIG non trouvé' });
    }

    const allowedFields = ['reason', 'hoursRequired', 'hoursCompleted', 'status', 'tigType', 'startDate', 'deadline', 'notes', 'activities'];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        tig[field] = req.body[field];
      }
    }

    // Auto-set completedAt when status changes to completed
    if (req.body.status === 'completed' && !tig.completedAt) {
      tig.completedAt = new Date();
    }

    record.lastUpdatedBy = req.user?.email || 'system';
    await record.save();

    res.json({
      success: true,
      tig,
    });
  } catch (error) {
    console.error('[TIGs] Update error:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour du TIG' });
  }
});

/**
 * Delete a TIG record
 * DELETE /api/tigs/:id
 */
router.delete('/:id', async (req, res) => {
  // #swagger.tags = ['TIGs']
  // #swagger.summary = 'Delete a TIG record'
  try {
    const { id } = req.params;

    const record = await PedagogicalRecord.findOne({ 'tig._id': id });
    if (!record) {
      return res.status(404).json({ error: 'TIG non trouvé' });
    }

    record.tig.pull({ _id: id });
    record.lastUpdatedBy = req.user?.email || 'system';
    await record.save();

    res.json({
      success: true,
      message: 'TIG supprimé avec succès',
    });
  } catch (error) {
    console.error('[TIGs] Delete error:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression du TIG' });
  }
});

export default router;
