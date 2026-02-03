import { useState, useEffect } from 'react';
import {
  X, Send, Mail, Loader2, AlertCircle, CheckCircle,
  Globe, FileText, MessageSquare, Users, ChevronDown,
  Info
} from 'lucide-react';
import { apiService } from '../../services/apiService';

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
      setError('Veuillez sélectionner au moins un signataire');
      return;
    }

    if (!fromEmail || !fromEmail.includes('@')) {
      setError('Email d\'expédition invalide');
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

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Envoyer les invitations</h2>
            <p className="text-sm text-gray-500 mt-1">{contract?.name}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-700">{error}</p>
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
              <CheckCircle className="h-5 w-5 text-green-600" />
              <p className="text-green-700 font-medium">Invitations envoyées avec succès !</p>
            </div>
          )}

          {!success && (
            <>
              {/* Signers selection */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    <Users className="h-5 w-5 text-indigo-600" />
                    Signataires à notifier
                  </h3>
                  <div className="flex gap-2">
                    <button
                      onClick={selectAllSigners}
                      className="text-xs text-indigo-600 hover:underline"
                    >
                      Tout sélectionner
                    </button>
                    <span className="text-gray-300">|</span>
                    <button
                      onClick={deselectAllSigners}
                      className="text-xs text-gray-500 hover:underline"
                    >
                      Tout désélectionner
                    </button>
                  </div>
                </div>

                {pendingSigners.length === 0 ? (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-amber-700 text-sm">
                    Tous les signataires ont déjà reçu leur invitation.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {pendingSigners.map((signer) => (
                      <label
                        key={signer.submitterId}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedSigners.includes(signer.submitterId)
                            ? 'border-indigo-500 bg-indigo-50'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedSigners.includes(signer.submitterId)}
                          onChange={() => toggleSigner(signer.submitterId)}
                          className="w-4 h-4 text-indigo-600 rounded"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">{signer.role}</p>
                          <p className="text-sm text-gray-500">
                            {signer.name || signer.email}
                          </p>
                        </div>
                        <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded">
                          En attente
                        </span>
                      </label>
                    ))}
                  </div>
                )}

                {/* Already sent signers info */}
                {sentSigners.length > 0 && (
                  <div className="mt-3 text-xs text-gray-500">
                    {sentSigners.length} signataire(s) déjà notifié(s)
                  </div>
                )}
              </div>

              {/* Email Configuration */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Mail className="h-5 w-5 text-indigo-600" />
                  Configuration email
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Domain selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Domaine d'envoi
                    </label>
                    {loadingDomains ? (
                      <div className="flex items-center gap-2 text-gray-500 text-sm">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Chargement...
                      </div>
                    ) : (
                      <div className="relative">
                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <select
                          value={selectedDomain}
                          onChange={(e) => handleDomainChange(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm appearance-none bg-white"
                        >
                          {domains.map((domain) => (
                            <option key={domain.id} value={domain.name}>
                              {domain.name}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                      </div>
                    )}
                  </div>

                  {/* From email */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email d'expédition
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <input
                        type="email"
                        value={fromEmail}
                        onChange={(e) => setFromEmail(e.target.value)}
                        placeholder="noreply@domain.com"
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>
                  </div>

                  {/* From name */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nom de l'expéditeur
                    </label>
                    <input
                      type="text"
                      value={fromName}
                      onChange={(e) => setFromName(e.target.value)}
                      placeholder="Epitech Africa"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Template or Custom */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <FileText className="h-5 w-5 text-indigo-600" />
                  Contenu de l'email
                </h3>

                {/* Toggle template vs custom */}
                <div className="flex gap-3 mb-4">
                  <button
                    onClick={() => setUseTemplate(false)}
                    className={`flex-1 p-3 rounded-lg border text-sm font-medium transition-colors ${
                      !useTemplate
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    Email par défaut
                  </button>
                  <button
                    onClick={() => setUseTemplate(true)}
                    className={`flex-1 p-3 rounded-lg border text-sm font-medium transition-colors ${
                      useTemplate
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    Utiliser un template
                  </button>
                </div>

                {useTemplate ? (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Template email
                    </label>
                    {loadingTemplates ? (
                      <div className="flex items-center gap-2 text-gray-500 text-sm">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Chargement...
                      </div>
                    ) : templates.length === 0 ? (
                      <div className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">
                        Aucun template de catégorie "contract" trouvé.
                        Créez-en un dans les paramètres.
                      </div>
                    ) : (
                      <select
                        value={selectedTemplate}
                        onChange={(e) => setSelectedTemplate(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm"
                      >
                        <option value="">Sélectionner un template...</option>
                        {templates.map((template) => (
                          <option key={template._id} value={template._id}>
                            {template.name}
                          </option>
                        ))}
                      </select>
                    )}

                    {/* Template variables info */}
                    <div className="mt-3 text-xs text-gray-500">
                      Variables disponibles: {'{'}signerName{'}'}, {'{'}contractName{'}'}, {'{'}signingUrl{'}'}, {'{'}signerRole{'}'}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Custom subject */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Sujet personnalisé (optionnel)
                      </label>
                      <input
                        type="text"
                        value={customSubject}
                        onChange={(e) => setCustomSubject(e.target.value)}
                        placeholder={`Contrat à signer: ${contract?.name}`}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                    </div>

                    {/* Custom message */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Message personnalisé (optionnel)
                      </label>
                      <textarea
                        value={customMessage}
                        onChange={(e) => setCustomMessage(e.target.value)}
                        placeholder="Ajoutez un message personnalisé qui sera inclus dans l'email..."
                        rows={3}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm resize-none"
                      />
                    </div>

                    {/* Preview */}
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <p className="text-xs font-medium text-gray-500 mb-2">Aperçu de l'email:</p>
                      <div className="text-sm text-gray-700">
                        <p className="font-medium">Bonjour [Nom du signataire],</p>
                        <p className="mt-2">Vous êtes invité(e) à signer le document suivant :</p>
                        <p className="font-medium mt-1">{contract?.name}</p>
                        {customMessage && (
                          <p className="mt-2 text-gray-600 italic">{customMessage}</p>
                        )}
                        <p className="mt-3">
                          <span className="inline-block bg-indigo-600 text-white px-4 py-2 rounded text-xs">
                            Signer le document
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="bg-blue-50 rounded-xl p-4 flex items-start gap-3">
                <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-700">
                  <p className="font-medium">Comment ça marche ?</p>
                  <p className="mt-1">
                    Chaque signataire recevra un email avec un lien unique pour signer le document.
                    Les signatures se font dans l'ordre affiché sur le contrat.
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {!success && (
          <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
            <p className="text-sm text-gray-500">
              {selectedSigners.length} signataire(s) sélectionné(s)
            </p>
            <div className="flex gap-3">
              <button
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-gray-700 hover:bg-gray-200 rounded-lg"
              >
                Annuler
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading || selectedSigners.length === 0}
                className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Envoi en cours...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Envoyer les invitations
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
