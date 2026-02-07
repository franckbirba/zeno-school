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
 * Progression logique du pipeline d'admission
 * L'admission s'arrête à ADMITTED. L'inscription (enrollment) prend le relais après.
 */
export const STATUS_PROGRESSION = [
  ADMISSION_STATUS.LEAD,
  ADMISSION_STATUS.PREREGISTERED,
  ADMISSION_STATUS.INTERVIEW,
  ADMISSION_STATUS.ADMITTED,
];

/**
 * Statuts finaux (terminaux) pour l'admission
 * ADMITTED est terminal pour l'admission (l'inscription commence ensuite)
 */
export const TERMINAL_STATUSES = [
  ADMISSION_STATUS.ADMITTED,
  ADMISSION_STATUS.REJECTED,
];

/**
 * Enrollment pipeline statuses (separate from admission)
 */
export const ENROLLMENT_STATUS = {
  PENDING: 'pending',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  ABANDONED: 'abandoned',
  CANCELLED: 'cancelled',
};

/**
 * Enrollment step order
 */
export const ENROLLMENT_STEP_ORDER = [
  'personal_info',
  'documents',
  'legal_guardian',
  'financial_guardian',
  'first_payment',
  'contract',
  'final_validation',
];

/**
 * Enrollment step labels
 */
export const ENROLLMENT_STEP_LABELS = {
  personal_info: 'Informations personnelles',
  documents: 'Documents',
  legal_guardian: 'Responsable légal',
  financial_guardian: 'Responsable financier',
  first_payment: 'Premier versement',
  contract: 'Contrat',
  final_validation: 'Validation finale',
};

/**
 * Statuts actifs (candidatures en cours)
 */
export const ACTIVE_STATUSES = [
  ADMISSION_STATUS.LEAD,
  ADMISSION_STATUS.PREREGISTERED,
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
