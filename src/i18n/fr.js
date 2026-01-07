/**
 * Traductions françaises
 */

import { ADMISSION_STATUS } from '../constants/admissionStatus';

export const fr = {
  admissionStatus: {
    [ADMISSION_STATUS.LEAD]: {
      label: 'Leads',
      description: 'Nouveaux contacts',
      icon: '🔵',
    },
    [ADMISSION_STATUS.PREREGISTERED]: {
      label: 'Préinscrits',
      description: 'Formulaire soumis',
      icon: '📝',
    },
    [ADMISSION_STATUS.TESTS_SENT]: {
      label: 'Tests envoyés',
      description: 'En attente de passage',
      icon: '📧',
    },
    [ADMISSION_STATUS.TESTS_PASSED]: {
      label: 'Tests validés',
      description: 'Seuil atteint',
      icon: '✅',
    },
    [ADMISSION_STATUS.INTERVIEW]: {
      label: 'Entretien',
      description: 'Planifié ou fait',
      icon: '👔',
    },
    [ADMISSION_STATUS.ADMITTED]: {
      label: 'Admis',
      description: 'Décision positive',
      icon: '🎓',
    },
    [ADMISSION_STATUS.ENROLLED]: {
      label: 'Inscrits',
      description: 'Contrat + paiement',
      icon: '✨',
    },
    [ADMISSION_STATUS.REJECTED]: {
      label: 'Refusés',
      description: 'Candidature refusée',
      icon: '❌',
    },
  },

  admissionActions: {
    sendTests: 'Envoyer les tests',
    remindTests: 'Relancer pour les tests',
    scheduleInterview: 'Planifier entretien',
    sendContract: 'Envoyer contrat',
    acceptCandidate: 'Accepter',
    rejectCandidate: 'Refuser',
    viewDetails: 'Voir détails',
    sendWhatsApp: 'Envoyer WhatsApp',
    sendEmail: 'Envoyer email',
  },

  common: {
    total: 'total',
    conversion: 'conversion',
    interviews: 'entretiens',
    active: 'en cours',
    accepted: 'acceptés',
    rejected: 'refusés',
  },
};

export default fr;
