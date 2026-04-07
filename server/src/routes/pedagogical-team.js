import express from 'express';
import PedagogicalTeam from '../models/PedagogicalTeam.js';

const router = express.Router();

// GET /api/pedagogical-team - List all team members
router.get('/', async (req, res) => {
  try {
    const { role, status, search } = req.query;

    const filter = {};

    if (role) {
      filter.role = role;
    }

    if (status) {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { specialization: { $regex: search, $options: 'i' } }
      ];
    }

    const members = await PedagogicalTeam.find(filter)
      .populate('moduleIds', 'name code')
      .populate('promotionIds', 'name code')
      .sort({ lastName: 1, firstName: 1 });

    res.json(members);
  } catch (error) {
    console.error('Error fetching pedagogical team:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/pedagogical-team/:id - Get single team member
router.get('/:id', async (req, res) => {
  try {
    const member = await PedagogicalTeam.findById(req.params.id)
      .populate('moduleIds', 'name code credits')
      .populate('promotionIds', 'name code year');

    if (!member) {
      return res.status(404).json({ error: 'Team member not found' });
    }

    res.json(member);
  } catch (error) {
    console.error('Error fetching team member:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/pedagogical-team - Create new team member
router.post('/', async (req, res) => {
  try {
    const memberData = req.body;

    // Check for duplicate email
    const existingMember = await PedagogicalTeam.findOne({ email: memberData.email });
    if (existingMember) {
      return res.status(400).json({ error: 'A team member with this email already exists' });
    }

    const member = new PedagogicalTeam(memberData);
    await member.save();

    // Populate references before returning
    await member.populate('moduleIds', 'name code');
    await member.populate('promotionIds', 'name code');

    res.status(201).json(member);
  } catch (error) {
    console.error('Error creating team member:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/pedagogical-team/:id - Update team member
router.put('/:id', async (req, res) => {
  try {
    const updates = req.body;

    // Check for duplicate email (excluding current member)
    if (updates.email) {
      const existingMember = await PedagogicalTeam.findOne({
        email: updates.email,
        _id: { $ne: req.params.id }
      });
      if (existingMember) {
        return res.status(400).json({ error: 'A team member with this email already exists' });
      }
    }

    const member = await PedagogicalTeam.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    )
      .populate('moduleIds', 'name code')
      .populate('promotionIds', 'name code');

    if (!member) {
      return res.status(404).json({ error: 'Team member not found' });
    }

    res.json(member);
  } catch (error) {
    console.error('Error updating team member:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/pedagogical-team/:id - Delete team member
router.delete('/:id', async (req, res) => {
  try {
    const member = await PedagogicalTeam.findByIdAndDelete(req.params.id);

    if (!member) {
      return res.status(404).json({ error: 'Team member not found' });
    }

    res.json({ message: 'Team member deleted successfully', id: req.params.id });
  } catch (error) {
    console.error('Error deleting team member:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/pedagogical-team/by-role/:role - Get members by role
router.get('/by-role/:role', async (req, res) => {
  try {
    const members = await PedagogicalTeam.find({
      role: req.params.role,
      status: 'active'
    })
      .populate('moduleIds', 'name code')
      .sort({ lastName: 1, firstName: 1 });

    res.json(members);
  } catch (error) {
    console.error('Error fetching team members by role:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/pedagogical-team/by-module/:moduleId - Get members assigned to a module
router.get('/by-module/:moduleId', async (req, res) => {
  try {
    const members = await PedagogicalTeam.find({
      moduleIds: req.params.moduleId,
      status: 'active'
    })
      .populate('moduleIds', 'name code')
      .sort({ lastName: 1, firstName: 1 });

    res.json(members);
  } catch (error) {
    console.error('Error fetching team members by module:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
