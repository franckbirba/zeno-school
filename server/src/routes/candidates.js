import express from 'express';
import Candidate from '../models/Candidate.js';
import { authenticateToken, requireRole, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// GET all candidates (staff only)
router.get('/', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { stage, program, year, search } = req.query;

    const filter = {};
    if (stage) filter.stage = stage;
    if (program) filter.program = program;
    if (year) filter.year = parseInt(year);

    let query = Candidate.find(filter);

    if (search) {
      query = query.or([
        { firstName: new RegExp(search, 'i') },
        { lastName: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
      ]);
    }

    const candidates = await query.sort({ createdAt: -1 });
    res.json(candidates);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET candidate by ID (staff only)
router.get('/:id', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }
    res.json(candidate);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create candidate (public for registration, but we'll track it)
router.post('/', optionalAuth, async (req, res) => {
  try {
    const candidate = new Candidate(req.body);
    await candidate.save();
    res.status(201).json(candidate);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update candidate (staff only)
router.put('/:id', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    res.json(candidate);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE all candidates (admin only)
router.delete('/', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await Candidate.deleteMany({});
    res.json({
      message: `${result.deletedCount} candidate(s) deleted successfully`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE candidate by ID (admin/director only)
router.delete('/:id', authenticateToken, requireRole('admin', 'director'), async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndDelete(req.params.id);

    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    res.json({ message: 'Candidate deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST add note to candidate (staff only)
router.post('/:id/notes', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    candidate.notes.push(req.body);
    await candidate.save();

    res.json(candidate);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST add test to candidate (staff only)
router.post('/:id/tests', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    candidate.testsSent.push(req.body);
    await candidate.save();

    res.json(candidate);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

export default router;
