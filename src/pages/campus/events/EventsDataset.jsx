import React, { useState, useEffect, useMemo } from 'react';
import { Dataset } from '../../../components/dataset';
import {
  Modal,
  FormField,
  Input,
  Select,
  Textarea,
  Checkbox,
  Button,
  ActionBar,
  Stack,
  Flex,
  Inline,
  ContentGrid,
  Title,
  Badge,
  Divider,
  Center,
  LabelValue,
  Card,
  CardContent,
  Tabs,
  Tab,
  TabPanel,
  DataTable,
  LoadingSpinner,
  Caption,
  Text,
  Strong,
  InfoRow,
  Description,
} from '../../../components/ui';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Building2,
  Info,
  Plus,
  Send,
  Mail,
  UserPlus,
  UserCheck,
  RefreshCw,
  Target,
  CheckCircle,
  XCircle,
  AlertCircle,
  History,
} from 'lucide-react';
import apiService from '../../../services/apiService';
import { AudienceSelector, InvitationManager } from '../../shared/AudienceSelector';

const EVENT_TYPES = [
  { id: 'conference', label: 'Conference', color: 'blue' },
  { id: 'workshop', label: 'Workshop', color: 'purple' },
  { id: 'hackathon', label: 'Hackathon', color: 'orange' },
  { id: 'career', label: 'Career Fair', color: 'green' },
  { id: 'social', label: 'Social', color: 'pink' },
  { id: 'meeting', label: 'Reunion', color: 'gray' },
];

function getEventTypeConfig(typeId) {
  return EVENT_TYPES.find(t => t.id === typeId) || EVENT_TYPES[0];
}

/**
 * Event Detail Modal
 */
