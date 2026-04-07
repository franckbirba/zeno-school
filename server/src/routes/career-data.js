import express from 'express';
import CareerData from '../models/CareerData.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';
import SEED_DATA from '../data/reference-seed-data.js';

const router = express.Router();

// ========== PUBLIC SEARCH (before restrictive middleware) ==========

// GET search career data by type and query
// Used by ChipInput for auto-suggestions (candidates, students, staff)
router.get('/search', authenticateToken, async (req, res) => {
  try {
    const { type, q, limit = 10 } = req.query;

    if (!type) {
      return res.status(400).json({ error: 'Type is required' });
    }

    if (!q || q.length < 1) {
      // Return popular items if no query
      const popular = await CareerData.find({ type, isActive: true })
        .sort({ usageCount: -1 })
        .limit(parseInt(limit))
        .select('value metadata usageCount');
      return res.json(popular);
    }

    const results = await CareerData.search(type, q, parseInt(limit));
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// All remaining routes require career-center page access
router.use(authenticateToken);
router.use(requirePageAccess('career-center'));

// ========== GET BY TYPE ==========

// GET all entries of a specific type
router.get('/type/:type', async (req, res) => {
  try {
    const { type } = req.params;
    const { limit = 100, sort = 'usageCount' } = req.query;

    const sortOptions = {
      usageCount: { usageCount: -1, value: 1 },
      alphabetical: { value: 1 },
      recent: { createdAt: -1 },
    };

    const entries = await CareerData.find({ type, isActive: true })
      .sort(sortOptions[sort] || sortOptions.usageCount)
      .limit(parseInt(limit))
      .select('value metadata usageCount');

    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== CREATE / GET OR CREATE ==========

// POST create or get existing entry (increments usage count if exists)
router.post('/', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        type: { type: "string" },
        value: { type: "string" },
        metadata: { type: "object" }
      }
    }}}
  } */
  try {
    const { type, value, metadata = {} } = req.body;

    if (!type || !value) {
      return res.status(400).json({ error: 'Type and value are required' });
    }

    const entry = await CareerData.getOrCreate(type, value, metadata, req.user?.id);
    res.status(201).json(entry);
  } catch (error) {
    if (error.code === 11000) {
      // Duplicate key error - entry already exists, just return it
      const normalizedValue = req.body.value
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      const existing = await CareerData.findOne({ type: req.body.type, normalizedValue });
      if (existing) {
        return res.json(existing);
      }
    }
    res.status(400).json({ error: error.message });
  }
});

// POST batch create multiple entries
router.post('/batch', requireRole('admin', 'director', 'pedagogy', 'career'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        entries: { type: "array", items: {
          type: "object",
          properties: {
            type: { type: "string" },
            value: { type: "string" },
            metadata: { type: "object" }
          }
        }}
      }
    }}}
  } */
  try {
    const { entries } = req.body;

    if (!Array.isArray(entries) || entries.length === 0) {
      return res.status(400).json({ error: 'Entries array is required' });
    }

    const results = {
      created: 0,
      updated: 0,
      errors: [],
    };

    for (const entry of entries) {
      try {
        const { type, value, metadata = {} } = entry;
        if (type && value) {
          const result = await CareerData.getOrCreate(type, value, metadata, req.user?.id);
          if (result.usageCount === 1) {
            results.created++;
          } else {
            results.updated++;
          }
        }
      } catch (err) {
        results.errors.push({ entry, error: err.message });
      }
    }

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== UPDATE ==========

// PUT update entry (admin only)
router.put('/:id', requireRole('admin', 'director'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        value: { type: "string" },
        metadata: { type: "object" },
        isActive: { type: "boolean" }
      }
    }}}
  } */
  try {
    const { value, metadata, isActive } = req.body;
    const updateData = {};

    if (value !== undefined) {
      updateData.value = value.trim();
      updateData.normalizedValue = value
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
    }
    if (metadata !== undefined) updateData.metadata = metadata;
    if (isActive !== undefined) updateData.isActive = isActive;

    const entry = await CareerData.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!entry) {
      return res.status(404).json({ error: 'Entry not found' });
    }

    res.json(entry);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ========== DELETE ==========

// DELETE entry (admin only - soft delete by setting isActive to false)
router.delete('/:id', requireRole('admin', 'director'), async (req, res) => {
  try {
    const entry = await CareerData.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!entry) {
      return res.status(404).json({ error: 'Entry not found' });
    }

    res.json({ message: 'Entry deactivated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== SEED DATA ==========

// POST seed initial data (admin only)
// Uses shared SEED_DATA from server/src/data/reference-seed-data.js
router.post('/seed', requireRole('admin', 'director'), async (req, res) => {
  try {
    const results = { created: 0, updated: 0, errors: [] };

    for (const [type, entries] of Object.entries(SEED_DATA)) {
      for (const entry of entries) {
        try {
          const value = typeof entry === 'string' ? entry : entry.value;
          const metadata = typeof entry === 'string' ? {} : (entry.metadata || {});

          const result = await CareerData.getOrCreate(type, value, metadata, req.user?.id);
          if (result.usageCount === 1) {
            results.created++;
          } else {
            results.updated++;
          }
        } catch (err) {
          results.errors.push({ type, entry, error: err.message });
        }
      }
    }

    res.json({
      message: `Seed completed: ${results.created} created, ${results.updated} already existed`,
      ...results,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== STATS ==========

// GET stats by type
router.get('/stats', requireRole('admin', 'director', 'career'), async (req, res) => {
  try {
    const stats = await CareerData.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          totalUsage: { $sum: '$usageCount' },
        },
      },
    ]);

    const result = {};
    stats.forEach(s => {
      result[s._id] = { count: s.count, totalUsage: s.totalUsage };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
