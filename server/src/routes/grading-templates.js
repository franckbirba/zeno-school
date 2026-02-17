import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to grading templates JSON file
const TEMPLATES_PATH = path.join(__dirname, '../../..', 'data', 'grading-templates.json');

// All grading template routes require authentication and staff roles
router.use(authenticateToken);
router.use(requireRole('admin', 'director', 'pedagogy', 'staff'));
router.use(requirePageAccess('epitech-grading'));

// GET all grading templates
router.get('/', async (req, res) => {
  try {
    if (!fs.existsSync(TEMPLATES_PATH)) {
      return res.json([]);
    }

    const data = fs.readFileSync(TEMPLATES_PATH, 'utf8');
    const jsonData = JSON.parse(data);

    // Extract the templates object (nested inside the JSON)
    const templates = jsonData.templates || {};

    // Transform to array format with template names as keys
    const templateList = Object.entries(templates).map(([name, template]) => ({
      name,
      ...template,
    }));

    res.json(templateList);
  } catch (error) {
    console.error('Error reading grading templates:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET single template by name
router.get('/:templateName', async (req, res) => {
  try {
    const { templateName } = req.params;

    if (!fs.existsSync(TEMPLATES_PATH)) {
      return res.status(404).json({ error: 'Templates file not found' });
    }

    const data = fs.readFileSync(TEMPLATES_PATH, 'utf8');
    const jsonData = JSON.parse(data);

    // Extract the templates object (nested inside the JSON)
    const templates = jsonData.templates || {};

    const template = templates[templateName];
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    res.json({ name: templateName, ...template });
  } catch (error) {
    console.error('Error reading grading template:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
