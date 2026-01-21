// Configuration API centralisée

// URL de base de l'API
export const getApiUrl = () => {
  // Si VITE_API_URL est défini explicitement, l'utiliser
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }

  // Détection automatique de l'environnement
  // En production (build), utiliser le même domaine que le frontend
  if (import.meta.env.PROD) {
    return `${window.location.protocol}//${window.location.host}`;
  }

  // En développement, utiliser localhost
  return 'http://localhost:3001';
};

// Helper pour construire les URLs d'API
export const apiUrl = (path) => {
  const baseUrl = getApiUrl();
  // Supprimer le slash initial si présent
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `${baseUrl}/${cleanPath}`;
};

// Export de l'URL de base pour usage direct
export const API_BASE_URL = getApiUrl();

export default {
  baseUrl: API_BASE_URL,
  url: apiUrl,
};
