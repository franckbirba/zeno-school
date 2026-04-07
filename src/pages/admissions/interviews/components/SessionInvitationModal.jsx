import React, { useState, useEffect } from 'react';
import { X, Send, Mail, User } from 'lucide-react';
import apiService from '../../../../services/apiService';
import { Modal, Alert, Button, FormField, Select, SearchableSelect, Input, LoadingSpinner, Toast, useToast, Strong, Muted } from '../../../../components/ui';

export default function SessionInvitationModal({ candidates, onClose, onSuccess }) {
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [emailTemplates, setEmailTemplates] = useState([]);
  const [selectedEmailTemplate, setSelectedEmailTemplate] = useState('');
  const [resendDomains, setResendDomains] = useState([]);
  const [selectedFromEmail, setSelectedFromEmail] = useState('');
  const [fromName, setFromName] = useState('Epitech Africa');
  const { toastProps, showToast } = useToast();

  useEffect(() => {
    fetchSessions();
    loadEmailTemplates();
    loadResendDomains();
  }, []);

  const fetchSessions = async () => {
    try {
      const data = await apiService.get('/interview-sessions?isActive=true');
      if (data.success) {
        setSessions(data.sessions);
      }
    } catch (error) {
      console.error('Error fetching sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadEmailTemplates = async () => {
    try {
      const data = await apiService.get('/message-templates');
      if (data.success) {
        const templates = data.templates.filter(t => t.type === 'email');
        setEmailTemplates(templates);
        const defaultTemplate = templates.find(t =>
          t.name.toLowerCase().includes('interview') ||
          t.name.toLowerCase().includes('entretien')
        );
        if (defaultTemplate) {
          setSelectedEmailTemplate(defaultTemplate._id);
        }
      }
    } catch (error) {
      console.error('Error loading email templates:', error);
    }
  };

  const loadResendDomains = async () => {
    try {
      const data = await apiService.get('/resend/domains');
      if (data.success && data.domains.length > 0) {
        const verified = data.domains.filter(d => d.status === 'verified');
        setResendDomains(verified);
        if (verified.length > 0) {
          setSelectedFromEmail(`noreply@${verified[0].name}`);
        }
      }
    } catch (error) {
      console.error('Error loading Resend domains:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedSessionId) {
      showToast('Veuillez selectionner une session', 'warning');
      return;
    }

    setSubmitting(true);

    try {
      const candidateIds = candidates.map(c => c._id || c.id).filter(Boolean);

      const data = await apiService.post('/candidates/invite-to-interview', {
        candidateIds,
        sessionId: selectedSessionId,
        emailTemplateId: selectedEmailTemplate,
        emailOptions: {
          from: selectedFromEmail,
          fromName: fromName
        }
      });

      if (data.success) {
        onSuccess && onSuccess();
        onClose();
      } else {
        console.error(`Erreur: ${data.error}`);
      }
    } catch (error) {
      console.error('Error inviting candidates:', error);
      showToast('Erreur lors de l\'invitation', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const subtitle = candidates.length === 1
    ? `${candidates[0].firstName} ${candidates[0].lastName}`
    : `${candidates.length} candidats selectionnes`;

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Inviter a reserver un creneau"
      subtitle={subtitle}
      size="md"
      footer={
        <>
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={submitting}
          >
            Annuler
          </Button>
          <Button
            variant="primary"
            icon={Send}
            onClick={handleSubmit}
            loading={submitting}
            disabled={loading || sessions.length === 0}
          >
            Envoyer l'invitation
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField label="Session d'entretien" required>
          {loading ? (
            <div className="flex items-center justify-center py-6">
              <LoadingSpinner size="sm" />
              <Muted className="ml-3">Chargement des sessions...</Muted>
            </div>
          ) : sessions.length === 0 ? (
            <Alert variant="warning">
              Aucune session disponible. Creez d'abord des creneaux d'entretien depuis le module "Creneaux d'entretien".
            </Alert>
          ) : (
            <SearchableSelect
              required
              value={selectedSessionId}
              onChange={(val) => setSelectedSessionId(val)}
              options={[
                { value: '', label: 'Selectionner une session' },
                ...sessions.map(session => ({
                  value: session._id,
                  label: `${session.title} (${session.totalSlotsCreated} creneaux crees)`,
                })),
              ]}
            />
          )}
          <Muted className="text-xs mt-2">
            Les candidats recevront un email les invitant a choisir un creneau disponible
          </Muted>
        </FormField>

        {emailTemplates.length > 0 && (
          <FormField label="Template d'email" required>
            <SearchableSelect
              required
              value={selectedEmailTemplate}
              onChange={(val) => setSelectedEmailTemplate(val)}
              options={[
                { value: '', label: 'Selectionner un template' },
                ...emailTemplates.map(template => ({
                  value: template._id,
                  label: template.name,
                })),
              ]}
            />
          </FormField>
        )}

        {selectedEmailTemplate && resendDomains.length > 0 && (
          <div className="bg-gray-50 rounded-2xl p-6">
            <Strong className="text-sm mb-4 flex items-center gap-2">
              <Mail size={16} strokeWidth={1.75} className="text-gray-500" />
              Options d'envoi
            </Strong>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Email d'envoi">
                <SearchableSelect
                  value={selectedFromEmail}
                  onChange={(val) => setSelectedFromEmail(val)}
                  options={resendDomains.flatMap(domain => [
                    { value: `noreply@${domain.name}`, label: `noreply@${domain.name}` },
                    { value: `admissions@${domain.name}`, label: `admissions@${domain.name}` },
                    { value: `contact@${domain.name}`, label: `contact@${domain.name}` },
                  ])}
                />
              </FormField>
              <FormField label="Nom de l'expediteur">
                <div className="relative">
                  <User size={16} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <Input
                    type="text"
                    value={fromName}
                    onChange={(e) => setFromName(e.target.value)}
                    placeholder="Epitech Africa"
                    className="pl-10"
                  />
                </div>
              </FormField>
            </div>
          </div>
        )}
      </form>
      <Toast {...toastProps} />
    </Modal>
  );
}
