import { useState, useEffect } from 'react';
import { apiService } from '../../../../services/apiService';

/**
 * useInvitationSending - Custom hook encapsulating all state and logic
 * for the SendInvitationModal component.
 *
 * @param {Object} params
 * @param {boolean} params.isOpen - Whether the modal is open
 * @param {Object} params.contract - The contract object { _id, name, signers, status }
 * @param {Function} params.onClose - Callback to close the modal
 * @param {Function} params.onSuccess - Callback on successful send
 *
 * @returns All state values, setters, handlers, and derived data the JSX needs
 */
export default function useInvitationSending({ isOpen, contract, onClose, onSuccess }) {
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

  // Derived values
  const pendingSigners = contract?.signers?.filter(s => s.status === 'pending') || [];
  const sentSigners = contract?.signers?.filter(s => s.status === 'sent') || [];

  return {
    // Loading states
    loading,
    loadingDomains,
    loadingTemplates,

    // Error / success
    error,
    success,

    // Domains
    domains,
    selectedDomain,
    handleDomainChange,

    // Email settings
    fromEmail,
    setFromEmail,
    fromName,
    setFromName,

    // Templates
    templates,
    selectedTemplate,
    setSelectedTemplate,
    useTemplate,
    setUseTemplate,

    // Custom message
    customMessage,
    setCustomMessage,
    customSubject,
    setCustomSubject,

    // Signers
    selectedSigners,
    toggleSigner,
    selectAllSigners,
    deselectAllSigners,

    // Derived
    pendingSigners,
    sentSigners,

    // Actions
    handleSubmit,
  };
}
