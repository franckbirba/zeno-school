import express from 'express';
import bcrypt from 'bcryptjs';
import { escapeRegex } from '../utils/escapeRegex.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Cursus from '../models/Cursus.js';
import Enrollment from '../models/Enrollment.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { DEFAULT_ENROLLMENT_CONFIG } from '../config/defaultEnrollmentConfig.js';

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
        { firstName: new RegExp(escapeRegex(search), 'i') },
        { lastName: new RegExp(escapeRegex(search), 'i') },
        { email: new RegExp(escapeRegex(search), 'i') },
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
    const { email, role, firstName, lastName, active, teams, rights, pedagogyAssignments } = req.body;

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
      status: active === false ? 'inactive' : 'active',
      authMethod: 'microsoft', // OAuth users don't need password
      teams: teams || [],
      rights: rights || [],
      pedagogyAssignments: pedagogyAssignments || { promotions: [], cursuses: [], students: [] },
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
    const { email, role, firstName, lastName, active, teams, rights, pedagogyAssignments } = req.body;

    const updateData = {
      email,
      role,
      firstName,
      lastName,
      status: active === false ? 'inactive' : 'active',
    };

    if (teams !== undefined) updateData.teams = teams;
    if (rights !== undefined) updateData.rights = rights;
    if (pedagogyAssignments !== undefined) updateData.pedagogyAssignments = pedagogyAssignments;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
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

/**
 * PUT /api/users/:id/link-provider
 * Link a Microsoft (or Google) account to an existing user
 * Admin can link accounts for students after Microsoft accounts arrive
 */
router.put('/:id/link-provider', requireRole('admin', 'director'), async (req, res) => {
  try {
    const { provider, providerId, email: providerEmail } = req.body;

    if (!provider || !providerId) {
      return res.status(400).json({ error: 'provider and providerId are required' });
    }

    if (!['google', 'microsoft'].includes(provider)) {
      return res.status(400).json({ error: 'provider must be "google" or "microsoft"' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if this providerId is already linked to another user
    const existingLink = await User.findOne({
      _id: { $ne: user._id },
      'authProviders.provider': provider,
      'authProviders.providerId': providerId,
    });
    if (existingLink) {
      return res.status(400).json({ error: `This ${provider} account is already linked to another user` });
    }

    // Initialize authProviders if needed
    if (!user.authProviders) user.authProviders = [];

    // Add new provider
    const existingProvider = user.authProviders.find(p => p.provider === provider);
    if (existingProvider) {
      existingProvider.providerId = providerId;
      existingProvider.email = providerEmail || existingProvider.email;
      existingProvider.enabled = true;
      existingProvider.linkedAt = new Date();
      existingProvider.linkedBy = req.user.id;
    } else {
      user.authProviders.push({
        provider,
        providerId,
        email: providerEmail || user.email,
        enabled: true,
        linkedAt: new Date(),
        linkedBy: req.user.id,
      });
    }

    // Also update the legacy field
    if (provider === 'microsoft') {
      user.microsoftId = providerId;

      // Check if Google should be disabled (based on cursus config)
      if (user.studentId) {
        const enrollment = await Enrollment.findOne({
          'steps.final_validation.userId': user._id,
          status: 'completed',
        });
        const config = enrollment?.config || DEFAULT_ENROLLMENT_CONFIG;
        if (config.auth?.disableGoogleOnMicrosoftLink) {
          const googleProvider = user.authProviders.find(p => p.provider === 'google');
          if (googleProvider) {
            googleProvider.enabled = false;
            console.log(`[Auth] Disabled Google auth for ${user.email} (Microsoft linked, cursus config)`);
          }
        }
      }
    } else if (provider === 'google') {
      user.googleId = providerId;
    }

    await user.save();

    const userResponse = user.toObject();
    delete userResponse.password;

    res.json({
      data: userResponse,
      message: `${provider} account linked successfully`,
    });
  } catch (error) {
    console.error('Error linking provider:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/users/bulk-link-microsoft
 * Bulk link Microsoft accounts from CSV data
 * Body: { mappings: [{ email_google, email_microsoft, microsoft_id }] }
 */
router.post('/bulk-link-microsoft', requireRole('admin', 'director'), async (req, res) => {
  try {
    const { mappings } = req.body;

    if (!Array.isArray(mappings) || mappings.length === 0) {
      return res.status(400).json({ error: 'mappings array is required' });
    }

    const results = { linked: 0, skipped: 0, errors: [] };

    for (const mapping of mappings) {
      const { email_google, email_microsoft, microsoft_id } = mapping;

      if (!microsoft_id) {
        results.errors.push({ email_google, error: 'Missing microsoft_id' });
        results.skipped++;
        continue;
      }

      // Find user by Google email or googleId
      let user = await User.findOne({
        $or: [
          { email: email_google },
          { 'authProviders.email': email_google, 'authProviders.provider': 'google' },
        ]
      });

      if (!user) {
        results.errors.push({ email_google, error: 'User not found' });
        results.skipped++;
        continue;
      }

      // Check if Microsoft ID already linked elsewhere
      const existingLink = await User.findOne({
        _id: { $ne: user._id },
        $or: [
          { microsoftId: microsoft_id },
          { 'authProviders.provider': 'microsoft', 'authProviders.providerId': microsoft_id },
        ],
      });
      if (existingLink) {
        results.errors.push({ email_google, error: 'Microsoft ID already linked to another user' });
        results.skipped++;
        continue;
      }

      // Initialize authProviders if needed
      if (!user.authProviders) user.authProviders = [];

      // Add Microsoft provider
      const existingMs = user.authProviders.find(p => p.provider === 'microsoft');
      if (existingMs) {
        existingMs.providerId = microsoft_id;
        existingMs.email = email_microsoft || existingMs.email;
        existingMs.enabled = true;
        existingMs.linkedAt = new Date();
        existingMs.linkedBy = req.user.id;
      } else {
        user.authProviders.push({
          provider: 'microsoft',
          providerId: microsoft_id,
          email: email_microsoft || user.email,
          enabled: true,
          linkedAt: new Date(),
          linkedBy: req.user.id,
        });
      }
      user.microsoftId = microsoft_id;

      // Check cursus config for Google disable
      if (user.studentId) {
        const enrollment = await Enrollment.findOne({
          'steps.final_validation.userId': user._id,
          status: 'completed',
        });
        const config = enrollment?.config || DEFAULT_ENROLLMENT_CONFIG;
        if (config.auth?.disableGoogleOnMicrosoftLink) {
          const googleProvider = user.authProviders.find(p => p.provider === 'google');
          if (googleProvider) googleProvider.enabled = false;
        }
      }

      await user.save();
      results.linked++;
    }

    res.json({
      data: results,
      message: `${results.linked} accounts linked, ${results.skipped} skipped`,
    });
  } catch (error) {
    console.error('Error bulk linking Microsoft:', error);
    res.status(500).json({ error: error.message });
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
