import express from 'express';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import rateLimit from 'express-rate-limit';
import User from '../models/User.js';
import Candidate from '../models/Candidate.js';
import Student from '../models/Student.js';
import Parent from '../models/Parent.js';
import Partner from '../models/Partner.js';
import Alumni from '../models/Alumni.js';
import { generateToken, authenticateToken } from '../middleware/auth.js';
import { getAuthUrl, acquireTokenByCode, getUserInfo } from '../config/microsoft.js';
import { getGoogleAuthUrl, getGoogleTokens, getGoogleUserInfo } from '../config/google.js';
import { blacklistToken } from '../services/tokenBlacklist.js';

const router = express.Router();
const IS_PROD = process.env.NODE_ENV === 'production';
function safeError(msg) { return IS_PROD ? 'Une erreur interne est survenue' : msg; }

// In-memory OAuth state store with TTL for CSRF protection
const oauthStates = new Map();
const OAUTH_STATE_TTL = 10 * 60 * 1000; // 10 minutes

function storeOAuthState(state, metadata = {}) {
  oauthStates.set(state, { timestamp: Date.now(), ...metadata });
  // Cleanup expired states
  for (const [key, data] of oauthStates) {
    if (Date.now() - (data.timestamp || data) > OAUTH_STATE_TTL) {
      oauthStates.delete(key);
    }
  }
}

function validateOAuthState(state) {
  if (!state || !oauthStates.has(state)) return false;
  const data = oauthStates.get(state);
  const timestamp = data.timestamp || data;
  oauthStates.delete(state); // One-time use
  if ((Date.now() - timestamp) >= OAUTH_STATE_TTL) return false;
  return data; // Return metadata (includes roleHint)
}

function getOAuthStateData(state) {
  return oauthStates.get(state) || {};
}

// Set auth cookie alongside token responses (used by Traefik forwardAuth for Dozzle)
const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};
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

// Rate limit on registration: 5 accounts per IP per hour
const registerRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de tentatives d\'inscription. Réessayez dans une heure.' },
});

// Password strength validation
function validatePasswordStrength(password) {
  if (!password || password.length < 8) {
    return 'Le mot de passe doit contenir au moins 8 caractères.';
  }
  if (!/[a-zA-Z]/.test(password)) {
    return 'Le mot de passe doit contenir au moins une lettre.';
  }
  if (!/[0-9]/.test(password)) {
    return 'Le mot de passe doit contenir au moins un chiffre.';
  }
  return null;
}

// ==================== DEMO LOGIN (non-production only) ====================

