import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, MapPin, XCircle } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { getApiUrl } from '../../../config/api.js';
import {
  Page,
  FormPage,
  FormField,
  FormRow,
  Stack,
  Inline,
  Input,
  Select,
  SearchableSelect,
  Badge,
  IconButton,
  Text,
  Strong,
  Button,
  LoadingSpinner,
  Center,
  Toast,
  useToast,
} from '../../../components/ui';

const API_BASE = getApiUrl();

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

const DURATION_OPTIONS = [
  { value: 15, label: '15 minutes' },
  { value: 20, label: '20 minutes' },
  { value: 30, label: '30 minutes' },
  { value: 45, label: '45 minutes' },
  { value: 60, label: '60 minutes' },
];

/**
 * InterviewSlotForm - FormPage for bulk creating interview slots
 * Replaces the former CreateSlotsModal
 */
export default function InterviewSlotForm() {
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const { toastProps, showToast } = useToast();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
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

  // Fetch sessions on mount
  useEffect(() => {
    const fetchSessions = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_BASE}/interview-sessions?isActive=true`, {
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
    fetchSessions();
  }, [token]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSessionSelect = (sessionId) => {
    if (!sessionId) {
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

  const handleAddDate = () => {
    const dateInput = document.getElementById('date-picker');
    if (dateInput.value && !formData.dates.includes(dateInput.value)) {
      setFormData(prev => ({
        ...prev,
        dates: [...prev.dates, dateInput.value],
      }));
      dateInput.value = '';
    }
  };

  const handleRemoveDate = (date) => {
    setFormData(prev => ({
      ...prev,
      dates: prev.dates.filter(d => d !== date),
    }));
  };

  const slotsPerDay = useMemo(() => {
    if (!formData.startTime || !formData.endTime || !formData.duration) return 0;

    const [startHour, startMin] = formData.startTime.split(':').map(Number);
    const [endHour, endMin] = formData.endTime.split(':').map(Number);

    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;
    const duration = parseInt(formData.duration);

    const count = Math.floor((endMinutes - startMinutes) / duration);
    return Math.max(0, count);
  }, [formData.startTime, formData.endTime, formData.duration]);

  const totalSlots = slotsPerDay * formData.dates.length;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.dates.length === 0) {
      showToast('Veuillez selectionner au moins une date', 'error');
      return;
    }

    // Generate time slots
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
      showToast('Aucun creneau ne peut etre genere avec ces parametres.', 'error');
      return;
    }

    const payload = {
      sessionId: formData.sessionId || undefined,
      title: formData.title,
      dates: formData.dates,
      startTimes,
      startTime: formData.startTime,
      endTime: formData.endTime,
      duration: formData.duration,
      location: formData.location,
      type: formData.type,
      meetingLink: formData.meetingLink || undefined,
    };

    setSubmitting(true);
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
        showToast(`${data.count} creneaux crees avec succes!`, 'success');
        // Short delay so toast is visible before navigating
        setTimeout(() => navigate('/interview-slots'), 800);
      } else {
        showToast(`Erreur: ${data.error}`, 'error');
      }
    } catch (error) {
      console.error('Error creating slots:', error);
      showToast('Erreur lors de la creation des creneaux', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Page>
        <Center className="h-96">
          <LoadingSpinner size="lg" />
        </Center>
      </Page>
    );
  }

  const sections = [
    {
      title: 'Session',
      icon: Calendar,
      content: (
        <>
          <FormField
            label="Session existante (optionnel)"
            hint={
              formData.sessionId
                ? "Ajouter de nouveaux creneaux a cette session existante"
                : "Les parametres seront sauvegardes dans une nouvelle session"
            }
          >
            <SearchableSelect
              value={formData.sessionId}
              onChange={(val) => handleSessionSelect(val)}
              fullWidth
              options={[
                { value: '', label: 'Creer une nouvelle session' },
                ...sessions.map(session => ({
                  value: session._id,
                  label: `${session.title} (${session.totalSlotsCreated} creneaux crees)`,
                })),
              ]}
            />
          </FormField>

          <FormField
            label="Nom / Objectif de la session"
            required
            hint={
              formData.sessionId
                ? "Titre de la session existante"
                : "Les intervenants pedagogiques s'inscriront sur les creneaux apres leur creation"
            }
          >
            <Input
              type="text"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              placeholder="Ex: Entretien cohorte SN 5"
              disabled={!!formData.sessionId}
              required
            />
          </FormField>
        </>
      ),
    },
    {
      title: 'Dates et horaires',
      icon: Clock,
      content: (
        <>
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
            {formData.dates.length > 0 && (
              <Inline gap={2} wrap>
                {formData.dates.map(date => (
                  <Badge key={date} variant="info" className="px-3 py-1.5">
                    <Inline gap={2}>
                      <Text>
                        {new Date(date).toLocaleDateString('fr-FR', {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short'
                        })}
                      </Text>
                      <IconButton
                        icon={XCircle}
                        variant="ghost"
                        size="sm"
                        type="button"
                        onClick={() => handleRemoveDate(date)}
                      />
                    </Inline>
                  </Badge>
                ))}
              </Inline>
            )}
          </FormField>

          <FormRow cols={2}>
            <FormField label="Heure de debut" required>
              <Input
                type="time"
                value={formData.startTime}
                onChange={(e) => handleChange('startTime', e.target.value)}
                required
              />
            </FormField>
            <FormField label="Heure de fin" required>
              <Input
                type="time"
                value={formData.endTime}
                onChange={(e) => handleChange('endTime', e.target.value)}
                required
              />
            </FormField>
          </FormRow>

          <FormField label="Duree de chaque entretien" required>
            <Select
              value={formData.duration}
              onChange={(val) => handleChange('duration', parseInt(val))}
              fullWidth
              required
              options={DURATION_OPTIONS}
            />
          </FormField>

          {formData.dates.length > 0 && formData.startTime && formData.endTime && formData.duration && (
            <Stack gap={1} className="bg-primary-50 rounded-xl p-4">
              <Text variant="value" className="text-primary-900">Apercu</Text>
              <Text variant="body" className="text-primary-700">
                {slotsPerDay} creneaux par jour x {formData.dates.length} jour(s) = <Strong>{totalSlots} creneaux</Strong> au total
              </Text>
            </Stack>
          )}
        </>
      ),
    },
    {
      title: 'Lieu',
      icon: MapPin,
      content: (
        <>
          <FormField label="Salle" required>
            <SearchableSelect
              value={formData.location}
              onChange={(val) => handleChange('location', val)}
              fullWidth
              required
              options={[
                { value: '', label: 'Selectionner une salle' },
                ...AVAILABLE_ROOMS.map(room => ({ value: room, label: room })),
              ]}
            />
          </FormField>

          <FormField label="Lien de visioconference (optionnel)">
            <Input
              type="url"
              value={formData.meetingLink}
              onChange={(e) => handleChange('meetingLink', e.target.value)}
              placeholder="https://meet.google.com/..."
            />
          </FormField>
        </>
      ),
    },
  ];

  return (
    <>
      <FormPage
        title="Creer des creneaux d'entretien"
        subtitle="Definissez les dates et plages horaires, le systeme generera automatiquement les creneaux"
        icon={Calendar}
        backPath="/interview-slots"
        onSubmit={handleSubmit}
        submitLabel="Creer les creneaux"
        submitting={submitting}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
