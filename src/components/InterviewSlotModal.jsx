import React, { useState } from 'react';
import { XCircle, MapPin, Video, User, CheckCircle } from 'lucide-react';
import { getApiUrl } from '../config/api.js';

/**
 * Modal générique pour afficher et éditer les détails d'un créneau d'entretien
 * Utilisable depuis n'importe où dans l'application
 */
export default function InterviewSlotModal({ slot, onClose, onUpdate, token }) {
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
      alert('Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900">{slot.title}</h3>
            <p className="text-sm text-gray-500 mt-1">
              {new Date(slot.date).toLocaleDateString('fr-FR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })} · {slot.startTime} - {slot.endTime}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <XCircle className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Statut */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Statut</label>
            {slot.status === 'available' && (
              <span className="inline-flex px-3 py-1 text-sm font-medium rounded-full bg-emerald-100 text-emerald-700">
                Disponible
              </span>
            )}
            {slot.status === 'booked' && (
              <span className="inline-flex px-3 py-1 text-sm font-medium rounded-full bg-violet-100 text-violet-700">
                Réservé
              </span>
            )}
            {slot.status === 'completed' && (
              <span className="inline-flex px-3 py-1 text-sm font-medium rounded-full bg-gray-100 text-gray-700">
                Complété
              </span>
            )}
            {slot.status === 'cancelled' && (
              <span className="inline-flex px-3 py-1 text-sm font-medium rounded-full bg-red-100 text-red-700">
                Annulé
              </span>
            )}
          </div>

          {/* Détails */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Lieu</label>
              <div className="flex items-center gap-2">
                {slot.meetingLink ? (
                  <>
                    <Video className="w-4 h-4 text-blue-500" />
                    <a
                      href={slot.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Rejoindre la visio
                    </a>
                  </>
                ) : (
                  <>
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-900">{slot.location}</span>
                  </>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <p className="text-sm text-gray-900 capitalize">{slot.type?.replace('_', ' ')}</p>
            </div>
          </div>

          {/* Candidat */}
          {slot.candidateName && (
            <div className="bg-gray-50 rounded-lg p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Candidat</label>
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="font-medium text-gray-900">{slot.candidateName}</p>
                  <p className="text-sm text-gray-600">{slot.candidateEmail}</p>
                </div>
              </div>
            </div>
          )}

          {/* Intervenants */}
          {slot.interviewers && slot.interviewers.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Intervenants</label>
              <div className="space-y-2">
                {slot.interviewers.map((interviewer, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-900">{interviewer.name || interviewer.email}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes d'entretien - Format structuré avec barème */}
          {slot.status === 'booked' || slot.status === 'completed' ? (
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <h5 className="font-semibold text-gray-900">Saisie des notes d'entretien</h5>

              {/* Motivation / 7 */}
              <div className="border-l-4 border-indigo-500 pl-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Motivation <span className="text-indigo-600 font-semibold">/7</span></label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="number"
                    min="0"
                    max="7"
                    step="0.5"
                    value={notesForm.motivation.score}
                    onChange={(e) => setNotesForm({...notesForm, motivation: {...notesForm.motivation, score: e.target.value}})}
                    className="w-24 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    placeholder="0"
                  />
                  <span className="flex items-center text-gray-500 text-sm">/ 7</span>
                </div>
                <textarea
                  value={notesForm.motivation.comments}
                  onChange={(e) => setNotesForm({...notesForm, motivation: {...notesForm.motivation, comments: e.target.value}})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  rows={2}
                  placeholder="Commentaires sur la motivation du candidat..."
                />
              </div>

              {/* Présentation / 3 */}
              <div className="border-l-4 border-emerald-500 pl-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Présentation <span className="text-emerald-600 font-semibold">/3</span></label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="number"
                    min="0"
                    max="3"
                    step="0.5"
                    value={notesForm.presentation.score}
                    onChange={(e) => setNotesForm({...notesForm, presentation: {...notesForm.presentation, score: e.target.value}})}
                    className="w-24 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                    placeholder="0"
                  />
                  <span className="flex items-center text-gray-500 text-sm">/ 3</span>
                </div>
                <textarea
                  value={notesForm.presentation.comments}
                  onChange={(e) => setNotesForm({...notesForm, presentation: {...notesForm.presentation, comments: e.target.value}})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  rows={2}
                  placeholder="Commentaires sur la présentation..."
                />
              </div>

              {/* Soft Skills / 10 */}
              <div className="border-l-4 border-violet-500 pl-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Soft Skills <span className="text-violet-600 font-semibold">/10</span></label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="0.5"
                    value={notesForm.softSkills.score}
                    onChange={(e) => setNotesForm({...notesForm, softSkills: {...notesForm.softSkills, score: e.target.value}})}
                    className="w-24 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500"
                    placeholder="0"
                  />
                  <span className="flex items-center text-gray-500 text-sm">/ 10</span>
                </div>
                <textarea
                  value={notesForm.softSkills.comments}
                  onChange={(e) => setNotesForm({...notesForm, softSkills: {...notesForm.softSkills, comments: e.target.value}})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500"
                  rows={2}
                  placeholder="Communication, esprit d'équipe, adaptabilité..."
                />
              </div>

              {/* Score total */}
              <div className="bg-white rounded-lg p-3 border-2 border-gray-300">
                <p className="text-sm font-medium text-gray-600">Score total</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(parseFloat(notesForm.motivation.score || 0) + parseFloat(notesForm.presentation.score || 0) + parseFloat(notesForm.softSkills.score || 0)).toFixed(1)} <span className="text-lg text-gray-500">/ 20</span>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Décision</label>
                <select
                  value={notesForm.decision}
                  onChange={(e) => setNotesForm({...notesForm, decision: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="pending">En attente</option>
                  <option value="accepted">Accepté</option>
                  <option value="rejected">Refusé</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Commentaires</label>
                <textarea
                  value={notesForm.comments}
                  onChange={(e) => setNotesForm({...notesForm, comments: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  rows={3}
                  placeholder="Remarques supplémentaires..."
                />
              </div>

              <button
                onClick={handleSaveNotes}
                disabled={saving}
                className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                {saving ? 'Enregistrement...' : 'Enregistrer les notes'}
              </button>
            </div>
          ) : null}

          {/* Formulaire d'annulation */}
          {slot.status === 'booked' && (
            <div className="border-t border-gray-200 pt-4">
              {!showCancelForm ? (
                <button
                  onClick={() => setShowCancelForm(true)}
                  className="text-red-600 hover:text-red-700 font-medium"
                >
                  Annuler le rendez-vous
                </button>
              ) : (
                <div className="bg-red-50 rounded-lg p-4">
                  <label className="block text-sm font-medium text-red-900 mb-2">
                    Motif d'annulation
                  </label>
                  <textarea
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2 border border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    placeholder="Veuillez indiquer le motif de l'annulation..."
                  />
                  <div className="flex gap-3 mt-3">
                    <button
                      onClick={handleCancelBooking}
                      disabled={saving || !cancelReason.trim()}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                    >
                      {saving ? 'Annulation...' : 'Confirmer l\'annulation'}
                    </button>
                    <button
                      onClick={() => {
                        setShowCancelForm(false);
                        setCancelReason('');
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Retour
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Marquer comme complété */}
          {slot.status === 'booked' && (
            <div className="border-t border-gray-200 pt-4">
              <button
                onClick={handleMarkCompleted}
                disabled={saving}
                className="w-full px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                <div className="flex items-center justify-center gap-2">
                  <CheckCircle className="w-5 h-5" />
                  <span>{saving ? 'En cours...' : 'Marquer comme complété'}</span>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-white transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
