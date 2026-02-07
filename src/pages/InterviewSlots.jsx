import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { Calendar, Clock, User, MapPin, Plus, Trash2, Edit, CheckCircle, XCircle, AlertCircle, Video, Download } from 'lucide-react';
import InterviewSlotModal from '../components/InterviewSlotModal';
import { getApiUrl } from '../config/api.js';
import { LoadingSpinner } from '../components/ui';

const API_BASE = getApiUrl();

export default function InterviewSlots() {
  const { token } = useAuthStore();
  const [slots, setSlots] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showSlotModal, setShowSlotModal] = useState(false);

  // Form state for bulk creation
  const [formData, setFormData] = useState({
    sessionId: '', // ID de la session selectionnee (vide = nouvelle session)
    title: '',
    dates: [],
    startTime: '09:00',
    endTime: '17:00',
    duration: 30,
    location: '',
    type: 'motivation',
    meetingLink: '',
  });

  // Liste des salles disponibles (a terme, cela sera recupere depuis le module Campus)
  const AVAILABLE_ROOMS = [
    'Salle A',
    'Salle B',
    'Salle C',
    'Salle Conference',
    'Salle Reunion 1',
    'Salle Reunion 2',
    'Amphitheatre',
    'Espace Coworking',
    'Bureau Direction',
  ];

  useEffect(() => {
    fetchSlots();
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    console.log('[InterviewSlots] fetchSessions called, token:', token ? 'present' : 'missing');
    try {
      const response = await fetch(`${API_BASE}/interview-sessions?isActive=true`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      console.log('[InterviewSlots] Session fetch response status:', response.status);
      const data = await response.json();
      console.log('[InterviewSlots] Session data received:', data);

      if (data.success) {
        console.log('[InterviewSlots] Setting sessions:', data.sessions.length, 'sessions');
        setSessions(data.sessions);
      } else {
        console.error('[InterviewSlots] Session fetch failed:', data.error);
      }
    } catch (error) {
      console.error('[InterviewSlots] Error fetching sessions:', error);
    }
  };

  const handleSessionSelect = (sessionId) => {
    if (!sessionId) {
      // Reinitialiser le formulaire si aucune session selectionnee
      setFormData({
        sessionId: '',
        title: '',
        dates: [],
        startTime: '09:00',
        endTime: '17:00',
        duration: 30,
        location: '',
        type: 'motivation',
        meetingLink: '',
      });
      return;
    }

    // Remplir le formulaire avec les donnees de la session
    const session = sessions.find(s => s._id === sessionId);
    if (session) {
      setFormData({
        sessionId: session._id,
        title: session.title,
        dates: [],
        startTime: session.defaultTimeRange?.startTime || '09:00',
        endTime: session.defaultTimeRange?.endTime || '17:00',
        duration: session.defaultDuration || 30,
        location: session.defaultLocation || '',
        type: session.type || 'motivation',
        meetingLink: '',
      });
    }
  };

  const fetchSlots = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/interview-slots`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const data = await response.json();
      if (data.success) {
        setSlots(data.slots);
      }
    } catch (error) {
      console.error('Error fetching slots:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSlots = async (e) => {
    e.preventDefault();

    if (formData.dates.length === 0) {
      alert('Veuillez selectionner au moins une date');
      return;
    }

    // Generer les creneaux horaires entre startTime et endTime
    const startTimes = [];
    const [startHour, startMin] = formData.startTime.split(':').map(Number);
    const [endHour, endMin] = formData.endTime.split(':').map(Number);

    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    const duration = parseInt(formData.duration);

    let currentMinutes = startMinutes;
    while (currentMinutes + duration <= endMinutes) {
      const hours = Math.floor(currentMinutes / 60);
      const mins = currentMinutes % 60;
      startTimes.push(`${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`);
      currentMinutes += duration;
    }

    if (startTimes.length === 0) {
      alert('Aucun creneau ne peut etre genere avec ces parametres. Verifiez les heures et la duree.');
      return;
    }

    // Preparer le payload pour le backend
    const payload = {
      sessionId: formData.sessionId || undefined,
      title: formData.title,
      dates: formData.dates,
      startTimes: startTimes,
      startTime: formData.startTime, // Pour memoriser la plage horaire dans la session
      endTime: formData.endTime,
      duration: formData.duration,
      location: formData.location,
      type: formData.type,
      meetingLink: formData.meetingLink || undefined,
    };

    try {
      const response = await fetch(`${API_BASE}/interview-slots/bulk`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.success) {
        alert(`${data.count} creneaux crees avec succes!`);
        setShowCreateModal(false);
        setFormData({
          sessionId: '',
          title: '',
          dates: [],
          startTime: '09:00',
          endTime: '17:00',
          duration: 30,
          location: '',
          type: 'motivation',
          meetingLink: '',
        });
        fetchSlots();
        fetchSessions(); // Recharger les sessions au cas ou une nouvelle a ete creee
      } else {
        alert(`Erreur: ${data.error}`);
      }
    } catch (error) {
      console.error('Error creating slots:', error);
      alert('Erreur lors de la creation des creneaux');
    }
  };

  const handleDeleteSlot = async (slotId, slot) => {
    if (slot.status === 'booked') {
      alert('Impossible de supprimer un creneau reserve. Annulez la reservation d\'abord.');
      return;
    }

    if (!confirm('Voulez-vous vraiment supprimer ce creneau ?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/interview-slots/${slotId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const data = await response.json();

      if (data.success) {
        alert('Creneau supprime');
        fetchSlots();
      } else {
        alert(`Erreur: ${data.error}`);
      }
    } catch (error) {
      console.error('Error deleting slot:', error);
      alert('Erreur lors de la suppression');
    }
  };

  const handleCancelBooking = async (slotId) => {
    if (!confirm('Voulez-vous vraiment annuler cette reservation ?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/interview-slots/${slotId}/cancel`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });

      const data = await response.json();

      if (data.success) {
        alert('Reservation annulee');
        fetchSlots();
      } else {
        alert(`Erreur: ${data.error}`);
      }
    } catch (error) {
      console.error('Error canceling booking:', error);
      alert('Erreur lors de l\'annulation');
    }
  };

  const handleAddDate = () => {
    const dateInput = document.getElementById('date-picker');
    if (dateInput.value && !formData.dates.includes(dateInput.value)) {
      setFormData({
        ...formData,
        dates: [...formData.dates, dateInput.value],
      });
      dateInput.value = '';
    }
  };

  const handleRemoveDate = (date) => {
    setFormData({
      ...formData,
      dates: formData.dates.filter(d => d !== date),
    });
  };

  const generateTimeSlots = () => {
    if (!formData.startTime || !formData.endTime || !formData.duration) return 0;

    const [startHour, startMin] = formData.startTime.split(':').map(Number);
    const [endHour, endMin] = formData.endTime.split(':').map(Number);

    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    const duration = parseInt(formData.duration);

    const slots = Math.floor((endMinutes - startMinutes) / duration);
    return Math.max(0, slots);
  };

  const filteredSlots = slots.filter(slot => {
    if (filterStatus !== 'all' && slot.status !== filterStatus) return false;
    if (filterType !== 'all' && slot.type !== filterType) return false;
    return true;
  });

  const stats = {
    total: slots.length,
    available: slots.filter(s => s.status === 'available').length,
    booked: slots.filter(s => s.status === 'booked').length,
    completed: slots.filter(s => s.status === 'completed').length,
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-1">Gestion des creneaux d'entretien</h1>
        <p className="text-gray-500">Creez et gerez les creneaux disponibles pour les entretiens de motivation</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gray-50 rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-500/10 rounded-xl flex items-center justify-center">
              <Calendar size={20} strokeWidth={1.75} className="text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total creneaux</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center">
              <CheckCircle size={20} strokeWidth={1.75} className="text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Disponibles</p>
              <p className="text-2xl font-semibold text-emerald-600">{stats.available}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-violet-500/10 rounded-xl flex items-center justify-center">
              <User size={20} strokeWidth={1.75} className="text-violet-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Reserves</p>
              <p className="text-2xl font-semibold text-violet-600">{stats.booked}</p>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gray-500/10 rounded-xl flex items-center justify-center">
              <CheckCircle size={20} strokeWidth={1.75} className="text-gray-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Completes</p>
              <p className="text-2xl font-semibold text-gray-600">{stats.completed}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="bg-gray-50 rounded-2xl p-6 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input"
            >
              <option value="all">Tous les statuts</option>
              <option value="available">Disponibles</option>
              <option value="booked">Reserves</option>
              <option value="completed">Completes</option>
            </select>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="input"
            >
              <option value="all">Tous les types</option>
              <option value="motivation">Motivation</option>
              <option value="technical">Technique</option>
              <option value="project_defense">Soutenance</option>
            </select>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={18} strokeWidth={1.75} />
            Creer des creneaux
          </button>
        </div>
      </div>

      {/* Slots List */}
      <div className="bg-gray-50 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <LoadingSpinner size="md" className="mx-auto" />
          </div>
        ) : filteredSlots.length === 0 ? (
          <div className="p-12 text-center">
            <Calendar size={48} strokeWidth={1.75} className="text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Aucun creneau trouve</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Horaire</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Session</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Lieu</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Candidat</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredSlots.map((slot) => (
                  <tr
                    key={slot._id}
                    className="hover:bg-gray-100/50 cursor-pointer transition-colors"
                    onClick={() => {
                      setSelectedSlot(slot);
                      setShowSlotModal(true);
                    }}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Calendar size={16} strokeWidth={1.75} className="text-gray-400" />
                        <span className="text-sm text-gray-900">
                          {new Date(slot.date).toLocaleDateString('fr-FR', {
                            weekday: 'short',
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Clock size={16} strokeWidth={1.75} className="text-gray-400" />
                        <span className="text-sm text-gray-900">
                          {slot.startTime} - {slot.endTime}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{slot.title || 'N/A'}</div>
                      {slot.interviewers && slot.interviewers.length > 0 && (
                        <div className="text-xs text-gray-500 mt-1">
                          {slot.interviewers.length} intervenant(s)
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {slot.meetingLink ? (
                          <>
                            <Video size={16} strokeWidth={1.75} className="text-primary-500" />
                            <span className="text-sm text-primary-600">Visio</span>
                          </>
                        ) : (
                          <>
                            <MapPin size={16} strokeWidth={1.75} className="text-gray-400" />
                            <span className="text-sm text-gray-900">{slot.location}</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {slot.candidateName ? (
                        <div className="text-sm">
                          <div className="font-medium text-gray-900">{slot.candidateName}</div>
                          <div className="text-gray-500">{slot.candidateEmail}</div>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {slot.status === 'available' && (
                        <span className="px-3 py-1 text-xs font-medium rounded-full bg-emerald-500/10 text-emerald-600">
                          Disponible
                        </span>
                      )}
                      {slot.status === 'booked' && (
                        <span className="px-3 py-1 text-xs font-medium rounded-full bg-violet-500/10 text-violet-600">
                          Reserve
                        </span>
                      )}
                      {slot.status === 'completed' && (
                        <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-500/10 text-gray-600">
                          Complete
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {slot.status === 'booked' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCancelBooking(slot._id);
                            }}
                            className="p-2 rounded-lg hover:bg-orange-500/10 text-orange-600 transition-colors"
                            title="Annuler la reservation"
                          >
                            <XCircle size={18} strokeWidth={1.75} />
                          </button>
                        )}
                        {slot.status === 'available' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteSlot(slot._id, slot);
                            }}
                            className="p-2 rounded-lg hover:bg-red-500/10 text-red-600 transition-colors"
                            title="Supprimer"
                          >
                            <Trash2 size={18} strokeWidth={1.75} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-xl font-semibold text-gray-900">Creer des creneaux d'entretien</h2>
              <p className="text-sm text-gray-500 mt-1">
                Definissez les dates et plages horaires, le systeme generera automatiquement les creneaux
              </p>
            </div>

            <form onSubmit={handleCreateSlots} className="px-6 pb-6 space-y-6">
              {/* Session Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Session existante (optionnel)
                </label>
                <select
                  value={formData.sessionId}
                  onChange={(e) => handleSessionSelect(e.target.value)}
                  className="input w-full"
                >
                  <option value="">Creer une nouvelle session</option>
                  {sessions.map(session => (
                    <option key={session._id} value={session._id}>
                      {session.title} ({session.totalSlotsCreated} creneaux crees)
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-2">
                  {formData.sessionId
                    ? "Ajouter de nouveaux creneaux a cette session existante"
                    : "Les parametres seront sauvegardes dans une nouvelle session"}
                </p>
              </div>

              {/* Dates */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dates des entretiens
                </label>
                <div className="flex gap-2 mb-3">
                  <input
                    type="date"
                    id="date-picker"
                    className="input flex-1"
                    min={new Date().toISOString().split('T')[0]}
                  />
                  <button
                    type="button"
                    onClick={handleAddDate}
                    className="btn-primary"
                  >
                    Ajouter
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.dates.map(date => (
                    <span
                      key={date}
                      className="px-3 py-1.5 bg-primary-500/10 text-primary-600 rounded-xl text-sm flex items-center gap-2"
                    >
                      {new Date(date).toLocaleDateString('fr-FR', {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short'
                      })}
                      <button
                        type="button"
                        onClick={() => handleRemoveDate(date)}
                        className="text-primary-600 hover:text-primary-800"
                      >
                        <XCircle size={14} strokeWidth={1.75} />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Time Range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Heure de debut
                  </label>
                  <input
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="input w-full"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Heure de fin
                  </label>
                  <input
                    type="time"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    className="input w-full"
                    required
                  />
                </div>
              </div>

              {/* Duration */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duree de chaque entretien (minutes)
                </label>
                <select
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                  className="input w-full"
                  required
                >
                  <option value={15}>15 minutes</option>
                  <option value={20}>20 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>

              {/* Title / Objectif */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nom / Objectif de la session *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="input w-full"
                  placeholder="Ex: Entretien cohorte SN 5"
                  disabled={!!formData.sessionId}
                  required
                />
                <p className="text-xs text-gray-500 mt-2">
                  {formData.sessionId
                    ? "Titre de la session existante"
                    : "Les intervenants pedagogiques s'inscriront sur les creneaux apres leur creation"}
                </p>
              </div>

              {/* Location - Select */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Salle *
                </label>
                <select
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="input w-full"
                  required
                >
                  <option value="">Selectionner une salle</option>
                  {AVAILABLE_ROOMS.map(room => (
                    <option key={room} value={room}>{room}</option>
                  ))}
                </select>
              </div>

              {/* Preview */}
              {formData.dates.length > 0 && formData.startTime && formData.endTime && formData.duration && (
                <div className="bg-primary-500/10 rounded-xl p-4">
                  <p className="text-sm font-medium text-primary-900 mb-1">
                    Apercu
                  </p>
                  <p className="text-sm text-primary-700">
                    {generateTimeSlots()} creneaux par jour x {formData.dates.length} jour(s) = <strong>{generateTimeSlots() * formData.dates.length} creneaux</strong> au total
                  </p>
                </div>
              )}

              {/* Meeting Link (optional) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lien de visioconference (optionnel)
                </label>
                <input
                  type="url"
                  value={formData.meetingLink}
                  onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
                  className="input w-full"
                  placeholder="https://meet.google.com/..."
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn-secondary flex-1"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="btn-primary flex-1"
                >
                  Creer les creneaux
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Details du creneau */}
      {showSlotModal && selectedSlot && (
        <InterviewSlotModal
          slot={selectedSlot}
          onClose={() => {
            setShowSlotModal(false);
            setSelectedSlot(null);
          }}
          onUpdate={() => {
            fetchSlots();
            setShowSlotModal(false);
            setSelectedSlot(null);
          }}
          token={token}
        />
      )}
    </div>
  );
}
