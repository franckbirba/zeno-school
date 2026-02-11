import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Clock, Users, Target, UserPlus } from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import apiService from '../../../services/apiService';
import { AudienceSelector } from '../../shared/AudienceSelector';
import {
  Page,
  FormPage,
  FormField,
  FormRow,
  Input,
  Select,
  Textarea,
  Checkbox,
  LoadingSpinner,
  Center,
  Stack,
  Flex,
  Card,
  Inline,
  Text,
  Muted,
  Description,
  Badge,
} from '../../../components/ui';

const EVENT_TYPES = [
  { id: 'conference', label: 'Conference' },
  { id: 'workshop', label: 'Workshop' },
  { id: 'hackathon', label: 'Hackathon' },
  { id: 'career', label: 'Career Fair' },
  { id: 'social', label: 'Social' },
  { id: 'meeting', label: 'Reunion' },
];

/**
 * EventForm - Create/Edit event form page
 */
export default function EventForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const { events, fetchEvents, addEvent, updateEvent } = useApiStore();

  const [loading, setLoading] = useState(true);
  const [rooms, setRooms] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [useManualLocation, setUseManualLocation] = useState(false);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [availabilityStatus, setAvailabilityStatus] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'conference',
    date: '',
    startTime: '09:00',
    endTime: '17:00',
    capacity: 50,
    location: '',
    roomId: '',
    audience: { type: 'everyone' },
    registrationRequired: false,
    maxRegistrations: 0,
    registrationDeadline: '',
    requiresApproval: false,
    confirmationRequired: false,
    allowWaitlist: false,
  });

  // Fetch data on mount
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        await fetchEvents();
        const [roomsData, promotionsData] = await Promise.all([
          apiService.getRooms(),
          apiService.getPromotions(),
        ]);
        setRooms(roomsData || []);
        setPromotions(promotionsData || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [fetchEvents]);

  // Load event data in edit mode
  useEffect(() => {
    if (isEdit && events.length > 0) {
      const event = events.find(e => (e._id || e.id) === id);
      if (event) {
        setFormData({
          title: event.name || event.title || '',
          description: event.description || '',
          type: event.type || 'conference',
          date: formatDateForInput(event.startDate || event.date) || '',
          startTime: event.startTime || '09:00',
          endTime: event.endTime || '17:00',
          capacity: event.capacity || 50,
          location: event.location || '',
          roomId: event.roomId || '',
          audience: event.audience || { type: 'everyone' },
          registrationRequired: event.registrationSettings?.registrationRequired || false,
          maxRegistrations: event.registrationSettings?.maxRegistrations || 0,
          registrationDeadline: event.registrationSettings?.registrationDeadline || '',
          requiresApproval: event.registrationSettings?.requiresApproval || false,
          confirmationRequired: event.registrationSettings?.confirmationRequired || false,
          allowWaitlist: event.registrationSettings?.allowWaitlist || false,
        });
        setUseManualLocation(!event.roomId);
      }
    }
  }, [isEdit, id, events]);

  // Check room availability
  useEffect(() => {
    if (!formData.roomId || !formData.date || !formData.startTime || !formData.endTime) {
      setAvailabilityStatus(null);
      return;
    }

    const checkAvailability = async () => {
      setCheckingAvailability(true);
      try {
        const result = await apiService.checkRoomAvailability({
          roomId: formData.roomId,
          date: formData.date,
          startTime: formData.startTime,
          endTime: formData.endTime,
        });
        setAvailabilityStatus(result);
      } catch (error) {
        console.error('Error checking availability:', error);
        setAvailabilityStatus({ available: true }); // Default to available on error
      } finally {
        setCheckingAvailability(false);
      }
    };

    const debounce = setTimeout(checkAvailability, 500);
    return () => clearTimeout(debounce);
  }, [formData.roomId, formData.date, formData.startTime, formData.endTime]);

  const formatDateForInput = (dateValue) => {
    if (!dateValue) return '';
    const d = new Date(dateValue);
    return d.toISOString().split('T')[0];
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.roomId && availabilityStatus && !availabilityStatus.available) {
      alert('La salle selectionnee n\'est pas disponible pour ce creneau');
      return;
    }

    setSubmitting(true);
    try {
      const selectedRoom = (rooms || []).find(r => (r._id || r.id) === formData.roomId);

      const eventData = {
        name: formData.title,
        description: formData.description,
        type: formData.type,
        startDate: formData.date,
        endDate: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
        capacity: formData.capacity,
        status: 'published',
        audience: formData.audience,
        registrationSettings: {
          registrationRequired: formData.registrationRequired,
          maxRegistrations: formData.maxRegistrations,
          registrationDeadline: formData.registrationDeadline,
          requiresApproval: formData.requiresApproval,
          confirmationRequired: formData.confirmationRequired,
          allowWaitlist: formData.allowWaitlist,
        },
      };

      if (formData.roomId && selectedRoom) {
        eventData.roomId = formData.roomId;
        eventData.location = `${selectedRoom.name} - ${selectedRoom.buildingName || selectedRoom.building}`;
      } else if (formData.location) {
        eventData.location = formData.location;
      }

      if (isEdit) {
        await updateEvent(id, eventData);
      } else {
        await addEvent(eventData);
      }

      navigate('/events');
    } catch (error) {
      console.error('Error saving event:', error);
      alert(`Erreur: ${error.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Group rooms by building
  const roomsByBuilding = (rooms || []).reduce((acc, room) => {
    const building = room.buildingName || room.building || 'Autre';
    if (!acc[building]) acc[building] = [];
    acc[building].push(room);
    return acc;
  }, {});

  if (loading) {
    return (
      <Page>
        <Center className="h-96">
          <LoadingSpinner size="lg" />
        </Center>
      </Page>
    );
  }

  return (
    <Page>
      <FormPage
        title={isEdit ? 'Modifier l\'evenement' : 'Nouvel evenement'}
        subtitle={isEdit ? formData.title : 'Creer un nouvel evenement campus'}
        icon={Calendar}
        backPath="/events"
        onSubmit={handleSubmit}
        submitting={submitting}
        submitLabel={isEdit ? 'Enregistrer' : 'Creer l\'evenement'}
        sections={[
          {
            title: 'Informations generales',
            icon: Calendar,
            content: (
              <>
                <FormField label="Titre" required>
                  <Input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => handleChange('title', e.target.value)}
                    placeholder="Nom de l'evenement"
                  />
                </FormField>

                <FormRow cols={2}>
                  <FormField label="Type" required>
                    <Select
                      fullWidth
                      required
                      value={formData.type}
                      onChange={(e) => handleChange('type', e.target.value)}
                    >
                      {EVENT_TYPES.map(t => (
                        <option key={t.id} value={t.id}>{t.label}</option>
                      ))}
                    </Select>
                  </FormField>
                  <FormField label="Capacite attendue">
                    <Input
                      type="number"
                      min="0"
                      value={formData.capacity}
                      onChange={(e) => handleChange('capacity', parseInt(e.target.value) || 0)}
                      placeholder="Nombre de participants"
                    />
                  </FormField>
                </FormRow>

                <FormField label="Description">
                  <Textarea
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    rows={3}
                    placeholder="Description de l'evenement..."
                  />
                </FormField>
              </>
            ),
          },
          {
            title: 'Date et horaires',
            icon: Clock,
            content: (
              <FormRow cols={3}>
                <FormField label="Date" required>
                  <Input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => handleChange('date', e.target.value)}
                  />
                </FormField>
                <FormField label="Heure de debut" required>
                  <Input
                    type="time"
                    required
                    value={formData.startTime}
                    onChange={(e) => handleChange('startTime', e.target.value)}
                  />
                </FormField>
                <FormField label="Heure de fin" required>
                  <Input
                    type="time"
                    required
                    value={formData.endTime}
                    onChange={(e) => handleChange('endTime', e.target.value)}
                  />
                </FormField>
              </FormRow>
            ),
          },
          {
            title: 'Lieu',
            icon: MapPin,
            content: (
              <Stack gap={4}>
                <Flex justify="between" align="center">
                  <Text className="font-medium">Mode de selection</Text>
                  <Flex gap={2}>
                    <button
                      type="button"
                      onClick={() => setUseManualLocation(false)}
                      className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        !useManualLocation
                          ? 'bg-[var(--accent-primary)] text-white'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]'
                      }`}
                    >
                      Salle du campus
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUseManualLocation(true);
                        handleChange('roomId', '');
                      }}
                      className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                        useManualLocation
                          ? 'bg-[var(--accent-primary)] text-white'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]'
                      }`}
                    >
                      Lieu externe
                    </button>
                  </Flex>
                </Flex>

                {!useManualLocation ? (
                  <>
                    <FormField label="Salle">
                      <Select
                        fullWidth
                        value={formData.roomId}
                        onChange={(e) => handleChange('roomId', e.target.value)}
                      >
                        <option value="">Selectionner une salle</option>
                        {Object.entries(roomsByBuilding).map(([building, buildingRooms]) => (
                          <optgroup key={building} label={building}>
                            {buildingRooms.map(room => (
                              <option key={room._id || room.id} value={room._id || room.id}>
                                {room.name} (Capacite: {room.capacity})
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </Select>
                    </FormField>

                    {formData.roomId && formData.date && formData.startTime && formData.endTime && (
                      <Card className="p-3">
                        {checkingAvailability ? (
                          <Inline gap={2}>
                            <LoadingSpinner size="sm" />
                            <Description>Verification de la disponibilite...</Description>
                          </Inline>
                        ) : availabilityStatus ? (
                          <Inline gap={2}>
                            {availabilityStatus.available ? (
                              <>
                                <Badge variant="success">Disponible</Badge>
                                <Description>La salle est disponible pour ce creneau</Description>
                              </>
                            ) : (
                              <>
                                <Badge variant="error">Non disponible</Badge>
                                <Description>{availabilityStatus.reason || 'Creneau deja reserve'}</Description>
                              </>
                            )}
                          </Inline>
                        ) : null}
                      </Card>
                    )}
                  </>
                ) : (
                  <FormField label="Adresse du lieu">
                    <Input
                      type="text"
                      value={formData.location}
                      onChange={(e) => handleChange('location', e.target.value)}
                      placeholder="Ex: Auditorium externe, Salle partenaire..."
                    />
                    <Muted className="mt-1 text-xs">
                      Pour un lieu externe au campus, aucune reservation de salle ne sera creee.
                    </Muted>
                  </FormField>
                )}
              </Stack>
            ),
          },
          {
            title: 'Audience ciblee',
            icon: Target,
            content: (
              <Stack gap={4}>
                <Description>
                  Definissez l'audience cible pour les invitations et communications de cet evenement.
                </Description>
                <AudienceSelector
                  audience={formData.audience}
                  promotions={promotions}
                  onChange={(audience) => handleChange('audience', audience)}
                />
              </Stack>
            ),
          },
          {
            title: 'Inscriptions',
            icon: UserPlus,
            content: (
              <Stack gap={4}>
                <Flex justify="between" align="center">
                  <Stack gap={0}>
                    <Text className="font-medium">Inscription requise</Text>
                    <Muted className="text-xs">Les participants doivent s'inscrire pour participer</Muted>
                  </Stack>
                  <button
                    type="button"
                    onClick={() => handleChange('registrationRequired', !formData.registrationRequired)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      formData.registrationRequired ? 'bg-[var(--accent-primary)]' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        formData.registrationRequired ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </Flex>

                {formData.registrationRequired && (
                  <Stack gap={4} className="pl-4 border-l-2 border-[var(--border-subtle)]">
                    <FormRow cols={2}>
                      <FormField label="Limite d'inscriptions">
                        <Input
                          type="number"
                          min="0"
                          value={formData.maxRegistrations}
                          onChange={(e) => handleChange('maxRegistrations', parseInt(e.target.value) || 0)}
                          placeholder="0 = illimite"
                        />
                      </FormField>
                      <FormField label="Date limite d'inscription">
                        <Input
                          type="date"
                          value={formData.registrationDeadline}
                          onChange={(e) => handleChange('registrationDeadline', e.target.value)}
                        />
                      </FormField>
                    </FormRow>

                    <Stack gap={3}>
                      <Checkbox
                        label="Approbation requise - Les inscriptions doivent etre validees"
                        checked={formData.requiresApproval}
                        onChange={(e) => handleChange('requiresApproval', e.target.checked)}
                      />
                      <Checkbox
                        label="Confirmation requise - Les inscrits doivent confirmer leur presence"
                        checked={formData.confirmationRequired}
                        onChange={(e) => handleChange('confirmationRequired', e.target.checked)}
                      />
                      <Checkbox
                        label="Liste d'attente - Permettre les inscriptions en liste d'attente si complet"
                        checked={formData.allowWaitlist}
                        onChange={(e) => handleChange('allowWaitlist', e.target.checked)}
                      />
                    </Stack>
                  </Stack>
                )}
              </Stack>
            ),
          },
        ]}
      />
    </Page>
  );
}
