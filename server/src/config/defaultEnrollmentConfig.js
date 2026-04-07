/**
 * Default Enrollment Pipeline Configuration
 *
 * Used when a Cursus does not have a custom enrollmentConfig.
 * Represents the standard Bachelor enrollment process.
 *
 * Per-cursus overrides are stored in Cursus.enrollmentConfig (JSON).
 * Import/export via Settings UI or API.
 */

export const DEFAULT_ENROLLMENT_CONFIG = {
  version: 1,
  steps: {
    personal_info: {
      required: true,
      label: 'Informations personnelles',
      description: 'Compléter les informations personnelles du candidat',
    },
    documents: {
      required: true,
      label: 'Documents obligatoires',
      description: 'Collecter les documents administratifs',
      requiredDocs: ['id_card', 'birth_certificate', 'photo', 'diploma', 'transcript'],
      optionalDocs: ['medical_certificate', 'motivation_letter', 'cv'],
    },
    legal_guardian: {
      required: 'if_minor',
      label: 'Responsable légal (pédagogique)',
      description: 'Informations du responsable légal',
      requiredFields: ['firstName', 'lastName', 'email', 'phone', 'relationship'],
    },
    financial_guardian: {
      required: true,
      label: 'Responsable financier',
      description: 'Informations du responsable financier',
      requiredFields: ['firstName', 'lastName', 'email', 'phone', 'relationship'],
    },
    first_payment: {
      required: true,
      label: 'Premier versement',
      description: 'Paiement de la première tranche',
      amount: 500000,
      currency: 'FCFA',
      deadline_days: 15,
      methods: ['bank_transfer', 'mobile_money', 'cash'],
    },
    contract: {
      required: true,
      label: 'Signature du contrat',
      description: 'Signature du contrat de scolarité via DocuSeal',
      templateId: null,
      signers: ['student', 'legal_guardian', 'financial_guardian', 'director'],
    },
    final_validation: {
      required: true,
      label: 'Validation finale',
      description: 'Validation administrative et création du dossier étudiant',
    },
  },
  payment: {
    tuitionTotal: 3000000,
    currency: 'FCFA',
    schedule: [
      { label: 'Inscription', percentage: 16.7, deadline_offset_days: 0 },
      { label: '2e tranche', percentage: 16.7, deadline_offset_days: 90 },
      { label: '3e tranche', percentage: 16.7, deadline_offset_days: 180 },
      { label: '4e tranche', percentage: 16.7, deadline_offset_days: 270 },
      { label: '5e tranche', percentage: 16.6, deadline_offset_days: 330 },
      { label: '6e tranche', percentage: 16.6, deadline_offset_days: 360 },
    ],
  },
  auth: {
    primaryProvider: 'microsoft',
    disableGoogleOnMicrosoftLink: true,
  },
  notifications: {
    onStepCompleted: true,
    onPaymentReceived: true,
    reminderBeforeDeadline_days: 3,
    channels: ['email', 'whatsapp'],
  },
};

/**
 * Coding Academy enrollment config (scholarship, no payment)
 * Can be assigned to a Cursus via the Settings UI or API.
 */
export const CODING_ACADEMY_ENROLLMENT_CONFIG = {
  version: 1,
  steps: {
    personal_info: {
      required: true,
      label: 'Informations personnelles',
      description: 'Compléter les informations personnelles du candidat',
    },
    documents: {
      required: true,
      label: 'Documents obligatoires',
      description: 'Collecter les documents administratifs',
      requiredDocs: ['id_card', 'birth_certificate', 'photo'],
      optionalDocs: ['medical_certificate'],
    },
    legal_guardian: {
      required: 'if_minor',
      label: 'Responsable légal',
      description: 'Informations du responsable légal (candidats mineurs uniquement)',
      requiredFields: ['firstName', 'lastName', 'email', 'phone', 'relationship'],
    },
    financial_guardian: {
      required: false,
      label: 'Responsable financier',
      skipReason: 'Scolarité financée par partenaire (Fondation Epitech)',
    },
    first_payment: {
      required: false,
      label: 'Premier versement',
      skipReason: 'Programme boursier - pas de frais de scolarité',
    },
    contract: {
      required: true,
      label: 'Signature du contrat',
      description: 'Signature du contrat de scolarité via DocuSeal',
      templateId: null,
      signers: ['student', 'director'],
    },
    final_validation: {
      required: true,
      label: 'Validation finale',
      description: 'Validation administrative et création du dossier étudiant',
    },
  },
  payment: null,
  auth: {
    primaryProvider: 'google',
    disableGoogleOnMicrosoftLink: false,
  },
  notifications: {
    onStepCompleted: true,
    onPaymentReceived: false,
    reminderBeforeDeadline_days: 3,
    channels: ['email', 'whatsapp'],
  },
};

/**
 * Step order for enrollment pipeline
 * Steps are always processed in this order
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
 * All possible step statuses
 */
export const ENROLLMENT_STEP_STATUSES = ['pending', 'in_progress', 'completed', 'skipped'];

/**
 * All possible enrollment statuses
 */
export const ENROLLMENT_STATUSES = ['pending', 'in_progress', 'completed', 'abandoned', 'cancelled'];

export default DEFAULT_ENROLLMENT_CONFIG;
