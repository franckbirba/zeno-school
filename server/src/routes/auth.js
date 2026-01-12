import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Candidate from '../models/Candidate.js';
import Student from '../models/Student.js';

const router = express.Router();

// POST /api/auth/register/candidate - Register a new candidate
router.post('/register/candidate', async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, invitationToken } = req.body;

    // Check if email already exists
    const existingCandidate = await Candidate.findOne({ email });
    if (existingCandidate) {
      return res.status(400).json({ error: 'Un compte existe déjà avec cet email' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new candidate
    const candidate = new Candidate({
      firstName,
      lastName,
      email,
      phone,
      password: hashedPassword,
      invitationToken,
      role: 'candidate',
      status: 'active',
      stage: 'preregistered',
      completedSteps: {
        registration: true,
        form: false,
        test: false,
        submission: false,
      },
    });

    await candidate.save();

    // Return candidate without password
    const candidateData = candidate.toObject();
    delete candidateData.password;

    res.status(201).json({
      message: 'Compte candidat créé avec succès',
      candidate: candidateData,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST /api/auth/login - Login for all user types
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Try to find user in different collections
    let user = null;
    let userType = null;

    // Check in User collection first (staff, admin, etc.)
    user = await User.findOne({ email });
    if (user) {
      userType = 'user';
    }

    // If not found, check in Candidate collection
    if (!user) {
      user = await Candidate.findOne({ email });
      if (user) {
        userType = 'candidate';
      }
    }

    // If still not found, check if it's a student email
    if (!user) {
      const student = await Student.findOne({ email });
      if (student) {
        // Find associated user account
        user = await User.findOne({ studentId: student._id });
        if (user) {
          userType = 'student';
        }
      }
    }

    if (!user) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    // Update last login
    if (userType === 'user') {
      user.lastLogin = new Date();
      user.loginCount += 1;
      await user.save();
    }

    // Return user data without password
    const userData = user.toObject();
    delete userData.password;

    res.json({
      message: 'Connexion réussie',
      user: userData,
      userType,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/auth/logout
router.post('/logout', async (req, res) => {
  try {
    // In a real app with sessions/tokens, you'd invalidate them here
    res.json({ message: 'Déconnexion réussie' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/auth/me - Get current user
router.get('/me', async (req, res) => {
  try {
    // In a real app, you'd extract user ID from JWT token
    // For now, this is a placeholder
    res.status(501).json({ error: 'Not implemented - requires JWT authentication' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/auth/change-password
router.post('/change-password', async (req, res) => {
  try {
    const { email, oldPassword, newPassword } = req.body;

    // Find user
    let user = await User.findOne({ email });
    let userType = 'user';

    if (!user) {
      user = await Candidate.findOne({ email });
      userType = 'candidate';
    }

    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    // Verify old password
    const isValidPassword = await bcrypt.compare(oldPassword, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Mot de passe actuel incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    res.json({ message: 'Mot de passe modifié avec succès' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
