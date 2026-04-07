import express from 'express';
import Badge from '../models/Badge.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();

// All badge routes require authentication
router.use(authenticateToken);
router.use(requirePageAccess('achievements'));

// GET all badges
router.get('/', async (req, res) => {
  try {
    const { category, rarity, isActive } = req.query;

    const filter = {};
    if (category) filter.category = category;
    if (rarity) filter.rarity = rarity;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const badges = await Badge.find(filter).sort({ rarity: 1, name: 1 });
    res.json(badges);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET badge by ID
router.get('/:id', async (req, res) => {
  try {
    const badge = await Badge.findById(req.params.id);
    if (!badge) {
      return res.status(404).json({ error: 'Badge not found' });
    }
    res.json(badge);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create badge (admin only)
router.post('/', requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        description: { type: "string" },
        xp: { type: "number" },
        rarity: { type: "string" },
        category: { type: "string" },
        icon: { type: "string" },
        isActive: { type: "boolean" },
        criteria: { type: "string" }
      }
    }}}
  } */
  try {
    const badge = new Badge(req.body);
    await badge.save();
    res.status(201).json(badge);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update badge (admin only)
router.put('/:id', requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        description: { type: "string" },
        xp: { type: "number" },
        rarity: { type: "string" },
        category: { type: "string" },
        icon: { type: "string" },
        isActive: { type: "boolean" },
        criteria: { type: "string" }
      }
    }}}
  } */
  try {
    const badge = await Badge.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!badge) {
      return res.status(404).json({ error: 'Badge not found' });
    }

    res.json(badge);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE badge (admin only)
router.delete('/:id', requireRole('admin', 'director'), async (req, res) => {
  try {
    const badge = await Badge.findByIdAndDelete(req.params.id);

    if (!badge) {
      return res.status(404).json({ error: 'Badge not found' });
    }

    res.json({ message: 'Badge deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
