import express from 'express';
import Cursus from '../models/Cursus.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Public route: GET active cursus for admission form (no auth required)
router.get('/public', async (req, res) => {
  try {
    const cursus = await Cursus.find({ status: 'active' })
      .select('name description duration level admissionQuizId requiredDiploma')
      .populate('admissionQuizId', 'name description duration passingScore')
      .sort({ name: 1 });
    res.json(cursus);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// All other cursus routes require authentication and staff roles
router.use(authenticateToken);
router.use(requireRole('admin', 'director', 'pedagogy', 'staff'));

// GET all cursus
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;

    const filter = {};
    if (status) filter.status = status;

    const cursus = await Cursus.find(filter)
      .populate('admissionQuizId', 'name description duration passingScore')
      .sort({ createdAt: -1 });
    res.json(cursus);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET cursus by ID
router.get('/:id', async (req, res) => {
  try {
    const cursus = await Cursus.findById(req.params.id)
      .populate('admissionQuizId', 'name description duration passingScore');
    if (!cursus) {
      return res.status(404).json({ error: 'Cursus not found' });
    }
    res.json(cursus);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create cursus
router.post('/', async (req, res) => {
  try {
    const cursus = new Cursus(req.body);
    await cursus.save();
    res.status(201).json(cursus);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update cursus
router.put('/:id', async (req, res) => {
  try {
    const cursus = await Cursus.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!cursus) {
      return res.status(404).json({ error: 'Cursus not found' });
    }

    res.json(cursus);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE cursus
router.delete('/:id', async (req, res) => {
  try {
    const cursus = await Cursus.findByIdAndDelete(req.params.id);

    if (!cursus) {
      return res.status(404).json({ error: 'Cursus not found' });
    }

    res.json({ message: 'Cursus deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
