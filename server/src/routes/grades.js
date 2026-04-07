import express from 'express';
import { parse } from 'csv-parse/sync';
import Grade from '../models/Grade.js';
import Module from '../models/Module.js';
import Cursus from '../models/Cursus.js';
import Student from '../models/Student.js';
import { authenticateToken, requireRole, requireRight, requirePageAccessOrSelf } from '../middleware/auth.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

const router = express.Router();

// All grade routes require authentication
router.use(authenticateToken);
router.use(requirePageAccessOrSelf('grades'));

// GET all grades (staff only)
router.get('/', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { studentId, promotionId, moduleId, moduleCode, gradingMode, semester, year } = req.query;

    const filter = {};
    if (studentId) filter.studentId = studentId;
    if (promotionId) filter.promotionId = promotionId;
    if (moduleId) filter.moduleId = moduleId;
    if (moduleCode) filter.moduleCode = moduleCode;
    if (gradingMode) filter.gradingMode = gradingMode;
    if (semester) filter.semester = parseInt(semester);
    if (year) filter.year = parseInt(year);

    const pag = getPagination(req.query);

    const [grades, total] = await Promise.all([
      Grade.find(filter).sort({ date: -1 }).skip(pag.skip).limit(pag.limit).lean(),
      Grade.countDocuments(filter),
    ]);
    res.json(paginatedResponse(grades, total, pag));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create grade (staff only)
router.post('/', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        studentId: { type: "string" },
        promotionId: { type: "string" },
        moduleId: { type: "string" },
        moduleName: { type: "string" },
        moduleCode: { type: "string" },
        evaluationType: { type: "string", enum: ["exam", "project", "quiz", "homework", "presentation", "practical", "other"] },
        evaluationName: { type: "string" },
        score: { type: "number" },
        maxScore: { type: "number" },
        percentage: { type: "number" },
        letterGrade: { type: "string", enum: ["A", "B", "C", "D", "Echec", "N/A"] },
        credits: { type: "number" },
        semester: { type: "number" },
        year: { type: "number" },
        academicYear: { type: "string" },
        feedback: { type: "string" },
        isPassed: { type: "boolean" }
      },
      required: ["studentId", "promotionId", "moduleId", "evaluationType", "score"]
    }}}
  } */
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
router.post('/import', requireRole('admin', 'director', 'pedagogy', 'staff'), requireRight('import_export'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        csvContent: { type: "string" },
        moduleId: { type: "string" },
        moduleName: { type: "string" },
        moduleCode: { type: "string" },
        promotionId: { type: "string" },
        academicYear: { type: "string" }
      },
      required: ["csvContent", "moduleId", "promotionId"]
    }}}
  } */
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
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        studentId: { type: "string" },
        promotionId: { type: "string" },
        moduleId: { type: "string" },
        moduleName: { type: "string" },
        evaluationType: { type: "string", enum: ["exam", "project", "quiz", "homework", "presentation", "practical", "other"] },
        evaluationName: { type: "string" },
        score: { type: "number" },
        maxScore: { type: "number" },
        percentage: { type: "number" },
        letterGrade: { type: "string", enum: ["A", "B", "C", "D", "Echec", "N/A"] },
        credits: { type: "number" },
        feedback: { type: "string" },
        isPassed: { type: "boolean" }
      }
    }}}
  } */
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
// Uses Epitech letter-grade scale: A=4, B=3, C=2, D=1, Echec=0
// GPA = credit-weighted average (matches Sauron intra)
router.get('/gpa/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;

    // Students can only view their own GPA
    if (req.user.role === 'student' && req.user.id !== studentId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const LETTER_TO_GPA = { A: 4, B: 3, C: 2, D: 1, Echec: 0 };

    const grades = await Grade.find(
      { studentId, letterGrade: { $exists: true, $ne: null, $ne: '-' } },
      { letterGrade: 1, credits: 1 },
    );

    if (grades.length === 0) {
      return res.json({ gpa: 0, totalCredits: 0 });
    }

    let weightedSum = 0;
    let totalCredits = 0;
    for (const g of grades) {
      const points = LETTER_TO_GPA[g.letterGrade] ?? 0;
      const credits = g.credits || 0;
      weightedSum += points * credits;
      totalCredits += credits;
    }

    const gpa = totalCredits > 0 ? weightedSum / totalCredits : 0;

    res.json({
      gpa: Math.round(gpa * 100) / 100,
      totalCredits,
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
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        studentId: { type: "string" },
        activityId: { type: "string" },
        activityName: { type: "string" },
        moduleId: { type: "string" },
        moduleName: { type: "string" },
        promotionId: { type: "string" },
        criteriaScores: { type: "object" },
        skillsScores: { type: "object" },
        letterGrade: { type: "string", enum: ["A", "B", "C", "D", "Echec", "N/A"] },
        gradingSchema: { type: "object" },
        comments: { type: "string" },
        gradedAt: { type: "string", format: "date-time" },
        status: { type: "string", enum: ["pending", "validated", "rejected"] }
      },
      required: ["studentId", "activityId", "moduleId", "promotionId", "letterGrade"]
    }}}
  } */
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

