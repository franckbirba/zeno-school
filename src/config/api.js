// Configuration API centralisée
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Détection automatique de l'environnement de production
const isProduction = import.meta.env.PROD || window.location.hostname !== 'localhost';

// URL de base de l'API
export const getApiUrl = () => {
  if (isProduction && !import.meta.env.VITE_API_URL) {
    // En production, utiliser le même domaine que le frontend
    // Ne pas ajouter /api ici car nginx gère le routing
    return `${window.location.protocol}//${window.location.host}`;
  }
  return API_URL;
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
