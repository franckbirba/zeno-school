import { useState, useEffect } from 'react';
import { Mail, Send } from 'lucide-react';
import { EMAIL_TEMPLATES } from '../../../../constants/emailTemplates';
import { PROGRAMS } from '../../../../constants/admissionsConstants';
import { useIntegrationsStore } from '../../../../store/integrationsStore';
import { getApiUrl } from '../../../../config/api';
import { Modal, Button, FormField, Input, Select, Textarea, Alert } from '../../../../components/ui';

export default function SendEmailModal({ candidate, onClose, onSend }) {
  const { mailchimp } = useIntegrationsStore();
  const [selectedTemplate, setSelectedTemplate] = useState(EMAIL_TEMPLATES[0]);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);

  // Remplacer les variables dans le texte
  const fillTemplate = (text) => {
    const programLabel = PROGRAMS.find(p => p.id === candidate.program)?.label || candidate.program || 'votre formation';

    return text
      .replace(/{firstName}/g, candidate.firstName || 'Candidat')
      .replace(/{lastName}/g, candidate.lastName || '')
      .replace(/{program}/g, programLabel)
      .replace(/{testScore}/g, candidate.testScore || 'N/A')
      .replace(/{testDeadline}/g, candidate.testDeadline ? new Date(candidate.testDeadline).toLocaleDateString('fr-FR') : '[Date a definir]')
      .replace(/{interviewDate}/g, candidate.interviewDate ? new Date(candidate.interviewDate).toLocaleDateString('fr-FR') : '[Date a definir]')
      .replace(/{interviewTime}/g, candidate.interviewTime || '[Heure a definir]')
      .replace(/{interviewLocation}/g, 'Campus Epitech Africa, Abidjan')
      .replace(/{confirmationDeadline}/g, '[Date limite]')
      .replace(/{signatureDeadline}/g, '[Date limite]')
      .replace(/{paymentDeadline}/g, '[Date limite]')
      .replace(/{amountDue}/g, '[Montant]')
      .replace(/{paymentReference}/g, `REF-${candidate.id || 'XXXXX'}`)
      .replace(/{startDate}/g, '[Date de rentree]')
      .replace(/{startTime}/g, '08:00')
      .replace(/{campusAddress}/g, 'Campus Epitech Africa, Abidjan, Cote d\'Ivoire')
      .replace(/{studentId}/g, `EPITECH${String(candidate.id || '').padStart(5, '0')}`)
      .replace(/{temporaryPassword}/g, '[Envoye par SMS]')
      .replace(/{enrollmentFee}/g, '[Montant]');
  };

  // Initialiser le message avec le template selectionne
  useEffect(() => {
    setSubject(fillTemplate(selectedTemplate.subject));
    setBody(fillTemplate(selectedTemplate.body));
  }, [selectedTemplate]);

  const handleTemplateChange = (templateId) => {
    const template = EMAIL_TEMPLATES.find(t => t.id === templateId);
    setSelectedTemplate(template);
  };

  const handleSendEmail = async () => {
    if (!mailchimp.configured) {
      alert('Mailchimp n\'est pas configure. Veuillez configurer Mailchimp dans les parametres d\'integration.');
      return;
    }

    if (!candidate.email) {
      alert('Le candidat n\'a pas d\'adresse email.');
      return;
    }

    setSending(true);

    try {
      const response = await fetch(`${getApiUrl()}/mailchimp/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: candidate.email,
          subject,
          body,
          templateId: selectedTemplate.id,
          candidateId: candidate.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de l\'envoi de l\'email');
      }

      console.log('[SendEmail] Email sent:', data);

      if (onSend) {
        onSend({
          candidateId: candidate.id,
          email: candidate.email,
          subject,
          body,
          templateId: selectedTemplate.id,
          sentAt: new Date().toISOString(),
          messageId: data.data.messageId,
          status: data.data.status,
        });
      }

      alert('Email envoye avec succes !');
      onClose();
    } catch (error) {
      console.error('[SendEmail] Error:', error);
      alert(`Erreur lors de l'envoi de l'email: ${error.message}`);
    } finally {
      setSending(false);
    }
  };

  const modalFooter = (
    <>
      <Button
        variant="secondary"
        size="lg"
        onClick={onClose}
        disabled={sending}
      >
        Annuler
      </Button>
      <Button
        variant="primary"
        size="lg"
        icon={Send}
        loading={sending}
        disabled={!candidate.email || !mailchimp.configured}
        onClick={handleSendEmail}
      >
        {sending ? 'Envoi en cours...' : 'Envoyer l\'email'}
      </Button>
    </>
  );

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="xl"
      title={
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center">
            <Mail className="text-white" size={20} strokeWidth={1.75} />
          </div>
          <span>Envoyer un email</span>
        </div>
      }
      subtitle={`${candidate.firstName} ${candidate.lastName} - ${candidate.email || 'Email manquant'}`}
      footer={modalFooter}
    >
      <div className="space-y-5">
        {!mailchimp.configured && (
          <Alert variant="warning" title="Attention">
            Mailchimp n'est pas configure. Les emails ne pourront pas etre envoyes tant que la configuration n'est pas complete.
          </Alert>
        )}

        <FormField label="Template">
          <Select
            value={selectedTemplate.id}
            onChange={(e) => handleTemplateChange(e.target.value)}
          >
            {EMAIL_TEMPLATES.map(template => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Objet">
          <Input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Objet de l'email..."
          />
        </FormField>

        <FormField label="Message">
          <Textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={16}
            className="font-mono text-sm"
            placeholder="Corps de l'email..."
          />
          <p className="text-xs text-gray-500 mt-2">
            {body.length} caracteres
          </p>
        </FormField>

        <Alert variant="info" title="Variables disponibles">
          {'{firstName}'}, {'{lastName}'}, {'{program}'}, {'{testScore}'}, {'{testDeadline}'}, etc.
        </Alert>
      </div>
    </Modal>
  );
}
