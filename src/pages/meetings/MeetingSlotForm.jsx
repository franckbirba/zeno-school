import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Calendar, Clock, MapPin, Link2, Users, FileText, XCircle, Plus } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useApiStore } from '../../store/apiStore';
import { getApiUrl } from '../../config/api.js';
import {
  FormPage,
  FormField,
  FormRow,
  Stack,
  Inline,
  Input,
  DateInput,
  TimeInput,
  Select,
  SearchableSelect,
  Textarea,
  Badge,
  IconButton,
  Text,
  Strong,
  Button,
  LoadingSpinner,
  Center,
  Page,
  Toast,
  useToast,
  TabList,
  TabItem,
} from '../../components/ui';

const API_BASE = getApiUrl();

const MEETING_TYPE_OPTIONS = [
  { value: 'interview', label: 'Entretien' },
  { value: 'parent-teacher', label: 'Reunion parent-enseignant' },
  { value: 'partner', label: 'Partenaire' },
  { value: 'orientation', label: 'Orientation' },
  { value: 'staff', label: 'Staff' },
  { value: 'general', label: 'General' },
];

const DURATION_OPTIONS = [
  { value: 15, label: '15 minutes' },
  { value: 20, label: '20 minutes' },
  { value: 30, label: '30 minutes' },
  { value: 45, label: '45 minutes' },
  { value: 60, label: '60 minutes' },
  { value: 90, label: '90 minutes' },
  { value: 120, label: '120 minutes' },
];

const BREAK_OPTIONS = [
  { value: 0, label: 'Aucune pause' },
  { value: 5, label: '5 minutes' },
  { value: 10, label: '10 minutes' },
  { value: 15, label: '15 minutes' },
  { value: 30, label: '30 minutes' },
];

/**
 * MeetingSlotForm - Create/edit meeting slots with bulk creation support
 *
 * Supports two modes:
 * - Single: create or edit a single meeting slot
 * - Bulk: define date range + time window + duration to auto-generate multiple slots
 */
