/**
 * Audience Service
 *
 * Service centralisé pour la gestion des audiences (ciblage de contacts).
 * Utilisé par les événements, campagnes email, communications, etc.
 *
 * Usage:
 *   import audienceService from '@/services/audienceService';
 *
 *   // Prévisualiser les contacts selon les critères
 *   const { recipients, byType } = await audienceService.previewByCriteria(criteria);
 *
 *   // Rechercher des contacts pour ajout manuel
 *   const results = await audienceService.searchContacts('john', 'student');
 */

import apiService from './apiService';

// Types de contacts disponibles
export const CONTACT_TYPES = [
  { id: 'student', label: 'Étudiants', color: 'blue' },
  { id: 'parent', label: 'Parents', color: 'purple' },
  { id: 'candidate', label: 'Candidats', color: 'amber' },
  { id: 'partner', label: 'Partenaires', color: 'green' },
  { id: 'alumni', label: 'Alumni', color: 'indigo' },
  { id: 'staff', label: 'Staff', color: 'gray' },
  { id: 'lead', label: 'Leads', color: 'orange' },
];

// Configuration des types d'audience
export const AUDIENCE_TYPES = [
  { id: 'everyone', label: 'Tous' },
  { id: 'specific_promotions', label: 'Promotions spécifiques' },
  { id: 'specific_types', label: 'Types spécifiques' },
  { id: 'specific_contacts', label: 'Contacts spécifiques' },
  { id: 'custom', label: 'Personnalisé' },
];

/**
 * Service pour la gestion des audiences
 */
class AudienceService {
  /**
   * Récupérer la liste des programmes candidats disponibles
   * @returns {Promise<Array>} Liste des programmes { id, label }
   */
  async getCandidatePrograms() {
    try {
      const response = await apiService.get('/events/candidates/programs');
      return response.programs || [];
    } catch (error) {
      console.error('Error fetching candidate programs:', error);
      return [];
    }
  }

  /**
   * Récupérer les promotions disponibles
   * @param {Object} params - Paramètres optionnels (status, year, etc.)
   * @returns {Promise<Array>} Liste des promotions
   */
  async getPromotions(params = {}) {
    try {
      const response = await apiService.get('/promotions', params);
      return response.promotions || response || [];
    } catch (error) {
      console.error('Error fetching promotions:', error);
      return [];
    }
  }

  /**
   * Prévisualiser les contacts selon les critères d'audience
   * @param {Object} criteria - Critères d'audience
   * @param {String} criteria.type - Type d'audience (everyone, custom, etc.)
   * @param {Array} criteria.contactTypes - Types de contacts sélectionnés
   * @param {Array} criteria.promotionIds - IDs des promotions
   * @param {Array} criteria.candidatePrograms - Programmes candidats
   * @returns {Promise<Object>} { recipients: [], byType: {}, totalCount: number }
   */
  async previewByCriteria(criteria) {
    try {
      const response = await apiService.post('/events/audience/preview-by-criteria', {
        audience: criteria,
      });
      return {
        recipients: response.recipients || [],
        byType: response.byType || {},
        totalCount: response.recipients?.length || 0,
      };
    } catch (error) {
      console.error('Error previewing audience:', error);
      throw error;
    }
  }

  /**
   * Prévisualiser l'audience d'un événement existant
   * @param {String} eventId - ID de l'événement
   * @returns {Promise<Object>} { recipients: [], byType: {} }
   */
  async previewEventAudience(eventId) {
    try {
      const response = await apiService.get(`/events/${eventId}/audience/preview`);
      return {
        recipients: response.recipients || [],
        byType: response.byType || {},
      };
    } catch (error) {
      console.error('Error previewing event audience:', error);
      throw error;
    }
  }

  /**
   * Rechercher des contacts pour ajout manuel
   * @param {String} query - Terme de recherche (min 2 caractères)
   * @param {String} type - Type de contact (optionnel)
   * @param {Number} limit - Limite de résultats (défaut 20)
   * @returns {Promise<Array>} Liste des contacts trouvés
   */
  async searchContacts(query, type = null, limit = 20) {
    if (!query || query.length < 2) {
      return [];
    }

    try {
      const params = { q: query, limit };
      if (type) params.type = type;

      const response = await apiService.get('/events/contacts/search', params);
      return response.results || [];
    } catch (error) {
      console.error('Error searching contacts:', error);
      return [];
    }
  }

  /**
   * Mettre à jour l'audience d'un événement
   * @param {String} eventId - ID de l'événement
   * @param {Object} audience - Données d'audience
   * @returns {Promise<Object>} Résultat de la mise à jour
   */
  async updateEventAudience(eventId, audience) {
    try {
      const response = await apiService.put(`/events/${eventId}/audience`, { audience });
      return response;
    } catch (error) {
      console.error('Error updating event audience:', error);
      throw error;
    }
  }

