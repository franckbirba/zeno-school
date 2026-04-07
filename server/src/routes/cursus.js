import express from 'express';
import Cursus from '../models/Cursus.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();

// Public route: GET active cursus for admission form (no auth required)
router.get('/public', async (req, res) => {
  try {
    const cursus = await Cursus.find({ status: 'active' })
      .select('name description duration durationMonths level admissionQuizId requiredDiploma')
      .populate('admissionQuizId', 'name description duration passingScore status questions')
      .sort({ name: 1 });

    // Add configuration status flags for each cursus
    const enriched = cursus.map(c => {
      const obj = c.toObject();
      const quiz = obj.admissionQuizId;
      const hasQuiz = !!quiz;
      const quizReady = hasQuiz && quiz.status === 'published' && quiz.questions?.length > 0;

      obj.configStatus = {
        hasAdmissionQuiz: hasQuiz,
        quizReady,
        isFullyConfigured: obj.durationMonths > 0 && obj.level,
      };

      // Strip internal quiz details from response
      if (quiz) {
        delete obj.admissionQuizId.questions;
        delete obj.admissionQuizId.status;
      }

      return obj;
    });

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// All other cursus routes require authentication and staff roles
router.use(authenticateToken);
router.use(requireRole('admin', 'director', 'pedagogy', 'staff'));
router.use(requirePageAccess('modules'));

// GET all cursus
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;

    const filter = {};
    if (status) filter.status = status;

    const cursus = await Cursus.find(filter)
      .populate('admissionQuizId', 'name description duration passingScore')
      .sort({ createdAt: -1 });
    res.json(cursus);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET cursus by ID
router.get('/:id', async (req, res) => {
  try {
    const cursus = await Cursus.findById(req.params.id)
      .populate('admissionQuizId', 'name description duration passingScore');
    if (!cursus) {
      return res.status(404).json({ error: 'Cursus not found' });
    }
    res.json(cursus);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create cursus
router.post('/', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        description: { type: "string" },
        durationMonths: { type: "number" },
        duration: { type: "string" },
        level: { type: "string", enum: ["Foundation", "Undergraduate", "Graduate", "Postgraduate"] },
        color: { type: "string" },
        icon: { type: "string" },
        status: { type: "string", enum: ["active", "inactive", "archived"] },
        admissionQuizId: { type: "string" },
        requiredDiploma: { type: "string", enum: ["bac", "bachelor", "master"] },
        specialties: { type: "array", items: { type: "string" } },
        competencies: { type: "array", items: { type: "object" } }
      },
      required: ["name", "durationMonths", "level"]
    }}}
  } */
  try {
    const cursus = new Cursus(req.body);
    await cursus.save();
    res.status(201).json(cursus);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update cursus
router.put('/:id', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        description: { type: "string" },
        durationMonths: { type: "number" },
        duration: { type: "string" },
        level: { type: "string", enum: ["Foundation", "Undergraduate", "Graduate", "Postgraduate"] },
        color: { type: "string" },
        icon: { type: "string" },
        status: { type: "string", enum: ["active", "inactive", "archived"] },
        admissionQuizId: { type: "string" },
        requiredDiploma: { type: "string", enum: ["bac", "bachelor", "master"] },
        specialties: { type: "array", items: { type: "string" } },
        competencies: { type: "array", items: { type: "object" } }
      }
    }}}
  } */
  try {
    const cursus = await Cursus.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!cursus) {
      return res.status(404).json({ error: 'Cursus not found' });
    }

    res.json(cursus);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET enrollment config for a cursus
router.get('/:id/enrollment-config', async (req, res) => {
  try {
    const cursus = await Cursus.findById(req.params.id);
    if (!cursus) {
      return res.status(404).json({ error: 'Cursus not found' });
    }

    const { DEFAULT_ENROLLMENT_CONFIG } = await import('../config/defaultEnrollmentConfig.js');
    const config = cursus.enrollmentConfig || DEFAULT_ENROLLMENT_CONFIG;

    res.json({
      data: {
        cursusId: cursus._id,
        cursusName: cursus.name,
        isCustom: !!cursus.enrollmentConfig,
        config,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT update enrollment config for a cursus
router.put('/:id/enrollment-config', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        config: { type: "object" }
      },
      required: ["config"]
    }}}
  } */
  try {
    const { config } = req.body;
    if (!config) {
      return res.status(400).json({ error: 'config is required' });
    }

    const cursus = await Cursus.findById(req.params.id);
    if (!cursus) {
      return res.status(404).json({ error: 'Cursus not found' });
    }

    cursus.enrollmentConfig = config;
    await cursus.save();

    res.json({
      data: {
        cursusId: cursus._id,
        cursusName: cursus.name,
        isCustom: true,
        config: cursus.enrollmentConfig,
      },
      message: 'Enrollment config updated',
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ===== COMPETENCY MANAGEMENT =====

// PUT bulk replace all competencies for a cursus
router.put('/:id/competencies', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        competencies: { type: "array", items: { type: "object", properties: {
          code: { type: "string" },
          name: { type: "string" },
          description: { type: "string" },
          category: { type: "string" },
          validationThreshold: { type: "number" }
        }}}
      },
      required: ["competencies"]
    }}}
  } */
  try {
    const cursus = await Cursus.findById(req.params.id);
    if (!cursus) return res.status(404).json({ error: 'Cursus not found' });

    cursus.competencies = req.body.competencies || [];
    await cursus.save();
    res.json(cursus.competencies);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST add a single competency to a cursus
router.post('/:id/competencies', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        code: { type: "string" },
        name: { type: "string" },
        description: { type: "string" },
        category: { type: "string" },
        validationThreshold: { type: "number" }
      },
      required: ["code", "name"]
    }}}
  } */
  try {
    const cursus = await Cursus.findById(req.params.id);
    if (!cursus) return res.status(404).json({ error: 'Cursus not found' });

    cursus.competencies.push(req.body);
    await cursus.save();
    const added = cursus.competencies[cursus.competencies.length - 1];
    res.status(201).json(added);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update a single competency within a cursus
router.put('/:id/competencies/:compId', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        code: { type: "string" },
        name: { type: "string" },
        description: { type: "string" },
        category: { type: "string" },
        validationThreshold: { type: "number" }
      }
    }}}
  } */
  try {
    const cursus = await Cursus.findById(req.params.id);
    if (!cursus) return res.status(404).json({ error: 'Cursus not found' });

    const comp = cursus.competencies.id(req.params.compId);
    if (!comp) return res.status(404).json({ error: 'Competency not found' });

    Object.assign(comp, req.body);
    await cursus.save();
    res.json(comp);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE a single competency from a cursus
router.delete('/:id/competencies/:compId', async (req, res) => {
  try {
    const cursus = await Cursus.findById(req.params.id);
    if (!cursus) return res.status(404).json({ error: 'Cursus not found' });

    const comp = cursus.competencies.id(req.params.compId);
    if (!comp) return res.status(404).json({ error: 'Competency not found' });

    comp.deleteOne();
    await cursus.save();
    res.json({ message: 'Competency deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE cursus
router.delete('/:id', async (req, res) => {
  try {
    const cursus = await Cursus.findByIdAndDelete(req.params.id);

    if (!cursus) {
      return res.status(404).json({ error: 'Cursus not found' });
    }

    res.json({ message: 'Cursus deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
