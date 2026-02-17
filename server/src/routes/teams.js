import express from 'express';
import Team from '../models/Team.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);
// GET is open to all authenticated users (needed for sidebar/page-access resolution)
// Write operations are restricted to admin/director per-route below

// GET /api/teams - list all teams
router.get('/', async (req, res) => {
  try {
    const teams = await Team.find().sort({ order: 1, createdAt: 1 });
    res.json(teams);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/teams - create a new team
router.post('/', requireRole('admin', 'director'), async (req, res) => {
  try {
    const { slug, label, description, color, bg, modules, rights } = req.body;

    if (!slug || !label) {
      return res.status(400).json({ error: 'slug and label are required' });
    }

    const existing = await Team.findOne({ slug: slug.toLowerCase().trim() });
    if (existing) {
      return res.status(400).json({ error: 'A team with this slug already exists' });
    }

    const team = new Team({
      slug: slug.toLowerCase().trim(),
      label,
      description: description || '',
      color: color || 'text-gray-600',
      bg: bg || 'bg-gray-50',
      modules: modules || [],
      rights: rights || [],
      isDefault: false,
    });

    await team.save();
    res.status(201).json(team);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/teams/:id - update a team
router.put('/:id', requireRole('admin', 'director'), async (req, res) => {
  try {
    const { label, description, color, bg, modules, rights } = req.body;

    const team = await Team.findByIdAndUpdate(
      req.params.id,
      { label, description, color, bg, modules, rights },
      { new: true, runValidators: true }
    );

    if (!team) {
      return res.status(404).json({ error: 'Team not found' });
    }

    res.json(team);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE /api/teams/:id - delete a team (not allowed for default teams)
router.delete('/:id', requireRole('admin', 'director'), async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({ error: 'Team not found' });
    }

    if (team.isDefault) {
      return res.status(403).json({ error: 'Cannot delete a built-in team' });
    }

    await Team.findByIdAndDelete(req.params.id);
    res.json({ message: 'Team deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
