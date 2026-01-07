/**
 * Constantes pour les statuts d'admission
 * IDs techniques qui ne changent jamais, indépendamment de la langue
 */

export const ADMISSION_STATUS = {
  LEAD: 'lead',
  PREREGISTERED: 'preregistered',
  TESTS_SENT: 'tests_sent',
  TESTS_PASSED: 'tests_passed',
  INTERVIEW: 'interview',
  ADMITTED: 'admitted',
  ENROLLED: 'enrolled',
  REJECTED: 'rejected',
};

/**
 * Progression logique du pipeline (ordre des étapes)
 */
export const STATUS_PROGRESSION = [
  ADMISSION_STATUS.LEAD,
  ADMISSION_STATUS.PREREGISTERED,
  ADMISSION_STATUS.TESTS_SENT,
  ADMISSION_STATUS.TESTS_PASSED,
  ADMISSION_STATUS.INTERVIEW,
  ADMISSION_STATUS.ADMITTED,
  ADMISSION_STATUS.ENROLLED,
];

/**
 * Statuts finaux (terminaux)
 */
export const TERMINAL_STATUSES = [
  ADMISSION_STATUS.ENROLLED,
  ADMISSION_STATUS.REJECTED,
];

/**
 * Statuts actifs (candidatures en cours)
 */
export const ACTIVE_STATUSES = [
  ADMISSION_STATUS.LEAD,
  ADMISSION_STATUS.PREREGISTERED,
  ADMISSION_STATUS.TESTS_SENT,
  ADMISSION_STATUS.TESTS_PASSED,
  ADMISSION_STATUS.INTERVIEW,
  ADMISSION_STATUS.ADMITTED,
];

/**
 * Statuts de succès (candidatures acceptées)
 */
export const SUCCESS_STATUSES = [
  ADMISSION_STATUS.ADMITTED,
  ADMISSION_STATUS.ENROLLED,
];

/**
 * Vérifier si un statut est valide
 */
export const isValidStatus = (status) => {
  return Object.values(ADMISSION_STATUS).includes(status);
};

/**
 * Vérifier si un statut est terminal
 */
export const isTerminalStatus = (status) => {
  return TERMINAL_STATUSES.includes(status);
};

/**
 * Vérifier si un statut est actif
 */
export const isActiveStatus = (status) => {
  return ACTIVE_STATUSES.includes(status);
};

/**
 * Vérifier si un statut est un succès
 */
export const isSuccessStatus = (status) => {
  return SUCCESS_STATUSES.includes(status);
};

/**
 * Obtenir le prochain statut dans la progression
 */
export const getNextStatus = (currentStatus) => {
  const currentIndex = STATUS_PROGRESSION.indexOf(currentStatus);
  if (currentIndex === -1 || currentIndex === STATUS_PROGRESSION.length - 1) {
    return null;
  }
  return STATUS_PROGRESSION[currentIndex + 1];
};

/**
 * Obtenir le statut précédent dans la progression
 */
export const getPreviousStatus = (currentStatus) => {
  const currentIndex = STATUS_PROGRESSION.indexOf(currentStatus);
  if (currentIndex <= 0) {
    return null;
  }
  return STATUS_PROGRESSION[currentIndex - 1];
};
