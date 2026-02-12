/**
 * Traductions françaises
 */

import { ADMISSION_STATUS } from '../constants/admissionStatus';

export const fr = {
  admissionStatus: {
    [ADMISSION_STATUS.LEAD]: {
      label: 'Leads',
      description: 'Nouveaux contacts',
      icon: 'UserPlus',
    },
    [ADMISSION_STATUS.PREREGISTERED]: {
      label: 'Préinscrits',
      description: 'Tests passés, en attente d\'entretien',
      icon: 'ClipboardCheck',
    },
    [ADMISSION_STATUS.INTERVIEW]: {
      label: 'Entretien',
      description: 'Entretiens réalisés',
      icon: 'MessageSquare',
    },
    [ADMISSION_STATUS.ADMITTED]: {
      label: 'Admis',
      description: 'Décision positive',
      icon: 'CheckCircle',
    },
    [ADMISSION_STATUS.ENROLLED]: {
      label: 'Inscrits',
      description: 'Contrat + paiement',
      icon: 'Star',
    },
    [ADMISSION_STATUS.REJECTED]: {
      label: 'Refusés',
      description: 'Candidature refusée',
      icon: 'XOctagon',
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
