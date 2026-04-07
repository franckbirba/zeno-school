import express from 'express';
import TesseractModule from '../models/TesseractModule.js';
import { authenticateToken, requireRole, requirePageAccessOrSelf } from '../middleware/auth.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

const router = express.Router();

router.use(authenticateToken);
router.use(requirePageAccessOrSelf('grades'));

// GET / — List definitions
router.get('/', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { year, status, moduleCode } = req.query;
    const filter = {};
    if (year) filter.academicYear = Number(year);
    if (status) filter.status = status;
    if (moduleCode) filter.moduleCode = moduleCode;

    const pag = getPagination(req.query);
    const [items, total] = await Promise.all([
      TesseractModule.find(filter).sort({ moduleCode: 1 }).skip(pag.skip).limit(pag.limit),
      TesseractModule.countDocuments(filter),
    ]);
    res.json(paginatedResponse(items, total, pag));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /:code — Get definition by module code (+ optional year query)
router.get('/:code', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const filter = { moduleCode: req.params.code };
    if (req.query.year) filter.academicYear = Number(req.query.year);
    const doc = await TesseractModule.findOne(filter).sort({ academicYear: -1 });
    if (!doc) return res.status(404).json({ error: 'Tesseract module not found' });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST / — Create definition
router.post('/', requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  try {
    const doc = await TesseractModule.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /:code — Update definition (by code + year in body or query)
router.put('/:code', requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  try {
    const year = req.body.academicYear || req.query.year;
    const filter = { moduleCode: req.params.code };
    if (year) filter.academicYear = Number(year);
    const doc = await TesseractModule.findOneAndUpdate(filter, req.body, { new: true, runValidators: true });
    if (!doc) return res.status(404).json({ error: 'Tesseract module not found' });
    res.json(doc);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
