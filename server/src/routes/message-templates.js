import express from 'express';
import MessageTemplate from '../models/MessageTemplate.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';
import { getCommonTemplateVariables } from '../utils/templateUtils.js';

const router = express.Router();

// All message template routes require authentication and admin/staff roles
router.use(authenticateToken);
router.use(requireRole('admin', 'director', 'pedagogy', 'staff'));
router.use(requirePageAccess('templates'));

// GET - Get available template variables
router.get('/variables', async (req, res) => {
  try {
    const variables = getCommonTemplateVariables();

    res.json({
      success: true,
      variables,
    });
  } catch (error) {
    console.error('Error fetching template variables:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching template variables',
      error: error.message,
    });
  }
});

// GET - List all templates (with optional filters)
router.get('/', async (req, res) => {
  try {
    const { type, category, active } = req.query;

    const filter = {};
    if (type) filter.type = type;
    if (category) filter.category = category;
    if (active !== undefined) filter.active = active === 'true';

    const templates = await MessageTemplate.find(filter).sort({ category: 1, name: 1 });

    res.json({
      success: true,
      templates,
    });
  } catch (error) {
    console.error('Error fetching templates:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching templates',
      error: error.message,
    });
  }
});

// GET - Get single template by ID
router.get('/:id', async (req, res) => {
  try {
    const template = await MessageTemplate.findById(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found',
      });
    }

    res.json({
      success: true,
      template,
    });
  } catch (error) {
    console.error('Error fetching template:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching template',
      error: error.message,
    });
  }
});

// POST - Create new template
router.post('/', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        type: { type: "string" },
        category: { type: "string" },
        categories: { type: "array", items: { type: "string" } },
        subject: { type: "string" },
        body: { type: "string" },
        variables: { type: "array", items: { type: "string" } },
        active: { type: "boolean" }
      }
    }}}
  } */
  try {
    const { name, type, category, categories, subject, body, variables, active } = req.body;

    // Validation
    if (!name || !type || !body) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: name, type, body',
      });
    }

    // Extract variables from body
    const extractedVars = [];
    const regex = /\{(\w+)\}/g;
    let match;
    while ((match = regex.exec(body)) !== null) {
      if (!extractedVars.includes(match[1])) {
        extractedVars.push(match[1]);
      }
    }
    if (subject) {
      regex.lastIndex = 0;
      while ((match = regex.exec(subject)) !== null) {
        if (!extractedVars.includes(match[1])) {
          extractedVars.push(match[1]);
        }
      }
    }

    const template = new MessageTemplate({
      name,
      type,
      category: category || (categories && categories[0]), // Keep legacy field for backward compatibility
      categories: categories || (category ? [category] : []), // New field
      subject,
      body,
      variables: variables || extractedVars,
      active: active !== undefined ? active : true,
    });

    await template.save();

    res.status(201).json({
      success: true,
      template,
      message: 'Template created successfully',
    });
  } catch (error) {
    console.error('Error creating template:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating template',
      error: error.message,
    });
  }
});

// PUT - Update template
router.put('/:id', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        type: { type: "string" },
        category: { type: "string" },
        categories: { type: "array", items: { type: "string" } },
        subject: { type: "string" },
        body: { type: "string" },
        variables: { type: "array", items: { type: "string" } },
        active: { type: "boolean" }
      }
    }}}
  } */
  try {
    const { name, type, category, categories, subject, body, variables, active } = req.body;

    const template = await MessageTemplate.findById(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found',
      });
    }

    // Update fields
    if (name) template.name = name;
    if (type) template.type = type;

    // Handle categories (new) and category (legacy)
    if (categories !== undefined) {
      template.categories = categories;
      template.category = categories[0] || null; // Keep legacy field synced
    } else if (category !== undefined) {
      template.category = category;
      template.categories = category ? [category] : [];
    }

    if (subject !== undefined) template.subject = subject;
    if (body) {
      template.body = body;

      // Re-extract variables if body changed
      const extractedVars = [];
      const regex = /\{(\w+)\}/g;
      let match;
      while ((match = regex.exec(body)) !== null) {
        if (!extractedVars.includes(match[1])) {
          extractedVars.push(match[1]);
        }
      }
      if (template.subject) {
        regex.lastIndex = 0;
        while ((match = regex.exec(template.subject)) !== null) {
          if (!extractedVars.includes(match[1])) {
            extractedVars.push(match[1]);
          }
        }
      }
      template.variables = variables || extractedVars;
    }
    if (active !== undefined) template.active = active;

    await template.save();

    res.json({
      success: true,
      template,
      message: 'Template updated successfully',
    });
  } catch (error) {
    console.error('Error updating template:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating template',
      error: error.message,
    });
  }
});

// DELETE - Delete template
router.delete('/:id', async (req, res) => {
  try {
    const template = await MessageTemplate.findById(req.params.id);

    if (!template) {
      return res.status(404).json({
        success: false,
        message: 'Template not found',
      });
    }

    // Don't allow deleting default templates
    if (template.isDefault) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete default templates. Deactivate them instead.',
      });
    }

    await MessageTemplate.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Template deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting template:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting template',
      error: error.message,
    });
  }
});

// POST - Duplicate template
router.post('/:id/duplicate', async (req, res) => {
  // #swagger.requestBody = false
  try {
    const original = await MessageTemplate.findById(req.params.id);

    if (!original) {
      return res.status(404).json({
        success: false,
        message: 'Template not found',
      });
    }

    const duplicate = new MessageTemplate({
      name: `${original.name} (Copie)`,
      type: original.type,
      category: original.category,
      categories: original.categories || (original.category ? [original.category] : []),
      subject: original.subject,
      body: original.body,
      variables: original.variables,
      active: true,
      isDefault: false,
    });

    await duplicate.save();

    res.status(201).json({
      success: true,
      template: duplicate,
      message: 'Template duplicated successfully',
    });
  } catch (error) {
    console.error('Error duplicating template:', error);
    res.status(500).json({
      success: false,
      message: 'Error duplicating template',
      error: error.message,
    });
  }
});

export default router;
