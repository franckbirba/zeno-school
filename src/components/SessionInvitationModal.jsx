import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { getApiUrl } from '../config/api.js';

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
          // Filtrer les templates de type email
          const emailTemplates = data.templates.filter(t => t.type === 'email');
          setEmailTemplates(emailTemplates);
          // Sélectionner le template par défaut pour invitation entretien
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
      alert('Veuillez sélectionner une session');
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
        console.log(`✅ ${data.results.success.length} candidat(s) invité(s) avec succès !`);
        onSuccess && onSuccess();
        onClose();
      } else {
        console.error(`❌ Erreur: ${data.error}`);
      }
    } catch (error) {
      console.error('Error inviting candidates:', error);
      alert('Erreur lors de l\'invitation');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900">Inviter à réserver un créneau</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X size={18} />
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            {candidates.length === 1
              ? `${candidates[0].firstName} ${candidates[0].lastName}`
              : `${candidates.length} candidats sélectionnés`
            }
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Session d'entretien
            </label>
            {loading ? (
              <div className="text-center py-4 text-gray-500">Chargement des sessions...</div>
            ) : sessions.length === 0 ? (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <p className="text-sm text-amber-800">
                  Aucune session disponible. Créez d'abord des créneaux d'entretien depuis le module "Créneaux d'entretien".
                </p>
              </div>
            ) : (
              <select
                required
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Sélectionner une session</option>
                {sessions.map(session => (
                  <option key={session._id} value={session._id}>
                    {session.title} ({session.totalSlotsCreated} créneaux créés)
                  </option>
                ))}
              </select>
            )}
            <p className="text-xs text-gray-500 mt-2">
              Les candidats recevront un email les invitant à choisir un créneau disponible
            </p>
          </div>

          {/* Template email selection */}
          {emailTemplates.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Template d'email
              </label>
              <select
                required
                value={selectedEmailTemplate}
                onChange={(e) => setSelectedEmailTemplate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">Sélectionner un template</option>
                {emailTemplates.map(template => (
                  <option key={template._id} value={template._id}>
                    {template.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Sender email and domain selection */}
          {selectedEmailTemplate && resendDomains.length > 0 && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email d'envoi
                </label>
                <select
                  value={selectedFromEmail}
                  onChange={(e) => setSelectedFromEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  {resendDomains.map(domain => (
                    <optgroup key={domain.name} label={domain.name}>
                      <option value={`noreply@${domain.name}`}>noreply@{domain.name}</option>
                      <option value={`admissions@${domain.name}`}>admissions@{domain.name}</option>
                      <option value={`contact@${domain.name}`}>contact@{domain.name}</option>
                    </optgroup>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nom de l'expéditeur
                </label>
                <input
                  type="text"
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Epitech Africa"
                />
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={loading || sessions.length === 0 || submitting}
              className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {submitting ? 'Envoi en cours...' : 'Envoyer l\'invitation'}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