// ===== COMPETENCY-BASED GRADING =====

/**
 * Compute competency scores for a student on a module.
 * For each competency targeted by the module:
 *   score = Σ(activityGrade × activityWeightForCompetency) / Σ(activityWeightForCompetency)
 * Module final grade = Σ(competencyScore × moduleWeightForCompetency) / Σ(moduleWeightForCompetency)
 */
function computeCompetencyScores(module, cursus, activityGrades) {
  const competencyMap = {};
  for (const ct of (module.competencyTargets || [])) {
    const compDef = cursus?.competencies?.id?.(ct.competencyId)
      || cursus?.competencies?.find(c => String(c._id) === String(ct.competencyId));
    competencyMap[ct.competencyId] = {
      competencyId: ct.competencyId,
      competencyName: compDef?.name || ct.competencyId,
      moduleWeight: ct.weight,
      threshold: compDef?.validationThreshold ?? 10,
      totalWeighted: 0,
      totalWeight: 0,
    };
  }

  // Accumulate activity scores per competency
  for (const phase of (module.phases || [])) {
    const phaseId = String(phase._id);
    const grade = activityGrades[phaseId];
    if (grade == null) continue;

    for (const cw of (phase.competencyWeights || [])) {
      const entry = competencyMap[cw.competencyId];
      if (!entry) continue;
      entry.totalWeighted += grade * cw.weight;
      entry.totalWeight += cw.weight;
    }
  }

  // Compute per-competency score and validation
  const competencyScores = [];
  let finalWeighted = 0, finalTotalWeight = 0;

  for (const entry of Object.values(competencyMap)) {
    const score = entry.totalWeight > 0
      ? parseFloat((entry.totalWeighted / entry.totalWeight).toFixed(2))
      : null;
    const validated = score != null && score >= entry.threshold;

    competencyScores.push({
      competencyId: entry.competencyId,
      competencyName: entry.competencyName,
      score,
      validated,
      threshold: entry.threshold,
    });

    if (score != null) {
      finalWeighted += score * entry.moduleWeight;
      finalTotalWeight += entry.moduleWeight;
    }
  }

  const computedFinalGrade = finalTotalWeight > 0
    ? parseFloat((finalWeighted / finalTotalWeight).toFixed(2))
    : null;

  return { competencyScores, computedFinalGrade };
}

