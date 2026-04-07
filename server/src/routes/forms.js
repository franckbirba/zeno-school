import express from 'express';
import Form from '../models/Form.js';
import FormResponse from '../models/FormResponse.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { authenticateToken, requireRole, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// ==================== LIST & FILTER ====================

// GET all forms
router.get('/', optionalAuth, async (req, res) => {
  // #swagger.tags = ['Forms']
  // #swagger.summary = 'List all forms (public: published only; auth: all)'
  try {
    const { context, targetRole, active, search, mode, status } = req.query;
    const filter = {};

    if (!req.user) {
      filter.status = 'published';
      filter.active = true;
    } else {
      if (active !== undefined) filter.active = active === 'true';
      if (status) filter.status = status;
    }

    if (context) filter.context = context;
    if (targetRole) filter.targetRole = targetRole;
    if (mode) filter.mode = mode;

    let query = Form.find(filter);

    if (search) {
      query = query.or([
        { title: new RegExp(escapeRegex(search), 'i') },
        { description: new RegExp(escapeRegex(search), 'i') },
      ]);
    }

    const forms = await query.sort({ order: 1, createdAt: -1 });
    res.json(forms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET forms by context (MUST be before /:id to avoid route conflict)
router.get('/context/:context', async (req, res) => {
  // #swagger.tags = ['Forms']
  // #swagger.summary = 'List published forms by context'
  try {
    const forms = await Form.find({
      context: req.params.context,
      status: 'published',
      active: true,
    }).sort({ order: 1 });
    res.json(forms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET forms by role (MUST be before /:id to avoid route conflict)
router.get('/role/:role', async (req, res) => {
  // #swagger.tags = ['Forms']
  // #swagger.summary = 'List published forms targeting a role'
  try {
    const forms = await Form.find({
      $or: [{ targetRole: req.params.role }, { targetRole: 'all' }],
      status: 'published',
      active: true,
    }).sort({ order: 1 });
    res.json(forms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== SINGLE FORM CRUD ====================

// GET form by ID
router.get('/:id', optionalAuth, async (req, res) => {
  // #swagger.tags = ['Forms']
  // #swagger.summary = 'Get form by ID (strips quiz answers for unauthenticated)'
  try {
    const form = await Form.findById(req.params.id);
    if (!form) return res.status(404).json({ error: 'Form not found' });

    // For non-authenticated users, only return published forms
    // and strip quiz answers (isCorrect) from options
    if (!req.user && form.mode === 'quiz') {
      const formObj = form.toObject();
      formObj.pages = formObj.pages.map(page => ({
        ...page,
        fields: page.fields.map(field => ({
          ...field,
          options: field.options?.map(opt => ({ label: opt.label, value: opt.value })),
          explanation: undefined,
        })),
      }));
      return res.json(formObj);
    }

    res.json(form);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create form
router.post('/', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  // #swagger.tags = ['Forms']
  // #swagger.summary = 'Create a new form'
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      required: ["title"],
      properties: {
        title: { type: "string" },
        description: { type: "string" },
        mode: { type: "string", enum: ["form", "quiz", "survey"] },
        context: { type: "string" },
        targetRole: { type: "string" },
        pages: { type: "array" },
        displayMode: { type: "string", enum: ["classic", "typeform"] }
      }
    }}}
  } */
  try {
    const form = new Form({
      ...req.body,
      createdBy: req.user._id,
    });
    await form.save();
    res.status(201).json(form);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update form
router.put('/:id', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  // #swagger.tags = ['Forms']
  // #swagger.summary = 'Update a form'
  try {
    const form = await Form.findByIdAndUpdate(
      req.params.id,
      { ...req.body, lastModifiedBy: req.user._id },
      { new: true, runValidators: true }
    );
    if (!form) return res.status(404).json({ error: 'Form not found' });
    res.json(form);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE form (soft delete = archive)
router.delete('/:id', authenticateToken, requireRole('admin', 'director'), async (req, res) => {
  // #swagger.tags = ['Forms']
  // #swagger.summary = 'Archive a form (soft delete)'
  try {
    const form = await Form.findByIdAndUpdate(
      req.params.id,
      { status: 'archived', active: false },
      { new: true }
    );
    if (!form) return res.status(404).json({ error: 'Form not found' });
    res.json({ message: 'Form archived successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== FORM ACTIONS ====================

// PATCH toggle form active status
router.patch('/:id/toggle', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  // #swagger.tags = ['Forms']
  // #swagger.summary = 'Toggle form active/inactive status'
  try {
    const form = await Form.findById(req.params.id);
    if (!form) return res.status(404).json({ error: 'Form not found' });
    form.active = !form.active;
    await form.save();
    res.json(form);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST publish form
router.post('/:id/publish', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  // #swagger.tags = ['Forms']
  // #swagger.summary = 'Publish a form (requires at least one field)'
  try {
    const form = await Form.findById(req.params.id);
    if (!form) return res.status(404).json({ error: 'Form not found' });

    // Validate form has at least one field
    const fieldCount = form.pages?.reduce((c, p) => c + (p.fields?.length || 0), 0) || 0;
    if (fieldCount === 0) {
      return res.status(400).json({ error: 'Cannot publish a form with no fields' });
    }

    form.status = 'published';
    form.active = true;
    await form.save();
    res.json(form);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST duplicate form
router.post('/:id/duplicate', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  // #swagger.tags = ['Forms']
  // #swagger.summary = 'Duplicate a form as a draft'
  try {
    const original = await Form.findById(req.params.id);
    if (!original) return res.status(404).json({ error: 'Form not found' });

    const duplicate = new Form({
      ...original.toObject(),
      _id: undefined,
      title: `${original.title} (copie)`,
      status: 'draft',
      active: false,
      stats: { totalResponses: 0, completionRate: 0, averageTime: 0 },
      createdBy: req.user._id,
      createdAt: undefined,
      updatedAt: undefined,
    });

    await duplicate.save();
    res.status(201).json(duplicate);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== RESPONSES ====================

// POST submit form response
router.post('/:id/responses', optionalAuth, async (req, res) => {
  // #swagger.tags = ['Forms']
  // #swagger.summary = 'Submit a response to a form (scores quizzes automatically)'
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        answers: { type: "array", items: { type: "object", properties: { fieldId: { type: "string" }, value: {} } } },
        status: { type: "string", enum: ["complete", "partial"] },
        userType: { type: "string" },
        userEmail: { type: "string" },
        userName: { type: "string" },
        timeSpent: { type: "number" },
        source: { type: "string" }
      }
    }}}
  } */
  try {
    const form = await Form.findById(req.params.id);
    if (!form) return res.status(404).json({ error: 'Form not found' });

    const { answers, status: responseStatus } = req.body;

    // Build response
    const responseData = {
      formId: form._id,
      answers: answers || [],
      status: responseStatus || 'complete',
      userId: req.user?._id?.toString() || req.body.userId,
      userType: req.body.userType || (req.user ? 'staff' : 'anonymous'),
      userEmail: req.body.userEmail || req.user?.email,
      userName: req.body.userName || (req.user ? `${req.user.firstName} ${req.user.lastName}` : undefined),
      completedAt: responseStatus === 'complete' ? new Date() : undefined,
      timeSpent: req.body.timeSpent,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      source: req.body.source,
      currentPage: req.body.currentPage || 0,
    };

    // Quiz scoring
    if (form.mode === 'quiz' && responseStatus !== 'partial') {
      const allFields = form.getAllFields();
      const quizFields = allFields.filter(f =>
        ['radio', 'checkbox', 'select', 'multiselect'].includes(f.type) &&
        f.options?.some(o => o.isCorrect)
      );

      let correctCount = 0;
      let totalPoints = 0;
      const detailedResults = [];

      for (const field of quizFields) {
        const answer = answers?.find(a => a.fieldId === field.fieldId);
        const correctOptions = field.options.filter(o => o.isCorrect).map(o => o.value);
        const selectedValues = Array.isArray(answer?.value) ? answer.value : (answer?.value ? [answer.value] : []);

        const isCorrect = correctOptions.length === selectedValues.length &&
          correctOptions.every(v => selectedValues.includes(v));

        if (isCorrect) correctCount++;
        totalPoints += field.points || 1;

        detailedResults.push({
          fieldId: field.fieldId,
          isCorrect,
          points: isCorrect ? (field.points || 1) : 0,
        });
      }

      const score = totalPoints > 0 ? (correctCount / quizFields.length) * 100 : 0;

      responseData.quizResult = {
        score: Math.round(score * 10) / 10,
        correctCount,
        totalQuestions: quizFields.length,
        passed: form.quiz?.passingScore ? score >= form.quiz.passingScore : true,
        timeSpent: req.body.timeSpent,
        detailedResults,
      };
    }

    const formResponse = new FormResponse(responseData);
    await formResponse.save();

    // Update form stats
    if (responseStatus !== 'partial') {
      const totalResponses = await FormResponse.countDocuments({ formId: form._id, status: 'complete' });
      const avgTime = await FormResponse.aggregate([
        { $match: { formId: form._id, status: 'complete', timeSpent: { $gt: 0 } } },
        { $group: { _id: null, avg: { $avg: '$timeSpent' } } },
      ]);

      form.stats.totalResponses = totalResponses;
      form.stats.averageTime = avgTime[0]?.avg || 0;
      await form.save();
    }

    res.status(201).json(formResponse);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET form responses
router.get('/:id/responses', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  // #swagger.tags = ['Forms']
  // #swagger.summary = 'List responses for a form (paginated)'
  try {
    const { page = 1, limit = 50, status } = req.query;
    const filter = { formId: req.params.id };
    if (status) filter.status = status;

    const total = await FormResponse.countDocuments(filter);
    const responses = await FormResponse.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      data: responses,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==================== ANALYTICS ====================

// GET form analytics
router.get('/:id/analytics', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  // #swagger.tags = ['Forms']
  // #swagger.summary = 'Get analytics for a form (completion rate, time stats, quiz scores)'
  try {
    const form = await Form.findById(req.params.id);
    if (!form) return res.status(404).json({ error: 'Form not found' });

    const totalResponses = await FormResponse.countDocuments({ formId: req.params.id, status: 'complete' });
    const partialResponses = await FormResponse.countDocuments({ formId: req.params.id, status: 'partial' });

    const timeStats = await FormResponse.aggregate([
      { $match: { formId: form._id, status: 'complete', timeSpent: { $gt: 0 } } },
      { $group: { _id: null, avg: { $avg: '$timeSpent' }, min: { $min: '$timeSpent' }, max: { $max: '$timeSpent' } } },
    ]);

    // For quizzes, add score distribution
    let quizStats = null;
    if (form.mode === 'quiz') {
      const scores = await FormResponse.aggregate([
        { $match: { formId: form._id, status: 'complete', 'quizResult.score': { $exists: true } } },
        { $group: {
          _id: null,
          avgScore: { $avg: '$quizResult.score' },
          passCount: { $sum: { $cond: ['$quizResult.passed', 1, 0] } },
          failCount: { $sum: { $cond: ['$quizResult.passed', 0, 1] } },
        }},
      ]);
      quizStats = scores[0] || { avgScore: 0, passCount: 0, failCount: 0 };
    }

    res.json({
      formId: req.params.id,
      totalResponses,
      partialResponses,
      completionRate: totalResponses + partialResponses > 0
        ? Math.round((totalResponses / (totalResponses + partialResponses)) * 100)
        : 0,
      timeStats: timeStats[0] || { avg: 0, min: 0, max: 0 },
      quizStats,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET form statistics (legacy endpoint)
router.get('/:id/stats', async (req, res) => {
  try {
    const form = await Form.findById(req.params.id);
    if (!form) return res.status(404).json({ error: 'Form not found' });
    const totalResponses = await FormResponse.countDocuments({ formId: req.params.id });
    res.json({ formId: req.params.id, totalResponses, stats: form.stats });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
