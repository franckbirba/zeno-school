import express from 'express';
import Form from '../models/Form.js';
import FormResponse from '../models/FormResponse.js';

const router = express.Router();

// GET all forms
router.get('/', async (req, res) => {
  try {
    const { context, targetRole, active, search } = req.query;

    const filter = {};
    if (context) filter.context = context;
    if (targetRole) filter.targetRole = targetRole;
    if (active !== undefined) filter.active = active === 'true';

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

// GET form by ID
router.get('/:id', async (req, res) => {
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

// POST create form
router.post('/', async (req, res) => {
  try {
    const form = new Form(req.body);
    await form.save();
    res.status(201).json(form);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update form
router.put('/:id', async (req, res) => {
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

// DELETE form
router.delete('/:id', async (req, res) => {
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

// PATCH toggle form active status
router.patch('/:id/toggle', async (req, res) => {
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
