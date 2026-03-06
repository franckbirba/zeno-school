import express from 'express';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import rateLimit from 'express-rate-limit';
import User from '../models/User.js';
import Candidate from '../models/Candidate.js';
import Student from '../models/Student.js';
import Parent from '../models/Parent.js';
import Partner from '../models/Partner.js';
import { generateToken, authenticateToken } from '../middleware/auth.js';
import { getAuthUrl, acquireTokenByCode, getUserInfo } from '../config/microsoft.js';
import { getGoogleAuthUrl, getGoogleTokens, getGoogleUserInfo } from '../config/google.js';

const router = express.Router();

// Set auth cookie alongside token responses (used by Traefik forwardAuth for Dozzle)
const COOKIE_OPTIONS = { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 7 * 24 * 60 * 60 * 1000 }; // 7 days
function setAuthCookie(res, token) {
  res.cookie('zeno_token', token, COOKIE_OPTIONS);
}

// Strict rate limit on login: 10 attempts per 15 min per IP
const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de tentatives de connexion. Réessayez dans 15 minutes.' },
});

// ==================== CLASSIC LOGIN/PASSWORD ====================

// POST /api/auth/login - Classic login (admin, parent, partner, candidate)
router.post('/login', loginRateLimit, async (req, res) => {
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

    // Generate JWT token (include teams for page-level access control)
    // For portal users (parent, candidate, partner), fall back to userType if role is not stored
    const token = generateToken({
      _id: user._id,
      email: user.email,
      role: user.role || userType,
      type: userType,
      teams: user.teams || [],
    });

    // Return user data without password
    const userData = user.toObject();
    delete userData.password;

    setAuthCookie(res, token);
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
    const redirectUri = process.env.MICROSOFT_REDIRECT_URI;
    if (!redirectUri) {
      return res.status(500).json({ error: 'MICROSOFT_REDIRECT_URI not configured' });
    }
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

    const redirectUri = process.env.MICROSOFT_REDIRECT_URI;

    // Exchange code for tokens
    const tokenResponse = await acquireTokenByCode(code, redirectUri);
    const accessToken = tokenResponse.accessToken;

    // Get user info from Microsoft Graph
    const msUser = await getUserInfo(accessToken);

    const email = msUser.mail || msUser.userPrincipalName;
    const defaultAdminEmail = process.env.DEFAULT_ADMIN_EMAIL;

    // Check if user exists in User collection (staff/admin/student)
    let user = await User.findOne({
      $or: [
        { email: email },
        { microsoftId: msUser.id },
        { 'authProviders.provider': 'microsoft', 'authProviders.providerId': msUser.id },
      ]
    });

    let userType = 'user';
    let userRole = null;

    // If not found in User collection, check Student collection
    if (!user) {
      user = await Student.findOne({
        $or: [
          { email: email },
          { microsoftId: msUser.id }
        ]
      });

      if (user) {
        userType = 'student';
        userRole = 'student';
      }
    } else {
      userRole = user.role;
    }

    // If not found in either collection
    if (!user) {
      // Check if this is the default admin account
      if (email.toLowerCase() === defaultAdminEmail?.toLowerCase()) {
        // Create default admin account in User collection
        user = new User({
          firstName: msUser.givenName,
          lastName: msUser.surname,
          email: email,
          role: 'admin',
          microsoftId: msUser.id,
          authMethod: 'microsoft',
          status: 'active',
          permissions: ['all'], // Full permissions for admin
        });
        await user.save();
        userType = 'user';
        userRole = 'admin';

        console.log(`✅ Default admin account created: ${email}`);
      } else {
        // User not registered - deny access
        console.warn(`⚠️  Microsoft OAuth denied: User not registered - ${email}`);
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
        return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent('Compte non enregistré. Veuillez contacter l\'administration.')}`);
      }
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

    // Generate JWT token (include teams for page-level access control)
    const token = generateToken({
      _id: user._id,
      email: user.email,
      role: userRole,
      type: userType, // 'user' for staff/admin, 'student' for students
      teams: user.teams || [],
    });

    // Return user data
    const userData = user.toObject();
    delete userData.password;

    // Redirect to frontend with token
    setAuthCookie(res, token);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/auth/callback?token=${token}&user=${encodeURIComponent(JSON.stringify(userData))}`);
  } catch (error) {
    console.error('Microsoft OAuth callback error:', error);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/login?error=${encodeURIComponent(error.message)}`);
  }
});

// ==================== GOOGLE OAUTH (CANDIDATES + PARENTS) ====================

// GET /api/auth/google - Initiate Google OAuth flow
router.get('/google', async (req, res) => {
  try {
    const redirectUri = process.env.GOOGLE_REDIRECT_URI;
    if (!redirectUri) {
      return res.status(500).json({ error: 'GOOGLE_REDIRECT_URI not configured' });
    }
    const state = randomBytes(16).toString('hex');

    const authUrl = getGoogleAuthUrl(redirectUri, state);

    res.json({
      success: true,
      authUrl,
      state,
    });
  } catch (error) {
    console.error('Google OAuth init error:', error);
    res.status(500).json({
      error: 'Erreur lors de l\'initialisation de l\'authentification Google',
      details: error.message
    });
  }
});

// GET /api/auth/google/callback - Handle Google OAuth callback
router.get('/google/callback', async (req, res) => {
  try {
    const { code, state } = req.query;

    if (!code) {
      return res.status(400).json({ error: 'Code d\'autorisation manquant' });
    }

    const redirectUri = process.env.GOOGLE_REDIRECT_URI;

    // Exchange code for tokens
    const tokens = await getGoogleTokens(code, redirectUri);
    const accessToken = tokens.access_token;

    // Get user info from Google
    const googleUser = await getGoogleUserInfo(accessToken);

    const email = googleUser.email;
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

    // 1. Check if this Google account belongs to an enrolled student (User collection)
    let user = await User.findOne({
      $or: [
        { googleId: googleUser.id },
        { 'authProviders.provider': 'google', 'authProviders.providerId': googleUser.id },
      ]
    });

    // Also try by email in User collection (student may have been created during enrollment)
    if (!user) {
      user = await User.findOne({ email, role: 'student' });
    }

    if (user) {
      // Check if Google auth is enabled for this user
      const googleProvider = user.authProviders?.find(p => p.provider === 'google');
      if (googleProvider && !googleProvider.enabled) {
        console.log(`❌ Google auth disabled for user ${email} (Microsoft linked)`);
        return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent('Votre accès Google a été désactivé. Veuillez utiliser votre compte Microsoft.')}`);
      }

      // Update login tracking
      user.lastLogin = new Date();
      user.loginCount = (user.loginCount || 0) + 1;
      if (!user.googleId) user.googleId = googleUser.id;
      await user.save();

      const token = generateToken({
        _id: user._id,
        email: user.email,
        role: user.role,
        type: 'user',
        teams: user.teams || [],
      });

      const userData = user.toObject();
      delete userData.password;
      setAuthCookie(res, token);
      return res.redirect(`${frontendUrl}/auth/callback?token=${token}&user=${encodeURIComponent(JSON.stringify(userData))}`);
    }

    // 2. Check candidate collection (pre-enrollment flow)
    let candidate = await Candidate.findOne({
      $or: [
        { email: email },
        { googleId: googleUser.id }
      ]
    });

    if (!candidate) {
      // First-time Google login - create new candidate
      candidate = new Candidate({
        firstName: googleUser.given_name,
        lastName: googleUser.family_name,
        email: email,
        googleId: googleUser.id,
        authMethod: 'google',
        status: 'active',
        stage: 'lead',
      });
      await candidate.save();

      console.log(`✅ New Google candidate created: ${email} (stage: lead)`);
    }

    // Update Google ID and last login
    if (!candidate.googleId) {
      candidate.googleId = googleUser.id;
    }
    candidate.lastLogin = new Date();
    if (candidate.loginCount !== undefined) {
      candidate.loginCount += 1;
    }
    await candidate.save();

    // Generate JWT token
    const token = generateToken({
      _id: candidate._id,
      email: candidate.email,
      role: 'candidate',
      type: 'candidate',
    });

    // Return candidate data
    const candidateData = candidate.toObject();
    delete candidateData.password;

    setAuthCookie(res, token);
    res.redirect(`${frontendUrl}/auth/callback?token=${token}&user=${encodeURIComponent(JSON.stringify(candidateData))}`);
  } catch (error) {
    console.error('Google OAuth callback error:', error);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/login?error=${encodeURIComponent(error.message)}`);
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
      stage: 'lead',
      source: 'candidate_portal',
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

    setAuthCookie(res, token);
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

    setAuthCookie(res, token);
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

    setAuthCookie(res, token);
    res.json({
      success: true,
      token,
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/auth/verify-admin
// Used by Traefik forwardAuth middleware to protect Dozzle log viewer
router.get('/verify-admin', authenticateToken, (req, res) => {
  if (req.user.role !== 'admin' && req.user.role !== 'director') {
    return res.status(403).json({ error: 'Acces reserve aux administrateurs' });
  }
  res.status(200).json({ ok: true });
});

// POST /api/auth/logout - clear auth cookie
router.post('/logout', (req, res) => {
  res.clearCookie('zeno_token', { path: '/' });
  res.json({ success: true });
});

export default router;
