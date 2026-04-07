import express from 'express';
import Promotion from '../models/Promotion.js';
import Student from '../models/Student.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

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

    const pag = getPagination(req.query);

    const [promotions, total] = await Promise.all([
      Promotion.find(filter).sort({ year: -1, startDate: -1 }).skip(pag.skip).limit(pag.limit).lean(),
      Promotion.countDocuments(filter),
    ]);
    res.json(paginatedResponse(promotions, total, pag));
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
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        code: { type: "string" },
        name: { type: "string" },
        year: { type: "number" },
        program: { type: "string" },
        cursusId: { type: "string" },
        startDate: { type: "string", format: "date" },
        endDate: { type: "string", format: "date" },
        status: { type: "string", enum: ["planned", "active", "completed", "archived"] },
        capacity: { type: "number" },
        coordinator: { type: "string" },
        description: { type: "string" }
      },
      required: ["name", "year", "startDate", "endDate"]
    }}}
  } */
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
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        code: { type: "string" },
        name: { type: "string" },
        year: { type: "number" },
        program: { type: "string" },
        cursusId: { type: "string" },
        startDate: { type: "string", format: "date" },
        endDate: { type: "string", format: "date" },
        status: { type: "string", enum: ["planned", "active", "completed", "archived"] },
        capacity: { type: "number" },
        coordinator: { type: "string" },
        description: { type: "string" }
      }
    }}}
  } */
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
