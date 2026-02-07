import { useState, useEffect } from 'react';
import {
  Send, Mail, Loader2, Globe, FileText, Users, ChevronDown, Info
} from 'lucide-react';
import { apiService } from '../../../../services/apiService';
import { Modal, Alert, Button, Badge, FormField, Input, Select, Textarea } from '../../../../components/ui';

/**
 * SendInvitationModal - Modal for sending contract signing invitations via Resend
 *
 * Props:
 * - isOpen: boolean
 * - onClose: function
 * - contract: { _id, name, signers: [...], status }
 * - onSuccess: function()
 */
export default function SendInvitationModal({
  isOpen,
  onClose,
  contract,
  onSuccess,
}) {
  const [loading, setLoading] = useState(false);
  const [loadingDomains, setLoadingDomains] = useState(false);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Resend domains
  const [domains, setDomains] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState('');

  // Email settings
  const [fromEmail, setFromEmail] = useState('');
  const [fromName, setFromName] = useState('');

  // Email templates (category: contract)
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [useTemplate, setUseTemplate] = useState(false);

  // Custom message
  const [customMessage, setCustomMessage] = useState('');
  const [customSubject, setCustomSubject] = useState('');

  // Selected signers to send to
  const [selectedSigners, setSelectedSigners] = useState([]);

  // Load domains and templates on mount
  useEffect(() => {
    if (isOpen) {
      loadDomains();
      loadTemplates();
      // Select all pending signers by default
      if (contract?.signers) {
        const pendingSigners = contract.signers
          .filter(s => s.status === 'pending')
          .map(s => s.submitterId);
        setSelectedSigners(pendingSigners);
      }
    }
  }, [isOpen, contract]);

  const loadDomains = async () => {
    setLoadingDomains(true);
    try {
      const result = await apiService.get('/resend/domains');
      if (result.domains) {
        setDomains(result.domains.filter(d => d.status === 'verified'));
        // Select first verified domain by default
        const verified = result.domains.find(d => d.status === 'verified');
        if (verified) {
          setSelectedDomain(verified.name);
          setFromEmail(`noreply@${verified.name}`);
        }
      }
    } catch (err) {
      console.error('Error loading domains:', err);
    } finally {
      setLoadingDomains(false);
    }
  };

  const loadTemplates = async () => {
    setLoadingTemplates(true);
    try {
      const result = await apiService.get('/message-templates?category=contract&type=email');
      if (result.templates) {
        setTemplates(result.templates.filter(t => t.active));
      }
    } catch (err) {
      console.error('Error loading templates:', err);
    } finally {
      setLoadingTemplates(false);
    }
  };

  const handleDomainChange = (domainName) => {
    setSelectedDomain(domainName);
    // Update from email to match domain
    const currentPrefix = fromEmail.split('@')[0] || 'noreply';
    setFromEmail(`${currentPrefix}@${domainName}`);
  };

  const toggleSigner = (submitterId) => {
    if (selectedSigners.includes(submitterId)) {
      setSelectedSigners(selectedSigners.filter(id => id !== submitterId));
    } else {
      setSelectedSigners([...selectedSigners, submitterId]);
    }
  };

  const selectAllSigners = () => {
    const pendingIds = contract.signers
      .filter(s => s.status === 'pending')
      .map(s => s.submitterId);
    setSelectedSigners(pendingIds);
  };

  const deselectAllSigners = () => {
    setSelectedSigners([]);
  };

  const handleSubmit = async () => {
    setError(null);

    if (selectedSigners.length === 0) {
      setError('Veuillez selectionner au moins un signataire');
      return;
    }

    if (!fromEmail || !fromEmail.includes('@')) {
      setError('Email d\'expedition invalide');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        signerIds: selectedSigners,
        from: fromEmail,
        fromName: fromName || 'Epitech Africa',
        customSubject: customSubject || undefined,
        customMessage: customMessage || undefined,
      };

      if (useTemplate && selectedTemplate) {
        payload.templateId = selectedTemplate;
      }

      const result = await apiService.post(`/contracts/${contract._id}/send-invitation`, payload);

      if (result.success) {
        setSuccess(true);
        setTimeout(() => {
          onSuccess?.();
          onClose();
          // Reset state
          setSuccess(false);
          setError(null);
        }, 1500);
      } else {
        setError(result.error || 'Erreur lors de l\'envoi');
      }
    } catch (err) {
      console.error('Error sending invitations:', err);
      setError(err.message || 'Erreur lors de l\'envoi des invitations');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const pendingSigners = contract?.signers?.filter(s => s.status === 'pending') || [];
  const sentSigners = contract?.signers?.filter(s => s.status === 'sent') || [];

  const modalFooter = !success && (
    <div className="flex items-center justify-between w-full">
      <p className="text-sm text-gray-500">
        {selectedSigners.length} signataire(s) selectionne(s)
      </p>
      <div className="flex gap-3">
        <Button
          variant="secondary"
          onClick={onClose}
          disabled={loading}
        >
          Annuler
        </Button>
        <Button
          variant="primary"
          icon={Send}
          onClick={handleSubmit}
          loading={loading}
          disabled={selectedSigners.length === 0}
        >
          {loading ? 'Envoi en cours...' : 'Envoyer les invitations'}
        </Button>
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Envoyer les invitations"
      subtitle={contract?.name}
      size="lg"
      footer={modalFooter}
    >
      <div className="space-y-6">
        {/* Error */}
        {error && (
          <Alert variant="error">
            {error}
          </Alert>
        )}

        {/* Success */}
        {success && (
          <Alert variant="success" title="Invitations envoyees avec succes !">
            Les signataires vont recevoir leur email sous peu.
          </Alert>
        )}

        {!success && (
          <>
            {/* Signers selection */}
            <div className="bg-gray-50 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Users size={18} strokeWidth={1.75} className="text-primary-600" />
                  Signataires a notifier
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={selectAllSigners}
                    className="text-xs text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Tout selectionner
                  </button>
                  <span className="text-gray-300">|</span>
                  <button
                    onClick={deselectAllSigners}
                    className="text-xs text-gray-500 hover:text-gray-700 font-medium"
                  >
                    Tout deselectionner
                  </button>
                </div>
              </div>

              {pendingSigners.length === 0 ? (
                <Alert variant="warning">
                  Tous les signataires ont deja recu leur invitation.
                </Alert>
              ) : (
                <div className="space-y-2">
                  {pendingSigners.map((signer) => (
                    <label
                      key={signer.submitterId}
                      className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-colors ${
                        selectedSigners.includes(signer.submitterId)
                          ? 'bg-primary-500/10 ring-2 ring-primary-500/30'
                          : 'bg-white hover:bg-gray-100'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedSigners.includes(signer.submitterId)}
                        onChange={() => toggleSigner(signer.submitterId)}
                        className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                      />
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{signer.role}</p>
                        <p className="text-sm text-gray-500">
                          {signer.name || signer.email}
                        </p>
                      </div>
                      <Badge variant="warning" size="lg">
                        En attente
                      </Badge>
                    </label>
                  ))}
                </div>
              )}

              {/* Already sent signers info */}
              {sentSigners.length > 0 && (
                <p className="mt-3 text-xs text-gray-500">
                  {sentSigners.length} signataire(s) deja notifie(s)
                </p>
              )}
            </div>

            {/* Email Configuration */}
            <div className="bg-gray-50 rounded-2xl p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Mail size={18} strokeWidth={1.75} className="text-primary-600" />
                Configuration email
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Domain selection */}
                <FormField label="Domaine d'envoi">
                  {loadingDomains ? (
                    <div className="flex items-center gap-2 text-gray-500 text-sm py-2">
                      <Loader2 size={16} strokeWidth={1.75} className="animate-spin" />
                      Chargement...
                    </div>
                  ) : (
                    <div className="relative">
                      <Globe size={16} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <select
                        value={selectedDomain}
                        onChange={(e) => handleDomainChange(e.target.value)}
                        className="input w-full pl-10 pr-10 appearance-none"
                      >
                        {domains.map((domain) => (
                          <option key={domain.id} value={domain.name}>
                            {domain.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={16} strokeWidth={1.75} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                  )}
                </FormField>

                {/* From email */}
                <FormField label="Email d'expedition">
                  <div className="relative">
                    <Mail size={16} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input
                      type="email"
                      value={fromEmail}
                      onChange={(e) => setFromEmail(e.target.value)}
                      placeholder="noreply@domain.com"
                      className="pl-10"
                    />
                  </div>
                </FormField>

                {/* From name */}
                <FormField label="Nom de l'expediteur" className="md:col-span-2">
                  <Input
                    type="text"
                    value={fromName}
                    onChange={(e) => setFromName(e.target.value)}
                    placeholder="Epitech Africa"
                  />
                </FormField>
              </div>
            </div>

            {/* Template or Custom */}
            <div className="bg-gray-50 rounded-2xl p-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FileText size={18} strokeWidth={1.75} className="text-primary-600" />
                Contenu de l'email
              </h3>

              {/* Toggle template vs custom */}
              <div className="flex gap-3 mb-4">
                <button
                  onClick={() => setUseTemplate(false)}
                  className={`flex-1 p-3 rounded-xl text-sm font-medium transition-colors ${
                    !useTemplate
                      ? 'bg-primary-500/10 text-primary-700 ring-2 ring-primary-500/30'
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Email par defaut
                </button>
                <button
                  onClick={() => setUseTemplate(true)}
                  className={`flex-1 p-3 rounded-xl text-sm font-medium transition-colors ${
                    useTemplate
                      ? 'bg-primary-500/10 text-primary-700 ring-2 ring-primary-500/30'
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Utiliser un template
                </button>
              </div>

              {useTemplate ? (
                <div>
                  <FormField label="Template email">
                    {loadingTemplates ? (
                      <div className="flex items-center gap-2 text-gray-500 text-sm py-2">
                        <Loader2 size={16} strokeWidth={1.75} className="animate-spin" />
                        Chargement...
                      </div>
                    ) : templates.length === 0 ? (
                      <Alert variant="warning">
                        Aucun template de categorie "contract" trouve.
                        Creez-en un dans les parametres.
                      </Alert>
                    ) : (
                      <Select
                        value={selectedTemplate}
                        onChange={(e) => setSelectedTemplate(e.target.value)}
                      >
                        <option value="">Selectionner un template...</option>
                        {templates.map((template) => (
                          <option key={template._id} value={template._id}>
                            {template.name}
                          </option>
                        ))}
                      </Select>
                    )}
                  </FormField>

                  {/* Template variables info */}
                  <p className="mt-3 text-xs text-gray-500">
                    Variables disponibles: {'{'}signerName{'}'}, {'{'}contractName{'}'}, {'{'}signingUrl{'}'}, {'{'}signerRole{'}'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Custom subject */}
                  <FormField label="Sujet personnalise (optionnel)">
                    <Input
                      type="text"
                      value={customSubject}
                      onChange={(e) => setCustomSubject(e.target.value)}
                      placeholder={`Contrat a signer: ${contract?.name}`}
                    />
                  </FormField>

                  {/* Custom message */}
                  <FormField label="Message personnalise (optionnel)">
                    <Textarea
                      value={customMessage}
                      onChange={(e) => setCustomMessage(e.target.value)}
                      placeholder="Ajoutez un message personnalise qui sera inclus dans l'email..."
                      rows={3}
                    />
                  </FormField>

                  {/* Preview */}
                  <div className="bg-white rounded-xl p-4">
                    <p className="text-xs font-medium text-gray-500 mb-2">Apercu de l'email:</p>
                    <div className="text-sm text-gray-700">
                      <p className="font-medium">Bonjour [Nom du signataire],</p>
                      <p className="mt-2">Vous etes invite(e) a signer le document suivant :</p>
                      <p className="font-medium mt-1">{contract?.name}</p>
                      {customMessage && (
                        <p className="mt-2 text-gray-500 italic">{customMessage}</p>
                      )}
                      <p className="mt-3">
                        <span className="inline-block bg-primary-600 text-white px-4 py-2 rounded-xl text-xs font-medium">
                          Signer le document
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Info */}
            <Alert variant="info" title="Comment ca marche ?">
              Chaque signataire recevra un email avec un lien unique pour signer le document.
              Les signatures se font dans l'ordre affiche sur le contrat.
            </Alert>
          </>
        )}
      </div>
    </Modal>
  );
}
