import express from 'express';
import Persona from '../models/Persona.js';
import Automation from '../models/Automation.js';
import { authenticateToken, requireRole, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// ==================== LIST & FILTER ====================

// GET all personas
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { active, targetRole, search } = req.query;
    const filter = {};

    if (active !== undefined) filter.active = active === 'true';
    if (targetRole) filter.targetRole = targetRole;

    let query = Persona.find(filter);

    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query = query.or([
        { name: regex },
        { description: regex },
        { personaField: regex },
      ]);
    }

    const personas = await query.sort({ createdAt: -1 });
    res.json(personas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== SINGLE PERSONA CRUD ====================

// GET persona by ID
router.get('/:id', async (req, res) => {
  try {
    const persona = await Persona.findById(req.params.id);
    if (!persona) return res.status(404).json({ error: 'Persona not found' });
    res.json(persona);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create persona
router.post('/', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const persona = new Persona({
      ...req.body,
      createdBy: req.user._id,
    });
    await persona.save();
    res.status(201).json(persona);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update persona
router.put('/:id', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const persona = await Persona.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!persona) return res.status(404).json({ error: 'Persona not found' });
    res.json(persona);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE persona
router.delete('/:id', authenticateToken, requireRole('admin', 'director'), async (req, res) => {
  try {
    const persona = await Persona.findByIdAndDelete(req.params.id);
    if (!persona) return res.status(404).json({ error: 'Persona not found' });
    res.json({ message: 'Persona deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== GENERATE AUTOMATION ====================

// POST generate automation from persona sequences
router.post('/:id/generate-automation', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const persona = await Persona.findById(req.params.id);
    if (!persona) return res.status(404).json({ error: 'Persona not found' });

    if (!persona.sequences || persona.sequences.length === 0) {
      return res.status(400).json({ error: 'Persona has no sequences to generate automation from' });
    }

    // Build automation actions from persona sequences
    const actions = [];
    let order = 0;

    for (const step of persona.sequences) {
      // Insert wait action if there is a delay
      if (step.delayDays > 0) {
        actions.push({
          type: 'wait',
          name: `Attendre ${step.delayDays} jour(s)`,
          order: order++,
          enabled: true,
          delay: step.delayDays * 24 * 60, // convert days to minutes
          config: { days: step.delayDays },
        });
      }

      // Map persona actionType to automation action type
      // Only include steps that have an actionType recognized by the Automation model
      const automationActionTypes = ['send_email', 'send_whatsapp', 'send_sms', 'update_status', 'add_tag', 'notify_team', 'webhook'];
      const actionType = automationActionTypes.includes(step.actionType) ? step.actionType : null;

      if (actionType) {
        actions.push({
          type: actionType,
          name: step.action,
          order: order++,
          enabled: step.automatable,
          delay: 0,
          config: {
            templateId: step.templateId || null,
            notes: step.notes || null,
            sourceDay: step.day,
          },
        });
      }
    }

    // Create the Automation document
    const automation = new Automation({
      name: `[Persona] ${persona.name}`,
      description: `Automation generee depuis le persona "${persona.name}"`,
      trigger: {
        type: 'status_change',
        config: { toStatus: 'lead' },
      },
      actions,
      entityType: 'candidate',
      status: 'draft',
      createdBy: req.user._id,
    });

    await automation.save();

    // Link automation to persona
    persona.automationId = automation._id;
    await persona.save();

    res.status(201).json(automation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
