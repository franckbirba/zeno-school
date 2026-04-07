/**
 * Portal detection from hostname.
 * Maps subdomain to portal type for multi-portal architecture.
 *
 * Local dev:  etudiant.localhost:5173, parent.localhost:5173, etc.
 * Production: etudiant.epitech.africa, parent.epitech.africa, etc.
 */

// Subdomain → portal type mapping
const SUBDOMAIN_TO_PORTAL = {
  etudiant:    'student',
  parent:      'parent',
  alumni:      'alumni',
  partenaire:  'partner',
  candidat:    'candidate',
  staff:       'staff',
};

// Portal type → subdomain (reverse mapping)
const PORTAL_TO_SUBDOMAIN = Object.fromEntries(
  Object.entries(SUBDOMAIN_TO_PORTAL).map(([k, v]) => [v, k])
);

// Portal metadata (branding, colors, labels)
export const PORTAL_CONFIG = {
  student: {
    subdomain: 'etudiant',
    label: 'Espace Étudiant',
    shortLabel: 'Étudiant',
    color: 'blue',
    icon: 'GraduationCap',
    description: 'Accédez à vos cours, notes, emploi du temps et documents.',
    allowedRoles: ['student'],
  },
  parent: {
    subdomain: 'parent',
    label: 'Espace Parent',
    shortLabel: 'Parent',
    color: 'green',
    icon: 'Users',
    description: 'Suivez la scolarité de votre enfant, ses notes et son assiduité.',
    allowedRoles: ['parent'],
  },
  alumni: {
    subdomain: 'alumni',
    label: 'Espace Alumni',
    shortLabel: 'Alumni',
    color: 'purple',
    icon: 'Award',
    description: 'Restez connecté au réseau Epitech Africa, partagez vos expériences.',
    allowedRoles: ['alumni'],
  },
  partner: {
    subdomain: 'partenaire',
    label: 'Espace Partenaire',
    shortLabel: 'Partenaire',
    color: 'amber',
    icon: 'Handshake',
    description: 'Gérez vos offres, événements et collaborations avec Epitech Africa.',
    allowedRoles: ['partner'],
  },
  candidate: {
    subdomain: 'candidat',
    label: 'Espace Candidat',
    shortLabel: 'Candidat',
    color: 'violet',
    icon: 'UserPlus',
    description: 'Suivez votre candidature et complétez votre dossier d\'admission.',
    allowedRoles: ['candidate'],
    allowPublic: true, // signup page is public
  },
  staff: {
    subdomain: 'staff',
    label: 'Espace Staff',
    shortLabel: 'Staff',
    color: 'indigo',
    icon: 'Shield',
    description: 'Plateforme de gestion complète Epitech Africa.',
    allowedRoles: ['admin', 'director', 'daf', 'pedagogical_manager', 'pedagogy', 'admissions', 'staff'],
  },
};

// Default portal when no subdomain matches (bare domain, unknown subdomain)
const DEFAULT_PORTAL = 'staff';

/**
 * Detect portal from hostname.
 * Works identically across environments:
 *   "etudiant.localhost"       → "student"
 *   "etudiant.lvh.me"         → "student"
 *   "etudiant.epitech.africa" → "student"
 *   "localhost"                → "staff" (default)
 *   "zeno.epitools.bj"        → "staff" (default — legacy domain)
 */
export function getPortalFromHostname(hostname = window.location.hostname) {
  const parts = hostname.split('.');

  if (parts.length >= 2) {
    const subdomain = parts[0].toLowerCase();
    if (SUBDOMAIN_TO_PORTAL[subdomain]) {
      return SUBDOMAIN_TO_PORTAL[subdomain];
    }
  }

  return DEFAULT_PORTAL;
}

/**
 * Get the subdomain string for a portal type.
 */
export function getSubdomainForPortal(portalType) {
  return PORTAL_TO_SUBDOMAIN[portalType] || null;
}

/**
 * Build a URL for a different portal (cross-portal navigation).
 * Preserves protocol, port, and path.
 *
 * Example: getPortalUrl('student', '/dashboard')
 *   → "http://etudiant.localhost:5173/app/dashboard" (dev)
 *   → "https://etudiant.epitech.africa/app/dashboard" (prod)
 */
export function getPortalUrl(portalType, path = '/') {
  const subdomain = PORTAL_TO_SUBDOMAIN[portalType];
  if (!subdomain) return path;

  const { protocol, port } = window.location;
  const hostname = window.location.hostname;
  const parts = hostname.split('.');

  // Replace or prepend the subdomain
  let baseDomain;
  if (parts.length >= 2 && SUBDOMAIN_TO_PORTAL[parts[0].toLowerCase()]) {
    // Already has a portal subdomain — replace it
    baseDomain = parts.slice(1).join('.');
  } else {
    // No portal subdomain — use hostname as-is
    baseDomain = hostname;
  }

  const portSuffix = port && port !== '443' && port !== '80' ? `:${port}` : '';
  const appPath = path.startsWith('/app') ? path : `/app${path.startsWith('/') ? '' : '/'}${path}`;

  return `${protocol}//${subdomain}.${baseDomain}${portSuffix}${appPath}`;
}

/**
 * Check if a user role is allowed on the current portal.
 */
export function isRoleAllowedOnPortal(role, portalType) {
  const config = PORTAL_CONFIG[portalType];
  if (!config) return false;
  return config.allowedRoles.includes(role);
}

/**
 * Get the correct portal type for a user role.
 */
export function getPortalForRole(role) {
  for (const [portalType, config] of Object.entries(PORTAL_CONFIG)) {
    if (config.allowedRoles.includes(role)) {
      return portalType;
    }
  }
  return DEFAULT_PORTAL;
}

/**
 * Check if the current portal requires authentication.
 * The candidate portal allows public access (signup).
 */
export function isPublicPortal(portalType) {
  return PORTAL_CONFIG[portalType]?.allowPublic || false;
}

export default {
  getPortalFromHostname,
  getSubdomainForPortal,
  getPortalUrl,
  getPortalForRole,
  isRoleAllowedOnPortal,
  isPublicPortal,
  PORTAL_CONFIG,
};
