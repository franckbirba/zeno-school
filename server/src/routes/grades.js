import express from 'express';
import Grade from '../models/Grade.js';

const router = express.Router();

// GET all grades
router.get('/', async (req, res) => {
  try {
    const { studentId, promotionId, moduleId, semester, year } = req.query;

    const filter = {};
    if (studentId) filter.studentId = studentId;
    if (promotionId) filter.promotionId = promotionId;
    if (moduleId) filter.moduleId = moduleId;
    if (semester) filter.semester = parseInt(semester);
    if (year) filter.year = parseInt(year);

    const grades = await Grade.find(filter).sort({ date: -1 });
    res.json(grades);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create grade
router.post('/', async (req, res) => {
  try {
    // Calculate percentage if not provided
    if (!req.body.percentage && req.body.score && req.body.maxScore) {
      req.body.percentage = Math.round((req.body.score / req.body.maxScore) * 100);
    }

    // Determine if passed
    if (req.body.percentage !== undefined) {
      req.body.isPassed = req.body.percentage >= 50;
    }

    const grade = new Grade(req.body);
    await grade.save();
    res.status(201).json(grade);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update grade
router.put('/:id', async (req, res) => {
  try {
    const grade = await Grade.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!grade) {
      return res.status(404).json({ error: 'Grade not found' });
    }

    res.json(grade);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE grade
router.delete('/:id', async (req, res) => {
  try {
    const grade = await Grade.findByIdAndDelete(req.params.id);

    if (!grade) {
      return res.status(404).json({ error: 'Grade not found' });
    }

    res.json({ message: 'Grade deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET student GPA
router.get('/gpa/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;

    const result = await Grade.aggregate([
      { $match: { studentId, isPassed: true } },
      {
        $group: {
          _id: null,
          avgPercentage: { $avg: '$percentage' },
          totalCredits: { $sum: '$credits' },
        },
      },
    ]);

    if (result.length === 0) {
      return res.json({ gpa: 0, totalCredits: 0 });
    }

    // Convert percentage to GPA (0-4 scale)
    const gpa = (result[0].avgPercentage / 100) * 4;

    res.json({
      gpa: Math.round(gpa * 100) / 100,
      totalCredits: result[0].totalCredits,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