// POST compute competency scores for a single student on a module
router.post('/compute-competencies', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        studentId: { type: "string" },
        moduleId: { type: "string" }
      },
      required: ["studentId", "moduleId"]
    }}}
  } */
  try {
    const { studentId, moduleId } = req.body;
    if (!studentId || !moduleId) {
      return res.status(400).json({ error: 'studentId and moduleId are required' });
    }

    const module = await Module.findById(moduleId);
    if (!module) return res.status(404).json({ error: 'Module not found' });
    if (!module.competencyTargets?.length) {
      return res.status(400).json({ error: 'Module has no competency targets' });
    }

    const cursus = module.cursusId ? await Cursus.findById(module.cursusId) : null;

    // Get per-activity grades for this student on this module
    const grades = await Grade.find({ studentId, moduleId, activityId: { $exists: true, $ne: null } });
    const activityGrades = {};
    for (const g of grades) {
      activityGrades[g.activityId] = g.score;
    }

    const result = computeCompetencyScores(module, cursus, activityGrades);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST compute competency scores for all students in a promotion on a module
router.post('/compute-competencies/batch', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        moduleId: { type: "string" },
        promotionId: { type: "string" }
      },
      required: ["moduleId", "promotionId"]
    }}}
  } */
  try {
    const { moduleId, promotionId } = req.body;
    if (!moduleId || !promotionId) {
      return res.status(400).json({ error: 'moduleId and promotionId are required' });
    }

    const module = await Module.findById(moduleId);
    if (!module) return res.status(404).json({ error: 'Module not found' });
    if (!module.competencyTargets?.length) {
      return res.status(400).json({ error: 'Module has no competency targets' });
    }

    const cursus = module.cursusId ? await Cursus.findById(module.cursusId) : null;

    // Get all students in the promotion
    const students = await Student.find({ promotionId }).select('_id');
    const studentIds = students.map(s => String(s._id));

    // Get all activity grades for this module in this promotion
    const allGrades = await Grade.find({
      moduleId,
      promotionId,
      activityId: { $exists: true, $ne: null },
    });

    // Group grades by student
    const gradesByStudent = {};
    for (const g of allGrades) {
      if (!gradesByStudent[g.studentId]) gradesByStudent[g.studentId] = {};
      gradesByStudent[g.studentId][g.activityId] = g.score;
    }

    // Compute for each student
    const results = studentIds.map(studentId => {
      const activityGrades = gradesByStudent[studentId] || {};
      const { competencyScores, computedFinalGrade } = computeCompetencyScores(module, cursus, activityGrades);
      return { studentId, competencyScores, computedFinalGrade };
    });

    res.json({ results });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET student competency summary across all modules
router.get('/student/:studentId/competency-summary', async (req, res) => {
  try {
    const { studentId } = req.params;

    // Students can only view their own
    if (req.user.role === 'student' && req.user.id !== studentId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Find all grades with competencyScores for this student
    const grades = await Grade.find({
      studentId,
      'competencyScores.0': { $exists: true },
      gradingMode: 'competency',
    });

    // Aggregate scores per competency across all modules
    const competencyAgg = {};
    for (const grade of grades) {
      for (const cs of grade.competencyScores) {
        if (cs.score == null) continue;
        if (!competencyAgg[cs.competencyId]) {
          competencyAgg[cs.competencyId] = {
            competencyId: cs.competencyId,
            competencyName: cs.competencyName,
            threshold: cs.threshold,
            scores: [],
            moduleCount: 0,
            validatedCount: 0,
          };
        }
        const agg = competencyAgg[cs.competencyId];
        agg.scores.push(cs.score);
        agg.moduleCount++;
        if (cs.validated) agg.validatedCount++;
      }
    }

    // Compute averages
    const summary = Object.values(competencyAgg).map(agg => ({
      competencyId: agg.competencyId,
      competencyName: agg.competencyName,
      threshold: agg.threshold,
      avgScore: parseFloat((agg.scores.reduce((a, b) => a + b, 0) / agg.scores.length).toFixed(2)),
      moduleCount: agg.moduleCount,
      validatedCount: agg.validatedCount,
      validated: agg.scores.every(s => s >= agg.threshold),
    }));

    res.json({ studentId, competencies: summary });
  } catch (error) {
    res.status(500).json({ error: error.message });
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
