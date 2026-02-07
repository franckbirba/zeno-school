import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../../store/authStore';
import { Calendar, Clock, User, MapPin, Plus, Trash2, CheckCircle, XCircle, Video } from 'lucide-react';
import { InterviewSlotModal } from './components';
import { getApiUrl } from '../../../config/api.js';
import {
  Page,
  PageHeader,
  StatsGrid,
  StatCard,
  FilterBar,
  FilterSelect,
  DataTable,
  Modal,
  Stack,
  Inline,
  ContentGrid,
  Button,
  IconButton,
  Badge,
  FormField,
  Input,
  Select,
  LoadingSpinner,
  Center,
  ActionBar,
  Text,
  Caption,
  Small,
  Strong,
} from '../../../components/ui';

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

    const slotsCount = Math.floor((endMinutes - startMinutes) / duration);
    return Math.max(0, slotsCount);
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

  const statusOptions = [
    { value: 'all', label: 'Tous les statuts' },
    { value: 'available', label: 'Disponibles' },
    { value: 'booked', label: 'Reserves' },
    { value: 'completed', label: 'Completes' },
  ];

  const typeOptions = [
    { value: 'all', label: 'Tous les types' },
    { value: 'motivation', label: 'Motivation' },
    { value: 'technical', label: 'Technique' },
    { value: 'project_defense', label: 'Soutenance' },
  ];

  const durationOptions = [
    { value: 15, label: '15 minutes' },
    { value: 20, label: '20 minutes' },
    { value: 30, label: '30 minutes' },
    { value: 45, label: '45 minutes' },
    { value: 60, label: '60 minutes' },
  ];

  const columns = [
    {
      key: 'date',
      label: 'Date',
      render: (value, row) => (
        <Inline gap={2}>
          <Calendar size={14} strokeWidth={1.5} className="text-gray-400" />
          <Text variant="body">
            {new Date(row.date).toLocaleDateString('fr-FR', {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            })}
          </Text>
        </Inline>
      ),
    },
    {
      key: 'time',
      label: 'Horaire',
      render: (value, row) => (
        <Inline gap={2}>
          <Clock size={14} strokeWidth={1.5} className="text-gray-400" />
          <Text variant="body">
            {row.startTime} - {row.endTime}
          </Text>
        </Inline>
      ),
    },
    {
      key: 'title',
      label: 'Session',
      render: (value, row) => (
        <Stack gap={1}>
          <Text variant="body">{row.title || 'N/A'}</Text>
          {row.interviewers && row.interviewers.length > 0 && (
            <Small muted>
              {row.interviewers.length} intervenant(s)
            </Small>
          )}
        </Stack>
      ),
    },
    {
      key: 'location',
      label: 'Lieu',
      render: (value, row) => (
        <Inline gap={2}>
          {row.meetingLink ? (
            <>
              <Video size={14} strokeWidth={1.5} className="text-primary-500" />
              <Text variant="body" color="primary">Visio</Text>
            </>
          ) : (
            <>
              <MapPin size={14} strokeWidth={1.5} className="text-gray-400" />
              <Text variant="body">{row.location}</Text>
            </>
          )}
        </Inline>
      ),
    },
    {
      key: 'candidate',
      label: 'Candidat',
      render: (value, row) => (
        row.candidateName ? (
          <Stack gap={0}>
            <Text variant="value">{row.candidateName}</Text>
            <Text variant="body" color="secondary">{row.candidateEmail}</Text>
          </Stack>
        ) : (
          <Caption>-</Caption>
        )
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      render: (value, row) => {
        const statusConfig = {
          available: { label: 'Disponible', variant: 'success' },
          booked: { label: 'Reserve', variant: 'purple' },
          completed: { label: 'Complete', variant: 'default' },
        };
        const config = statusConfig[row.status] || statusConfig.available;
        return <Badge variant={config.variant} dot>{config.label}</Badge>;
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (value, row) => (
        <Inline gap={1}>
          {row.status === 'booked' && (
            <IconButton
              icon={XCircle}
              variant="danger-ghost"
              onClick={(e) => {
                e.stopPropagation();
                handleCancelBooking(row._id);
              }}
              title="Annuler la reservation"
            />
          )}
          {row.status === 'available' && (
            <IconButton
              icon={Trash2}
              variant="danger-ghost"
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteSlot(row._id, row);
              }}
              title="Supprimer"
            />
          )}
        </Inline>
      ),
    },
  ];

  const modalFooter = (
    <ActionBar>
      <Button
        variant="secondary"
        onClick={() => setShowCreateModal(false)}
      >
        Annuler
      </Button>
      <Button
        variant="primary"
        onClick={handleCreateSlots}
      >
        Creer les creneaux
      </Button>
    </ActionBar>
  );

  return (
    <Page>
      <PageHeader
        title="Gestion des creneaux d'entretien"
        subtitle="Creez et gerez les creneaux disponibles pour les entretiens de motivation"
        actions={
          <Button icon={Plus} onClick={() => setShowCreateModal(true)}>
            Creer des creneaux
          </Button>
        }
      />

      <StatsGrid columns={4}>
        <StatCard
          icon={Calendar}
          label="Total creneaux"
          value={stats.total}
          color="primary"
        />
        <StatCard
          icon={CheckCircle}
          label="Disponibles"
          value={stats.available}
          color="green"
        />
        <StatCard
          icon={User}
          label="Reserves"
          value={stats.booked}
          color="purple"
        />
        <StatCard
          icon={CheckCircle}
          label="Completes"
          value={stats.completed}
          color="gray"
        />
      </StatsGrid>

      <FilterBar
        actions={
          <Button icon={Plus} onClick={() => setShowCreateModal(true)}>
            Creer des creneaux
          </Button>
        }
      >
        <FilterSelect
          value={filterStatus}
          onChange={setFilterStatus}
          options={statusOptions.slice(1)}
          placeholder="Tous les statuts"
        />
        <FilterSelect
          value={filterType}
          onChange={setFilterType}
          options={typeOptions.slice(1)}
          placeholder="Tous les types"
        />
      </FilterBar>

      {loading ? (
        <Center className="py-12">
          <LoadingSpinner size="md" />
        </Center>
      ) : (
        <DataTable
          columns={columns}
          data={filteredSlots}
          onRowClick={(row) => {
            setSelectedSlot(row);
            setShowSlotModal(true);
          }}
          emptyMessage="Aucun creneau trouve"
          emptyIcon={Calendar}
          pageSize={20}
        />
      )}

      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Creer des creneaux d'entretien"
        subtitle="Definissez les dates et plages horaires, le systeme generera automatiquement les creneaux"
        size="lg"
        footer={modalFooter}
      >
        <form onSubmit={handleCreateSlots}>
          <Stack gap={5}>
            <FormField label="Session existante (optionnel)">
              <Select
                value={formData.sessionId}
                onChange={(e) => handleSessionSelect(e.target.value)}
                fullWidth
              >
                <option value="">Creer une nouvelle session</option>
                {sessions.map(session => (
                  <option key={session._id} value={session._id}>
                    {session.title} ({session.totalSlotsCreated} creneaux crees)
                  </option>
                ))}
              </Select>
              <Small muted className="mt-2 block">
                {formData.sessionId
                  ? "Ajouter de nouveaux creneaux a cette session existante"
                  : "Les parametres seront sauvegardes dans une nouvelle session"}
              </Small>
            </FormField>

            <FormField label="Dates des entretiens">
              <Inline gap={2} className="mb-3">
                <Input
                  type="date"
                  id="date-picker"
                  min={new Date().toISOString().split('T')[0]}
                  className="flex-1"
                />
                <Button type="button" variant="secondary" onClick={handleAddDate}>
                  Ajouter
                </Button>
              </Inline>
              <Inline gap={2} wrap>
                {formData.dates.map(date => (
                  <Badge key={date} variant="info" className="px-3 py-1.5">
                    <Inline gap={2}>
                      <span>
                        {new Date(date).toLocaleDateString('fr-FR', {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short'
                        })}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveDate(date)}
                        className="text-primary-600 hover:text-primary-800"
                      >
                        <XCircle size={14} strokeWidth={1.5} />
                      </button>
                    </Inline>
                  </Badge>
                ))}
              </Inline>
            </FormField>

            <ContentGrid columns={2}>
              <FormField label="Heure de debut" required>
                <Input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  required
                />
              </FormField>
              <FormField label="Heure de fin" required>
                <Input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  required
                />
              </FormField>
            </ContentGrid>

            <FormField label="Duree de chaque entretien (minutes)" required>
              <Select
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) })}
                fullWidth
                required
              >
                {durationOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </Select>
            </FormField>

            <FormField label="Nom / Objectif de la session" required>
              <Input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Ex: Entretien cohorte SN 5"
                disabled={!!formData.sessionId}
                required
              />
              <Small muted className="mt-2 block">
                {formData.sessionId
                  ? "Titre de la session existante"
                  : "Les intervenants pedagogiques s'inscriront sur les creneaux apres leur creation"}
              </Small>
            </FormField>

            <FormField label="Salle" required>
              <Select
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                fullWidth
                required
              >
                <option value="">Selectionner une salle</option>
                {AVAILABLE_ROOMS.map(room => (
                  <option key={room} value={room}>{room}</option>
                ))}
              </Select>
            </FormField>

            {formData.dates.length > 0 && formData.startTime && formData.endTime && formData.duration && (
              <Stack gap={1} className="bg-primary-50 rounded-xl p-4">
                <Text variant="value" className="text-primary-900">Apercu</Text>
                <Text variant="body" className="text-primary-700">
                  {generateTimeSlots()} creneaux par jour x {formData.dates.length} jour(s) = <Strong>{generateTimeSlots() * formData.dates.length} creneaux</Strong> au total
                </Text>
              </Stack>
            )}

            <FormField label="Lien de visioconference (optionnel)">
              <Input
                type="url"
                value={formData.meetingLink}
                onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
                placeholder="https://meet.google.com/..."
              />
            </FormField>
          </Stack>
        </form>
      </Modal>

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
    </Page>
  );
}
