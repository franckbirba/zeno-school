import express from 'express';
import Form from '../models/Form.js';
import FormResponse from '../models/FormResponse.js';
import { authenticateToken, requireRole, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// GET all forms (public can view active forms, staff can view all)
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { context, targetRole, active, search } = req.query;

    const filter = {};

    // Non-authenticated users can only see active forms
    if (!req.user) {
      filter.active = true;
    } else {
      // Authenticated users can filter by active status
      if (active !== undefined) filter.active = active === 'true';
    }

    if (context) filter.context = context;
    if (targetRole) filter.targetRole = targetRole;

    let query = Form.find(filter);

    if (search) {
      query = query.or([
        { title: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
      ]);
    }

    const forms = await query.sort({ order: 1, createdAt: -1 });
    res.json(forms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET form by ID (public for active forms)
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) {
      return res.status(404).json({ error: 'Form not found' });
    }
    res.json(form);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create form (admin/staff only)
router.post('/', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const form = new Form(req.body);
    await form.save();
    res.status(201).json(form);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update form (admin/staff only)
router.put('/:id', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const form = await Form.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!form) {
      return res.status(404).json({ error: 'Form not found' });
    }

    res.json(form);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE form (admin only)
router.delete('/:id', authenticateToken, requireRole('admin', 'director'), async (req, res) => {
  try {
    const form = await Form.findByIdAndDelete(req.params.id);

    if (!form) {
      return res.status(404).json({ error: 'Form not found' });
    }

    res.json({ message: 'Form deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH toggle form active status (admin/staff only)
router.patch('/:id/toggle', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) {
      return res.status(404).json({ error: 'Form not found' });
    }

    form.active = !form.active;
    await form.save();

    res.json(form);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET forms by context
router.get('/context/:context', async (req, res) => {
  try {
    const forms = await Form.find({
      context: req.params.context,
      active: true,
    }).sort({ order: 1 });

    res.json(forms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET forms by role
router.get('/role/:role', async (req, res) => {
  try {
    const forms = await Form.find({
      $or: [
        { targetRole: req.params.role },
        { targetRole: 'all' },
      ],
      active: true,
    }).sort({ order: 1 });

    res.json(forms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET form statistics
router.get('/:id/stats', async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) {
      return res.status(404).json({ error: 'Form not found' });
    }

    // Count responses
    const totalResponses = await FormResponse.countDocuments({ formId: req.params.id });

    // Calculate completion rate (if applicable)
    // This would require knowing total invited users

    res.json({
      formId: req.params.id,
      totalResponses,
      stats: form.stats,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