  /**
   * Récupérer les domaines email Resend disponibles
   * @returns {Promise<Array>} Liste des domaines
   */
  async getEmailDomains() {
    try {
      const response = await apiService.get('/resend/domains');
      return response.domains || [];
    } catch (error) {
      console.error('Error fetching email domains:', error);
      return [];
    }
  }

  /**
   * Récupérer les templates de messages
   * @param {String} category - Catégorie optionnelle (admission, event, etc.)
   * @returns {Promise<Array>} Liste des templates
   */
  async getMessageTemplates(category = null) {
    try {
      const params = category ? { category } : {};
      const response = await apiService.get('/message-templates', params);
      return response.templates || [];
    } catch (error) {
      console.error('Error fetching message templates:', error);
      return [];
    }
  }

  /**
   * Envoyer des invitations pour un événement
   * @param {String} eventId - ID de l'événement
   * @param {Object} options - Options d'envoi
   * @returns {Promise<Object>} Résultat de l'envoi
   */
  async sendEventInvitations(eventId, options) {
    try {
      const response = await apiService.post(`/events/${eventId}/invitations/send`, options);
      return response;
    } catch (error) {
      console.error('Error sending invitations:', error);
      throw error;
    }
  }

  /**
   * Envoyer des invitations test
   * @param {String} eventId - ID de l'événement
   * @param {Object} options - Options d'envoi + testEmails
   * @returns {Promise<Object>} Résultat de l'envoi
   */
  async sendTestInvitations(eventId, options) {
    try {
      const response = await apiService.post(`/events/${eventId}/invitations/send-test`, options);
      return response;
    } catch (error) {
      console.error('Error sending test invitations:', error);
      throw error;
    }
  }

  /**
   * Envoyer des rappels pour un événement
   * @param {String} eventId - ID de l'événement
   * @param {Object} options - Options d'envoi + targetGroup
   * @returns {Promise<Object>} Résultat de l'envoi
   */
  async sendEventReminders(eventId, options) {
    try {
      const response = await apiService.post(`/events/${eventId}/reminders/send`, options);
      return response;
    } catch (error) {
      console.error('Error sending reminders:', error);
      throw error;
    }
  }

  /**
   * Envoyer une communication libre pour un événement
   * @param {String} eventId - ID de l'événement
   * @param {Object} options - Options d'envoi + targetGroup + communicationType
   * @returns {Promise<Object>} Résultat de l'envoi
   */
  async sendEventCommunication(eventId, options) {
    try {
      const response = await apiService.post(`/events/${eventId}/communications/send`, options);
      return response;
    } catch (error) {
      console.error('Error sending communication:', error);
      throw error;
    }
  }

  /**
   * Obtenir le style CSS pour un type de contact
   * @param {String} type - ID du type de contact
   * @returns {String} Classes Tailwind CSS
   */
  getTypeStyle(type) {
    const typeConfig = CONTACT_TYPES.find(t => t.id === type);
    if (!typeConfig) return 'bg-gray-100 text-gray-600';
    return `bg-${typeConfig.color}-100 text-${typeConfig.color}-700`;
  }

  /**
   * Obtenir le label d'un type de contact
   * @param {String} type - ID du type
   * @returns {String} Label du type
   */
  getTypeLabel(type) {
    const typeConfig = CONTACT_TYPES.find(t => t.id === type);
    return typeConfig?.label || type;
  }

  /**
   * Créer une audience vide par défaut
   * @returns {Object} Audience par défaut
   */
  createDefaultAudience() {
    return {
      type: 'everyone',
      contactTypes: [],
      promotionIds: [],
      promotionNames: [],
      candidatePrograms: [],
      selectedContacts: [],
      validated: false,
    };
  }

  /**
   * Valider que l'audience est prête pour l'envoi
   * @param {Object} audience - Objet audience
   * @returns {Object} { valid: boolean, message: string }
   */
  validateAudience(audience) {
    if (!audience) {
      return { valid: false, message: 'Aucune audience définie' };
    }

    if (audience.type === 'everyone') {
      return { valid: true, message: 'Tous les contacts seront ciblés' };
    }

    if (!audience.validated) {
      return { valid: false, message: 'L\'audience doit être prévisualisée et validée' };
    }

    const selectedCount = audience.selectedContacts?.filter(c => c.selected !== false).length || 0;
    if (selectedCount === 0) {
      return { valid: false, message: 'Aucun contact sélectionné' };
    }

    return { valid: true, message: `${selectedCount} contact(s) sélectionné(s)` };
  }
}

export const audienceService = new AudienceService();
export default audienceService;
