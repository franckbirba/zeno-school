import express from 'express';
import Module from '../models/Module.js';
import { authenticateToken, requireRole, requirePageAccess, requirePageAccessOrSelf } from '../middleware/auth.js';

const router = express.Router();

// All module routes require authentication
// Students/portal users can read modules; only staff can write
router.use(authenticateToken);
router.use(requirePageAccessOrSelf('modules'));

// GET all modules
router.get('/', async (req, res) => {
  try {
    const { type, isAdmissionTest, cursusId } = req.query;

    const filter = {};
    if (type) filter.type = type;
    if (isAdmissionTest !== undefined) filter.isAdmissionTest = isAdmissionTest === 'true';
    if (cursusId) filter.cursusId = cursusId;

    const modules = await Module.find(filter).sort({ year: 1, semester: 1, code: 1 });
    res.json(modules);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET module by ID
router.get('/:id', async (req, res) => {
  try {
    const module = await Module.findById(req.params.id);
    if (!module) {
      return res.status(404).json({ error: 'Module not found' });
    }
    res.json(module);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create module (staff only)
router.post('/', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const module = new Module(req.body);
    await module.save();
    res.status(201).json(module);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update module (staff only)
router.put('/:id', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const module = await Module.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!module) {
      return res.status(404).json({ error: 'Module not found' });
    }

    res.json(module);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE module (staff only)
router.delete('/:id', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const module = await Module.findByIdAndDelete(req.params.id);

    if (!module) {
      return res.status(404).json({ error: 'Module not found' });
    }

    res.json({ message: 'Module deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
