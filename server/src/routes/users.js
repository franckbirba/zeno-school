import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// All user routes require authentication and admin/director role
router.use(authenticateToken);
router.use(requireRole('admin', 'director', 'daf', 'pedagogy'));

// GET all users
router.get('/', async (req, res) => {
  try {
    const { role, status, search } = req.query;

    const filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;

    let query = User.find(filter).select('-password'); // Exclude password

    if (search) {
      query = query.or([
        { firstName: new RegExp(search, 'i') },
        { lastName: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
      ]);
    }

    const users = await query.sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create user (OAuth only - no password required)
router.post('/', async (req, res) => {
  try {
    const { email, role, firstName, lastName, active } = req.body;

    if (!email || !role) {
      return res.status(400).json({ error: 'Email and role are required' });
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const user = new User({
      email,
      role,
      firstName,
      lastName,
      active: active !== undefined ? active : true,
      authMethod: 'microsoft', // OAuth users don't need password
    });

    await user.save();

    // Return user without password field
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json(userResponse);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update user (OAuth only - no password updates)
router.put('/:id', async (req, res) => {
  try {
    const { email, role, firstName, lastName, active } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { email, role, firstName, lastName, active },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE user
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