// POST /api/auth/demo-login - Instant login for demo personas (no password needed)
router.post('/demo-login', async (req, res) => {
  if (IS_PROD) return res.status(404).json({ error: 'Not found' });

  try {
    const { persona } = req.body;
    if (!persona) return res.status(400).json({ error: 'persona required' });

    // Map persona to a real user/entity
    const PERSONA_MAP = {
      admission: { model: User, query: { role: { $in: ['admin', 'director'] } }, type: 'user' },
      student:   { model: Student, query: { _isDemo: true }, type: 'student' },
      parent:    { model: Parent, query: { _isDemo: true }, type: 'parent' },
      alumni:    { model: Alumni, query: { _isDemo: true }, type: 'alumni' },
      partner:   { model: Partner, query: { _isDemo: true }, type: 'partner' },
    };

    const config = PERSONA_MAP[persona];
    if (!config) return res.status(400).json({ error: `Unknown persona: ${persona}` });

    const user = await config.model.findOne(config.query).sort({ _id: 1 });
    if (!user) return res.status(404).json({ error: `No ${persona} entity found. Run seed-demo.js first.` });

    const token = generateToken({
      _id: user._id,
      email: user.email || user.contactEmail,
      role: user.role || config.type,
      type: config.type,
      teams: user.teams || [],
    });

    const userData = user.toObject();
    delete userData.password;

    setAuthCookie(res, token);
    res.json({ success: true, token, user: userData, userType: config.type });
  } catch (error) {
    console.error('Demo login error:', error);
    res.status(500).json({ error: error.message });
  }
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
    res.status(500).json({ error: safeError(error.message) });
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
    const roleHint = req.query.role || '';
    storeOAuthState(state, { roleHint });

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

    // Validate OAuth state to prevent CSRF
    if (!validateOAuthState(state)) {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      return res.redirect(`${frontendUrl}/app/login?error=${encodeURIComponent('Session expirée ou invalide. Veuillez réessayer.')}`);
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

    // If not found in User/Student, check Alumni collection
    if (!user) {
      const alumni = await Alumni.findOne({ email: email, isActive: true });
      if (alumni) {
        user = alumni;
        userType = 'alumni';
        userRole = 'alumni';
      }
    }

    // If not found in any collection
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
        return res.redirect(`${frontendUrl}/app/login?error=${encodeURIComponent('Compte non enregistré. Veuillez contacter l\'administration.')}`);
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

    // Redirect to frontend — token is delivered via httpOnly cookie only (not in URL)
    setAuthCookie(res, token);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/app/auth/callback?authSuccess=1`);
  } catch (error) {
    console.error('Microsoft OAuth callback error:', error);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/app/login?error=${encodeURIComponent(error.message)}`);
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
    const roleHint = req.query.role || ''; // candidate, student, parent, staff
    storeOAuthState(state, { roleHint });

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

    // Validate OAuth state to prevent CSRF
    const stateData = validateOAuthState(state);
    if (!stateData) {
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      return res.redirect(`${frontendUrl}/app/login?error=${encodeURIComponent('Session expirée ou invalide. Veuillez réessayer.')}`);
    }

    const roleHint = stateData.roleHint || '';
    const redirectUri = process.env.GOOGLE_REDIRECT_URI;

    // Exchange code for tokens
    const tokens = await getGoogleTokens(code, redirectUri);
    const accessToken = tokens.access_token;

    // Get user info from Google
    const googleUser = await getGoogleUserInfo(accessToken);

    const email = googleUser.email;
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

    // Helper: redirect with token via httpOnly cookie only (not in URL)
    const redirectWithToken = (entity, role, type, extras = {}) => {
      const token = generateToken({ _id: entity._id, email: entity.email, role, type, ...extras });
      setAuthCookie(res, token);
      return res.redirect(`${frontendUrl}/app/auth/callback?authSuccess=1`);
    };

    // 1. Check if this Google account belongs to an enrolled student/staff (User collection)
    let user = await User.findOne({
      $or: [
        { googleId: googleUser.id },
        { 'authProviders.provider': 'google', 'authProviders.providerId': googleUser.id },
      ]
    });
    if (!user) user = await User.findOne({ email, role: 'student' });

    if (user) {
      const googleProvider = user.authProviders?.find(p => p.provider === 'google');
      if (googleProvider && !googleProvider.enabled) {
        return res.redirect(`${frontendUrl}/app/login?error=${encodeURIComponent('Votre accès Google a été désactivé. Veuillez utiliser votre compte Microsoft.')}`);
      }
      user.lastLogin = new Date();
      user.loginCount = (user.loginCount || 0) + 1;
      if (!user.googleId) user.googleId = googleUser.id;
      await user.save();
      return redirectWithToken(user, user.role, 'user', { teams: user.teams || [] });
    }

    // 2. Check Alumni collection (before parent/candidate fallback)
    const alumni = await Alumni.findOne({ email, isActive: true });
    if (alumni) {
      alumni.lastLogin = new Date();
      await alumni.save();
      return redirectWithToken(alumni, 'alumni', 'alumni');
    }

    // 3. Role hint: parent — check/create Parent
    if (roleHint === 'parent') {
      let parent = await Parent.findOne({ $or: [{ email }, { googleId: googleUser.id }] });
      if (!parent) {
        parent = new Parent({
          firstName: googleUser.given_name,
          lastName: googleUser.family_name,
          email,
          googleId: googleUser.id,
          status: 'active',
        });
        await parent.save();
        console.log(`✅ New Google parent created: ${email}`);
      }
      if (!parent.googleId) parent.googleId = googleUser.id;
      parent.lastLogin = new Date();
      await parent.save();
      return redirectWithToken(parent, 'parent', 'parent');
    }

    // 3. Check candidate collection (default for Google OAuth)
    let candidate = await Candidate.findOne({ $or: [{ email }, { googleId: googleUser.id }] });
    if (!candidate) {
      candidate = new Candidate({
        firstName: googleUser.given_name,
        lastName: googleUser.family_name,
        email,
        googleId: googleUser.id,
        authMethod: 'google',
        status: 'active',
        stage: 'lead',
        persona: 'student',
        source: 'candidate_portal',
      });
      await candidate.save();
      console.log(`✅ New Google candidate created: ${email} (stage: lead)`);
    }
    if (!candidate.googleId) candidate.googleId = googleUser.id;
    candidate.lastLogin = new Date();
    if (candidate.loginCount !== undefined) candidate.loginCount += 1;
    await candidate.save();
    return redirectWithToken(candidate, 'candidate', 'candidate');
  } catch (error) {
    console.error('Google OAuth callback error:', error);
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    res.redirect(`${frontendUrl}/app/login?error=${encodeURIComponent(error.message)}`);
  }
});

