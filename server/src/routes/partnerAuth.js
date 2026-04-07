import express from 'express';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import Partner from '../models/Partner.js';
import { generateToken } from '../middleware/auth.js';
import rateLimit from 'express-rate-limit';

const router = express.Router();

// Rate limit on partner auth: 10 attempts per 15 min per IP
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de tentatives. Réessayez dans 15 minutes.' },
});

// Cookie options (same as main auth)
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

/**
 * @openapi
 * /api/auth/partner/login:
 *   post:
 *     summary: Partner login with email + password
 *     tags: [Partner Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 *     responses:
 *       200:
 *         description: Login successful, returns JWT
 *       401:
 *         description: Invalid credentials
 */
router.post('/login', authRateLimit, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis' });
    }

    const partner = await Partner.findOne({
      contactEmail: email.toLowerCase(),
      deletedAt: null,
    });

    if (!partner) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    // Check account status
    if (partner.status === 'suspended') {
      return res.status(403).json({ error: 'Compte suspendu. Contactez l\'administration.' });
    }
    if (partner.status === 'inactive') {
      return res.status(403).json({ error: 'Compte inactif. Contactez l\'administration.' });
    }

    // Partners created by admin without password cannot login with password
    if (!partner.password) {
      return res.status(401).json({ error: 'Aucun mot de passe configure. Utilisez le lien magique.' });
    }

    const isValid = await bcrypt.compare(password, partner.password);
    if (!isValid) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    // Update last login
    partner.lastLogin = new Date();
    await partner.save();

    const token = generateToken({
      _id: partner._id,
      email: partner.contactEmail,
      role: 'partner',
      type: 'partner',
    });

    const partnerData = partner.toObject();
    delete partnerData.password;
    delete partnerData.magicLinkToken;

    setAuthCookie(res, token);
    res.json({
      success: true,
      message: 'Connexion réussie',
      token,
      user: partnerData,
      userType: 'partner',
    });
  } catch (error) {
    console.error('[PartnerAuth] Login error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/auth/partner/magic-link:
 *   post:
 *     summary: Request a magic link for partner login
 *     tags: [Partner Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email: { type: string }
 *     responses:
 *       200:
 *         description: Magic link generated (in production, sent via email)
 */
router.post('/magic-link', authRateLimit, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email requis' });
    }

    const partner = await Partner.findOne({
      contactEmail: email.toLowerCase(),
      deletedAt: null,
    });

    // Always return success to avoid email enumeration
    if (!partner) {
      return res.json({
        success: true,
        message: 'Si un compte existe avec cet email, un lien de connexion a ete envoye.',
      });
    }

    if (partner.status === 'suspended') {
      return res.json({
        success: true,
        message: 'Si un compte existe avec cet email, un lien de connexion a ete envoye.',
      });
    }

    // Generate magic link token (64 hex chars)
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    partner.magicLinkToken = token;
    partner.magicLinkExpiresAt = expiresAt;
    await partner.save();

    // In production: send email with link containing token
    // e.g. https://app.example.com/partner/auth?token=<token>
    const isDev = process.env.NODE_ENV !== 'production';

    const response = {
      success: true,
      message: 'Si un compte existe avec cet email, un lien de connexion a ete envoye.',
    };

    // In dev mode, include token for testing
    if (isDev) {
      response.dev = {
        token,
        expiresAt,
        verifyUrl: `/api/auth/partner/magic-link/verify`,
      };
    }

    res.json(response);
  } catch (error) {
    console.error('[PartnerAuth] Magic link error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/auth/partner/magic-link/verify:
 *   post:
 *     summary: Verify magic link token and return JWT
 *     tags: [Partner Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token]
 *             properties:
 *               token: { type: string }
 *     responses:
 *       200:
 *         description: Token verified, returns JWT
 *       401:
 *         description: Invalid or expired token
 */
router.post('/magic-link/verify', authRateLimit, async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Token requis' });
    }

    const partner = await Partner.findOne({
      magicLinkToken: token,
      magicLinkExpiresAt: { $gt: new Date() },
      deletedAt: null,
    });

    if (!partner) {
      return res.status(401).json({ error: 'Lien invalide ou expire' });
    }

    if (partner.status === 'suspended') {
      return res.status(403).json({ error: 'Compte suspendu. Contactez l\'administration.' });
    }

    // Consume the magic link token (one-time use)
    partner.magicLinkToken = null;
    partner.magicLinkExpiresAt = null;
    partner.lastLogin = new Date();
    partner.emailVerified = true;
    await partner.save();

    const jwtToken = generateToken({
      _id: partner._id,
      email: partner.contactEmail,
      role: 'partner',
      type: 'partner',
    });

    const partnerData = partner.toObject();
    delete partnerData.password;
    delete partnerData.magicLinkToken;

    setAuthCookie(res, jwtToken);
    res.json({
      success: true,
      message: 'Connexion réussie',
      token: jwtToken,
      user: partnerData,
      userType: 'partner',
    });
  } catch (error) {
    console.error('[PartnerAuth] Magic link verify error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
