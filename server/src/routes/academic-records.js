import express from 'express';
import AcademicRecord from '../models/AcademicRecord.js';
import Student from '../models/Student.js';

const router = express.Router();

// GET all academic records (with filters)
router.get('/', async (req, res) => {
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

// GET academic records for a specific student
router.get('/student/:matricule', async (req, res) => {
  try {
    const records = await AcademicRecord.find({ matricule: req.params.matricule })
      .sort({ academicYear: 1, yearLevel: 1 });

    res.json(records);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create academic record
router.post('/', async (req, res) => {
  try {
    const record = new AcademicRecord(req.body);
    await record.save();
    res.status(201).json(record);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST bulk create academic records
router.post('/bulk', async (req, res) => {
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

// PUT update academic record
router.put('/:id', async (req, res) => {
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

// DELETE academic record
router.delete('/:id', async (req, res) => {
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
