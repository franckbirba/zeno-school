/**
 * InvitationManager Component
 *
 * Composant réutilisable pour l'envoi d'invitations/emails.
 * Permet de sélectionner un template, prévisualiser et envoyer.
 * Supporte 3 modes: invitation, reminder, communication
 *
 * Usage:
 *   import { InvitationManager } from '@/components/AudienceSelector';
 *
 *   <InvitationManager
 *     event={event}
 *     mode="invitation" // 'invitation' | 'reminder' | 'communication'
 *     onClose={() => setShowModal(false)}
 *     onSend={(data) => sendInvitations(data)}
 *   />
 */

import React, { useState, useEffect } from 'react';
import {
  Loader2,
  Mail,
  Send,
  Users,
  CheckCircle,
  X,
  Eye,
  AlertCircle,
  Info,
  RefreshCw,
  Clock,
  XCircle,
} from 'lucide-react';
import audienceService from '../../../services/audienceService';
import { getTemplatePreview } from '../../../utils/templateUtils';
import { Button } from '../../../components/ui';

// Configuration des modes
const MODE_CONFIG = {
  invitation: {
    title: 'Envoyer des invitations',
    description: 'Inviter les contacts de l\'audience a l\'evenement',
    buttonLabel: 'Envoyer invitations',
    icon: Send,
    color: 'primary',
  },
  reminder: {
    title: 'Envoyer un rappel',
    description: 'Rappeler les personnes deja invitees/inscrites',
    buttonLabel: 'Envoyer rappels',
    icon: RefreshCw,
    color: 'amber',
  },
  communication: {
    title: 'Envoyer une communication',
    description: 'Envoyer une information, mise a jour ou annulation',
    buttonLabel: 'Envoyer communication',
    icon: Mail,
    color: 'blue',
  },
};

// Types de communication
const COMMUNICATION_TYPES = [
  { id: 'info', label: 'Information', icon: Info, color: 'blue' },
  { id: 'update', label: 'Mise a jour', icon: RefreshCw, color: 'amber' },
  { id: 'postpone', label: 'Report', icon: Clock, color: 'orange' },
  { id: 'cancel', label: 'Annulation', icon: XCircle, color: 'red' },
  { id: 'custom', label: 'Autre', icon: Mail, color: 'gray' },
];

// Groupes cibles pour rappels/communications
const TARGET_GROUPS = [
  { id: 'all', label: 'Tous (invites + inscrits)' },
  { id: 'registered', label: 'Inscrits uniquement' },
  { id: 'confirmed', label: 'Confirmes uniquement' },
  { id: 'invited', label: 'Invites non inscrits' },
];

// Groupes cibles pour communication (inclut l'audience)
const COMMUNICATION_TARGET_GROUPS = [
  { id: 'audience', label: 'Audience complete' },
  { id: 'all', label: 'Tous (invites + inscrits)' },
  { id: 'registered', label: 'Inscrits uniquement' },
  { id: 'confirmed', label: 'Confirmes uniquement' },
];

