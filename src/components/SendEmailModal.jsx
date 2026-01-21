import { useState, useEffect } from 'react';
import { X, Mail, Send } from 'lucide-react';
import { EMAIL_TEMPLATES } from '../constants/emailTemplates';
import { PROGRAMS } from '../constants/admissionsConstants';
import { useIntegrationsStore } from '../store/integrationsStore';
import { getApiUrl } from '../config/api';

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
      .replace(/{testDeadline}/g, candidate.testDeadline ? new Date(candidate.testDeadline).toLocaleDateString('fr-FR') : '[Date à définir]')
      .replace(/{interviewDate}/g, candidate.interviewDate ? new Date(candidate.interviewDate).toLocaleDateString('fr-FR') : '[Date à définir]')
      .replace(/{interviewTime}/g, candidate.interviewTime || '[Heure à définir]')
      .replace(/{interviewLocation}/g, 'Campus Epitech Africa, Abidjan')
      .replace(/{confirmationDeadline}/g, '[Date limite]')
      .replace(/{signatureDeadline}/g, '[Date limite]')
      .replace(/{paymentDeadline}/g, '[Date limite]')
      .replace(/{amountDue}/g, '[Montant]')
      .replace(/{paymentReference}/g, `REF-${candidate.id || 'XXXXX'}`)
      .replace(/{startDate}/g, '[Date de rentrée]')
      .replace(/{startTime}/g, '08:00')
      .replace(/{campusAddress}/g, 'Campus Epitech Africa, Abidjan, Côte d\'Ivoire')
      .replace(/{studentId}/g, `EPITECH${String(candidate.id || '').padStart(5, '0')}`)
      .replace(/{temporaryPassword}/g, '[Envoyé par SMS]')
      .replace(/{enrollmentFee}/g, '[Montant]');
  };

  // Initialiser le message avec le template sélectionné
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
      alert('Mailchimp n\'est pas configuré. Veuillez configurer Mailchimp dans les paramètres d\'intégration.');
      return;
    }

    if (!candidate.email) {
      alert('Le candidat n\'a pas d\'adresse email.');
      return;
    }

    setSending(true);

    try {
      const response = await fetch(`${getApiUrl()}/api/mailchimp/send`, {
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

      alert('Email envoyé avec succès !');
      onClose();
    } catch (error) {
      console.error('[SendEmail] Error:', error);
      alert(`Erreur lors de l'envoi de l'email: ${error.message}`);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
                <Mail className="text-white" size={20} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Envoyer un email</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  {candidate.firstName} {candidate.lastName} • {candidate.email || 'Email manquant'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {!mailchimp.configured && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <p className="text-sm text-amber-900">
                <strong>⚠️ Attention :</strong> Mailchimp n'est pas configuré. Les emails ne pourront pas être envoyés tant que la configuration n'est pas complète.
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Template
            </label>
            <select
              value={selectedTemplate.id}
              onChange={(e) => handleTemplateChange(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {EMAIL_TEMPLATES.map(template => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Objet
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Objet de l'email..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message
            </label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={16}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
              placeholder="Corps de l'email..."
            />
            <p className="text-xs text-gray-500 mt-2">
              {body.length} caractères
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <p className="text-sm text-blue-900">
              <strong>💡 Variables disponibles :</strong> {'{firstName}'}, {'{lastName}'}, {'{program}'}, {'{testScore}'}, {'{testDeadline}'}, etc.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-6 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            disabled={sending}
          >
            Annuler
          </button>
          <button
            onClick={handleSendEmail}
            disabled={!candidate.email || !mailchimp.configured || sending}
            className="flex-1 bg-blue-500 text-white py-2.5 rounded-xl hover:bg-blue-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {sending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                Envoi en cours...
              </>
            ) : (
              <>
                <Send size={18} />
                Envoyer l'email
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
