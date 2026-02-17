import express from 'express';
import Promotion from '../models/Promotion.js';
import Student from '../models/Student.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();

// All promotion routes require authentication and staff roles
router.use(authenticateToken);
router.use(requireRole('admin', 'director', 'pedagogy', 'staff'));
router.use(requirePageAccess('promotions'));

// GET all promotions
router.get('/', async (req, res) => {
  try {
    const { status, year, program } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (year) filter.year = parseInt(year);
    if (program) filter.program = program;

    const promotions = await Promotion.find(filter).sort({ year: -1, startDate: -1 });
    res.json(promotions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET promotion by ID
router.get('/:id', async (req, res) => {
  try {
    const promotion = await Promotion.findById(req.params.id);
    if (!promotion) {
      return res.status(404).json({ error: 'Promotion not found' });
    }

    // Get students for this promotion (students now reference promotion by _id)
    const students = await Student.find({ promotionId: req.params.id });

    res.json({
      ...promotion.toObject(),
      students,
      enrolled: students.length,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET students in a promotion
router.get('/:id/students', async (req, res) => {
  try {
    const promotion = await Promotion.findById(req.params.id);
    if (!promotion) {
      return res.status(404).json({ error: 'Promotion not found' });
    }

    // Students now reference promotion by _id (after migration)
    const students = await Student.find({ promotionId: req.params.id });
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create promotion
router.post('/', async (req, res) => {
  try {
    const promotion = new Promotion(req.body);
    await promotion.save();
    res.status(201).json(promotion);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update promotion
router.put('/:id', async (req, res) => {
  try {
    const promotion = await Promotion.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!promotion) {
      return res.status(404).json({ error: 'Promotion not found' });
    }

    res.json(promotion);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE promotion
router.delete('/:id', async (req, res) => {
  try {
    const promotion = await Promotion.findByIdAndDelete(req.params.id);

    if (!promotion) {
      return res.status(404).json({ error: 'Promotion not found' });
    }

    res.json({ message: 'Promotion deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
