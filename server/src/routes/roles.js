import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { ALL_ROLES, SYSTEM_ROLES } from '../services/permifyRoleService.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

/**
 * Role metadata — labels, colors, descriptions displayed in the frontend.
 * The canonical list of role IDs comes from permifyRoleService.ALL_ROLES.
 */
const ROLE_META = {
  admin:        { label: 'Administrateur',       color: 'bg-red-100 text-red-700',     description: 'Acces complet a toutes les fonctionnalites' },
  director:     { label: 'Directeur',            color: 'bg-purple-100 text-purple-700', description: 'Direction et supervision generale' },
  pedagogy:     { label: 'Responsable Pedagogique', color: 'bg-blue-100 text-blue-700', description: 'Gestion pedagogique et suivi des etudiants' },
  daf:          { label: 'DAF',                  color: 'bg-emerald-100 text-emerald-700', description: 'Direction administrative et financiere' },
  admissions:   { label: 'Admissions',           color: 'bg-amber-100 text-amber-700', description: 'Gestion du pipeline d\'admissions' },
  staff:        { label: 'Staff',                color: 'bg-gray-100 text-gray-700',   description: 'Personnel administratif' },
  student:      { label: 'Etudiant',             color: 'bg-indigo-100 text-indigo-700', description: 'Acces etudiant (portail)' },
};

// GET /api/roles — list all roles with metadata
router.get('/', (req, res) => {
  const roles = ALL_ROLES.map(id => ({
    _id: id,
    id,
    label: ROLE_META[id]?.label || id,
    color: ROLE_META[id]?.color || 'bg-gray-100 text-gray-700',
    description: ROLE_META[id]?.description || '',
    isSystem: SYSTEM_ROLES.includes(id),
  }));

  res.json(roles);
});

export default router;
