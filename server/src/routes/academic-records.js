import express from 'express';
import AcademicRecord from '../models/AcademicRecord.js';
import Student from '../models/Student.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();

// All academic record routes require authentication
router.use(authenticateToken);
router.use(requirePageAccess('grades'));

// GET all academic records (with filters) - staff only
router.get('/', requireRole('admin', 'director', 'pedagogy', 'staff', 'daf'), async (req, res) => {
  try {
    const { studentId, matricule, promotionId, academicYear, status } = req.query;

    const filter = {};
    if (studentId) filter.studentId = studentId;
    if (matricule) filter.matricule = matricule;
    if (promotionId) filter.promotionId = promotionId;
    if (academicYear) filter.academicYear = academicYear;
    if (status) filter.status = status;

    const records = await AcademicRecord.find(filter)
      .populate('studentId', 'firstName lastName email')
      .sort({ academicYear: -1, yearLevel: 1 });

    res.json(records);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET academic records for a specific student (students can view their own, staff can view all)
router.get('/student/:matricule', async (req, res) => {
  try {
    // Students can only view their own records
    if (req.user.role === 'student') {
      // Need to find the student's matricule from their ID
      const student = await Student.findById(req.user.id);
      if (!student || student.matricule !== req.params.matricule) {
        return res.status(403).json({ error: 'Access denied' });
      }
    }

    const records = await AcademicRecord.find({ matricule: req.params.matricule })
      .sort({ academicYear: 1, yearLevel: 1 });

    res.json(records);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create academic record (staff only)
router.post('/', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        studentId: { type: "string" },
        matricule: { type: "string" },
        promotionId: { type: "string" },
        academicYear: { type: "string" },
        yearLevel: { type: "number" },
        section: { type: "string" },
        program: { type: "string" },
        status: { type: "string" }
      }
    }}}
  } */
  try {
    const record = new AcademicRecord(req.body);
    await record.save();
    res.status(201).json(record);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST bulk create academic records (admin only)
router.post('/bulk', requireRole('admin', 'director'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        records: { type: "array", items: { type: "object" } }
      },
      required: ["records"]
    }}}
  } */
  try {
    const { records } = req.body;

    if (!Array.isArray(records)) {
      return res.status(400).json({ error: 'records must be an array' });
    }

    // Debug: Log first 3 records
    console.log('🔍 Backend received first 3 records:', records.slice(0, 3).map(r => ({
      matricule: r.matricule,
      academicYear: r.academicYear,
      section: r.section,
      program: r.program,
      status: r.status
    })));

    const results = await AcademicRecord.insertMany(records, { ordered: false });
    res.status(201).json({
      success: true,
      inserted: results.length,
      records: results,
    });
  } catch (error) {
    // Handle partial success with duplicate errors
    if (error.code === 11000) {
      const inserted = error.insertedDocs || [];
      res.status(207).json({
        success: true,
        inserted: inserted.length,
        records: inserted,
        errors: error.writeErrors || [],
      });
    } else {
      res.status(400).json({ error: error.message });
    }
  }
});

// PUT update academic record (staff only)
router.put('/:id', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        studentId: { type: "string" },
        matricule: { type: "string" },
        promotionId: { type: "string" },
        academicYear: { type: "string" },
        yearLevel: { type: "number" },
        section: { type: "string" },
        program: { type: "string" },
        status: { type: "string" }
      }
    }}}
  } */
  try {
    const record = await AcademicRecord.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!record) {
      return res.status(404).json({ error: 'Academic record not found' });
    }

    res.json(record);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE academic record (admin only)
router.delete('/:id', requireRole('admin', 'director'), async (req, res) => {
  try {
    const record = await AcademicRecord.findByIdAndDelete(req.params.id);

    if (!record) {
      return res.status(404).json({ error: 'Academic record not found' });
    }

    res.json({ message: 'Academic record deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
