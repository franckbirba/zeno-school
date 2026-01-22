// Configuration API centralisée
// Source unique de vérité pour les URLs - utilise VITE_API_URL défini au build

/**
 * Retourne l'URL complète de l'API avec le chemin /api
 * En production: https://zeno.epitools.bj/api
 * En développement: http://localhost:3001/api
 */
export const getApiUrl = () => {
  // Debug: afficher les valeurs des variables d'environnement
  console.log('[API Config] Debug info:', {
    VITE_API_URL: import.meta.env.VITE_API_URL,
    PROD: import.meta.env.PROD,
    MODE: import.meta.env.MODE,
    DEV: import.meta.env.DEV
  });

  // Si VITE_API_URL est défini explicitement (via .env ou build arg), l'utiliser
  if (import.meta.env.VITE_API_URL) {
    const url = import.meta.env.VITE_API_URL;
    // S'assurer que l'URL se termine par /api
    const result = url.endsWith('/api') ? url : `${url}/api`;
    console.log('[API Config] Using VITE_API_URL:', result);
    return result;
  }

  // En production (build sans VITE_API_URL), utiliser le même domaine que le frontend
  if (import.meta.env.PROD) {
    const result = `${window.location.protocol}//${window.location.host}/api`;
    console.log('[API Config] Using window.location:', result);
    return result;
  }

  // En développement, utiliser localhost avec /api
  console.log('[API Config] Using localhost (dev mode)');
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
