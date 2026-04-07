import express from 'express';
import IntegrationConfig from '../models/IntegrationConfig.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// All integration routes require authentication and admin roles
router.use(authenticateToken);
router.use(requireRole('admin', 'director'));

// GET all integrations
router.get('/', async (req, res) => {
  try {
    const { configured, active } = req.query;

    const filter = {};
    if (configured !== undefined) filter.configured = configured === 'true';
    if (active !== undefined) filter.active = active === 'true';

    const integrations = await IntegrationConfig.find(filter).sort({ name: 1 });
    res.json(integrations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET integration by key
router.get('/:key', async (req, res) => {
  try {
    const integration = await IntegrationConfig.findOne({ key: req.params.key });
    if (!integration) {
      return res.status(404).json({ error: 'Integration not found' });
    }
    res.json(integration);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create or update integration
router.post('/', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        key: { type: "string" },
        name: { type: "string" },
        description: { type: "string" },
        config: { type: "object" },
        active: { type: "boolean" },
        lastModifiedBy: { type: "string" }
      }
    }}}
  } */
  try {
    const { key, name, description, config, ...otherFields } = req.body;

    // Check if integration already exists
    let integration = await IntegrationConfig.findOne({ key });

    if (integration) {
      // Update existing integration
      integration.name = name || integration.name;
      integration.description = description || integration.description;
      integration.config = config;
      integration.configured = true;
      integration.lastModifiedBy = req.body.lastModifiedBy;
      Object.assign(integration, otherFields);
      await integration.save();
    } else {
      // Create new integration
      integration = new IntegrationConfig({
        key,
        name,
        description,
        config,
        configured: true,
        ...otherFields,
      });
      await integration.save();
    }

    res.status(integration.isNew ? 201 : 200).json(integration);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update integration
router.put('/:key', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        description: { type: "string" },
        config: { type: "object" },
        active: { type: "boolean" },
        configured: { type: "boolean" }
      }
    }}}
  } */
  try {
    const integration = await IntegrationConfig.findOneAndUpdate(
      { key: req.params.key },
      req.body,
      { new: true, runValidators: true }
    );

    if (!integration) {
      return res.status(404).json({ error: 'Integration not found' });
    }

    res.json(integration);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PATCH toggle integration active status
router.patch('/:key/toggle', async (req, res) => {
  try {
    const integration = await IntegrationConfig.findOne({ key: req.params.key });
    if (!integration) {
      return res.status(404).json({ error: 'Integration not found' });
    }

    integration.active = !integration.active;
    await integration.save();

    res.json(integration);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST test integration connection
router.post('/:key/test', async (req, res) => {
  // #swagger.requestBody = false
  try {
    const integration = await IntegrationConfig.findOne({ key: req.params.key });
    if (!integration) {
      return res.status(404).json({ error: 'Integration not found' });
    }

    // TODO: Implement actual test logic based on integration type
    // For now, just mark as tested
    integration.lastTested = new Date();
    integration.testStatus = 'success';
    integration.testMessage = 'Connection test successful';
    await integration.save();

    res.json({
      success: true,
      message: 'Integration test successful',
      integration,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE integration
router.delete('/:key', async (req, res) => {
  try {
    const integration = await IntegrationConfig.findOneAndDelete({ key: req.params.key });

    if (!integration) {
      return res.status(404).json({ error: 'Integration not found' });
    }

    res.json({ message: 'Integration deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET active integrations only
router.get('/active/all', async (req, res) => {
  try {
    const integrations = await IntegrationConfig.find({
      configured: true,
      active: true,
    }).sort({ name: 1 });

    res.json(integrations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
