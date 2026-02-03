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
  FileText,
  AlertCircle,
  Info,
  RefreshCw,
  Clock,
  XCircle,
} from 'lucide-react';
import audienceService, { CONTACT_TYPES } from '../../services/audienceService';
import { getTemplatePreview } from '../../utils/templateUtils';

// Configuration des modes
const MODE_CONFIG = {
  invitation: {
    title: 'Envoyer des invitations',
    description: 'Inviter les contacts de l\'audience à l\'événement',
    buttonLabel: 'Envoyer invitations',
    icon: Send,
    color: 'primary',
  },
  reminder: {
    title: 'Envoyer un rappel',
    description: 'Rappeler les personnes déjà invitées/inscrites',
    buttonLabel: 'Envoyer rappels',
    icon: RefreshCw,
    color: 'amber',
  },
  communication: {
    title: 'Envoyer une communication',
    description: 'Envoyer une information, mise à jour ou annulation',
    buttonLabel: 'Envoyer communication',
    icon: Mail,
    color: 'blue',
  },
};

// Types de communication
const COMMUNICATION_TYPES = [
  { id: 'info', label: 'Information', icon: Info, color: 'blue' },
  { id: 'update', label: 'Mise à jour', icon: RefreshCw, color: 'amber' },
  { id: 'postpone', label: 'Report', icon: Clock, color: 'orange' },
  { id: 'cancel', label: 'Annulation', icon: XCircle, color: 'red' },
  { id: 'custom', label: 'Autre', icon: Mail, color: 'gray' },
];

// Groupes cibles pour rappels/communications
const TARGET_GROUPS = [
  { id: 'all', label: 'Tous (invités + inscrits)' },
  { id: 'registered', label: 'Inscrits uniquement' },
  { id: 'confirmed', label: 'Confirmés uniquement' },
  { id: 'invited', label: 'Invités non inscrits' },
];

