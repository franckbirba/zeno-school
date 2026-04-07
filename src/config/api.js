// Configuration API centralisée
// Source unique de vérité pour les URLs - utilise VITE_API_URL défini au build

// Portal subdomains that should be stripped to reach the API domain
const PORTAL_SUBDOMAINS = ['etudiant', 'parent', 'alumni', 'partenaire', 'candidat', 'staff'];

/**
 * Retourne l'URL complète de l'API avec le chemin /api
 * En production: https://epitech.africa/api (strips portal subdomain)
 * En développement: http://localhost:3001/api
 *
 * Multi-portal: sur etudiant.epitech.africa, l'API est sur epitech.africa/api
 * En local, le proxy Vite gère /api sur chaque sous-domaine
 */
export const getApiUrl = () => {
  // Si VITE_API_URL est défini explicitement (via .env ou build arg), l'utiliser
  if (import.meta.env.VITE_API_URL) {
    const url = import.meta.env.VITE_API_URL;
    const result = url.endsWith('/api') ? url : `${url}/api`;
    return result;
  }

  // En production (build sans VITE_API_URL), utiliser le même domaine que le frontend
  // mais en strippant le sous-domaine portail pour atteindre l'API
  if (import.meta.env.PROD) {
    const hostname = window.location.hostname;
    const parts = hostname.split('.');

    // Strip portal subdomain if present (e.g., etudiant.epitech.africa → epitech.africa)
    let apiHost = window.location.host;
    if (parts.length >= 3) {
      const subdomain = parts[0].toLowerCase();
      if (PORTAL_SUBDOMAINS.includes(subdomain)) {
        const port = window.location.port;
        const baseDomain = parts.slice(1).join('.');
        apiHost = port && port !== '443' && port !== '80' ? `${baseDomain}:${port}` : baseDomain;
      }
    }

    return `${window.location.protocol}//${apiHost}/api`;
  }

  // En développement: si behind Traefik (port 80), use /api relative path
  // Otherwise fallback to direct backend port
  const hostname = window.location.hostname;
  const port = window.location.port;
  // Behind Traefik (port 80) or on a subdomain → use same origin
  if (!port || port === '80' || port === '443' || PORTAL_SUBDOMAINS.includes(hostname.split('.')[0])) {
    const parts = hostname.split('.');
    let apiHost = window.location.host;
    if (parts.length >= 2) {
      const subdomain = parts[0].toLowerCase();
      if (PORTAL_SUBDOMAINS.includes(subdomain)) {
        const baseDomain = parts.slice(1).join('.');
        apiHost = port && port !== '443' && port !== '80' ? `${baseDomain}:${port}` : baseDomain;
      }
    }
    return `${window.location.protocol}//${apiHost}/api`;
  }
  // Direct dev server (e.g., localhost:5173) → proxy via Vite or direct backend
  return 'http://localhost:3001/api';
};

/**
 * Helper pour construire les URLs d'API complètes
 * @param {string} path - Chemin relatif (ex: 'cursus/public' ou '/cursus/public')
 * @returns {string} URL complète (ex: 'https://zeno.epitools.bj/api/cursus/public')
 */
export const apiUrl = (path) => {
  const baseUrl = getApiUrl(); // Déjà avec /api
  // Supprimer le slash initial si présent, et supprimer 'api/' si présent au début
  let cleanPath = path.startsWith('/') ? path.slice(1) : path;
  if (cleanPath.startsWith('api/')) {
    cleanPath = cleanPath.slice(4); // Enlever 'api/' du début
  }
  return `${baseUrl}/${cleanPath}`;
};

// Export de l'URL de base pour usage direct (déjà avec /api)
export const API_BASE_URL = getApiUrl();

export default {
  baseUrl: API_BASE_URL,
  url: apiUrl,
};
