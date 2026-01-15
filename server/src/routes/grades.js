import express from 'express';
import { parse } from 'csv-parse/sync';
import Grade from '../models/Grade.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// All grade routes require authentication
router.use(authenticateToken);

// GET all grades (staff only)
router.get('/', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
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

// POST create grade (staff only)
router.post('/', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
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

// POST import grades from CSV (staff only)
router.post('/import', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { csvContent, moduleId, moduleName, moduleCode, promotionId, academicYear } = req.body;

    if (!csvContent || !moduleId || !promotionId) {
      return res.status(400).json({
        error: 'CSV content, moduleId, and promotionId are required'
      });
    }

    // Parse CSV
    const records = parse(csvContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    const imported = [];
    const errors = [];

    for (const record of records) {
      try {
        // Extract student email/login
        const studentId = record.login || record.email;
        if (!studentId) {
          errors.push({ record, error: 'Missing student login/email' });
          continue;
        }

        // Extract letter grade
        const letterGrade = record.grade || 'N/A';

        // Calculate numerical grade from letter grade
        let score = 0;
        let isPassed = false;
        switch (letterGrade) {
          case 'A': score = 18; isPassed = true; break;
          case 'B': score = 15; isPassed = true; break;
          case 'C': score = 12; isPassed = true; break;
          case 'D': score = 10; isPassed = true; break;
          case 'Echec': score = 5; isPassed = false; break;
          default: score = 0; isPassed = false;
        }

        // Extract skills
        const skills = {};
        let skillsValidated = 0;

        // Parse all skill-related columns
        for (const [key, value] of Object.entries(record)) {
          if (key.includes('skills validated')) {
            // This is a count column
            if (key.includes('Total')) {
              skillsValidated = parseInt(value) || 0;
            }
          } else if (!['login', 'instance', 'grade', 'delivery', 'bttf', 'provisional',
                       'uploaded', 'medal', 'remarkable', 'difficulty', 'ghost'].includes(key)) {
            // This might be a skill column
            if (value && value !== '0' && value !== 'false') {
              const validated = value === 'true' || value === '1';
              skills[key] = {
                validated,
                value: validated ? 'true' : value
              };
              if (validated) skillsValidated++;
            }
          }
        }

        // Create grade object
        const gradeData = {
          studentId,
          promotionId,
          moduleId,
          moduleName: moduleName || moduleCode,
          moduleCode,
          instance: record.instance,
          evaluationType: 'project',
          evaluationName: moduleName || moduleCode,
          score,
          maxScore: 20,
          percentage: (score / 20) * 100,
          letterGrade,
          finalGrade: score.toString(),
          isPassed,
          academicYear,
          skills,
          skillsValidated,
          delivery: {
            uploaded: record.uploaded === 'true' || record.uploaded === '1',
            bttf: record.bttf === 'true' || record.bttf === '1',
            provisional: record.provisional === 'true' || record.provisional === '1',
          },
          medals: parseInt(record.medal) || 0,
          remarkable: parseInt(record.remarkable) || 0,
          difficulty: record.difficulty,
          ghost: record.ghost === 'true' || record.ghost === '1',
        };

        // Check if grade already exists
        const existing = await Grade.findOne({
          studentId,
          moduleId,
          instance: record.instance
        });

        if (existing) {
          // Update existing grade
          await Grade.findByIdAndUpdate(existing._id, gradeData);
          imported.push({ studentId, action: 'updated' });
        } else {
          // Create new grade
          const grade = new Grade(gradeData);
          await grade.save();
          imported.push({ studentId, action: 'created' });
        }
      } catch (error) {
        errors.push({
          record: record.login || 'unknown',
          error: error.message
        });
      }
    }

    res.json({
      success: true,
      imported: imported.length,
      errors: errors.length,
      details: { imported, errors }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT update grade (staff only)
router.put('/:id', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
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

// DELETE grade (staff only)
router.delete('/:id', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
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

// GET grades for a specific student (staff can view all, students can view their own)
router.get('/student/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;

    // Students can only view their own grades
    if (req.user.role === 'student' && req.user.id !== studentId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const grades = await Grade.find({ studentId }).sort({ date: -1 });

    res.json({
      success: true,
      studentId,
      grades,
      count: grades.length,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET student GPA (staff can view all, students can view their own)
router.get('/gpa/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;

    // Students can only view their own GPA
    if (req.user.role === 'student' && req.user.id !== studentId) {
      return res.status(403).json({ error: 'Access denied' });
    }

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

// ===== EPITECH GRADING ENDPOINTS =====

// GET grades for a specific activity (staff only)
router.get('/activity/:activityId', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { activityId } = req.params;
    const grades = await Grade.find({ activityId }).sort({ gradedAt: -1 });

    res.json({
      success: true,
      activityId,
      grades,
      count: grades.length,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET grade for a specific student on a specific activity (staff can view all, students can view their own)
router.get('/activity/:activityId/student/:studentId', async (req, res) => {
  try {
    const { activityId, studentId } = req.params;

    // Students can only view their own grades
    if (req.user.role === 'student' && req.user.id !== studentId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const grade = await Grade.findOne({ activityId, studentId });

    if (!grade) {
      return res.status(404).json({ error: 'Grade not found' });
    }

    res.json(grade);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST/PUT Epitech criteria-based grade (staff only)
router.post('/epitech', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const {
      studentId,
      activityId,
      activityName,
      moduleId,
      moduleName,
      promotionId,
      criteriaScores,
      skillsScores,
      letterGrade,
      gradingSchema,
      comments,
      gradedAt,
      status,
    } = req.body;

    // Check if grade already exists
    const existing = await Grade.findOne({ studentId, activityId });

    const gradeData = {
      studentId,
      activityId,
      activityName,
      moduleId,
      moduleName,
      promotionId,
      evaluationType: 'project',
      evaluationName: activityName,
      criteriaScores,
      skillsScores,
      letterGrade,
      gradingSchema,
      comments,
      gradedAt: gradedAt || new Date().toISOString(),
      status: status || 'validated',
      // Calculate score from letter grade
      score: letterGrade === 'A' ? 18 : letterGrade === 'B' ? 15 : letterGrade === 'C' ? 12 : letterGrade === 'D' ? 10 : 5,
      maxScore: 20,
      isPassed: ['A', 'B', 'C', 'D'].includes(letterGrade),
    };

    gradeData.percentage = (gradeData.score / gradeData.maxScore) * 100;

    if (existing) {
      // Update existing grade
      const updated = await Grade.findByIdAndUpdate(
        existing._id,
        gradeData,
        { new: true, runValidators: true }
      );
      res.json({ success: true, grade: updated, action: 'updated' });
    } else {
      // Create new grade
      const grade = new Grade(gradeData);
      await grade.save();
      res.status(201).json({ success: true, grade, action: 'created' });
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET all Epitech grades for a promotion (staff only)
router.get('/epitech/promotion/:promotionId', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { promotionId } = req.params;
    const { moduleId, activityId } = req.query;

    const filter = { promotionId, activityId: { $exists: true } };
    if (moduleId) filter.moduleId = moduleId;
    if (activityId) filter.activityId = activityId;

    const grades = await Grade.find(filter).sort({ gradedAt: -1 });

    res.json({
      success: true,
      promotionId,
      grades,
      count: grades.length,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
