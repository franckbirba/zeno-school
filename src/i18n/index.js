/**
 * Système de traduction simple
 * Pour l'instant uniquement français, mais extensible pour ajouter d'autres langues
 */

import fr from './fr';

// Langue par défaut
const DEFAULT_LANGUAGE = 'fr';

// Traductions disponibles
const translations = {
  fr,
};

/**
 * Hook pour accéder aux traductions
 */
export const useTranslation = () => {
  // Pour l'instant on retourne toujours le français
  // Plus tard on pourra ajouter un contexte ou un store pour gérer la langue active
  const currentLanguage = DEFAULT_LANGUAGE;
  const t = translations[currentLanguage];

  /**
   * Obtenir la traduction d'un statut
   */
  const getStatusLabel = (statusId) => {
    return t.admissionStatus[statusId]?.label || statusId;
  };

  /**
   * Obtenir la description d'un statut
   */
  const getStatusDescription = (statusId) => {
    return t.admissionStatus[statusId]?.description || '';
  };

  /**
   * Obtenir l'icône d'un statut
   */
  const getStatusIcon = (statusId) => {
    return t.admissionStatus[statusId]?.icon || 'ClipboardList';
  };

  /**
   * Obtenir toutes les informations d'un statut
   */
  const getStatusInfo = (statusId) => {
    return t.admissionStatus[statusId] || {
      label: statusId,
      description: '',
      icon: 'ClipboardList',
    };
  };

  /**
   * Obtenir la traduction d'une action
   */
  const getActionLabel = (actionKey) => {
    return t.admissionActions[actionKey] || actionKey;
  };

  return {
    t,
    getStatusLabel,
    getStatusDescription,
    getStatusIcon,
    getStatusInfo,
    getActionLabel,
    currentLanguage,
  };
};

/**
 * Fonction utilitaire pour obtenir les traductions sans hook
 * Utile pour les constantes et les fichiers non-React
 */
export const getTranslations = (language = DEFAULT_LANGUAGE) => {
  return translations[language] || translations[DEFAULT_LANGUAGE];
};

export { fr };
export default { useTranslation, getTranslations };
