import express from 'express';
import BaremeResult from '../models/BaremeResult.js';
import { authenticateToken, requireRole, requirePageAccessOrSelf } from '../middleware/auth.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

const router = express.Router();
router.use(authenticateToken);
router.use(requirePageAccessOrSelf('grades'));

// GET / — List results with filters
router.get('/', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { baremeId, moduleCode, studentId } = req.query;
    const filter = {};
    if (baremeId) filter.baremeId = baremeId;
    if (moduleCode) filter.moduleCode = moduleCode;
    if (studentId) filter.studentId = studentId;

    const pag = getPagination(req.query);
    const [items, total] = await Promise.all([
      BaremeResult.find(filter).sort({ studentId: 1 }).skip(pag.skip).limit(pag.limit),
      BaremeResult.countDocuments(filter),
    ]);
    res.json(paginatedResponse(items, total, pag));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /bareme/:id — All results for a barème (spreadsheet view)
router.get('/bareme/:id', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const items = await BaremeResult.find({ baremeId: req.params.id }).sort({ studentId: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST / — Upsert single result
router.post('/', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { studentId, baremeId } = req.body;
    const result = await BaremeResult.findOneAndUpdate(
      { studentId, baremeId },
      { ...req.body, evaluatedAt: new Date() },
      { new: true, upsert: true, runValidators: true },
    );
    res.status(200).json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /bulk — Bulk upsert (spreadsheet save)
router.post('/bulk', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { results } = req.body;
    if (!Array.isArray(results)) return res.status(400).json({ error: 'results must be an array' });

    const ops = results.map(r => ({
      updateOne: {
        filter: { studentId: r.studentId, baremeId: r.baremeId },
        update: { $set: { ...r, evaluatedAt: new Date() } },
        upsert: true,
      },
    }));
    const bulkResult = await BaremeResult.bulkWrite(ops);
    res.json({
      upserted: bulkResult.upsertedCount,
      modified: bulkResult.modifiedCount,
      total: results.length,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
