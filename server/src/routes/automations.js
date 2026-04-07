import express from 'express';
import Automation from '../models/Automation.js';
import AutomationExecution from '../models/AutomationExecution.js';
import Candidate from '../models/Candidate.js';
import Student from '../models/Student.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { executeAutomation } from '../services/automationExecutor.js';

const router = express.Router();
router.use(authenticateToken);

// GET all automations (paginated, filterable)
router.get('/', async (req, res) => {
  try {
    const { status, entityType, triggerType, campaignId, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (entityType) filter.entityType = entityType;
    if (triggerType) filter['trigger.type'] = triggerType;
    if (campaignId) filter.campaignId = campaignId;

    const pag = getPagination(req.query);

    const countFilter = { ...filter };

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [
        { name: regex },
        { description: regex },
        { tags: regex },
      ];
      countFilter.$or = filter.$or;
    }

    const [automations, total] = await Promise.all([
      Automation.find(filter)
        .populate('campaignId', 'name')
        .populate('createdBy', 'firstName lastName email')
        .populate('teamId', 'label slug')
        .sort({ createdAt: -1 })
        .skip(pag.skip)
        .limit(pag.limit)
        .lean(),
      Automation.countDocuments(countFilter),
    ]);

    res.json(paginatedResponse(automations, total, pag));
  } catch (error) {
    console.error('[Automations] Error fetching automations:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET automation by ID
router.get('/:id', async (req, res) => {
  try {
    const automation = await Automation.findById(req.params.id)
      .populate('campaignId', 'name')
      .populate('createdBy', 'firstName lastName email')
      .populate('teamId', 'label slug')
      .lean();

    if (!automation) {
      return res.status(404).json({ error: 'Automation not found' });
    }

    res.json(automation);
  } catch (error) {
    console.error('[Automations] Error fetching automation:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET automation stats
router.get('/:id/stats', async (req, res) => {
  try {
    const automation = await Automation.findById(req.params.id).lean();
    if (!automation) {
      return res.status(404).json({ error: 'Automation not found' });
    }

    // Get recent execution stats
    const [recentExecutions, statusCounts] = await Promise.all([
      AutomationExecution.find({ automationId: automation._id })
        .sort({ createdAt: -1 })
        .limit(10)
        .select('status startedAt completedAt actionResults')
        .lean(),
      AutomationExecution.aggregate([
        { $match: { automationId: automation._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    const statusMap = {};
    for (const s of statusCounts) {
      statusMap[s._id] = s.count;
    }

    res.json({
      automationId: automation._id,
      stats: automation.stats,
      executionsByStatus: statusMap,
      recentExecutions,
    });
  } catch (error) {
    console.error('[Automations] Error fetching stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET automation execution history (paginated)
router.get('/:id/executions', async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { automationId: req.params.id };
    if (status) filter.status = status;

    const pag = getPagination(req.query);

    const [executions, total] = await Promise.all([
      AutomationExecution.find(filter)
        .sort({ createdAt: -1 })
        .skip(pag.skip)
        .limit(pag.limit)
        .lean(),
      AutomationExecution.countDocuments(filter),
    ]);

    res.json(paginatedResponse(executions, total, pag));
  } catch (error) {
    console.error('[Automations] Error fetching executions:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST create automation
router.post('/', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        description: { type: "string" },
        status: { type: "string" },
        trigger: { type: "object" },
        actions: { type: "array", items: { type: "object" } },
        entityType: { type: "string" },
        campaignId: { type: "string" },
        tags: { type: "array", items: { type: "string" } }
      }
    }}}
  } */
  try {
    const automation = new Automation({
      ...req.body,
      createdBy: req.user.id,
    });
    await automation.save();
    res.status(201).json(automation);
  } catch (error) {
    console.error('[Automations] Error creating automation:', error);
    res.status(400).json({ error: error.message });
  }
});

// PUT update automation
router.put('/:id', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        description: { type: "string" },
        trigger: { type: "object" },
        actions: { type: "array", items: { type: "object" } },
        entityType: { type: "string" },
        campaignId: { type: "string" },
        tags: { type: "array", items: { type: "string" } }
      }
    }}}
  } */
  try {
    // Prevent updating stats directly
    const { stats, ...updateData } = req.body;

    const automation = await Automation.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!automation) {
      return res.status(404).json({ error: 'Automation not found' });
    }

    res.json(automation);
  } catch (error) {
    console.error('[Automations] Error updating automation:', error);
    res.status(400).json({ error: error.message });
  }
});

// PATCH change automation status (activate/pause/archive)
router.patch('/:id/status', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        status: { type: "string", enum: ["draft", "active", "paused", "archived"] }
      }
    }}}
  } */
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: 'status is required' });
    }

    const automation = await Automation.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!automation) {
      return res.status(404).json({ error: 'Automation not found' });
    }

    res.json(automation);
  } catch (error) {
    console.error('[Automations] Error updating automation status:', error);
    res.status(400).json({ error: error.message });
  }
});

// POST test automation with a sample entity
router.post('/:id/test', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        entityId: { type: "string", description: "ID of the entity to test with" }
      }
    }}}
  } */
  try {
    const automation = await Automation.findById(req.params.id);
    if (!automation) {
      return res.status(404).json({ error: 'Automation not found' });
    }

    const { entityId } = req.body;
    if (!entityId) {
      return res.status(400).json({ error: 'entityId is required for testing' });
    }

    // Load the entity
    let entity;
    const entityType = automation.entityType || 'candidate';
    if (entityType === 'student') {
      entity = await Student.findById(entityId);
    } else {
      entity = await Candidate.findById(entityId);
    }

    if (!entity) {
      return res.status(404).json({ error: `${entityType} not found with ID: ${entityId}` });
    }

    // Execute the automation
    const execution = await executeAutomation(
      automation,
      entity,
      entityType,
      { test: true, triggeredBy: req.user.email }
    );

    res.json({
      success: true,
      message: `Test execution ${execution.status}`,
      execution,
    });
  } catch (error) {
    console.error('[Automations] Error testing automation:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE automation (only draft or archived)
router.delete('/:id', requireRole('admin', 'director'), async (req, res) => {
  try {
    const automation = await Automation.findById(req.params.id);
    if (!automation) {
      return res.status(404).json({ error: 'Automation not found' });
    }

    if (!['draft', 'archived'].includes(automation.status)) {
      return res.status(400).json({
        error: 'Only draft or archived automations can be deleted. Archive it first.',
      });
    }

    await Automation.findByIdAndDelete(req.params.id);

    // Clean up execution history
    await AutomationExecution.deleteMany({ automationId: req.params.id });

    res.json({ message: 'Automation deleted successfully' });
  } catch (error) {
    console.error('[Automations] Error deleting automation:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST duplicate automation (clone a template for a campaign)
router.post('/:id/duplicate', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const source = await Automation.findById(req.params.id);
    if (!source) {
      return res.status(404).json({ error: 'Automation not found' });
    }

    const clone = source.toObject();
    delete clone._id;
    delete clone.__v;
    clone.name = req.body.name || `${source.name} (copie)`;
    clone.status = 'draft';
    clone.campaignId = req.body.campaignId || null;
    clone.stats = { totalExecutions: 0, successfulExecutions: 0, failedExecutions: 0 };
    clone.tags = (clone.tags || []).filter(t => t !== 'template');
    // Reset action _ids so Mongoose generates new ones
    if (clone.actions) {
      clone.actions = clone.actions.map(a => { delete a._id; return a; });
    }

    const automation = await Automation.create(clone);
    res.status(201).json(automation);
  } catch (error) {
    console.error('[Automations] Error duplicating automation:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