// ==================== REGISTRATION ====================

// POST /api/auth/register/candidate - Register a new candidate
router.post('/register/candidate', registerRateLimit, async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, invitationToken, utm } = req.body;

    // Validate password strength
    const pwError = validatePasswordStrength(password);
    if (pwError) {
      return res.status(400).json({ error: pwError });
    }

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
      source: utm?.utm_source ? undefined : 'candidate_portal',
      ...(utm && { utm }),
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
    res.status(400).json({ error: safeError(error.message) });
  }
});

// POST /api/auth/register/parent - Register a new parent
router.post('/register/parent', registerRateLimit, async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, studentIds, utm } = req.body;

    // Validate password strength
    const pwError = validatePasswordStrength(password);
    if (pwError) {
      return res.status(400).json({ error: pwError });
    }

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
      ...(utm && { utm }),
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
    res.status(400).json({ error: safeError(error.message) });
  }
});

// POST /api/auth/register/partner - Register a new partner
router.post('/register/partner', registerRateLimit, async (req, res) => {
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
      partnershipType,
      utm,
    } = req.body;

    // Validate password strength
    const pwError = validatePasswordStrength(password);
    if (pwError) {
      return res.status(400).json({ error: pwError });
    }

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
      ...(utm && { utm }),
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
    res.status(400).json({ error: safeError(error.message) });
  }
});

// ==================== UTM ATTRIBUTION ====================

// PATCH /api/auth/utm — save UTM attribution data on the current user's profile
// Called by the frontend after OAuth callback or login, when UTM was captured in localStorage
router.patch('/utm', authenticateToken, async (req, res) => {
  try {
    const { utm } = req.body;
    if (!utm || typeof utm !== 'object') {
      return res.status(400).json({ error: 'utm object required' });
    }

    const userId = req.user.id;
    const userType = req.user.type;

    // Only save UTM fields we expect
    const clean = {};
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'landingPage']) {
      if (utm[key]) clean[key] = String(utm[key]).slice(0, 200);
    }
    if (utm.capturedAt) clean.capturedAt = new Date(utm.capturedAt);

    if (Object.keys(clean).length === 0) {
      return res.json({ success: true, skipped: true });
    }

    // Only write UTM if the profile doesn't already have one (first-touch attribution)
    const utmUpdate = { $setOnInsert: {} }; // fallback
    let Model;
    if (userType === 'candidate') Model = Candidate;
    else if (userType === 'parent') Model = Parent;
    else if (userType === 'partner') Model = Partner;

    if (!Model) {
      return res.json({ success: true, skipped: true });
    }

    // First-touch: only set if utm.utm_source is not already filled
    const doc = await Model.findById(userId);
    if (!doc) return res.status(404).json({ error: 'User not found' });

    if (!doc.utm?.utm_source) {
      doc.utm = clean;
      await doc.save();
    }

    res.json({ success: true });
  } catch (error) {
    console.error('UTM save error:', error);
    res.status(500).json({ error: safeError(error.message) });
  }
});

// ==================== OTHER ROUTES ====================

// POST /api/auth/logout
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    // Blacklist current token so it cannot be reused
    if (req.token && req.user?.exp) {
      await blacklistToken(req.token, req.user.exp);
    }
    res.clearCookie('zeno_token', { path: '/' });
    res.json({ success: true, message: 'Déconnexion réussie' });
  } catch (error) {
    res.status(500).json({ error: safeError(error.message) });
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
    res.status(500).json({ error: safeError(error.message) });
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

    // Validate new password strength
    const pwError = validatePasswordStrength(newPassword);
    if (pwError) {
      return res.status(400).json({ error: pwError });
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
    res.status(500).json({ error: safeError(error.message) });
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
    res.status(500).json({ error: safeError(error.message) });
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

// GET /api/auth/token — returns the current JWT so authenticated users
// can paste it into Scalar or API clients. Reads from cookie or Authorization header.
router.get('/token', authenticateToken, (req, res) => {
  const token =
    req.cookies?.zeno_token ||
    req.headers.authorization?.replace(/^Bearer\s+/i, '');
  res.json({ token, userId: req.user.id, role: req.user.role, type: req.user.type });
});

export default router;
