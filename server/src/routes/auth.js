import express from 'express';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import User from '../models/User.js';
import Candidate from '../models/Candidate.js';
import Student from '../models/Student.js';
import Parent from '../models/Parent.js';
import Partner from '../models/Partner.js';
import { generateToken, authenticateToken } from '../middleware/auth.js';
import { getAuthUrl, acquireTokenByCode, getUserInfo } from '../config/microsoft.js';

const router = express.Router();

// ==================== CLASSIC LOGIN/PASSWORD ====================

// POST /api/auth/login - Classic login (admin, parent, partner, candidate)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis' });
    }

    // Try to find user in different collections
    let user = null;
    let userType = null;
    let Model = null;

    // Check in User collection first (staff, admin, etc.)
    user = await User.findOne({ email });
    if (user) {
      userType = 'user';
      Model = User;
    }

    // If not found, check in Candidate collection
    if (!user) {
      user = await Candidate.findOne({ email });
      if (user) {
        userType = 'candidate';
        Model = Candidate;
      }
    }

    // If not found, check in Parent collection
    if (!user) {
      user = await Parent.findOne({ email });
      if (user) {
        userType = 'parent';
        Model = Parent;
      }
    }

    // If not found, check in Partner collection
    if (!user) {
      user = await Partner.findOne({ contactEmail: email });
      if (user) {
        userType = 'partner';
        Model = Partner;
      }
    }

    if (!user) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    // Check if account is active
    if (user.status && user.status !== 'active') {
      return res.status(403).json({
        error: `Compte ${user.status === 'suspended' ? 'suspendu' : 'inactif'}. Contactez l'administration.`
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    // Update last login
    user.lastLogin = new Date();
    if (user.loginCount !== undefined) {
      user.loginCount += 1;
    }
    await user.save();

    // Generate JWT token
    const token = generateToken({
      _id: user._id,
      email: user.email,
      role: user.role,
      type: userType,
    });

    // Return user data without password
    const userData = user.toObject();
    delete userData.password;

    res.json({
      success: true,
      message: 'Connexion réussie',
      token,
      user: userData,
      userType,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ==================== MICROSOFT OAUTH (STUDENTS + STAFF) ====================

// GET /api/auth/microsoft - Initiate Microsoft OAuth flow
router.get('/microsoft', async (req, res) => {
  try {
    const redirectUri = process.env.MICROSOFT_REDIRECT_URI || `${req.protocol}://${req.get('host')}/api/auth/microsoft/callback`;
    const state = randomBytes(16).toString('hex');

    // Store state in session or temporary storage (for CSRF protection)
    // For simplicity, we'll send it back in the URL
    const authUrl = await getAuthUrl(redirectUri, state);

    res.json({
      success: true,
      authUrl,
      state,
    });
  } catch (error) {
    console.error('Microsoft OAuth init error:', error);
    res.status(500).json({
      error: 'Erreur lors de l\'initialisation de l\'authentification Microsoft',
      details: error.message
    });
  }
});

// GET /api/auth/microsoft/callback - Handle Microsoft OAuth callback
router.get('/microsoft/callback', async (req, res) => {
  try {
    const { code, state } = req.query;

    if (!code) {
      return res.status(400).json({ error: 'Code d\'autorisation manquant' });
    }

    const redirectUri = process.env.MICROSOFT_REDIRECT_URI || `${req.protocol}://${req.get('host')}/api/auth/microsoft/callback`;

    // Exchange code for tokens
    const tokenResponse = await acquireTokenByCode(code, redirectUri);
    const accessToken = tokenResponse.accessToken;

    // Get user info from Microsoft Graph
    const msUser = await getUserInfo(accessToken);

    // Determine if user is student or staff based on email domain
    const email = msUser.mail || msUser.userPrincipalName;
    const emailDomain = email.split('@')[1];

    let user = null;
    let userType = null;

    // Check if it's a student
    const student = await Student.findOne({ email });
    if (student) {
      // Create or update user account for student
      user = await User.findOne({ studentId: student._id });
      if (!user) {
        // Create new user account for student
        user = new User({
          firstName: msUser.givenName || student.firstName,
          lastName: msUser.surname || student.lastName,
          email: email,
          role: 'student',
          studentId: student._id,
          microsoftId: msUser.id,
          authMethod: 'microsoft',
          status: 'active',
        });
        await user.save();
      }
      userType = 'student';
    } else {
      // Check if it's staff
      user = await User.findOne({ email });
      if (!user) {
        // If user doesn't exist and email domain is allowed, create staff account
        // You can add domain whitelist in env: ALLOWED_STAFF_DOMAINS=epitech.africa,epitech.bj
        const allowedDomains = process.env.ALLOWED_STAFF_DOMAINS?.split(',') || [];
        if (allowedDomains.includes(emailDomain)) {
          user = new User({
            firstName: msUser.givenName,
            lastName: msUser.surname,
            email: email,
            role: 'staff', // Default role, admin can change later
            microsoftId: msUser.id,
            authMethod: 'microsoft',
            status: 'active',
          });
          await user.save();
        } else {
          return res.status(403).json({
            error: 'Accès non autorisé. Votre domaine email n\'est pas autorisé.'
          });
        }
      }
      userType = user.role === 'student' ? 'student' : 'staff';
    }

    // Update Microsoft ID and last login
    if (!user.microsoftId) {
      user.microsoftId = msUser.id;
    }
    user.lastLogin = new Date();
    if (user.loginCount !== undefined) {
      user.loginCount += 1;
    }
    await user.save();

    // Generate JWT token
    const token = generateToken({
      _id: user._id,
      email: user.email,
      role: user.role,
      type: userType,
    });

    // Return user data
    const userData = user.toObject();
    delete userData.password;

    // Redirect to frontend with token
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/auth/callback?token=${token}&user=${encodeURIComponent(JSON.stringify(userData))}`);
  } catch (error) {
    console.error('Microsoft OAuth callback error:', error);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/auth/error?message=${encodeURIComponent(error.message)}`);
  }
});

// ==================== REGISTRATION ====================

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

    // Generate JWT token
    const token = generateToken({
      _id: candidate._id,
      email: candidate.email,
      role: 'candidate',
      type: 'candidate',
    });

    // Return candidate without password
    const candidateData = candidate.toObject();
    delete candidateData.password;

    res.status(201).json({
      success: true,
      message: 'Compte candidat créé avec succès',
      token,
      candidate: candidateData,
    });
  } catch (error) {
    console.error('Candidate registration error:', error);
    res.status(400).json({ error: error.message });
  }
});

// POST /api/auth/register/parent - Register a new parent
router.post('/register/parent', async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, studentIds } = req.body;

    // Check if email already exists
    const existingParent = await Parent.findOne({ email });
    if (existingParent) {
      return res.status(400).json({ error: 'Un compte existe déjà avec cet email' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new parent
    const parent = new Parent({
      firstName,
      lastName,
      email,
      phone,
      password: hashedPassword,
      students: studentIds || [],
      status: 'active',
    });

    await parent.save();

    // Generate JWT token
    const token = generateToken({
      _id: parent._id,
      email: parent.email,
      role: 'parent',
      type: 'parent',
    });

    // Return parent without password
    const parentData = parent.toObject();
    delete parentData.password;

    res.status(201).json({
      success: true,
      message: 'Compte parent créé avec succès',
      token,
      parent: parentData,
    });
  } catch (error) {
    console.error('Parent registration error:', error);
    res.status(400).json({ error: error.message });
  }
});

// POST /api/auth/register/partner - Register a new partner
router.post('/register/partner', async (req, res) => {
  try {
    const {
      contactFirstName,
      contactLastName,
      contactEmail,
      contactPhone,
      password,
      companyName,
      companyType,
      industry,
      website,
      partnershipType
    } = req.body;

    // Check if email already exists
    const existingPartner = await Partner.findOne({ contactEmail });
    if (existingPartner) {
      return res.status(400).json({ error: 'Un compte existe déjà avec cet email' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new partner (pending approval)
    const partner = new Partner({
      contactFirstName,
      contactLastName,
      contactEmail,
      contactPhone,
      password: hashedPassword,
      companyName,
      companyType,
      industry,
      website,
      partnershipType,
      status: 'pending', // Requires admin approval
    });

    await partner.save();

    res.status(201).json({
      success: true,
      message: 'Demande de partenariat soumise avec succès. Votre compte sera activé après validation.',
      partner: {
        id: partner._id,
        companyName: partner.companyName,
        status: partner.status,
      },
    });
  } catch (error) {
    console.error('Partner registration error:', error);
    res.status(400).json({ error: error.message });
  }
});

// ==================== OTHER ROUTES ====================

// POST /api/auth/logout
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    // In a stateless JWT system, logout is handled client-side by deleting the token
    // Here we can optionally add token to a blacklist in Redis/MongoDB
    res.json({ success: true, message: 'Déconnexion réussie' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/auth/me - Get current authenticated user
router.get('/me', authenticateToken, async (req, res) => {
  try {
    let user = null;
    const userId = req.user.id;
    const userType = req.user.type;

    // Find user based on type
    if (userType === 'user' || userType === 'staff' || userType === 'student') {
      user = await User.findById(userId).select('-password');
    } else if (userType === 'candidate') {
      user = await Candidate.findById(userId).select('-password');
    } else if (userType === 'parent') {
      user = await Parent.findById(userId).select('-password').populate('students');
    } else if (userType === 'partner') {
      user = await Partner.findById(userId).select('-password');
    }

    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    res.json({
      success: true,
      user: user.toObject(),
      userType,
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/auth/change-password
router.post('/change-password', authenticateToken, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const userId = req.user.id;
    const userType = req.user.type;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ error: 'Ancien et nouveau mot de passe requis' });
    }

    // Find user
    let user = null;
    if (userType === 'user' || userType === 'staff' || userType === 'student') {
      user = await User.findById(userId);
    } else if (userType === 'candidate') {
      user = await Candidate.findById(userId);
    } else if (userType === 'parent') {
      user = await Parent.findById(userId);
    } else if (userType === 'partner') {
      user = await Partner.findById(userId);
    }

    if (!user) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' });
    }

    // Check if user uses password authentication
    if (user.authMethod === 'microsoft') {
      return res.status(400).json({
        error: 'Votre compte utilise l\'authentification Microsoft. Changez votre mot de passe via Microsoft.'
      });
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

    res.json({ success: true, message: 'Mot de passe modifié avec succès' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/auth/refresh-token
router.post('/refresh-token', authenticateToken, async (req, res) => {
  try {
    // Generate new token with same payload
    const token = generateToken(req.user);

    res.json({
      success: true,
      token,
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
