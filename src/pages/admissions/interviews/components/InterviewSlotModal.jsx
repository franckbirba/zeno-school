import React, { useState } from 'react';
import { X, MapPin, Video, User, CheckCircle } from 'lucide-react';
import { getApiUrl } from '../../../../config/api.js';
import { useAuthStore } from '../../../../store/authStore';
import { Badge, Button, Card, FormField, Input, Select, Textarea } from '../../../../components/ui';

/**
 * Modal for viewing and editing interview slot details
 * Can be used from anywhere in the application
 */
export default function InterviewSlotModal({ slot, onClose, onUpdate, token: tokenProp }) {
  const { token: storeToken } = useAuthStore();
  const token = tokenProp || storeToken;
  const notes = slot.interviewNotes || {};
  const [notesForm, setNotesForm] = useState({
    motivation: notes.motivation || { comments: '', score: '' },
    presentation: notes.presentation || { comments: '', score: '' },
    softSkills: notes.softSkills || { comments: '', score: '' },
    decision: notes.decision || 'pending',
    comments: notes.comments || '',
  });
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSaveNotes = async () => {
    setSaving(true);
    try {
      const response = await fetch(`${getApiUrl()}/interview-slots/${slot._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ interviewNotes: notesForm }),
      });

      const data = await response.json();

      if (data.success) {
        onUpdate();
      } else {
        alert(`Erreur: ${data.error}`);
      }
    } catch (error) {
      console.error('Error saving notes:', error);
      alert('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!cancelReason.trim()) {
      alert('Veuillez saisir un motif d\'annulation');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(`${getApiUrl()}/interview-slots/${slot._id}/cancel`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          candidateEmail: slot.candidateEmail,
          reason: cancelReason,
        }),
      });

      const data = await response.json();

      if (data.success) {
        onUpdate();
      } else {
        alert(`Erreur: ${data.error}`);
      }
    } catch (error) {
      console.error('Error canceling booking:', error);
      alert('Erreur lors de l\'annulation');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkCompleted = async () => {
    setSaving(true);
    try {
      const response = await fetch(`${getApiUrl()}/interview-slots/${slot._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'completed', interviewNotes: notesForm }),
      });

      const data = await response.json();

      if (data.success) {
        onUpdate();
      } else {
        alert(`Erreur: ${data.error}`);
      }
    } catch (error) {
      console.error('Error marking completed:', error);
      alert('Erreur lors de la mise a jour');
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (status) => {
    const config = {
      available: { label: 'Disponible', variant: 'success' },
      booked: { label: 'Reserve', variant: 'purple' },
      completed: { label: 'Complete', variant: 'default' },
      cancelled: { label: 'Annule', variant: 'error' },
    };
    const { label, variant } = config[status] || config.available;
    return <Badge variant={variant} size="lg">{label}</Badge>;
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{slot.title}</h2>
            <p className="text-sm text-gray-500 mt-1">
              {new Date(slot.date).toLocaleDateString('fr-FR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })} - {slot.startTime} - {slot.endTime}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <X size={20} strokeWidth={1.75} className="text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 pt-0 space-y-6">
          {/* Status */}
          <FormField label="Statut">
            {getStatusBadge(slot.status)}
          </FormField>

          {/* Details */}
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Lieu">
              <div className="flex items-center gap-2">
                {slot.meetingLink ? (
                  <>
                    <Video size={16} strokeWidth={1.75} className="text-primary-500" />
                    <a
                      href={slot.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-primary-600 hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Rejoindre la visio
                    </a>
                  </>
                ) : (
                  <>
                    <MapPin size={16} strokeWidth={1.75} className="text-gray-400" />
                    <span className="text-sm text-gray-900">{slot.location}</span>
                  </>
                )}
              </div>
            </FormField>

            <FormField label="Type">
              <p className="text-sm text-gray-900 capitalize">{slot.type?.replace('_', ' ')}</p>
            </FormField>
          </div>

          {/* Candidate */}
          {slot.candidateName && (
            <Card className="p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Candidat</label>
              <div className="flex items-center gap-3">
                <User size={20} strokeWidth={1.75} className="text-gray-400" />
                <div>
                  <p className="font-medium text-gray-900">{slot.candidateName}</p>
                  <p className="text-sm text-gray-500">{slot.candidateEmail}</p>
                </div>
              </div>
            </Card>
          )}

          {/* Interviewers */}
          {slot.interviewers && slot.interviewers.length > 0 && (
            <FormField label="Intervenants">
              <div className="space-y-2">
                {slot.interviewers.map((interviewer, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <User size={16} strokeWidth={1.75} className="text-gray-400" />
                    <span className="text-sm text-gray-900">{interviewer.name || interviewer.email}</span>
                  </div>
                ))}
              </div>
            </FormField>
          )}

          {/* Interview Notes - Structured format with scoring */}
          {(slot.status === 'booked' || slot.status === 'completed') && (
            <Card className="space-y-4">
              <h3 className="font-semibold text-gray-900">Saisie des notes d'entretien</h3>

              {/* Motivation / 7 */}
              <div className="border-l-4 border-primary-500 pl-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Motivation <span className="text-primary-600 font-semibold">/7</span>
                </label>
                <div className="flex gap-2 mb-2">
                  <Input
                    type="number"
                    min="0"
                    max="7"
                    step="0.5"
                    value={notesForm.motivation.score}
                    onChange={(e) => setNotesForm({...notesForm, motivation: {...notesForm.motivation, score: e.target.value}})}
                    className="w-24"
                    placeholder="0"
                  />
                  <span className="flex items-center text-gray-500 text-sm">/ 7</span>
                </div>
                <Textarea
                  value={notesForm.motivation.comments}
                  onChange={(e) => setNotesForm({...notesForm, motivation: {...notesForm.motivation, comments: e.target.value}})}
                  rows={2}
                  placeholder="Commentaires sur la motivation du candidat..."
                />
              </div>

              {/* Presentation / 3 */}
              <div className="border-l-4 border-emerald-500 pl-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Presentation <span className="text-emerald-600 font-semibold">/3</span>
                </label>
                <div className="flex gap-2 mb-2">
                  <Input
                    type="number"
                    min="0"
                    max="3"
                    step="0.5"
                    value={notesForm.presentation.score}
                    onChange={(e) => setNotesForm({...notesForm, presentation: {...notesForm.presentation, score: e.target.value}})}
                    className="w-24"
                    placeholder="0"
                  />
                  <span className="flex items-center text-gray-500 text-sm">/ 3</span>
                </div>
                <Textarea
                  value={notesForm.presentation.comments}
                  onChange={(e) => setNotesForm({...notesForm, presentation: {...notesForm.presentation, comments: e.target.value}})}
                  rows={2}
                  placeholder="Commentaires sur la presentation..."
                />
              </div>

              {/* Soft Skills / 10 */}
              <div className="border-l-4 border-violet-500 pl-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Soft Skills <span className="text-violet-600 font-semibold">/10</span>
                </label>
                <div className="flex gap-2 mb-2">
                  <Input
                    type="number"
                    min="0"
                    max="10"
                    step="0.5"
                    value={notesForm.softSkills.score}
                    onChange={(e) => setNotesForm({...notesForm, softSkills: {...notesForm.softSkills, score: e.target.value}})}
                    className="w-24"
                    placeholder="0"
                  />
                  <span className="flex items-center text-gray-500 text-sm">/ 10</span>
                </div>
                <Textarea
                  value={notesForm.softSkills.comments}
                  onChange={(e) => setNotesForm({...notesForm, softSkills: {...notesForm.softSkills, comments: e.target.value}})}
                  rows={2}
                  placeholder="Communication, esprit d'equipe, adaptabilite..."
                />
              </div>

              {/* Total Score */}
              <div className="bg-white rounded-xl p-4">
                <p className="text-sm font-medium text-gray-500">Score total</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(parseFloat(notesForm.motivation.score || 0) + parseFloat(notesForm.presentation.score || 0) + parseFloat(notesForm.softSkills.score || 0)).toFixed(1)} <span className="text-lg text-gray-500">/ 20</span>
                </p>
              </div>

              <FormField label="Decision">
                <Select
                  value={notesForm.decision}
                  onChange={(e) => setNotesForm({...notesForm, decision: e.target.value})}
                >
                  <option value="pending">En attente</option>
                  <option value="accepted">Accepte</option>
                  <option value="rejected">Refuse</option>
                </Select>
              </FormField>

              <FormField label="Commentaires">
                <Textarea
                  value={notesForm.comments}
                  onChange={(e) => setNotesForm({...notesForm, comments: e.target.value})}
                  rows={3}
                  placeholder="Remarques supplementaires..."
                />
              </FormField>

              <Button
                onClick={handleSaveNotes}
                loading={saving}
                className="w-full"
              >
                Enregistrer les notes
              </Button>
            </Card>
          )}

          {/* Cancel Form */}
          {slot.status === 'booked' && (
            <div className="pt-4">
              {!showCancelForm ? (
                <Button
                  variant="danger-ghost"
                  onClick={() => setShowCancelForm(true)}
                >
                  Annuler le rendez-vous
                </Button>
              ) : (
                <Card className="bg-red-500/10 p-4 space-y-3">
                  <FormField label="Motif d'annulation">
                    <Textarea
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      rows={3}
                      placeholder="Veuillez indiquer le motif de l'annulation..."
                    />
                  </FormField>
                  <div className="flex gap-3">
                    <Button
                      variant="danger"
                      onClick={handleCancelBooking}
                      loading={saving}
                      disabled={!cancelReason.trim()}
                    >
                      Confirmer l'annulation
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setShowCancelForm(false);
                        setCancelReason('');
                      }}
                    >
                      Retour
                    </Button>
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* Mark as Completed */}
          {slot.status === 'booked' && (
            <div className="pt-4">
              <Button
                variant="primary"
                onClick={handleMarkCompleted}
                loading={saving}
                icon={CheckCircle}
                className="w-full bg-emerald-500 hover:bg-emerald-600"
              >
                Marquer comme complete
              </Button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 pt-0 flex items-center justify-end">
          <Button variant="secondary" onClick={onClose}>
            Fermer
          </Button>
        </div>
      </div>
    </div>
  );
}