export default function MeetingSlotForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const { toastProps, showToast } = useToast();
  const pedagogicalTeam = useApiStore((s) => s.pedagogicalTeam);
  const fetchPedagogicalTeam = useApiStore((s) => s.fetchPedagogicalTeam);

  const [mode, setMode] = useState('single'); // 'single' | 'bulk'
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  // Common fields
  const [formData, setFormData] = useState({
    sessionTitle: '',
    meetingType: 'general',
    location: '',
    meetingLink: '',
    host: '',
    notes: '',
    // Single mode
    date: '',
    startTime: '09:00',
    endTime: '10:00',
    duration: 30,
    // Bulk mode
    dates: [],
    dayStartTime: '09:00',
    dayEndTime: '17:00',
    slotDuration: 30,
    breakDuration: 0,
  });

  // Fetch staff for host selection
  useEffect(() => {
    if (pedagogicalTeam.length === 0) {
      fetchPedagogicalTeam?.();
    }
  }, []);

  // Load existing slot for edit mode
  useEffect(() => {
    if (!isEdit) return;

    const fetchSlot = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_BASE}/meeting-slots/${id}`, {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const data = await response.json();
        if (data.success && data.meetingSlot) {
          const slot = data.meetingSlot;
          setFormData((prev) => ({
            ...prev,
            sessionTitle: slot.sessionTitle || slot.title || '',
            meetingType: slot.meetingType || slot.type || 'general',
            location: slot.location || '',
            meetingLink: slot.meetingLink || '',
            host: slot.host?._id || slot.host || '',
            notes: slot.notes || '',
            date: slot.date ? slot.date.split('T')[0] : '',
            startTime: slot.startTime || '09:00',
            endTime: slot.endTime || '10:00',
            duration: slot.duration || 30,
          }));
        } else {
          showToast('Creneau introuvable', 'error');
          navigate('/meeting-slots');
        }
      } catch (error) {
        console.error('Error fetching meeting slot:', error);
        showToast('Erreur lors du chargement du creneau', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchSlot();
  }, [id, isEdit, token]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // -- Bulk date management --
  const handleAddDate = () => {
    const dateInput = document.getElementById('bulk-date-picker');
    if (dateInput?.value && !formData.dates.includes(dateInput.value)) {
      setFormData((prev) => ({
        ...prev,
        dates: [...prev.dates, dateInput.value].sort(),
      }));
      dateInput.value = '';
    }
  };

  const handleRemoveDate = (date) => {
    setFormData((prev) => ({
      ...prev,
      dates: prev.dates.filter((d) => d !== date),
    }));
  };

  // -- Bulk preview calculation --
  const slotsPerDay = useMemo(() => {
    if (!formData.dayStartTime || !formData.dayEndTime || !formData.slotDuration) return 0;

    const [startH, startM] = formData.dayStartTime.split(':').map(Number);
    const [endH, endM] = formData.dayEndTime.split(':').map(Number);

    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    const slotBlock = parseInt(formData.slotDuration) + parseInt(formData.breakDuration || 0);

    if (slotBlock <= 0 || endMinutes <= startMinutes) return 0;

    let count = 0;
    let current = startMinutes;
    while (current + parseInt(formData.slotDuration) <= endMinutes) {
      count++;
      current += slotBlock;
    }
    return count;
  }, [formData.dayStartTime, formData.dayEndTime, formData.slotDuration, formData.breakDuration]);

  const totalSlots = slotsPerDay * formData.dates.length;

  // -- Generate time slots for bulk --
  const generateTimeSlots = () => {
    const [startH, startM] = formData.dayStartTime.split(':').map(Number);
    const [endH, endM] = formData.dayEndTime.split(':').map(Number);

    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    const duration = parseInt(formData.slotDuration);
    const breakDur = parseInt(formData.breakDuration || 0);
    const slotBlock = duration + breakDur;

    const slots = [];
    let current = startMinutes;
    while (current + duration <= endMinutes) {
      const h = Math.floor(current / 60);
      const m = current % 60;
      const endSlotMin = current + duration;
      const eh = Math.floor(endSlotMin / 60);
      const em = endSlotMin % 60;
      slots.push({
        startTime: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
        endTime: `${String(eh).padStart(2, '0')}:${String(em).padStart(2, '0')}`,
      });
      current += slotBlock;
    }
    return slots;
  };

  // -- Staff options for SearchableSelect --
  const staffOptions = useMemo(() => {
    return [
      { value: '', label: 'Aucun (non assigne)' },
      ...pedagogicalTeam.map((m) => ({
        value: m._id || m.id,
        label: `${m.firstName || ''} ${m.lastName || ''}`.trim() || m.email || 'Membre',
      })),
    ];
  }, [pedagogicalTeam]);

  // -- Submit --
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isEdit) {
      // Edit mode: update single slot
      setSubmitting(true);
      try {
        const payload = {
          sessionTitle: formData.sessionTitle,
          meetingType: formData.meetingType,
          location: formData.location,
          meetingLink: formData.meetingLink || undefined,
          host: formData.host || undefined,
          notes: formData.notes || undefined,
          date: formData.date,
          startTime: formData.startTime,
          endTime: formData.endTime,
          duration: parseInt(formData.duration),
        };

        const response = await fetch(`${API_BASE}/meeting-slots/${id}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (data.success) {
          showToast('Creneau mis a jour avec succes', 'success');
          setTimeout(() => navigate('/meeting-slots'), 800);
        } else {
          showToast(`Erreur: ${data.error || 'Mise a jour echouee'}`, 'error');
        }
      } catch (error) {
        console.error('Error updating meeting slot:', error);
        showToast('Erreur lors de la mise a jour', 'error');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Create mode
    if (mode === 'single') {
      if (!formData.date) {
        showToast('Veuillez selectionner une date', 'error');
        return;
      }
      setSubmitting(true);
      try {
        const payload = {
          sessionTitle: formData.sessionTitle,
          meetingType: formData.meetingType,
          location: formData.location,
          meetingLink: formData.meetingLink || undefined,
          host: formData.host || undefined,
          notes: formData.notes || undefined,
          date: formData.date,
          startTime: formData.startTime,
          endTime: formData.endTime,
          duration: parseInt(formData.duration),
        };

        const response = await fetch(`${API_BASE}/meeting-slots`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (data.success) {
          showToast('Creneau cree avec succes', 'success');
          setTimeout(() => navigate('/meeting-slots'), 800);
        } else {
          showToast(`Erreur: ${data.error || 'Creation echouee'}`, 'error');
        }
      } catch (error) {
        console.error('Error creating meeting slot:', error);
        showToast('Erreur lors de la creation', 'error');
      } finally {
        setSubmitting(false);
      }
    } else {
      // Bulk mode
      if (formData.dates.length === 0) {
        showToast('Veuillez selectionner au moins une date', 'error');
        return;
      }

      const timeSlots = generateTimeSlots();
      if (timeSlots.length === 0) {
        showToast('Aucun creneau ne peut etre genere avec ces parametres', 'error');
        return;
      }

      setSubmitting(true);
      try {
        const payload = {
          sessionTitle: formData.sessionTitle,
          meetingType: formData.meetingType,
          location: formData.location,
          meetingLink: formData.meetingLink || undefined,
          host: formData.host || undefined,
          notes: formData.notes || undefined,
          dates: formData.dates,
          startTimes: timeSlots.map((s) => s.startTime),
          dayStartTime: formData.dayStartTime,
          dayEndTime: formData.dayEndTime,
          slotDuration: parseInt(formData.slotDuration),
          breakDuration: parseInt(formData.breakDuration || 0),
        };

        const response = await fetch(`${API_BASE}/meeting-slots/bulk`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        if (data.success) {
          showToast(`${data.count || totalSlots} creneaux crees avec succes!`, 'success');
          setTimeout(() => navigate('/meeting-slots'), 800);
        } else {
          showToast(`Erreur: ${data.error || 'Creation echouee'}`, 'error');
        }
      } catch (error) {
        console.error('Error creating meeting slots:', error);
        showToast('Erreur lors de la creation des creneaux', 'error');
      } finally {
        setSubmitting(false);
      }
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

  // -- Sections --

  const commonInfoSection = {
    title: 'Informations generales',
    icon: FileText,
    content: (
      <>
        <FormField label="Titre de la session" required>
          <Input
            type="text"
            value={formData.sessionTitle}
            onChange={(e) => handleChange('sessionTitle', e.target.value)}
            placeholder="Ex: Entretiens Mars 2026"
            required
          />
        </FormField>

        <FormRow cols={2}>
          <FormField label="Type de rendez-vous" required>
            <Select
              value={formData.meetingType}
              onChange={(val) => handleChange('meetingType', val)}
              fullWidth
              required
              options={MEETING_TYPE_OPTIONS}
            />
          </FormField>
          <FormField label="Intervenant">
            <SearchableSelect
              value={formData.host}
              onChange={(val) => handleChange('host', val)}
              fullWidth
              options={staffOptions}
            />
          </FormField>
        </FormRow>
      </>
    ),
  };

  const locationSection = {
    title: 'Lieu',
    icon: MapPin,
    content: (
      <>
        <FormRow cols={2}>
          <FormField label="Lieu">
            <Input
              type="text"
              value={formData.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="Ex: Salle Conference, Bureau Direction..."
            />
          </FormField>
          <FormField label="Lien visio (optionnel)">
            <Input
              type="url"
              value={formData.meetingLink}
              onChange={(e) => handleChange('meetingLink', e.target.value)}
              placeholder="https://meet.google.com/..."
            />
          </FormField>
        </FormRow>
      </>
    ),
  };

  const notesSection = {
    title: 'Notes',
    icon: FileText,
    content: (
      <FormField label="Notes (optionnel)">
        <Textarea
          value={formData.notes}
          onChange={(e) => handleChange('notes', e.target.value)}
          placeholder="Informations supplementaires..."
          rows={3}
        />
      </FormField>
    ),
  };

  // -- Single mode section --
  const singleTimeSection = {
    title: 'Date et horaires',
    icon: Clock,
    content: (
      <>
        <FormField label="Date" required>
          <DateInput
            value={formData.date}
            onChange={(e) => handleChange('date', e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            required
          />
        </FormField>

        <FormRow cols={2}>
          <FormField label="Heure de debut" required>
            <TimeInput
              value={formData.startTime}
              onChange={(val) => handleChange('startTime', val)}
              required
            />
          </FormField>
          <FormField label="Heure de fin" required>
            <TimeInput
              value={formData.endTime}
              onChange={(val) => handleChange('endTime', val)}
              required
            />
          </FormField>
          <FormField label="Duree (minutes)" required>
            <Select
              value={formData.duration}
              onChange={(val) => handleChange('duration', parseInt(val))}
              fullWidth
              required
              options={DURATION_OPTIONS}
            />
          </FormField>
        </FormRow>
      </>
    ),
  };

  // -- Bulk mode section --
  const bulkTimeSection = {
    title: 'Dates et plage horaire',
    icon: Clock,
    content: (
      <>
        <FormField label="Dates des creneaux">
          <Inline gap={2} className="mb-3">
            <DateInput
              id="bulk-date-picker"
              min={new Date().toISOString().split('T')[0]}
              className="flex-1"
            />
            <Button type="button" variant="secondary" icon={Plus} onClick={handleAddDate}>
              Ajouter
            </Button>
          </Inline>
          {formData.dates.length > 0 && (
            <Inline gap={2} wrap>
              {formData.dates.map((date) => (
                <Badge key={date} variant="info" className="px-3 py-1.5">
                  <Inline gap={2}>
                    <Text>
                      {new Date(date).toLocaleDateString('fr-FR', {
                        weekday: 'short',
                        day: 'numeric',
                        month: 'short',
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
          <FormField label="Debut de journee" required>
            <TimeInput
              value={formData.dayStartTime}
              onChange={(val) => handleChange('dayStartTime', val)}
              required
            />
          </FormField>
          <FormField label="Fin de journee" required>
            <TimeInput
              value={formData.dayEndTime}
              onChange={(val) => handleChange('dayEndTime', val)}
              required
            />
          </FormField>
        </FormRow>

        <FormRow cols={2}>
          <FormField label="Duree par creneau" required>
            <Select
              value={formData.slotDuration}
              onChange={(val) => handleChange('slotDuration', parseInt(val))}
              fullWidth
              required
              options={DURATION_OPTIONS}
            />
          </FormField>
          <FormField label="Pause entre creneaux">
            <Select
              value={formData.breakDuration}
              onChange={(val) => handleChange('breakDuration', parseInt(val))}
              fullWidth
              options={BREAK_OPTIONS}
            />
          </FormField>
        </FormRow>

        {formData.dates.length > 0 && slotsPerDay > 0 && (
          <Stack gap={1} className="bg-primary-50 rounded-xl p-4">
            <Text variant="value" className="text-primary-900">Apercu</Text>
            <Text variant="body" className="text-primary-700">
              {slotsPerDay} creneau(x) par jour x {formData.dates.length} jour(s) ={' '}
              <Strong>{totalSlots} creneaux</Strong> au total
            </Text>
            <Text variant="body" className="text-primary-600 text-xs mt-1">
              Chaque creneau : {formData.slotDuration} min
              {formData.breakDuration > 0 && ` + ${formData.breakDuration} min de pause`}
            </Text>
          </Stack>
        )}
      </>
    ),
  };

  // -- Mode toggle (only in create mode) --
  const modeSection = !isEdit
    ? {
        title: 'Mode de creation',
        icon: Calendar,
        content: (
          <TabList>
            <TabItem active={mode === 'single'} onClick={() => setMode('single')}>
              Creneau unique
            </TabItem>
            <TabItem active={mode === 'bulk'} onClick={() => setMode('bulk')}>
              Creation en lot
            </TabItem>
          </TabList>
        ),
      }
    : null;

  // Build sections array
  const sections = [
    ...(modeSection ? [modeSection] : []),
    commonInfoSection,
    ...(isEdit || mode === 'single' ? [singleTimeSection] : [bulkTimeSection]),
    locationSection,
    notesSection,
  ];

  const formTitle = isEdit
    ? 'Modifier le rendez-vous'
    : mode === 'bulk'
      ? 'Creer des creneaux de rendez-vous'
      : 'Nouveau rendez-vous';

  const formSubtitle = isEdit
    ? 'Modifiez les informations du creneau'
    : mode === 'bulk'
      ? 'Definissez les dates et plages horaires, le systeme generera automatiquement les creneaux'
      : 'Remplissez les informations du creneau';

  const submitLabel = isEdit
    ? 'Enregistrer'
    : mode === 'bulk'
      ? `Creer ${totalSlots > 0 ? totalSlots + ' creneaux' : 'les creneaux'}`
      : 'Creer le creneau';

  return (
    <>
      <FormPage
        title={formTitle}
        subtitle={formSubtitle}
        icon={Calendar}
        backPath="/meeting-slots"
        onSubmit={handleSubmit}
        submitLabel={submitLabel}
        submitting={submitting}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
