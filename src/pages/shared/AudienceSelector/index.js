/**
 * AudienceSelector Components
 *
 * Composants réutilisables pour la gestion des audiences et l'envoi de messages.
 *
 * Usage:
 *   import { AudienceSelector, InvitationManager } from '@/components/AudienceSelector';
 *   import { CONTACT_TYPES } from '@/components/AudienceSelector';
 */

export { default as AudienceSelector } from './AudienceSelector';
export { default as InvitationManager } from './InvitationManager';

// Re-export des constantes et utilitaires du service
export { CONTACT_TYPES, AUDIENCE_TYPES } from '../../../services/audienceService';