function InvitationManager({
  event,
  onClose,
  onSend,
  mode = 'invitation', // 'invitation' | 'reminder' | 'communication'
}) {
  const modeConfig = MODE_CONFIG[mode] || MODE_CONFIG.invitation;
  const ModeIcon = modeConfig.icon;
  const [templates, setTemplates] = useState([]);
  const [domains, setDomains] = useState([]);
  const [recipients, setRecipients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewContact, setPreviewContact] = useState(null);
  const [testContacts, setTestContacts] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', message: string }

  // Determiner le targetGroup par defaut selon le mode
  const hasRegistrations = (event?.registrations?.length || 0) > 0;
  const defaultTargetGroup = mode === 'communication' ? (hasRegistrations ? 'all' : 'audience') : 'all';

  const [formData, setFormData] = useState({
    templateId: event?.emailSettings?.invitationTemplateId || '',
    fromEmailLocal: '', // Partie locale (avant @)
    fromName: event?.emailSettings?.fromName || 'Epitech Africa',
    replyToLocal: '', // Partie locale (avant @)
    resendDomainId: event?.emailSettings?.resendDomainId || '',
    // Pour reminder/communication
    targetGroup: defaultTargetGroup,
    communicationType: 'info',
  });

  // Obtenir le domaine selectionne
  const selectedDomain = domains.find(d => d.id === formData.resendDomainId);
  const domainSuffix = selectedDomain ? `@${selectedDomain.name}` : '';

  // Construire les emails complets
  const getFullEmail = (localPart) => {
    if (!localPart) return '';
    if (selectedDomain) {
      // Si domaine selectionne, ajouter le suffixe
      return `${localPart}@${selectedDomain.name}`;
    }
    // Sinon, c'est deja un email complet
    return localPart;
  };

  const fullFromEmail = getFullEmail(formData.fromEmailLocal);
  const fullReplyTo = getFullEmail(formData.replyToLocal);

  // Charger templates et domaines
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [templatesData, domainsData] = await Promise.all([
          audienceService.getMessageTemplates(),
          audienceService.getEmailDomains(),
        ]);
        setTemplates(templatesData);
        setDomains(domainsData);
      } catch (error) {
        console.error('Error fetching templates/domains:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Charger les destinataires
  useEffect(() => {
    const previewAudience = async () => {
      if (!event?._id) return;
      setPreviewLoading(true);
      try {
        const { recipients: recipientList } = await audienceService.previewEventAudience(event._id);
        setRecipients(recipientList);
        if (recipientList.length > 0) {
          setPreviewContact(recipientList[0]);
        }
      } catch (error) {
        console.error('Error previewing audience:', error);
      } finally {
        setPreviewLoading(false);
      }
    };
    previewAudience();
  }, [event?._id]);

  // Obtenir le template selectionne
  const selectedTemplate = templates.find(t => (t._id || t.id) === formData.templateId);

  // Debug: log template selection
  console.log('[InvitationManager] templateId:', formData.templateId, 'selectedTemplate:', selectedTemplate?.name, 'templates:', templates.map(t => ({ id: t.id, _id: t._id, name: t.name })));

  // Filtrer les templates par type email et categorie
  const emailTemplates = templates.filter(t => t.type === 'email' || !t.type);
  const filteredTemplates = categoryFilter
    ? emailTemplates.filter(t => t.category === categoryFilter)
    : emailTemplates;

  // Grouper templates par categorie (uniquement les templates email)
  const templateCategories = [...new Set(emailTemplates.map(t => t.category))].filter(Boolean);

  // Preview avec l'utilitaire centralise
  const preview = getTemplatePreview(selectedTemplate, previewContact, event);

  // Toggle contact pour test
  const toggleTestContact = (contact) => {
    setTestContacts(prev => {
      const exists = prev.find(c => c.email === contact.email);
      if (exists) {
        return prev.filter(c => c.email !== contact.email);
      }
      return [...prev, contact];
    });
  };

  // Envoyer test
  const handleSendTest = async () => {
    setFeedback(null);

    if (!formData.templateId) {
      setFeedback({ type: 'error', message: 'Veuillez selectionner un template' });
      return;
    }
    if (!formData.fromEmailLocal) {
      setFeedback({ type: 'error', message: 'Veuillez saisir l\'email d\'envoi' });
      return;
    }
    if (!selectedDomain) {
      setFeedback({ type: 'error', message: 'Veuillez selectionner un domaine Resend' });
      return;
    }
    if (testContacts.length === 0) {
      setFeedback({ type: 'error', message: 'Selectionnez au moins un contact pour le test' });
      return;
    }

    setSendingTest(true);
    try {
      const result = await audienceService.sendTestInvitations(event._id, {
        templateId: formData.templateId,
        fromEmail: fullFromEmail,
        fromName: formData.fromName,
        replyTo: fullReplyTo,
        resendDomainId: formData.resendDomainId,
        testEmails: testContacts.map(c => c.email),
      });
      if (result.failed > 0) {
        setFeedback({ type: 'error', message: `Echec pour ${result.failed} email(s). Verifiez la configuration Resend.` });
      } else {
        setFeedback({ type: 'success', message: `Test envoye a ${testContacts.length} contact(s)` });
      }
    } catch (error) {
      setFeedback({ type: 'error', message: error.message || 'Erreur lors de l\'envoi test' });
    } finally {
      setSendingTest(false);
    }
  };

  // Envoyer a tous
  const handleSend = async () => {
    setFeedback(null);

    if (!formData.templateId) {
      setFeedback({ type: 'error', message: 'Veuillez selectionner un template' });
      return;
    }
    if (!formData.fromEmailLocal) {
      setFeedback({ type: 'error', message: 'Veuillez saisir l\'email d\'envoi' });
      return;
    }
    if (!selectedDomain) {
      setFeedback({ type: 'error', message: 'Veuillez selectionner un domaine Resend' });
      return;
    }

    // Verifier le nombre de destinataires selon le mode
    const recipientCount = mode === 'invitation' ? recipients.length : targetRecipientCount;
    if (recipientCount === 0) {
      setFeedback({ type: 'error', message: 'Aucun destinataire trouve' });
      return;
    }

    setSending(true);
    try {
      // Construire les donnees avec les emails complets
      const sendData = {
        templateId: formData.templateId,
        fromEmail: fullFromEmail,
        fromName: formData.fromName,
        replyTo: fullReplyTo,
        resendDomainId: formData.resendDomainId,
      };

      // Ajouter les parametres specifiques au mode
      if (mode !== 'invitation') {
        sendData.targetGroup = formData.targetGroup;
      }
      if (mode === 'communication') {
        sendData.communicationType = formData.communicationType;
      }

      await onSend(sendData);
      onClose();
    } catch (error) {
      setFeedback({ type: 'error', message: error.message || 'Erreur lors de l\'envoi' });
    } finally {
      setSending(false);
    }
  };

  // Style pour type de contact
  const getTypeStyle = (type) => audienceService.getTypeStyle(type);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <Loader2 className="animate-spin text-primary-600" size={32} strokeWidth={1.75} />
      </div>
    );
  }

  // Calculer le nombre de destinataires selon le mode et target
  const getTargetRecipientCount = () => {
    if (mode === 'invitation') {
      return recipients.length;
    }
    // Pour communication avec targetGroup 'audience', utiliser les recipients de l'audience
    if (mode === 'communication' && formData.targetGroup === 'audience') {
      return recipients.length;
    }
    // Pour reminder/communication, filtrer selon targetGroup
    const registrations = event?.registrations || [];
    switch (formData.targetGroup) {
      case 'registered':
        return registrations.filter(r => ['registered', 'confirmed'].includes(r.rsvpStatus)).length;
      case 'confirmed':
        return registrations.filter(r => r.rsvpStatus === 'confirmed').length;
      case 'invited':
        return registrations.filter(r => r.rsvpStatus === 'invited').length;
      case 'all':
      default:
        return registrations.length;
    }
  };

  const targetRecipientCount = getTargetRecipientCount();

  // Get mode-specific colors
  const getModeColors = () => {
    switch (mode) {
      case 'invitation':
        return {
          bg: 'bg-primary-500/10',
          iconBg: 'bg-primary-500/20',
          text: 'text-primary-600',
          textDark: 'text-primary-700',
        };
      case 'reminder':
        return {
          bg: 'bg-amber-500/10',
          iconBg: 'bg-amber-500/20',
          text: 'text-amber-600',
          textDark: 'text-amber-700',
        };
      case 'communication':
      default:
        return {
          bg: 'bg-blue-500/10',
          iconBg: 'bg-blue-500/20',
          text: 'text-blue-600',
          textDark: 'text-blue-700',
        };
    }
  };

  const modeColors = getModeColors();

  return (
    <div className="space-y-4">
      {/* Mode header */}
      <div className={`${modeColors.bg} rounded-2xl p-6`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${modeColors.iconBg}`}>
            <ModeIcon size={20} strokeWidth={1.75} className={modeColors.text} />
          </div>
          <div>
            <p className={`font-semibold text-gray-900`}>
              {modeConfig.title}
            </p>
            <p className={`text-sm text-gray-500`}>
              {modeConfig.description}
            </p>
          </div>
        </div>
      </div>

      {/* Target group selector (for reminder/communication modes) */}
      {mode !== 'invitation' && (
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-2">Destinataires cibles</label>
          <div className="grid grid-cols-2 gap-2">
            {(mode === 'communication' ? COMMUNICATION_TARGET_GROUPS : TARGET_GROUPS).map(group => {
              // Desactiver les options de registrations s'il n'y en a pas
              const isRegistrationOption = ['all', 'registered', 'confirmed', 'invited'].includes(group.id) && group.id !== 'audience';
              const isDisabled = isRegistrationOption && !hasRegistrations;
              const isSelected = formData.targetGroup === group.id;

              return (
                <button
                  key={group.id}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => !isDisabled && setFormData(prev => ({ ...prev, targetGroup: group.id }))}
                  className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                    isSelected
                      ? 'bg-primary-500/10 text-primary-600'
                      : isDisabled
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {group.label}
                  {isDisabled && ' (0)'}
                </button>
              );
            })}
          </div>
          {mode === 'communication' && formData.targetGroup === 'audience' && (
            <p className="text-xs text-gray-500 mt-2 bg-gray-50 p-3 rounded-xl">
              Envoi a l'audience complete definie pour cet evenement, sans creer d'inscriptions.
            </p>
          )}
        </div>
      )}

      {/* Communication type selector (for communication mode only) */}
      {mode === 'communication' && (
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-2">Type de communication</label>
          <div className="flex flex-wrap gap-2">
            {COMMUNICATION_TYPES.map(type => {
              const TypeIcon = type.icon;
              const isSelected = formData.communicationType === type.id;
              const colorClasses = {
                blue: isSelected ? 'bg-blue-500/10 text-blue-600' : '',
                amber: isSelected ? 'bg-amber-500/10 text-amber-600' : '',
                orange: isSelected ? 'bg-orange-500/10 text-orange-600' : '',
                red: isSelected ? 'bg-red-500/10 text-red-600' : '',
                gray: isSelected ? 'bg-gray-500/10 text-gray-600' : '',
              };
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, communicationType: type.id }))}
                  className={`px-3 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
                    isSelected
                      ? colorClasses[type.color]
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <TypeIcon size={16} strokeWidth={1.75} />
                  {type.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Recipient count */}
      <div className={`rounded-2xl p-6 ${event?.audience?.validated ? 'bg-emerald-500/10' : 'bg-gray-50'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${event?.audience?.validated ? 'bg-emerald-500/20' : 'bg-gray-200'}`}>
              <Users size={20} strokeWidth={1.75} className={event?.audience?.validated ? 'text-emerald-600' : 'text-gray-600'} />
            </div>
            <div>
              <p className="text-sm text-gray-500 flex items-center gap-2">
                {mode === 'invitation' ? 'Destinataires' : `Destinataires (${TARGET_GROUPS.find(g => g.id === formData.targetGroup)?.label})`}
                {event?.audience?.validated && mode === 'invitation' && (
                  <span className="inline-flex items-center gap-1 bg-emerald-500/10 text-emerald-600 rounded-full px-3 py-1 text-xs font-medium">
                    <CheckCircle size={12} strokeWidth={1.75} />
                    Liste validee
                  </span>
                )}
              </p>
              <p className="text-xl font-bold text-gray-900">
                {previewLoading ? '...' : mode === 'invitation' ? recipients.length : targetRecipientCount} contact(s)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Template selector with category filter */}
      <div>
        <label className="block text-sm font-medium text-gray-900 mb-2">Template</label>

        {/* Category filter buttons */}
        <div className="flex flex-wrap gap-2 mb-2">
          <button
            type="button"
            onClick={() => setCategoryFilter('')}
            className={`px-3 py-1 text-xs rounded-full font-medium transition-colors ${
              !categoryFilter
                ? 'bg-primary-500/10 text-primary-600'
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            Tous
          </button>
          {templateCategories.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1 text-xs rounded-full font-medium capitalize transition-colors ${
                categoryFilter === cat
                  ? 'bg-primary-500/10 text-primary-600'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <select
          value={formData.templateId}
          onChange={(e) => setFormData(prev => ({ ...prev, templateId: e.target.value }))}
          className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-primary-500 text-gray-900"
        >
          <option value="">-- Selectionner un template --</option>
          {filteredTemplates.map(t => (
            <option key={t._id || t.id} value={t._id || t.id}>
              [{t.category}] {t.name}
            </option>
          ))}
        </select>
      </div>

      {/* Preview section */}
      {selectedTemplate && (
        <div className="bg-gray-50 rounded-2xl overflow-hidden">
          <div className="px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye size={16} strokeWidth={1.75} className="text-gray-500" />
              <span className="text-sm font-medium text-gray-900">Apercu du message</span>
            </div>

            {/* Contact selector for preview */}
            {recipients.length > 0 && (
              <select
                value={previewContact?.email || ''}
                onChange={(e) => {
                  const contact = recipients.find(r => r.email === e.target.value);
                  setPreviewContact(contact);
                }}
                className="text-xs bg-white rounded-xl px-3 py-1.5 border-0 focus:ring-2 focus:ring-primary-500"
              >
                {recipients.slice(0, 10).map(r => (
                  <option key={r.email} value={r.email}>
                    {r.firstName} {r.lastName}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="p-6 pt-0 space-y-3">
            <div>
              <p className="text-xs text-gray-500 mb-1">Sujet:</p>
              <p className="text-sm font-medium text-gray-900">{preview.subject || '(Pas de sujet)'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Corps:</p>
              <div
                className="text-sm text-gray-700 bg-white rounded-xl p-4 max-h-40 overflow-y-auto"
                dangerouslySetInnerHTML={{ __html: preview.body || '(Pas de contenu)' }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Test contacts selector */}
      {recipients.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-2">
            Contacts de test (selectionner pour envoyer un test)
          </label>
          <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto p-4 bg-gray-50 rounded-2xl">
            {recipients.slice(0, 20).map(contact => {
              const isSelected = testContacts.some(c => c.email === contact.email);
              return (
                <button
                  key={contact.email}
                  type="button"
                  onClick={() => toggleTestContact(contact)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-primary-500/10 text-primary-600'
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {isSelected && <CheckCircle size={12} strokeWidth={1.75} />}
                  {contact.firstName} {contact.lastName}
                </button>
              );
            })}
          </div>
          {testContacts.length > 0 && (
            <p className="text-xs text-gray-500 mt-2">
              {testContacts.length} contact(s) selectionne(s) pour le test
            </p>
          )}
        </div>
      )}

      {/* Email settings */}
      <div className="space-y-4">
        {/* Domaine et Nom - en premier */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1.5">
              Domaine Resend <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.resendDomainId}
              onChange={(e) => setFormData(prev => ({ ...prev, resendDomainId: e.target.value }))}
              className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border-0 text-sm focus:ring-2 focus:ring-primary-500"
            >
              <option value="">-- Selectionner un domaine --</option>
              {domains.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1.5">Nom de l'emetteur</label>
            <input
              type="text"
              value={formData.fromName}
              onChange={(e) => setFormData(prev => ({ ...prev, fromName: e.target.value }))}
              placeholder="Epitech Africa"
              className="w-full px-4 py-2.5 bg-gray-50 rounded-xl border-0 text-sm focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        {/* Emails avec suffixe de domaine */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1.5">
              Email d'envoi <span className="text-red-500">*</span>
            </label>
            <div className="flex">
              <input
                type="text"
                required
                value={formData.fromEmailLocal}
                onChange={(e) => setFormData(prev => ({ ...prev, fromEmailLocal: e.target.value.replace(/@.*$/, '') }))}
                placeholder={selectedDomain ? 'noreply' : 'Selectionnez un domaine'}
                disabled={!selectedDomain}
                className={`flex-1 px-4 py-2.5 bg-gray-50 text-sm focus:ring-2 focus:ring-primary-500 border-0 ${
                  selectedDomain ? 'rounded-l-xl' : 'rounded-xl'
                } ${!selectedDomain ? 'text-gray-400 cursor-not-allowed' : ''}`}
              />
              {selectedDomain && (
                <span className="inline-flex items-center px-4 py-2.5 bg-gray-100 text-gray-500 text-sm rounded-r-xl">
                  {domainSuffix}
                </span>
              )}
            </div>
            {fullFromEmail && (
              <p className="text-xs text-emerald-600 mt-1.5">{fullFromEmail}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1.5">Email de reponse</label>
            <div className="flex">
              <input
                type="text"
                value={formData.replyToLocal}
                onChange={(e) => setFormData(prev => ({ ...prev, replyToLocal: e.target.value.replace(/@.*$/, '') }))}
                placeholder={selectedDomain ? 'contact' : 'Selectionnez un domaine'}
                disabled={!selectedDomain}
                className={`flex-1 px-4 py-2.5 bg-gray-50 text-sm focus:ring-2 focus:ring-primary-500 border-0 ${
                  selectedDomain ? 'rounded-l-xl' : 'rounded-xl'
                } ${!selectedDomain ? 'text-gray-400 cursor-not-allowed' : ''}`}
              />
              {selectedDomain && (
                <span className="inline-flex items-center px-4 py-2.5 bg-gray-100 text-gray-500 text-sm rounded-r-xl">
                  {domainSuffix}
                </span>
              )}
            </div>
            {fullReplyTo && (
              <p className="text-xs text-emerald-600 mt-1.5">{fullReplyTo}</p>
            )}
          </div>
        </div>
      </div>

      {/* Feedback message */}
      {feedback && (
        <div className={`p-4 rounded-xl flex items-center gap-3 ${
          feedback.type === 'success'
            ? 'bg-emerald-500/10 text-emerald-700'
            : 'bg-red-500/10 text-red-700'
        }`}>
          {feedback.type === 'success' ? (
            <CheckCircle size={18} strokeWidth={1.75} />
          ) : (
            <AlertCircle size={18} strokeWidth={1.75} />
          )}
          <span className="text-sm flex-1">{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="p-1 hover:opacity-70 transition-opacity rounded-lg"
          >
            <X size={16} strokeWidth={1.75} />
          </button>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-4">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-gray-500 hover:text-gray-900 transition-colors"
        >
          Annuler
        </button>
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={handleSendTest}
            disabled={sendingTest || testContacts.length === 0 || !formData.templateId || !fullFromEmail}
            loading={sendingTest}
            icon={Mail}
          >
            Envoyer test ({testContacts.length})
          </Button>
          <Button
            variant="primary"
            onClick={handleSend}
            disabled={sending || !formData.templateId || (mode === 'invitation' ? recipients.length === 0 : targetRecipientCount === 0) || !fullFromEmail}
            loading={sending}
            icon={ModeIcon}
          >
            {modeConfig.buttonLabel} ({mode === 'invitation' ? recipients.length : targetRecipientCount})
          </Button>
        </div>
      </div>
    </div>
  );
}

export default InvitationManager;