// Groupes cibles pour communication (inclut l'audience)
const COMMUNICATION_TARGET_GROUPS = [
  { id: 'audience', label: 'Audience complète' },
  { id: 'all', label: 'Tous (invités + inscrits)' },
  { id: 'registered', label: 'Inscrits uniquement' },
  { id: 'confirmed', label: 'Confirmés uniquement' },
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

  // Déterminer le targetGroup par défaut selon le mode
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

  // Obtenir le domaine sélectionné
  const selectedDomain = domains.find(d => d.id === formData.resendDomainId);
  const domainSuffix = selectedDomain ? `@${selectedDomain.name}` : '';

  // Construire les emails complets
  const getFullEmail = (localPart) => {
    if (!localPart) return '';
    if (selectedDomain) {
      // Si domaine sélectionné, ajouter le suffixe
      return `${localPart}@${selectedDomain.name}`;
    }
    // Sinon, c'est déjà un email complet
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

  // Obtenir le template sélectionné
  const selectedTemplate = templates.find(t => (t._id || t.id) === formData.templateId);

  // Debug: log template selection
  console.log('[InvitationManager] templateId:', formData.templateId, 'selectedTemplate:', selectedTemplate?.name, 'templates:', templates.map(t => ({ id: t.id, _id: t._id, name: t.name })));

  // Filtrer les templates par type email et catégorie
  const emailTemplates = templates.filter(t => t.type === 'email' || !t.type);
  const filteredTemplates = categoryFilter
    ? emailTemplates.filter(t => t.category === categoryFilter)
    : emailTemplates;

  // Grouper templates par catégorie (uniquement les templates email)
  const templateCategories = [...new Set(emailTemplates.map(t => t.category))].filter(Boolean);

  // Preview avec l'utilitaire centralisé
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
      setFeedback({ type: 'error', message: 'Veuillez sélectionner un template' });
      return;
    }
    if (!formData.fromEmailLocal) {
      setFeedback({ type: 'error', message: 'Veuillez saisir l\'email d\'envoi' });
      return;
    }
    if (!selectedDomain) {
      setFeedback({ type: 'error', message: 'Veuillez sélectionner un domaine Resend' });
      return;
    }
    if (testContacts.length === 0) {
      setFeedback({ type: 'error', message: 'Sélectionnez au moins un contact pour le test' });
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
        setFeedback({ type: 'error', message: `Échec pour ${result.failed} email(s). Vérifiez la configuration Resend.` });
      } else {
        setFeedback({ type: 'success', message: `Test envoyé à ${testContacts.length} contact(s)` });
      }
    } catch (error) {
      setFeedback({ type: 'error', message: error.message || 'Erreur lors de l\'envoi test' });
    } finally {
      setSendingTest(false);
    }
  };

  // Envoyer à tous
  const handleSend = async () => {
    setFeedback(null);

    if (!formData.templateId) {
      setFeedback({ type: 'error', message: 'Veuillez sélectionner un template' });
      return;
    }
    if (!formData.fromEmailLocal) {
      setFeedback({ type: 'error', message: 'Veuillez saisir l\'email d\'envoi' });
      return;
    }
    if (!selectedDomain) {
      setFeedback({ type: 'error', message: 'Veuillez sélectionner un domaine Resend' });
      return;
    }

    // Vérifier le nombre de destinataires selon le mode
    const recipientCount = mode === 'invitation' ? recipients.length : targetRecipientCount;
    if (recipientCount === 0) {
      setFeedback({ type: 'error', message: 'Aucun destinataire trouvé' });
      return;
    }

    setSending(true);
    try {
      // Construire les données avec les emails complets
      const sendData = {
        templateId: formData.templateId,
        fromEmail: fullFromEmail,
        fromName: formData.fromName,
        replyTo: fullReplyTo,
        resendDomainId: formData.resendDomainId,
      };

      // Ajouter les paramètres spécifiques au mode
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
        <Loader2 className="animate-spin text-primary-600" size={32} />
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

  return (
    <div className="space-y-4">
      {/* Mode header */}
      <div className={`p-4 rounded-xl ${
        mode === 'invitation' ? 'bg-primary-50 border border-primary-100' :
        mode === 'reminder' ? 'bg-amber-50 border border-amber-100' :
        'bg-blue-50 border border-blue-100'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
            mode === 'invitation' ? 'bg-primary-100' :
            mode === 'reminder' ? 'bg-amber-100' :
            'bg-blue-100'
          }`}>
            <ModeIcon size={20} className={
              mode === 'invitation' ? 'text-primary-600' :
              mode === 'reminder' ? 'text-amber-600' :
              'text-blue-600'
            } />
          </div>
          <div>
            <p className={`font-medium ${
              mode === 'invitation' ? 'text-primary-900' :
              mode === 'reminder' ? 'text-amber-900' :
              'text-blue-900'
            }`}>
              {modeConfig.title}
            </p>
            <p className={`text-sm ${
              mode === 'invitation' ? 'text-primary-600' :
              mode === 'reminder' ? 'text-amber-600' :
              'text-blue-600'
            }`}>
              {modeConfig.description}
            </p>
          </div>
        </div>
      </div>

      {/* Target group selector (for reminder/communication modes) */}
      {mode !== 'invitation' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Destinataires cibles</label>
          <div className="grid grid-cols-2 gap-2">
            {(mode === 'communication' ? COMMUNICATION_TARGET_GROUPS : TARGET_GROUPS).map(group => {
              // Désactiver les options de registrations s'il n'y en a pas
              const isRegistrationOption = ['all', 'registered', 'confirmed', 'invited'].includes(group.id) && group.id !== 'audience';
              const isDisabled = isRegistrationOption && !hasRegistrations;

              return (
                <button
                  key={group.id}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => !isDisabled && setFormData(prev => ({ ...prev, targetGroup: group.id }))}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    formData.targetGroup === group.id
                      ? 'bg-primary-100 text-primary-700 border-2 border-primary-300'
                      : isDisabled
                        ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed'
                        : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  {group.label}
                  {isDisabled && ' (0)'}
                </button>
              );
            })}
          </div>
          {mode === 'communication' && formData.targetGroup === 'audience' && (
            <p className="text-xs text-blue-600 mt-2 bg-blue-50 p-2 rounded">
              Envoi à l'audience complète définie pour cet événement, sans créer d'inscriptions.
            </p>
          )}
        </div>
      )}

      {/* Communication type selector (for communication mode only) */}
      {mode === 'communication' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Type de communication</label>
          <div className="flex flex-wrap gap-2">
            {COMMUNICATION_TYPES.map(type => {
              const TypeIcon = type.icon;
              const isSelected = formData.communicationType === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, communicationType: type.id }))}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                    isSelected
                      ? `bg-${type.color}-100 text-${type.color}-700 border-2 border-${type.color}-300`
                      : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <TypeIcon size={16} />
                  {type.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Recipient count */}
      <div className={`p-4 rounded-xl ${event?.audience?.validated ? 'bg-emerald-50' : 'bg-gray-50'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${event?.audience?.validated ? 'bg-emerald-100' : 'bg-gray-200'}`}>
              <Users size={20} className={event?.audience?.validated ? 'text-emerald-600' : 'text-gray-600'} />
            </div>
            <div>
              <p className={`text-sm ${event?.audience?.validated ? 'text-emerald-600' : 'text-gray-600'}`}>
                {mode === 'invitation' ? 'Destinataires' : `Destinataires (${TARGET_GROUPS.find(g => g.id === formData.targetGroup)?.label})`}
                {event?.audience?.validated && mode === 'invitation' && (
                  <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium">
                    <CheckCircle size={12} />
                    Liste validée
                  </span>
                )}
              </p>
              <p className={`text-xl font-bold ${event?.audience?.validated ? 'text-emerald-900' : 'text-gray-900'}`}>
                {previewLoading ? '...' : mode === 'invitation' ? recipients.length : targetRecipientCount} contact(s)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Template selector with category filter */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Template</label>

        {/* Category filter buttons */}
        <div className="flex flex-wrap gap-2 mb-2">
          <button
            type="button"
            onClick={() => setCategoryFilter('')}
            className={`px-2 py-1 text-xs rounded-lg transition-colors ${
              !categoryFilter
                ? 'bg-primary-100 text-primary-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Tous
          </button>
          {templateCategories.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-2 py-1 text-xs rounded-lg capitalize transition-colors ${
                categoryFilter === cat
                  ? 'bg-primary-100 text-primary-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <select
          value={formData.templateId}
          onChange={(e) => setFormData(prev => ({ ...prev, templateId: e.target.value }))}
          className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="">-- Sélectionner un template --</option>
          {filteredTemplates.map(t => (
            <option key={t._id || t.id} value={t._id || t.id}>
              [{t.category}] {t.name}
            </option>
          ))}
        </select>
      </div>

      {/* Preview section */}
      {selectedTemplate && (
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          <div className="bg-gray-50 px-4 py-2 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye size={16} className="text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Aperçu du message</span>
            </div>

            {/* Contact selector for preview */}
            {recipients.length > 0 && (
              <select
                value={previewContact?.email || ''}
                onChange={(e) => {
                  const contact = recipients.find(r => r.email === e.target.value);
                  setPreviewContact(contact);
                }}
                className="text-xs border border-gray-200 rounded px-2 py-1"
              >
                {recipients.slice(0, 10).map(r => (
                  <option key={r.email} value={r.email}>
                    {r.firstName} {r.lastName}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="p-4 space-y-3 bg-white">
            <div>
              <p className="text-xs text-gray-500 mb-1">Sujet:</p>
              <p className="text-sm font-medium text-gray-900">{preview.subject || '(Pas de sujet)'}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Corps:</p>
              <div
                className="text-sm text-gray-700 bg-white border border-gray-100 rounded-lg p-3 max-h-40 overflow-y-auto"
                dangerouslySetInnerHTML={{ __html: preview.body || '(Pas de contenu)' }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Test contacts selector */}
      {recipients.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Contacts de test (sélectionner pour envoyer un test)
          </label>
          <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto p-2 bg-gray-50 rounded-lg">
            {recipients.slice(0, 20).map(contact => {
              const isSelected = testContacts.some(c => c.email === contact.email);
              return (
                <button
                  key={contact.email}
                  type="button"
                  onClick={() => toggleTestContact(contact)}
                  className={`px-2 py-1 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${
                    isSelected
                      ? 'bg-primary-100 text-primary-700 border-2 border-primary-300'
                      : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {isSelected && <CheckCircle size={12} />}
                  {contact.firstName} {contact.lastName}
                </button>
              );
            })}
          </div>
          {testContacts.length > 0 && (
            <p className="text-xs text-gray-500 mt-1">
              {testContacts.length} contact(s) sélectionné(s) pour le test
            </p>
          )}
        </div>
      )}

      {/* Email settings */}
      <div className="space-y-4">
        {/* Domaine et Nom - en premier */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Domaine Resend <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.resendDomainId}
              onChange={(e) => setFormData(prev => ({ ...prev, resendDomainId: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
            >
              <option value="">-- Sélectionner un domaine --</option>
              {domains.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom de l'émetteur</label>
            <input
              type="text"
              value={formData.fromName}
              onChange={(e) => setFormData(prev => ({ ...prev, fromName: e.target.value }))}
              placeholder="Epitech Africa"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        {/* Emails avec suffixe de domaine */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email d'envoi <span className="text-red-500">*</span>
            </label>
            <div className="flex">
              <input
                type="text"
                required
                value={formData.fromEmailLocal}
                onChange={(e) => setFormData(prev => ({ ...prev, fromEmailLocal: e.target.value.replace(/@.*$/, '') }))}
                placeholder={selectedDomain ? 'noreply' : 'Sélectionnez un domaine'}
                disabled={!selectedDomain}
                className={`flex-1 px-3 py-2 border border-gray-200 text-sm focus:ring-2 focus:ring-primary-500 ${
                  selectedDomain ? 'rounded-l-lg border-r-0' : 'rounded-lg'
                } ${!selectedDomain ? 'bg-gray-50 cursor-not-allowed' : ''}`}
              />
              {selectedDomain && (
                <span className="inline-flex items-center px-3 py-2 bg-gray-100 border border-gray-200 text-gray-600 text-sm rounded-r-lg">
                  {domainSuffix}
                </span>
              )}
            </div>
            {fullFromEmail && (
              <p className="text-xs text-emerald-600 mt-1">→ {fullFromEmail}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email de réponse</label>
            <div className="flex">
              <input
                type="text"
                value={formData.replyToLocal}
                onChange={(e) => setFormData(prev => ({ ...prev, replyToLocal: e.target.value.replace(/@.*$/, '') }))}
                placeholder={selectedDomain ? 'contact' : 'Sélectionnez un domaine'}
                disabled={!selectedDomain}
                className={`flex-1 px-3 py-2 border border-gray-200 text-sm focus:ring-2 focus:ring-primary-500 ${
                  selectedDomain ? 'rounded-l-lg border-r-0' : 'rounded-lg'
                } ${!selectedDomain ? 'bg-gray-50 cursor-not-allowed' : ''}`}
              />
              {selectedDomain && (
                <span className="inline-flex items-center px-3 py-2 bg-gray-100 border border-gray-200 text-gray-600 text-sm rounded-r-lg">
                  {domainSuffix}
                </span>
              )}
            </div>
            {fullReplyTo && (
              <p className="text-xs text-emerald-600 mt-1">→ {fullReplyTo}</p>
            )}
          </div>
        </div>
      </div>

      {/* Feedback message */}
      {feedback && (
        <div className={`p-3 rounded-lg flex items-center gap-2 ${
          feedback.type === 'success'
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {feedback.type === 'success' ? (
            <CheckCircle size={16} />
          ) : (
            <AlertCircle size={16} />
          )}
          <span className="text-sm">{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="ml-auto p-1 hover:bg-black/5 rounded"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-gray-600 hover:text-gray-800"
        >
          Annuler
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSendTest}
            disabled={sendingTest || testContacts.length === 0 || !formData.templateId || !fullFromEmail}
            className={`px-4 py-2 border rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 ${
              mode === 'invitation' ? 'border-primary-300 text-primary-600 hover:bg-primary-50' :
              mode === 'reminder' ? 'border-amber-300 text-amber-600 hover:bg-amber-50' :
              'border-blue-300 text-blue-600 hover:bg-blue-50'
            }`}
          >
            {sendingTest ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Mail size={16} />
            )}
            Envoyer test ({testContacts.length})
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={sending || !formData.templateId || (mode === 'invitation' ? recipients.length === 0 : targetRecipientCount === 0) || !fullFromEmail}
            className={`px-4 py-2 text-white rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 ${
              mode === 'invitation' ? 'bg-primary-600 hover:bg-primary-700' :
              mode === 'reminder' ? 'bg-amber-600 hover:bg-amber-700' :
              'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {sending ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <ModeIcon size={16} />
            )}
            {modeConfig.buttonLabel} ({mode === 'invitation' ? recipients.length : targetRecipientCount})
          </button>
        </div>
      </div>
    </div>
  );
}

export default InvitationManager;
