import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { Calendar, Clock, User, MapPin, Plus, Trash2, Edit, CheckCircle, XCircle, AlertCircle, Video, Download } from 'lucide-react';
import InterviewSlotModal from '../components/InterviewSlotModal';
import { getApiUrl } from '../config/api.js';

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
    sessionId: '', // ID de la session sélectionnée (vide = nouvelle session)
    title: '',
    dates: [],
    startTime: '09:00',
    endTime: '17:00',
    duration: 30,
    location: '',
    type: 'motivation',
    meetingLink: '',
  });

  // Liste des salles disponibles (à terme, cela sera récupéré depuis le module Campus)
  const AVAILABLE_ROOMS = [
    'Salle A',
    'Salle B',
    'Salle C',
    'Salle Conférence',
    'Salle Réunion 1',
    'Salle Réunion 2',
    'Amphithéâtre',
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
      // Réinitialiser le formulaire si aucune session sélectionnée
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

    // Remplir le formulaire avec les données de la session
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
      alert('Veuillez sélectionner au moins une date');
      return;
    }

    // Générer les créneaux horaires entre startTime et endTime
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
      alert('Aucun créneau ne peut être généré avec ces paramètres. Vérifiez les heures et la durée.');
      return;
    }

    // Préparer le payload pour le backend
    const payload = {
      sessionId: formData.sessionId || undefined,
      title: formData.title,
      dates: formData.dates,
      startTimes: startTimes,
      startTime: formData.startTime, // Pour mémoriser la plage horaire dans la session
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
        alert(`✅ ${data.count} créneaux créés avec succès!`);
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
        fetchSessions(); // Recharger les sessions au cas où une nouvelle a été créée
      } else {
        alert(`Erreur: ${data.error}`);
      }
    } catch (error) {
      console.error('Error creating slots:', error);
      alert('Erreur lors de la création des créneaux');
    }
  };

  const handleDeleteSlot = async (slotId, slot) => {
    if (slot.status === 'booked') {
      alert('Impossible de supprimer un créneau réservé. Annulez la réservation d\'abord.');
      return;
    }

    if (!confirm('Voulez-vous vraiment supprimer ce créneau ?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/interview-slots/${slotId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      const data = await response.json();

      if (data.success) {
        alert('Créneau supprimé');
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
    if (!confirm('Voulez-vous vraiment annuler cette réservation ?')) {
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
        alert('Réservation annulée');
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
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Gestion des créneaux d'entretien</h1>
        <p className="text-gray-600">Créez et gérez les créneaux disponibles pour les entretiens de motivation</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total créneaux</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Disponibles</p>
              <p className="text-2xl font-bold text-emerald-600">{stats.available}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center">
              <User className="w-5 h-5 text-violet-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Réservés</p>
              <p className="text-2xl font-bold text-violet-600">{stats.booked}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-gray-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Complétés</p>
              <p className="text-2xl font-bold text-gray-600">{stats.completed}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option value="all">Tous les statuts</option>
              <option value="available">Disponibles</option>
              <option value="booked">Réservés</option>
              <option value="completed">Complétés</option>
            </select>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg"
            >
              <option value="all">Tous les types</option>
              <option value="motivation">Motivation</option>
              <option value="technical">Technique</option>
              <option value="project_defense">Soutenance</option>
            </select>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center gap-2"
          >
            <Plus size={20} />
            Créer des créneaux
          </button>
        </div>
      </div>

      {/* Slots List */}
      <div className="bg-white rounded-xl border border-gray-200">
        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          </div>
        ) : filteredSlots.length === 0 ? (
          <div className="p-12 text-center">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Aucun créneau trouvé</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Horaire</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Session</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Lieu</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Candidat</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredSlots.map((slot) => (
                  <tr
                    key={slot._id}
                    className="hover:bg-gray-50 cursor-pointer"
                    onClick={() => {
                      setSelectedSlot(slot);
                      setShowSlotModal(true);
                    }}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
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
                        <Clock className="w-4 h-4 text-gray-400" />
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
                            <Video className="w-4 h-4 text-blue-500" />
                            <span className="text-sm text-blue-600">Visio</span>
                          </>
                        ) : (
                          <>
                            <MapPin className="w-4 h-4 text-gray-400" />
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
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-emerald-100 text-emerald-700">
                          Disponible
                        </span>
                      )}
                      {slot.status === 'booked' && (
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-violet-100 text-violet-700">
                          Réservé
                        </span>
                      )}
                      {slot.status === 'completed' && (
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700">
                          Complété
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
                            className="text-orange-600 hover:text-orange-700"
                            title="Annuler la réservation"
                          >
                            <XCircle size={18} />
                          </button>
                        )}
                        {slot.status === 'available' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteSlot(slot._id, slot);
                            }}
                            className="text-red-600 hover:text-red-700"
                            title="Supprimer"
                          >
                            <Trash2 size={18} />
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
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Créer des créneaux d'entretien</h2>
              <p className="text-sm text-gray-600 mt-1">
                Définissez les dates et plages horaires, le système générera automatiquement les créneaux
              </p>
            </div>

            <form onSubmit={handleCreateSlots} className="p-6 space-y-6">
              {/* Session Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Session existante (optionnel)
                </label>
                <select
                  value={formData.sessionId}
                  onChange={(e) => handleSessionSelect(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="">➕ Créer une nouvelle session</option>
                  {sessions.map(session => (
                    <option key={session._id} value={session._id}>
                      {session.title} ({session.totalSlotsCreated} créneaux créés)
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  {formData.sessionId
                    ? "Ajouter de nouveaux créneaux à cette session existante"
                    : "Les paramètres seront sauvegardés dans une nouvelle session"}
                </p>
              </div>

              {/* Dates */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dates des entretiens
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="date"
                    id="date-picker"
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg"
                    min={new Date().toISOString().split('T')[0]}
                  />
                  <button
                    type="button"
                    onClick={handleAddDate}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                  >
                    Ajouter
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.dates.map(date => (
                    <span
                      key={date}
                      className="px-3 py-1 bg-primary-100 text-primary-700 rounded-lg text-sm flex items-center gap-2"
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
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Time Range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Heure de début
                  </label>
                  <input
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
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
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    required
                  />
                </div>
              </div>

              {/* Duration */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Durée de chaque entretien (minutes)
                </label>
                <select
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="Ex: Entretien cohorte SN 5"
                  disabled={!!formData.sessionId}
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.sessionId
                    ? "Titre de la session existante"
                    : "Les intervenants pédagogiques s'inscriront sur les créneaux après leur création"}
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  required
                >
                  <option value="">Sélectionner une salle</option>
                  {AVAILABLE_ROOMS.map(room => (
                    <option key={room} value={room}>{room}</option>
                  ))}
                </select>
              </div>

              {/* Preview */}
              {formData.dates.length > 0 && formData.startTime && formData.endTime && formData.duration && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm font-medium text-blue-900 mb-1">
                    Aperçu
                  </p>
                  <p className="text-sm text-blue-700">
                    {generateTimeSlots()} créneaux par jour × {formData.dates.length} jour(s) = <strong>{generateTimeSlots() * formData.dates.length} créneaux</strong> au total
                  </p>
                </div>
              )}

              {/* Meeting Link (optional) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lien de visioconférence (optionnel)
                </label>
                <input
                  type="url"
                  value={formData.meetingLink}
                  onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="https://meet.google.com/..."
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                >
                  Créer les créneaux
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Détails du créneau */}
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

