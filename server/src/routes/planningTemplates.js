import express from 'express';
import PlanningTemplate from '../models/PlanningTemplate.js';
import { authenticateToken, requireRole, requireRight, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateToken);
router.use(requirePageAccess('planning-templates'));

// GET /api/planning-templates - Get all planning templates
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { isActive } = req.query;

    const filter = {};
    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }

    const templates = await PlanningTemplate.find(filter)
      .sort({ isDefault: -1, name: 1 })
      .populate('createdBy', 'firstName lastName email')
      .populate('updatedBy', 'firstName lastName email');

    res.json(templates);
  } catch (error) {
    console.error('Error fetching planning templates:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/planning-templates/:id - Get a single planning template
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const template = await PlanningTemplate.findById(req.params.id)
      .populate('createdBy', 'firstName lastName email')
      .populate('updatedBy', 'firstName lastName email');

    if (!template) {
      return res.status(404).json({ error: 'Planning template not found' });
    }

    res.json(template);
  } catch (error) {
    console.error('Error fetching planning template:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/planning-templates - Create a new planning template
router.post('/', authenticateToken, requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        description: { type: "string" },
        icon: { type: "string" },
        color: { type: "string" },
        duration: { type: "string" },
        durationValue: { type: "number" },
        durationUnit: { type: "string", enum: ["days","weeks","months"] },
        categories: { type: "array", items: { type: "object", properties: {
          id: { type: "string" },
          label: { type: "string" },
          color: { type: "string" },
          tasks: { type: "array", items: { type: "object", properties: {
            id: { type: "string" },
            label: { type: "string" },
            description: { type: "string" },
            offset: { type: "number" },
            duration: { type: "number" },
            lead: { type: "string" },
            dependencies: { type: "array", items: { type: "string" } },
            tags: { type: "array", items: { type: "string" } }
          }}}
        }}},
        isActive: { type: "boolean" },
        isDefault: { type: "boolean" }
      },
      required: ["name"]
    }}}
  } */
  try {
    const templateData = {
      ...req.body,
      createdBy: req.user.id,
    };

    const template = new PlanningTemplate(templateData);
    await template.save();

    const populated = await PlanningTemplate.findById(template._id)
      .populate('createdBy', 'firstName lastName email');

    res.status(201).json(populated);
  } catch (error) {
    console.error('Error creating planning template:', error);
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/planning-templates/:id - Update a planning template
router.put('/:id', authenticateToken, requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        description: { type: "string" },
        icon: { type: "string" },
        color: { type: "string" },
        duration: { type: "string" },
        durationValue: { type: "number" },
        durationUnit: { type: "string", enum: ["days","weeks","months"] },
        categories: { type: "array", items: { type: "object" } },
        isActive: { type: "boolean" },
        isDefault: { type: "boolean" }
      }
    }}}
  } */
  try {
    const template = await PlanningTemplate.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ error: 'Planning template not found' });
    }

    const updateData = {
      ...req.body,
      updatedBy: req.user.id,
    };

    Object.assign(template, updateData);
    await template.save();

    const populated = await PlanningTemplate.findById(template._id)
      .populate('createdBy', 'firstName lastName email')
      .populate('updatedBy', 'firstName lastName email');

    res.json(populated);
  } catch (error) {
    console.error('Error updating planning template:', error);
    res.status(400).json({ error: error.message });
  }
});

// DELETE /api/planning-templates/:id - Delete a planning template
router.delete('/:id', authenticateToken, requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  try {
    const template = await PlanningTemplate.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ error: 'Planning template not found' });
    }

    // Don't allow deleting default templates
    if (template.isDefault) {
      return res.status(403).json({ error: 'Cannot delete default template' });
    }

    await template.deleteOne();
    res.json({ success: true, message: 'Planning template deleted successfully' });
  } catch (error) {
    console.error('Error deleting planning template:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/planning-templates/:id/duplicate - Duplicate a template
router.post('/:id/duplicate', authenticateToken, requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  try {
    const original = await PlanningTemplate.findById(req.params.id);
    if (!original) {
      return res.status(404).json({ error: 'Planning template not found' });
    }

    const duplicateData = original.toObject();
    delete duplicateData._id;
    delete duplicateData.createdAt;
    delete duplicateData.updatedAt;
    delete duplicateData.usageCount;

    duplicateData.name = `${original.name} (copie)`;
    duplicateData.isDefault = false;
    duplicateData.createdBy = req.user.id;

    const duplicate = new PlanningTemplate(duplicateData);
    await duplicate.save();

    const populated = await PlanningTemplate.findById(duplicate._id)
      .populate('createdBy', 'firstName lastName email');

    res.status(201).json(populated);
  } catch (error) {
    console.error('Error duplicating planning template:', error);
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/planning-templates/:id/increment-usage - Increment usage counter
router.put('/:id/increment-usage', authenticateToken, async (req, res) => {
  try {
    const template = await PlanningTemplate.findByIdAndUpdate(
      req.params.id,
      { $inc: { usageCount: 1 } },
      { new: true }
    );

    if (!template) {
      return res.status(404).json({ error: 'Planning template not found' });
    }

    res.json(template);
  } catch (error) {
    console.error('Error incrementing usage count:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
