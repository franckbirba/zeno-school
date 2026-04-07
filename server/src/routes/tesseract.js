import express from 'express';
import { computeAndSaveStudentGrade, computeModuleGrades } from '../services/tesseractEngine.js';
import TesseractModule from '../models/TesseractModule.js';
import BaremeResult from '../models/BaremeResult.js';
import Grade from '../models/Grade.js';
import Student from '../models/Student.js';
import { authenticateToken, requireRole, requirePageAccessOrSelf } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateToken);
router.use(requirePageAccessOrSelf('grades'));

// POST /compute/:moduleCode/:studentId — Compute one student
router.post('/compute/:moduleCode/:studentId',
  requireRole('admin', 'director', 'pedagogy', 'staff'),
  async (req, res) => {
    try {
      const { moduleCode, studentId } = req.params;
      const year = req.query.year ? Number(req.query.year) : 2025;
      const grade = await computeAndSaveStudentGrade(studentId, moduleCode, year, req.body.promotionId);
      if (!grade) return res.status(404).json({ error: 'No Tesseract definition found for this module' });
      res.json(grade);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
);

// POST /compute/:moduleCode — Batch compute all students for module
router.post('/compute/:moduleCode',
  requireRole('admin', 'director', 'pedagogy'),
  async (req, res) => {
    try {
      const { moduleCode } = req.params;
      const year = req.query.year ? Number(req.query.year) : 2025;
      const grades = await computeModuleGrades(moduleCode, year);
      res.json({ computed: grades.length, grades });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
);

// GET /validate/:moduleCode — Compare computed vs imported grades
router.get('/validate/:moduleCode',
  requireRole('admin', 'director', 'pedagogy'),
  async (req, res) => {
    try {
      const { moduleCode } = req.params;
      const year = req.query.year ? Number(req.query.year) : 2025;

      const importedGrades = await Grade.find({
        moduleCode,
        gradingMode: 'epitech_tesseract',
      });

      const computedGrades = await computeModuleGrades(moduleCode, year);

      const discrepancies = [];
      for (const computed of computedGrades) {
        const imported = importedGrades.find(g => g.studentId === computed.studentId);
        if (imported && imported.letterGrade !== computed.letterGrade) {
          discrepancies.push({
            studentId: computed.studentId,
            imported: imported.letterGrade,
            computed: computed.letterGrade,
            skillsValidated: computed.skillsValidated,
          });
        }
      }

      res.json({
        moduleCode,
        totalImported: importedGrades.length,
        totalComputed: computedGrades.length,
        discrepancies,
        matchRate: computedGrades.length > 0
          ? ((computedGrades.length - discrepancies.length) / computedGrades.length * 100).toFixed(1) + '%'
          : 'N/A',
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
);

// GET /export/intra/:promotionId — Export in Intra JSON format
router.get('/export/intra/:promotionId',
  requireRole('admin', 'director', 'pedagogy'),
  async (req, res) => {
    try {
      const students = await Student.find({ promotionId: req.params.promotionId });
      const result = [];

      for (const student of students) {
        const grades = await Grade.find({
          studentId: student._id.toString(),
          gradingMode: 'epitech_tesseract',
        });
        result.push({
          email: student.email,
          modules: grades.map(g => ({
            scolaryear: g.year || 2025,
            codemodule: g.moduleCode,
            codeinstance: g.instance || '',
            title: g.moduleName || '',
            grade: g.letterGrade || '-',
            credits: g.credits || 0,
            barrage: 0,
          })),
        });
      }

      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
);

// GET /export/sauron/:moduleCode — Export Tesseract definition in Sauron format
router.get('/export/sauron/:moduleCode',
  requireRole('admin', 'director', 'pedagogy'),
  async (req, res) => {
    try {
      const year = req.query.year ? Number(req.query.year) : 2025;
      const doc = await TesseractModule.findOne({ moduleCode: req.params.moduleCode, academicYear: year });
      if (!doc) return res.status(404).json({ error: 'Module not found' });

      const sauronFormat = {
        module_code: doc.moduleCode,
        module_name: doc.moduleName,
        status: doc.status,
        skills: {
          module_code: doc.moduleCode,
          year: doc.academicYear,
          status: doc.status,
          gradation: doc.gradation,
          flags: doc.flags,
          skills: doc.skills.map(s => ({
            name: s.name,
            tags: s.tags,
            flag_only: s.flagOnly,
            sources: s.sources.map(src => ({
              type: src.type,
              grading_scale_id: src.gradingScaleId,
              output: src.output,
            })),
            output: {
              binary_validation: {
                output_value: s.output?.binaryValidation?.outputValue,
                min: s.output?.binaryValidation?.min,
              },
            },
          })),
        },
      };

      res.json(sauronFormat);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
);

// GET /export/bareme-results/:baremeId — Export barème results as CSV
router.get('/export/bareme-results/:baremeId',
  requireRole('admin', 'director', 'pedagogy', 'staff'),
  async (req, res) => {
    try {
      const results = await BaremeResult.find({ baremeId: req.params.baremeId }).sort({ studentId: 1 });
      if (!results.length) return res.status(404).json({ error: 'No results found' });

      const criteriaSet = new Set();
      for (const r of results) {
        for (const key of r.scores.keys()) {
          criteriaSet.add(key);
        }
      }
      const criteria = Array.from(criteriaSet).sort();

      const header = ['student', ...criteria].join(',');
      const rows = results.map(r => {
        const values = criteria.map(c => {
          const entry = r.scores.get(c);
          return entry ? entry.value : '';
        });
        return [r.studentId, ...values].join(',');
      });

      const csv = [header, ...rows].join('\n');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=bareme-${req.params.baremeId}.csv`);
      res.send(csv);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
);

export default router;
