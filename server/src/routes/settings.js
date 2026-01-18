import express from 'express';
import AppSettings from '../models/AppSettings.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// GET /api/settings - Get application settings (public pour certains champs)
router.get('/', async (req, res) => {
  try {
    let settings = await AppSettings.findOne({ key: 'default' })
      .populate('admission.englishQuizId', 'name description duration passingScore')
      .populate('admission.technicalQuizzes.quizId', 'name description duration passingScore')
      .populate('admission.submissionEmailTemplateId', 'id name subject');

    if (!settings) {
      // Créer les settings par défaut s'ils n'existent pas
      try {
        settings = new AppSettings({
          key: 'default',
          requiredDocuments: ['id_card', 'birth_certificate', 'photo'],
        });
        await settings.save();
        // Repopuler après sauvegarde
        settings = await AppSettings.findOne({ key: 'default' })
          .populate('admission.englishQuizId', 'name description duration passingScore')
          .populate('admission.technicalQuizzes.quizId', 'name description duration passingScore')
          .populate('admission.submissionEmailTemplateId', 'id name subject');
      } catch (saveError) {
        // Si erreur de duplicate key, refaire une recherche (race condition)
        if (saveError.code === 11000) {
          settings = await AppSettings.findOne({ key: 'default' })
            .populate('admission.englishQuizId', 'name description duration passingScore')
            .populate('admission.technicalQuizzes.quizId', 'name description duration passingScore')
            .populate('admission.submissionEmailTemplateId', 'id name subject');
        } else {
          throw saveError;
        }
      }
    }

    // Convert to plain object and handle Map types
    const settingsObj = settings.toObject();
    if (settingsObj.admission?.pipelineEmailTemplates) {
      settingsObj.admission.pipelineEmailTemplates = Object.fromEntries(
        settingsObj.admission.pipelineEmailTemplates
      );
    }

    res.json(settingsObj);
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/settings - Update application settings (admin only)
router.put('/', authenticateToken, requireRole('admin', 'director'), async (req, res) => {
  try {
    let settings = await AppSettings.findOne({ key: 'default' });

    if (!settings) {
      settings = new AppSettings({ key: 'default', ...req.body });
    } else {
      Object.assign(settings, req.body);
    }

    await settings.save();

    // Repopuler avant de retourner
    await settings.populate('admission.englishQuizId', 'name description duration passingScore');
    await settings.populate('admission.technicalQuizzes.quizId', 'name description duration passingScore');
    await settings.populate('admission.submissionEmailTemplateId', 'id name subject');

    // Convert to plain object and handle Map types
    const settingsObj = settings.toObject();
    if (settingsObj.admission?.pipelineEmailTemplates) {
      settingsObj.admission.pipelineEmailTemplates = Object.fromEntries(
        settingsObj.admission.pipelineEmailTemplates
      );
    }

    res.json(settingsObj);
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/settings/admission/english-quiz - Set English quiz (admin only)
router.put('/admission/english-quiz', authenticateToken, requireRole('admin', 'director'), async (req, res) => {
  try {
    const { quizId } = req.body;

    let settings = await AppSettings.findOne({ key: 'default' });

    if (!settings) {
      settings = new AppSettings({
        key: 'default',
        admission: { englishQuizId: quizId },
      });
    } else {
      settings.admission = settings.admission || {};
      settings.admission.englishQuizId = quizId;
    }

    await settings.save();
    await settings.populate('admission.englishQuizId', 'name description duration passingScore');

    res.json({
      success: true,
      message: 'English quiz configured successfully',
      englishQuiz: settings.admission.englishQuizId,
    });
  } catch (error) {
    console.error('Error setting English quiz:', error);
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/settings/admission/technical-quiz - Set technical quiz for a program (admin only)
router.put('/admission/technical-quiz', authenticateToken, requireRole('admin', 'director'), async (req, res) => {
  try {
    const { program, quizId } = req.body;

    if (!program) {
      return res.status(400).json({ error: 'Program is required' });
    }

    let settings = await AppSettings.findOne({ key: 'default' });

    if (!settings) {
      settings = new AppSettings({
        key: 'default',
        admission: { technicalQuizzes: [{ program, quizId }] },
      });
    } else {
      settings.admission = settings.admission || {};
      settings.admission.technicalQuizzes = settings.admission.technicalQuizzes || [];

      // Trouver et mettre à jour ou ajouter
      const existingIndex = settings.admission.technicalQuizzes.findIndex(
        tq => tq.program === program
      );

      if (existingIndex !== -1) {
        settings.admission.technicalQuizzes[existingIndex].quizId = quizId;
      } else {
        settings.admission.technicalQuizzes.push({ program, quizId });
      }
    }

    await settings.save();
    await settings.populate('admission.technicalQuizzes.quizId', 'name description duration passingScore');

    res.json({
      success: true,
      message: `Technical quiz configured for ${program}`,
      technicalQuizzes: settings.admission.technicalQuizzes,
    });
  } catch (error) {
    console.error('Error setting technical quiz:', error);
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/settings/admission/pipeline-template
// Set email template for a specific pipeline stage
router.put('/admission/pipeline-template', authenticateToken, requireRole('admin', 'director'), async (req, res) => {
  try {
    const { stage, templateId } = req.body;

    if (!stage) {
      return res.status(400).json({ error: 'Stage is required' });
    }

    let settings = await AppSettings.findOne();
    if (!settings) {
      settings = new AppSettings();
    }

    if (!settings.admission) {
      settings.admission = {};
    }

    if (!settings.admission.pipelineEmailTemplates) {
      settings.admission.pipelineEmailTemplates = new Map();
    }

    if (templateId) {
      settings.admission.pipelineEmailTemplates.set(stage, templateId);
    } else {
      // Remove template if null
      settings.admission.pipelineEmailTemplates.delete(stage);
    }

    settings.markModified('admission.pipelineEmailTemplates');
    await settings.save();

    // Convert Map to plain object for response
    const templatesObj = Object.fromEntries(settings.admission.pipelineEmailTemplates || new Map());

    res.json({
      success: true,
      message: `Pipeline template configured for stage ${stage}`,
      pipelineEmailTemplates: templatesObj,
    });
  } catch (error) {
    console.error('Error setting pipeline template:', error);
    res.status(400).json({ error: error.message });
  }
});

export default router;
