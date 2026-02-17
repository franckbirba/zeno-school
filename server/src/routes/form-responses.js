import express from 'express';
import FormResponse from '../models/FormResponse.js';
import Form from '../models/Form.js';
import Candidate from '../models/Candidate.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateToken);

// GET all responses
router.get('/', async (req, res) => {
  try {
    const { formId, userId, userType } = req.query;

    const filter = {};
    if (formId) filter.formId = formId;
    if (userId) filter.userId = userId;
    if (userType) filter.userType = userType;

    const responses = await FormResponse.find(filter)
      .populate('formId')
      .sort({ completedAt: -1 });

    res.json(responses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET response by ID
router.get('/:id', async (req, res) => {
  try {
    const response = await FormResponse.findById(req.params.id).populate('formId');
    if (!response) {
      return res.status(404).json({ error: 'Response not found' });
    }
    res.json(response);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create/submit response
router.post('/', async (req, res) => {
  try {
    const {
      formId,
      surveyId,
      userId,
      userType,
      userEmail,
      userName,
      responseId,
      data,
      timeSpent,
    } = req.body;

    // Create response
    const response = new FormResponse({
      formId,
      surveyId,
      userId,
      userType,
      userEmail,
      userName,
      responseId,
      data,
      completedAt: new Date(),
      timeSpent,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    await response.save();

    // Update form statistics
    const form = await Form.findById(formId);
    if (form) {
      form.stats.totalResponses += 1;
      if (timeSpent && form.stats.averageTime) {
        form.stats.averageTime =
          (form.stats.averageTime * (form.stats.totalResponses - 1) + timeSpent) /
          form.stats.totalResponses;
      } else if (timeSpent) {
        form.stats.averageTime = timeSpent;
      }
      await form.save();
    }

    // Update candidate if applicable
    if (userType === 'candidate') {
      const candidate = await Candidate.findById(userId);
      if (candidate) {
        candidate.formResponses.push({
          formId,
          surveyId,
          responseId,
          completedAt: new Date(),
          data,
        });
        candidate.completedSteps.form = true;
        await candidate.save();
      }
    }

    res.status(201).json(response);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET responses for a specific form
router.get('/form/:formId', async (req, res) => {
  try {
    const responses = await FormResponse.find({ formId: req.params.formId })
      .sort({ completedAt: -1 });

    res.json(responses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET responses for a specific user
router.get('/user/:userId', async (req, res) => {
  try {
    const { userType } = req.query;
    const filter = { userId: req.params.userId };
    if (userType) filter.userType = userType;

    const responses = await FormResponse.find(filter)
      .populate('formId')
      .sort({ completedAt: -1 });

    res.json(responses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET check if user has completed a form
router.get('/check/:formId/:userId', async (req, res) => {
  try {
    const { formId, userId } = req.params;

    const response = await FormResponse.findOne({ formId, userId });

    res.json({
      completed: !!response,
      response: response || null,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE response
router.delete('/:id', async (req, res) => {
  try {
    const response = await FormResponse.findByIdAndDelete(req.params.id);

    if (!response) {
      return res.status(404).json({ error: 'Response not found' });
    }

    // Update form statistics
    const form = await Form.findById(response.formId);
    if (form && form.stats.totalResponses > 0) {
      form.stats.totalResponses -= 1;
      await form.save();
    }

    res.json({ message: 'Response deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
