import express from 'express';
import Bareme from '../models/Bareme.js';
import { authenticateToken, requireRole, requirePageAccessOrSelf } from '../middleware/auth.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requirePageAccessOrSelf('grades'));

// GET / — List baremes with filters
router.get('/', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { campus, module, year } = req.query;
    const filter = {};
    if (campus) filter.campus = campus;
    if (module) filter.modules = module;
    if (year) filter.academicYear = Number(year);

    const pag = getPagination(req.query);
    const [items, total] = await Promise.all([
      Bareme.find(filter).sort({ title: 1 }).skip(pag.skip).limit(pag.limit),
      Bareme.countDocuments(filter),
    ]);
    res.json(paginatedResponse(items, total, pag));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /:id — Get single bareme
router.get('/:id', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const bareme = await Bareme.findById(req.params.id);
    if (!bareme) return res.status(404).json({ error: 'Bareme not found' });
    res.json(bareme);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST / — Create bareme
router.post('/', requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  try {
    const bareme = await Bareme.create(req.body);
    res.status(201).json(bareme);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /:id — Update bareme
router.put('/:id', requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  try {
    const bareme = await Bareme.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!bareme) return res.status(404).json({ error: 'Bareme not found' });
    res.json(bareme);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /:id — Delete bareme
router.delete('/:id', requireRole('admin', 'director'), async (req, res) => {
  try {
    const bareme = await Bareme.findByIdAndDelete(req.params.id);
    if (!bareme) return res.status(404).json({ error: 'Bareme not found' });
    res.json({ message: 'Bareme deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