function EventDetailModal({ isOpen, data: event, onClose, onRefresh }) {
  // Hooks must be called before any early returns (React rules of hooks)
  const [activeTab, setActiveTab] = useState('details');
  const [showInvitationManager, setShowInvitationManager] = useState(false);
  const [invitationMode, setInvitationMode] = useState('invitation');

  // Early return after hooks
  if (!event) return null;

  const eventType = getEventTypeConfig(event.type);
  const eventDate = new Date(event.startDate || event.date);

  const handleSend = async (formData) => {
    let endpoint = '';
    switch (invitationMode) {
      case 'reminder':
        endpoint = `/events/${event._id}/reminders/send`;
        break;
      case 'communication':
        endpoint = `/events/${event._id}/communications/send`;
        break;
      case 'invitation':
      default:
        endpoint = `/events/${event._id}/invitations/send`;
    }
    await apiService.post(endpoint, formData);
    onRefresh && onRefresh();
  };

  const openSendModal = (mode) => {
    setInvitationMode(mode);
    setShowInvitationManager(true);
  };

  const registrationStats = {
    total: event?.registrations?.length || 0,
    invited: event?.registrations?.filter(r => r.rsvpStatus === 'invited').length || 0,
    registered: event?.registrations?.filter(r => ['registered', 'confirmed'].includes(r.rsvpStatus)).length || 0,
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={event.name || event.title}
      subtitle={eventType.label}
      size="lg"
      footer={
        !showInvitationManager && (
          <ActionBar>
            <Button variant="secondary" onClick={onClose}>Fermer</Button>
          </ActionBar>
        )
      }
    >
      <Stack gap={4}>
        <Tabs value={activeTab} onChange={(v) => { setShowInvitationManager(false); setActiveTab(v); }}>
          <Tab value="details" icon={Info}>Details</Tab>
          <Tab value="registrations" icon={Users} count={event?.registrations?.length || 0}>Inscriptions</Tab>
          <Tab value="history" icon={History}>Historique</Tab>
        </Tabs>

        {showInvitationManager ? (
          <InvitationManager
            event={event}
            mode={invitationMode}
            onClose={() => setShowInvitationManager(false)}
            onSend={handleSend}
          />
        ) : (
          <>
            <TabPanel value="details" activeValue={activeTab}>
              <Stack gap={4}>
                <Description>{event.description}</Description>

                <Stack gap={0}>
                  <LabelValue
                    horizontal
                    label="Date"
                    value={eventDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  />
                  <LabelValue
                    horizontal
                    label="Horaires"
                    value={`${event.startTime} - ${event.endTime}`}
                  />
                  <LabelValue
                    horizontal
                    label="Lieu"
                    value={event.location || event.venue || event.roomName || '-'}
                  />
                </Stack>

                <Divider />
                <Stack gap={3}>
                  <Inline gap={2}>
                    <Mail size={14} strokeWidth={1.5} className="text-primary-600" />
                    <Title>Actions CRM</Title>
                  </Inline>

                  <ContentGrid columns={2}>
                    <Button
                      variant="secondary"
                      icon={Send}
                      onClick={() => openSendModal('invitation')}
                      className="w-full justify-center"
                    >
                      Envoyer invitations
                    </Button>
                    <Button
                      variant="secondary"
                      icon={Users}
                      onClick={() => setActiveTab('registrations')}
                      className="w-full justify-center"
                    >
                      Voir inscriptions ({registrationStats.total})
                    </Button>
                  </ContentGrid>

                  <ContentGrid columns={2}>
                    <Button
                      variant="secondary"
                      icon={RefreshCw}
                      onClick={() => openSendModal('reminder')}
                      disabled={registrationStats.total === 0}
                      className="w-full justify-center"
                    >
                      Envoyer rappels
                    </Button>
                    <Button
                      variant="secondary"
                      icon={Mail}
                      onClick={() => openSendModal('communication')}
                      className="w-full justify-center"
                    >
                      Communication
                    </Button>
                  </ContentGrid>
                </Stack>
              </Stack>
            </TabPanel>

            <TabPanel value="registrations" activeValue={activeTab}>
              <Stack gap={4}>
                <ContentGrid columns={4}>
                  <LabelValue label="Invites" value={<Strong className="text-lg text-amber-600">{registrationStats.invited}</Strong>} />
                  <LabelValue label="Inscrits" value={<Strong className="text-lg text-blue-600">{event?.registrations?.filter(r => r.rsvpStatus === 'registered').length || 0}</Strong>} />
                  <LabelValue label="Confirmes" value={<Strong className="text-lg text-emerald-600">{event?.registrations?.filter(r => r.rsvpStatus === 'confirmed').length || 0}</Strong>} />
                  <LabelValue label="Presents" value={<Strong className="text-lg text-purple-600">{event?.registrations?.filter(r => r.attended).length || 0}</Strong>} />
                </ContentGrid>

                {event?.registrations?.length > 0 ? (
                  <DataTable
                    columns={[
                      { key: 'name', label: 'Nom', render: (_, row) => `${row.firstName} ${row.lastName}` },
                      { key: 'email', label: 'Email', muted: true },
                      { key: 'rsvpStatus', label: 'Statut', render: (status) => <Badge variant={status === 'confirmed' ? 'success' : status === 'registered' ? 'info' : 'warning'}>{status}</Badge> },
                      { key: 'attended', label: 'Present', align: 'center', render: (attended) => attended ? <CheckCircle size={14} className="text-emerald-500 mx-auto" /> : <Caption>-</Caption> },
                    ]}
                    data={event.registrations}
                    pageSize={10}
                  />
                ) : (
                  <Center className="py-8">
                    <Caption>Aucune inscription pour le moment</Caption>
                  </Center>
                )}
              </Stack>
            </TabPanel>

            <TabPanel value="history" activeValue={activeTab}>
              {event?.actionHistory?.length > 0 ? (
                <Stack gap={2}>
                  {event.actionHistory.slice().reverse().map((action, idx) => (
                    <Card key={idx} bordered className="p-3">
                      <Flex justify="between">
                        <Text variant="value">{action.action}</Text>
                        <Caption>{new Date(action.performedAt).toLocaleString('fr-FR')}</Caption>
                      </Flex>
                      {action.performedBy?.name && <Caption>par {action.performedBy.name}</Caption>}
                    </Card>
                  ))}
                </Stack>
              ) : (
                <Center className="py-8">
                  <Caption>Aucune action enregistree</Caption>
                </Center>
              )}
            </TabPanel>
          </>
        )}
      </Stack>
    </Modal>
  );
}

/**
 * Event Create/Edit Modal
 */
function EventModal({ isOpen, data: event, onClose, onSave }) {
  const isEditing = !!event;

  const formatDateForInput = (dateValue) => {
    if (!dateValue) return '';
    const d = new Date(dateValue);
    return d.toISOString().split('T')[0];
  };

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'conference',
    date: '',
    endDate: '',
    startTime: '09:00',
    endTime: '17:00',
    roomId: '',
    location: '',
    capacity: 0,
    audience: { type: 'everyone' },
    registrationSettings: {
      registrationRequired: true,
      requiresApproval: false,
      maxRegistrations: 0,
      registrationDeadline: '',
      allowWaitlist: true,
      confirmationRequired: false,
    },
  });

  const [rooms, setRooms] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [availabilityStatus, setAvailabilityStatus] = useState(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [useManualLocation, setUseManualLocation] = useState(false);

  useEffect(() => {
    if (event) {
      setFormData({
        title: event.name || event.title || '',
        description: event.description || '',
        type: event.type || 'conference',
        date: formatDateForInput(event.startDate || event.date) || '',
        endDate: formatDateForInput(event.endDate) || '',
        startTime: event.startTime || '09:00',
        endTime: event.endTime || '17:00',
        roomId: event.roomId || '',
        location: event.location || event.venue || '',
        capacity: event.capacity || 0,
        audience: event.audience || { type: 'everyone' },
        registrationSettings: event.registrationSettings || {
          registrationRequired: true,
          requiresApproval: false,
          maxRegistrations: 0,
          registrationDeadline: '',
          allowWaitlist: true,
          confirmationRequired: false,
        },
      });
      setUseManualLocation(!!(event.location || event.venue) && !event.roomId);
    }
  }, [event]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [roomsData, promotionsData] = await Promise.all([
          apiService.getRooms(),
          apiService.getPromotions(),
        ]);
        setRooms(roomsData?.filter(r => r.status === 'available') || []);
        setPromotions(promotionsData || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoadingRooms(false);
      }
    };
    fetchData();
  }, []);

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
        setAvailabilityStatus({ available: false, reason: 'Erreur de verification' });
      } finally {
        setCheckingAvailability(false);
      }
    };

    const debounce = setTimeout(checkAvailability, 500);
    return () => clearTimeout(debounce);
  }, [formData.roomId, formData.date, formData.startTime, formData.endTime]);

  useEffect(() => {
    if (formData.roomId) {
      const room = rooms.find(r => r._id === formData.roomId || r.id === formData.roomId);
      setSelectedRoom(room || null);
      if (room) {
        setFormData(prev => ({ ...prev, capacity: room.capacity || 0 }));
      }
    } else {
      setSelectedRoom(null);
    }
  }, [formData.roomId, rooms]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.roomId && (!availabilityStatus || !availabilityStatus.available)) {
      alert('La salle selectionnee n\'est pas disponible pour ce creneau');
      return;
    }

    setSubmitting(true);
    try {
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
        registrationSettings: formData.registrationSettings,
      };

      if (formData.roomId && selectedRoom) {
        eventData.roomId = formData.roomId;
        eventData.location = `${selectedRoom.name} - ${selectedRoom.building}`;
      } else if (formData.location) {
        eventData.location = formData.location;
      }

      await onSave(eventData);
    } catch (error) {
      console.error('Error creating event:', error);
      alert(error.message || 'Erreur lors de la creation de l\'evenement');
    } finally {
      setSubmitting(false);
    }
  };

  const roomsByBuilding = useMemo(() => {
    const grouped = {};
    rooms.forEach(room => {
      const building = room.building || 'Autres';
      if (!grouped[building]) grouped[building] = [];
      grouped[building].push(room);
    });
    return grouped;
  }, [rooms]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Modifier l\'evenement' : 'Nouvel evenement'}
      size="lg"
      footer={
        <ActionBar align="between">
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button
            variant="primary-solid"
            onClick={handleSubmit}
            loading={submitting}
            disabled={formData.roomId && !availabilityStatus?.available}
          >
            {isEditing ? 'Enregistrer' : 'Creer'}
          </Button>
        </ActionBar>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={6}>
          <Stack gap={4}>
            <Inline gap={2}>
              <Info size={14} strokeWidth={1.5} className="text-primary-600" />
              <Title>Informations generales</Title>
            </Inline>

            <FormField label="Titre" required>
              <Input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Nom de l'evenement"
              />
            </FormField>

            <ContentGrid columns={2}>
              <FormField label="Type" required>
                <Select
                  fullWidth
                  required
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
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
                  onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                  placeholder="Nombre de participants"
                />
              </FormField>
            </ContentGrid>

            <FormField label="Description">
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={2}
                placeholder="Description de l'evenement..."
              />
            </FormField>
          </Stack>

          <Divider />

          <Stack gap={4}>
            <Inline gap={2}>
              <Clock size={14} strokeWidth={1.5} className="text-primary-600" />
              <Title>Date et horaires</Title>
            </Inline>

            <ContentGrid columns={3}>
              <FormField label="Date" required>
                <Input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </FormField>
              <FormField label="Debut" required>
                <Input
                  type="time"
                  required
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                />
              </FormField>
              <FormField label="Fin" required>
                <Input
                  type="time"
                  required
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                />
              </FormField>
            </ContentGrid>
          </Stack>

          <Divider />

          <Stack gap={4}>
            <Flex justify="between" align="center">
              <Inline gap={2}>
                <Building2 size={14} strokeWidth={1.5} className="text-primary-600" />
                <Title>Lieu de l'evenement</Title>
              </Inline>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setUseManualLocation(!useManualLocation);
                  if (!useManualLocation) {
                    setFormData({ ...formData, roomId: '' });
                    setSelectedRoom(null);
                  }
                }}
              >
                {useManualLocation ? 'Selectionner une salle' : 'Saisir manuellement'}
              </Button>
            </Flex>

            {!useManualLocation ? (
              <Stack gap={4}>
                <FormField label="Salle">
                  {loadingRooms ? (
                    <Inline gap={2} className="py-3">
                      <LoadingSpinner size="sm" />
                      <Description>Chargement des salles...</Description>
                    </Inline>
                  ) : rooms.length === 0 ? (
                    <Card className="p-4">
                      <Inline gap={3} align="start">
                        <AlertCircle size={14} strokeWidth={1.5} className="text-amber-600 flex-shrink-0 mt-0.5" />
                        <Stack gap={2}>
                          <Title className="text-amber-800">Aucune salle disponible</Title>
                          <Description className="text-amber-700">
                            Creez des salles dans le module "Reservation Salles" ou utilisez la saisie manuelle.
                          </Description>
                        </Stack>
                      </Inline>
                    </Card>
                  ) : (
                    <Select
                      fullWidth
                      value={formData.roomId}
                      onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
                    >
                      <option value="">Selectionner une salle</option>
                      {Object.entries(roomsByBuilding).map(([building, buildingRooms]) => (
                        <optgroup key={building} label={building}>
                          {buildingRooms.map(room => (
                            <option key={room._id || room.id} value={room._id || room.id}>
                              {room.name} ({room.code}) - {room.capacity} places
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </Select>
                  )}
                </FormField>

                {formData.roomId && formData.date && formData.startTime && formData.endTime && (
                  <Card className="p-3">
                    {checkingAvailability ? (
                      <Inline gap={2}>
                        <LoadingSpinner size="sm" />
                        <Description>Verification de la disponibilite...</Description>
                      </Inline>
                    ) : availabilityStatus?.available ? (
                      <Inline gap={2}>
                        <CheckCircle size={14} strokeWidth={1.5} className="text-emerald-600" />
                        <Text variant="value" color="success">Salle disponible pour ce creneau</Text>
                      </Inline>
                    ) : (
                      <Inline gap={2}>
                        <XCircle size={14} strokeWidth={1.5} className="text-red-600" />
                        <Text variant="value" color="error">Salle non disponible</Text>
                      </Inline>
                    )}
                  </Card>
                )}
              </Stack>
            ) : (
              <FormField label="Lieu" required>
                <Input
                  type="text"
                  required={useManualLocation}
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Ex: Auditorium externe, Salle partenaire..."
                />
              </FormField>
            )}
          </Stack>

          <Divider />

          <Stack gap={4}>
            <Inline gap={2}>
              <Target size={14} strokeWidth={1.5} className="text-primary-600" />
              <Title>Audience ciblee</Title>
            </Inline>
            <AudienceSelector
              audience={formData.audience}
              promotions={promotions}
              onChange={(audience) => setFormData({ ...formData, audience })}
            />
          </Stack>

          <Divider />

          <Stack gap={4}>
            <Inline gap={2}>
              <UserPlus size={14} strokeWidth={1.5} className="text-primary-600" />
              <Title>Parametres d'inscription</Title>
            </Inline>

            <Checkbox
              label="Inscription requise"
              checked={formData.registrationSettings.registrationRequired}
              onChange={(e) => setFormData({
                ...formData,
                registrationSettings: {
                  ...formData.registrationSettings,
                  registrationRequired: e.target.checked,
                },
              })}
            />

            {formData.registrationSettings.registrationRequired && (
              <Stack gap={3} className="pl-4 border-l-2 border-gray-200">
                <ContentGrid columns={2}>
                  <FormField label="Limite d'inscriptions">
                    <Input
                      type="number"
                      min="0"
                      value={formData.registrationSettings.maxRegistrations || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        registrationSettings: {
                          ...formData.registrationSettings,
                          maxRegistrations: parseInt(e.target.value) || 0,
                        },
                      })}
                      placeholder="0 = illimite"
                    />
                  </FormField>
                  <FormField label="Date limite">
                    <Input
                      type="date"
                      value={formData.registrationSettings.registrationDeadline || ''}
                      onChange={(e) => setFormData({
                        ...formData,
                        registrationSettings: {
                          ...formData.registrationSettings,
                          registrationDeadline: e.target.value,
                        },
                      })}
                    />
                  </FormField>
                </ContentGrid>

                <Checkbox
                  label="Approbation requise"
                  checked={formData.registrationSettings.requiresApproval}
                  onChange={(e) => setFormData({
                    ...formData,
                    registrationSettings: {
                      ...formData.registrationSettings,
                      requiresApproval: e.target.checked,
                    },
                  })}
                />

                <Checkbox
                  label="Confirmation requise"
                  checked={formData.registrationSettings.confirmationRequired}
                  onChange={(e) => setFormData({
                    ...formData,
                    registrationSettings: {
                      ...formData.registrationSettings,
                      confirmationRequired: e.target.checked,
                    },
                  })}
                />

                <Checkbox
                  label="Liste d'attente"
                  checked={formData.registrationSettings.allowWaitlist}
                  onChange={(e) => setFormData({
                    ...formData,
                    registrationSettings: {
                      ...formData.registrationSettings,
                      allowWaitlist: e.target.checked,
                    },
                  })}
                />
              </Stack>
            )}
          </Stack>
        </Stack>
      </form>
    </Modal>
  );
}

/**
 * EventsDataset - Events page using the generic Dataset component
 */
export default function EventsDataset() {
  return (
    <Dataset
      configId="events"
      modals={{
        EventModal,
        EventDetailModal,
      }}
    />
  );
}
