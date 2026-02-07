import React, { useState, useEffect } from 'react';
import { X, Send, Mail, User } from 'lucide-react';
import { useAuthStore } from '../../../../store/authStore';
import { getApiUrl } from '../../../../config/api.js';
import { Modal, Alert, Button, FormField, Select, Input, LoadingSpinner } from '../../../../components/ui';

export default function SessionInvitationModal({ candidates, onClose, onSuccess }) {
  const { token } = useAuthStore();
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [emailTemplates, setEmailTemplates] = useState([]);
  const [selectedEmailTemplate, setSelectedEmailTemplate] = useState('');
  const [resendDomains, setResendDomains] = useState([]);
  const [selectedFromEmail, setSelectedFromEmail] = useState('');
  const [fromName, setFromName] = useState('Epitech Africa');

  useEffect(() => {
    fetchSessions();
    loadEmailTemplates();
    loadResendDomains();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await fetch(`${getApiUrl()}/interview-sessions?isActive=true`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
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
      const response = await fetch(`${getApiUrl()}/message-templates`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          const emailTemplates = data.templates.filter(t => t.type === 'email');
          setEmailTemplates(emailTemplates);
          const defaultTemplate = emailTemplates.find(t =>
            t.name.toLowerCase().includes('interview') ||
            t.name.toLowerCase().includes('entretien')
          );
          if (defaultTemplate) {
            setSelectedEmailTemplate(defaultTemplate._id);
          }
        }
      }
    } catch (error) {
      console.error('Error loading email templates:', error);
    }
  };

  const loadResendDomains = async () => {
    try {
      const response = await fetch(`${getApiUrl()}/resend/domains`);
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.domains.length > 0) {
          setResendDomains(data.domains);
          setSelectedFromEmail(`noreply@${data.domains[0].name}`);
        }
      }
    } catch (error) {
      console.error('Error loading Resend domains:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedSessionId) {
      alert('Veuillez selectionner une session');
      return;
    }

    setSubmitting(true);

    try {
      const candidateIds = candidates.map(c => c._id || c.id).filter(Boolean);

      const response = await fetch(`${getApiUrl()}/candidates/invite-to-interview`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          candidateIds,
          sessionId: selectedSessionId,
          emailTemplateId: selectedEmailTemplate,
          emailOptions: {
            from: selectedFromEmail,
            fromName: fromName
          }
        }),
      });

      const data = await response.json();

      if (data.success) {
        console.log(`${data.results.success.length} candidat(s) invite(s) avec succes !`);
        onSuccess && onSuccess();
        onClose();
      } else {
        console.error(`Erreur: ${data.error}`);
      }
    } catch (error) {
      console.error('Error inviting candidates:', error);
      alert('Erreur lors de l\'invitation');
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
              <span className="ml-3 text-sm text-gray-500">Chargement des sessions...</span>
            </div>
          ) : sessions.length === 0 ? (
            <Alert variant="warning">
              Aucune session disponible. Creez d'abord des creneaux d'entretien depuis le module "Creneaux d'entretien".
            </Alert>
          ) : (
            <Select
              required
              value={selectedSessionId}
              onChange={(e) => setSelectedSessionId(e.target.value)}
            >
              <option value="">Selectionner une session</option>
              {sessions.map(session => (
                <option key={session._id} value={session._id}>
                  {session.title} ({session.totalSlotsCreated} creneaux crees)
                </option>
              ))}
            </Select>
          )}
          <p className="text-xs text-gray-500 mt-2">
            Les candidats recevront un email les invitant a choisir un creneau disponible
          </p>
        </FormField>

        {emailTemplates.length > 0 && (
          <FormField label="Template d'email" required>
            <Select
              required
              value={selectedEmailTemplate}
              onChange={(e) => setSelectedEmailTemplate(e.target.value)}
            >
              <option value="">Selectionner un template</option>
              {emailTemplates.map(template => (
                <option key={template._id} value={template._id}>
                  {template.name}
                </option>
              ))}
            </Select>
          </FormField>
        )}

        {selectedEmailTemplate && resendDomains.length > 0 && (
          <div className="bg-gray-50 rounded-2xl p-6">
            <h4 className="text-sm font-medium text-gray-900 mb-4 flex items-center gap-2">
              <Mail size={16} strokeWidth={1.75} className="text-gray-500" />
              Options d'envoi
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Email d'envoi">
                <Select
                  value={selectedFromEmail}
                  onChange={(e) => setSelectedFromEmail(e.target.value)}
                >
                  {resendDomains.map(domain => (
                    <optgroup key={domain.name} label={domain.name}>
                      <option value={`noreply@${domain.name}`}>noreply@{domain.name}</option>
                      <option value={`admissions@${domain.name}`}>admissions@{domain.name}</option>
                      <option value={`contact@${domain.name}`}>contact@{domain.name}</option>
                    </optgroup>
                  ))}
                </Select>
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
    </Modal>
  );
}
