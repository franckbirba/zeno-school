import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Candidate from '../models/Candidate.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Generate JWT token
export function generateToken(user) {
  return jwt.sign(
    {
      id: user._id || user.id,
      email: user.email,
      role: user.role,
      type: user.type || 'user', // user, student, candidate, parent, partner
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

// Verify JWT token middleware
export async function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ error: 'Token d\'authentification requis' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    // Attach user info to request
    req.user = decoded;

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expiré' });
    }
    return res.status(403).json({ error: 'Token invalide' });
  }
}

// Role-based access control middleware
export function requireRole(...allowedRoles) {
  // Support both array and variadic arguments
  const roles = Array.isArray(allowedRoles[0]) ? allowedRoles[0] : allowedRoles;

  return (req, res, next) => {
    if (!req.user) {
      console.log('❌ requireRole: No user in request');
      return res.status(401).json({ error: 'Non authentifié' });
    }

    console.log('🔐 requireRole check:', {
      userRole: req.user.role,
      allowedRoles: roles,
      isAllowed: roles.includes(req.user.role)
    });

    if (!roles.includes(req.user.role)) {
      console.log('❌ Access denied:', req.user.role, 'not in', roles);
      return res.status(403).json({
        error: 'Accès non autorisé',
        required: roles,
        current: req.user.role
      });
    }

    console.log('✅ Access granted for role:', req.user.role);
    next();
  };
}

// Permission-based access control
export function requirePermission(permission) {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Non authentifié' });
    }

    try {
      // Load full user to check permissions
      const user = await User.findById(req.user.id);

      if (!user) {
        return res.status(404).json({ error: 'Utilisateur non trouvé' });
      }

      // Admin has all permissions
      if (user.role === 'admin' || user.permissions.includes('all')) {
        return next();
      }

      if (!user.permissions.includes(permission)) {
        return res.status(403).json({
          error: 'Permission insuffisante',
          required: permission
        });
      }

      next();
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  };
}

// Optional authentication (doesn't fail if no token)
export async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
    }

    next();
  } catch (error) {
    // Silently fail, user remains undefined
    next();
  }
}

export default {
  generateToken,
  authenticateToken,
  requireRole,
  requirePermission,
  optionalAuth,
};
