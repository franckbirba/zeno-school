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
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        requiredDocuments: { type: "array", items: { type: "string" } },
        admission: { type: "object" },
        general: { type: "object" }
      }
    }}}
  } */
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
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        quizId: { type: "string" }
      }
    }}}
  } */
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
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        program: { type: "string" },
        quizId: { type: "string" }
      }
    }}}
  } */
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
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        stage: { type: "string" },
        templateId: { type: "string" }
      }
    }}}
  } */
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

// DELETE /api/settings/stubs — Delete all demo stub data (_isStub: true)
router.delete('/stubs', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const mongoose = (await import('mongoose')).default;
    const collections = await mongoose.connection.db.listCollections().toArray();
    const results = {};
    let totalDeleted = 0;

    for (const coll of collections) {
      const collection = mongoose.connection.db.collection(coll.name);
      const { deletedCount } = await collection.deleteMany({ _isStub: true });
      if (deletedCount > 0) {
        results[coll.name] = deletedCount;
        totalDeleted += deletedCount;
      }
    }

    console.log(`[Settings] 🗑️ Deleted ${totalDeleted} stub records across ${Object.keys(results).length} collections`);
    res.json({ message: `${totalDeleted} demo records deleted`, details: results });
  } catch (error) {
    console.error('Error deleting stubs:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/settings/stubs/count — Count all stub records
router.get('/stubs/count', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const mongoose = (await import('mongoose')).default;
    const collections = await mongoose.connection.db.listCollections().toArray();
    const counts = {};
    let total = 0;

    for (const coll of collections) {
      const collection = mongoose.connection.db.collection(coll.name);
      const count = await collection.countDocuments({ _isStub: true });
      if (count > 0) {
        counts[coll.name] = count;
        total += count;
      }
    }

    res.json({ total, collections: counts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/settings/export-db — Export all collections as JSON (admin-only)
router.get('/export-db', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const mongoose = (await import('mongoose')).default;
    const collections = await mongoose.connection.db.listCollections().toArray();
    const exportData = {
      _meta: {
        exportedAt: new Date().toISOString(),
        version: '1.0',
        source: process.env.NODE_ENV || 'development',
      },
    };

    // Skip system collections and large tracking collections
    const skip = ['sessions', 'system.views', 'trackingevents', 'trackingdailysummaries'];

    for (const coll of collections) {
      if (skip.includes(coll.name)) continue;
      const docs = await mongoose.connection.db.collection(coll.name).find({}).toArray();
      if (docs.length > 0) {
        exportData[coll.name] = docs;
      }
    }

    const totalRecords = Object.entries(exportData)
      .filter(([k]) => k !== '_meta')
      .reduce((sum, [, docs]) => sum + docs.length, 0);
    exportData._meta.totalRecords = totalRecords;
    exportData._meta.collections = Object.keys(exportData).filter(k => k !== '_meta').length;

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=zeno-export-${Date.now()}.json`);
    res.json(exportData);
  } catch (error) {
    console.error('Error exporting DB:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/settings/import-db — Import collections from JSON (admin-only)
router.post('/import-db', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const mongoose = (await import('mongoose')).default;
    const data = req.body;

    if (!data || !data._meta) {
      return res.status(400).json({ error: 'Invalid export file — missing _meta' });
    }

    const results = {};
    let totalImported = 0;

    // Skip system/meta keys
    const skip = ['_meta', 'users', 'sessions', 'appsettings'];

    for (const [collName, docs] of Object.entries(data)) {
      if (skip.includes(collName) || !Array.isArray(docs)) continue;

      const collection = mongoose.connection.db.collection(collName);

      // Upsert each document by _id to avoid duplicates
      let inserted = 0;
      for (const doc of docs) {
        try {
          const id = doc._id;
          // Remove _id for upsert (MongoDB will use it from the filter)
          const { _id, ...docWithoutId } = doc;
          await collection.updateOne(
            { _id: typeof id === 'string' ? new mongoose.Types.ObjectId(id) : id },
            { $setOnInsert: docWithoutId },
            { upsert: true }
          );
          inserted++;
        } catch (e) {
          // Skip individual doc errors (duplicates, etc.)
        }
      }

      if (inserted > 0) {
        results[collName] = inserted;
        totalImported += inserted;
      }
    }

    console.log(`[Settings] 📥 Imported ${totalImported} records across ${Object.keys(results).length} collections`);
    res.json({
      message: `${totalImported} records imported`,
      source: data._meta,
      details: results,
    });
  } catch (error) {
    console.error('Error importing DB:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
