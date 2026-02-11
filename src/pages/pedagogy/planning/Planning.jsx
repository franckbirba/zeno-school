import React, { useState, useMemo, useEffect } from 'react';
import {
  Calendar as CalendarIcon, Clock, MapPin, Users, Monitor, Plus, ChevronLeft, ChevronRight,
  Download, Edit2, Trash2, Copy, Move, AlertCircle, CheckCircle,
  Video, School, FileText, Award, Play, X, MoreVertical, ArrowRight, UserCheck, XCircle
} from 'lucide-react';
import {
  Page,
  PageHeader,
  FilterBar,
  FilterSelect,
  TabList,
  TabItem,
  StatCard,
  StatsGrid,
  LoadingSpinner,
  Modal,
  ModalFooter,
  Card,
  CardContent,
  Grid,
  Flex,
  Stack,
  Inline,
  Divider,
  ContentGrid,
  LabelValue,
  InfoRow,
  ActionBar,
  Title,
  Muted,
  Button,
  IconButton,
  FormField,
  Input,
  Select,
  Textarea,
  Badge,
  EmptyState,
  Alert,
  Center,
  Calendar,
  CalendarHeader,
  CalendarDay,
  CalendarEvent,
  WeekView,
  Text,
  Heading,
  Caption,
  Small,
  Strong,
  EntityLink
} from '../../../components/ui';
import { useAdmissionsStore } from '../../../store/admissionsStore';
import apiService from '../../../services/apiService';

const EVENT_TYPES = {
  kickoff: { label: 'Kickoff', color: 'bg-purple-500', icon: Play },
  bootcamp: { label: 'Bootcamp', color: 'bg-orange-500', icon: School },
  course: { label: 'Cours', color: 'bg-blue-500', icon: FileText },
  tp: { label: 'TP', color: 'bg-green-500', icon: Monitor },
  defense: { label: 'Soutenance', color: 'bg-red-500', icon: Award },
  exam: { label: 'Examen', color: 'bg-yellow-500', icon: FileText },
  meeting: { label: 'Reunion', color: 'bg-indigo-500', icon: Users },
  period: { label: 'Periode', color: 'bg-cyan-500', icon: CalendarIcon },
  online: { label: 'En ligne', color: 'bg-teal-500', icon: Video },
  recruitment: { label: 'Recrutement', color: 'bg-pink-500', icon: UserCheck },
  masterclass: { label: 'Masterclass', color: 'bg-violet-600', icon: Users },
  intervention: { label: 'Intervention', color: 'bg-fuchsia-500', icon: Users },
  admission_campaign: { label: 'Campagne admission', color: 'bg-rose-500', icon: UserCheck },
  admission_interview: { label: 'Entretien admission', color: 'bg-amber-500', icon: Users },
  other: { label: 'Autre', color: 'bg-gray-500', icon: CalendarIcon },
};

const DELIVERY_MODES = {
  onsite: { label: 'Presentiel', icon: School, color: 'text-blue-600' },
  online: { label: 'En ligne', icon: Video, color: 'text-green-600' },
  hybrid: { label: 'Hybride', icon: Monitor, color: 'text-purple-600' },
};

const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00'
];

// Compact event card for week view
function CompactEventCard({ event, rooms, onClick }) {
  const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;
  const room = event.roomId ? rooms.find(r => r.id === event.roomId) : null;

  return (
    <Card
      hover
      onClick={() => onClick && onClick(event)}
      className={`${eventType.color} rounded-lg p-2 mb-1 text-white text-xs`}
    >
      <Stack gap={1}>
        <Title className="text-white text-xs">{event.startTime}</Title>
        <Muted className="text-white/90 truncate">{event.title}</Muted>
        {room && (
          <Inline gap={1} className="opacity-75">
            <MapPin size={14} strokeWidth={1.5} />
            <Muted className="text-white truncate text-[10px]">{room.name}</Muted>
          </Inline>
        )}
      </Stack>
    </Card>
  );
}

// Detailed event card for day/detail view
function DetailedEventCard({ event, rooms, onEdit, onDelete, onDuplicate, onClick }) {
  const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;
  const EventIcon = eventType.icon;
  const deliveryMode = DELIVERY_MODES[event.deliveryMode] || DELIVERY_MODES.onsite;
  const DeliveryIcon = deliveryMode.icon;
  const room = event.roomId ? rooms.find(r => r.id === event.roomId) : null;

  const startTime = event.startTime || '00:00';
  const endTime = event.endTime || '00:00';
  const duration = event.duration || 0;

  return (
    <Card
      bordered
      hover
      onClick={() => onClick && onClick(event)}
      className="group"
    >
      <CardContent>
        <Flex justify="between" align="start" className="mb-4">
          <Inline gap={3}>
            <Center className={`w-9 h-9 ${eventType.color} rounded-lg flex-shrink-0`}>
              <EventIcon size={14} strokeWidth={1.5} className="text-white" />
            </Center>
            <Stack gap={0}>
              <Title>{event.title}</Title>
              <Muted>{event.moduleCode}</Muted>
            </Stack>
          </Inline>
          {!event.isAdmission && (
            <Inline gap={1} className="opacity-0 group-hover:opacity-100 transition-opacity">
              <IconButton
                icon={Edit2}
                variant="primary"
                size="sm"
                onClick={(e) => { e.stopPropagation(); onEdit(event); }}
                title="Modifier"
              />
              <IconButton
                icon={Copy}
                variant="primary"
                size="sm"
                onClick={(e) => { e.stopPropagation(); onDuplicate(event); }}
                title="Dupliquer"
              />
              <IconButton
                icon={Trash2}
                variant="danger"
                size="sm"
                onClick={(e) => { e.stopPropagation(); onDelete(event._id || event.id); }}
                title="Supprimer"
              />
            </Inline>
          )}
          {event.isAdmission && (
            <Badge variant="default">Depuis le module Admissions</Badge>
          )}
        </Flex>

        <Stack gap={2}>
          <InfoRow icon={Clock}>{startTime} - {endTime} ({duration}h)</InfoRow>
          <InfoRow icon={DeliveryIcon} className={deliveryMode.color}>{deliveryMode.label}</InfoRow>
          {room && (
            <InfoRow icon={MapPin}>
              <EntityLink type="room" entity={room} variant="subtle" /> (Cap: {room.capacity})
            </InfoRow>
          )}
          {event.instructor && (
            <InfoRow icon={Users}>{event.instructor}</InfoRow>
          )}
        </Stack>

        {event.status && (
          <>
            <Divider className="my-4" />
            <Badge
              variant={
                event.status === 'confirmed' ? 'success' :
                event.status === 'tentative' ? 'warning' : 'default'
              }
            >
              {event.status === 'confirmed' ? 'Confirme' :
               event.status === 'tentative' ? 'Provisoire' : 'Brouillon'}
            </Badge>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function EventModal({ event, onClose, onSave, modules, rooms, promotions, pedagogicalTeam, students }) {
  const [formData, setFormData] = useState(() => {
    const defaultData = {
      title: '',
      type: 'course',
      moduleId: '',
      moduleCode: '',
      promotionId: '',
      date: new Date().toISOString().split('T')[0],
      startTime: '09:00',
      endTime: '12:00',
      duration: 3,
      deliveryMode: 'onsite',
      roomId: '',
      pedagogoIds: [],
      instructor: '',
      capacity: 0,
      description: '',
      status: 'draft',
      defenseSlots: [],
      autoGenerateSlots: false,
    };

    if (!event) return defaultData;

    const pedagogoIds = event.pedagogoIds || [];
    if (pedagogoIds.length === 0 && event.instructorId) {
      pedagogoIds.push(event.instructorId);
    }

    return { ...defaultData, ...event, pedagogoIds };
  });

  const [selectedPedagoToAdd, setSelectedPedagoToAdd] = useState('');

  const selectedModule = modules.find(m => m.id === formData.moduleId);
  const selectedPromotion = promotions.find(p => p.id === formData.promotionId);
  const promoStudents = students.filter(s => s.promotionId === formData.promotionId);

  const handleModuleChange = (moduleId) => {
    const module = modules.find(m => m.id === moduleId);
    const assignedPedagos = module
      ? pedagogicalTeam.filter(p => p.moduleIds?.includes(module.id))
      : [];

    setFormData({
      ...formData,
      moduleId,
      moduleCode: module?.code || '',
      pedagogoIds: assignedPedagos.map(p => p.id),
      title: formData.title || module?.name || '',
    });
  };

  const calculateDuration = (start, end) => {
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    return ((endMinutes - startMinutes) / 60).toFixed(1);
  };

  const handleTimeChange = (field, value) => {
    const newData = { ...formData, [field]: value };
    if (field === 'startTime' || field === 'endTime') {
      newData.duration = calculateDuration(newData.startTime, newData.endTime);
    }
    setFormData(newData);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const selectedPedagos = pedagogicalTeam.filter(p => formData.pedagogoIds.includes(p.id));
    const instructor = selectedPedagos.map(p => `${p.firstName} ${p.lastName}`).join(' & ');
    onSave({ ...formData, instructor });
  };

  const addPedago = (pedagoId) => {
    if (!pedagoId || formData.pedagogoIds.includes(pedagoId)) return;
    setFormData({ ...formData, pedagogoIds: [...formData.pedagogoIds, pedagoId] });
    setSelectedPedagoToAdd('');
  };

  const removePedago = (pedagoId) => {
    setFormData({
      ...formData,
      pedagogoIds: formData.pedagogoIds.filter(id => id !== pedagoId),
    });
  };

  const generateDefenseSlots = () => {
    const eventPedagos = pedagogicalTeam.filter(p => formData.pedagogoIds.includes(p.id));
    if (!formData.promotionId || eventPedagos.length === 0) return;

    const studentsCount = promoStudents.length;
    if (studentsCount === 0) return;

    const defensePhase = selectedModule?.phases?.find(p => p.type === 'defense' || p.type === 'exam');
    const slotDuration = defensePhase?.defenseSlotDuration || 30;
    const workMode = defensePhase?.workMode || 'individual';
    const groupSizeMin = defensePhase?.groupSizeMin || 1;
    const groupSizeMax = defensePhase?.groupSizeMax || 1;

    let totalSlotsNeeded;
    if (workMode === 'individual') {
      totalSlotsNeeded = studentsCount;
    } else if (workMode === 'pair') {
      totalSlotsNeeded = Math.ceil(studentsCount / 2);
    } else {
      const avgGroupSize = Math.ceil((groupSizeMin + groupSizeMax) / 2);
      totalSlotsNeeded = Math.ceil(studentsCount / avgGroupSize);
    }

    const slotsPerPedago = Math.ceil(totalSlotsNeeded / eventPedagos.length);
    const generatedSlots = [];
    let slotIndex = 0;

    eventPedagos.forEach((pedago, pedagoIndex) => {
      const pedagoSlots = pedagoIndex === eventPedagos.length - 1
        ? totalSlotsNeeded - slotIndex
        : Math.min(slotsPerPedago, totalSlotsNeeded - slotIndex);

      let currentTime = new Date(`2000-01-01T${formData.startTime}`);

      for (let i = 0; i < pedagoSlots; i++) {
        const startTime = currentTime.toTimeString().substring(0, 5);
        currentTime.setMinutes(currentTime.getMinutes() + slotDuration);
        const endTime = currentTime.toTimeString().substring(0, 5);

        generatedSlots.push({
          id: `slot-${Date.now()}-${slotIndex}`,
          startTime,
          endTime,
          capacity: 1,
          studentId: null,
          available: true,
          assignedPedago: `${pedago.firstName} ${pedago.lastName}`,
          pedagoId: pedago.id,
        });
        slotIndex++;
      }
    });

    setFormData({ ...formData, defenseSlots: generatedSlots, autoGenerateSlots: true });
  };

  const addDefenseSlot = () => {
    const firstPedago = formData.pedagogoIds.length > 0
      ? pedagogicalTeam.find(p => p.id === formData.pedagogoIds[0])
      : null;

    setFormData({
      ...formData,
      defenseSlots: [
        ...(formData.defenseSlots || []),
        {
          id: `slot-${Date.now()}`,
          startTime: '09:00',
          endTime: '09:30',
          capacity: 1,
          studentId: null,
          available: true,
          assignedPedago: firstPedago ? `${firstPedago.firstName} ${firstPedago.lastName}` : '',
          pedagoId: firstPedago?.id || '',
        }
      ]
    });
  };

  const removeDefenseSlot = (slotId) => {
    setFormData({
      ...formData,
      defenseSlots: formData.defenseSlots.filter(s => s.id !== slotId)
    });
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={event ? "Modifier l'evenement" : 'Nouvel evenement'}
      size="lg"
      footer={
        <ModalFooter>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary-solid" onClick={handleSubmit}>
            {event ? 'Enregistrer' : "Creer l'evenement"}
          </Button>
        </ModalFooter>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={5}>
          {/* Type & Module */}
          <ContentGrid columns={2}>
            <FormField label="Type d'evenement" required>
              <Select
                fullWidth
                required
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
              >
                {Object.entries(EVENT_TYPES).map(([key, val]) => (
                  <option key={key} value={key}>{val.label}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Module" required>
              <Select
                fullWidth
                required
                value={formData.moduleId}
                onChange={(e) => handleModuleChange(e.target.value)}
              >
                <option value="">Selectionner un module</option>
                {modules.map(m => (
                  <option key={m.id} value={m.id}>{m.code} - {m.name}</option>
                ))}
              </Select>
            </FormField>
          </ContentGrid>

          {/* Title & Promotion */}
          <ContentGrid columns={2}>
            <FormField label="Titre" required>
              <Input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="Ex: Introduction au C"
              />
            </FormField>
            <FormField label="Promotion" required>
              <Select
                fullWidth
                required
                value={formData.promotionId}
                onChange={(e) => setFormData({...formData, promotionId: e.target.value})}
              >
                <option value="">Selectionner une promotion</option>
                {promotions.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </Select>
            </FormField>
          </ContentGrid>

          {/* Date & Time */}
          <Grid columns={4} gap={4}>
            <FormField label="Date" required className="col-span-2">
              <Input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
              />
            </FormField>
            <FormField label="Debut" required>
              <Select
                fullWidth
                required
                value={formData.startTime}
                onChange={(e) => handleTimeChange('startTime', e.target.value)}
              >
                {TIME_SLOTS.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Fin" required>
              <Select
                fullWidth
                required
                value={formData.endTime}
                onChange={(e) => handleTimeChange('endTime', e.target.value)}
              >
                {TIME_SLOTS.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </Select>
            </FormField>
          </Grid>

          {/* Delivery Mode & Room */}
          <ContentGrid columns={2}>
            <FormField label="Mode de livraison" required>
              <Select
                fullWidth
                required
                value={formData.deliveryMode}
                onChange={(e) => setFormData({...formData, deliveryMode: e.target.value})}
              >
                {Object.entries(DELIVERY_MODES).map(([key, val]) => (
                  <option key={key} value={key}>{val.label}</option>
                ))}
              </Select>
            </FormField>
            {formData.deliveryMode !== 'online' && (
              <FormField label="Salle">
                <Select
                  fullWidth
                  value={formData.roomId}
                  onChange={(e) => {
                    const room = rooms.find(r => r.id === e.target.value);
                    setFormData({ ...formData, roomId: e.target.value, capacity: room?.capacity || 0 });
                  }}
                >
                  <option value="">Aucune salle</option>
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>{r.name} (Cap: {r.capacity})</option>
                  ))}
                </Select>
              </FormField>
            )}
          </ContentGrid>

          {/* Intervenants */}
          <FormField label="Intervenants">
            {formData.pedagogoIds.length > 0 && (
              <Inline gap={2} wrap className="mb-3">
                {formData.pedagogoIds.map(pedagoId => {
                  const pedago = pedagogicalTeam.find(p => p.id === pedagoId);
                  if (!pedago) return null;
                  return (
                    <Badge key={pedagoId} variant="info" className="px-2 py-1">
                      <Inline gap={1}>
                        <Users size={14} strokeWidth={1.5} />
                        <Text variant="small">{pedago.firstName} {pedago.lastName}</Text>
                        <IconButton
                          icon={XCircle}
                          size="sm"
                          variant="ghost"
                          onClick={() => removePedago(pedagoId)}
                        />
                      </Inline>
                    </Badge>
                  );
                })}
              </Inline>
            )}
            <Inline gap={2}>
              <Select
                className="flex-1"
                value={selectedPedagoToAdd}
                onChange={(e) => setSelectedPedagoToAdd(e.target.value)}
              >
                <option value="">Ajouter un intervenant...</option>
                {pedagogicalTeam
                  .filter(p => !formData.pedagogoIds.includes(p.id))
                  .map(p => (
                    <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.role})</option>
                  ))}
              </Select>
              <Button
                variant="secondary"
                icon={Plus}
                onClick={() => addPedago(selectedPedagoToAdd)}
                disabled={!selectedPedagoToAdd}
              />
            </Inline>
          </FormField>

          {/* Defense Slots */}
          {formData.type === 'defense' && (
            <Card className="p-5">
              <Flex justify="between" align="start" className="mb-4">
                <Stack gap={1}>
                  <Title>Creneaux de soutenance</Title>
                  {formData.promotionId && (
                    <Muted>
                      {promoStudents.length} etudiant(s) - {formData.pedagogoIds.length} intervenant(s) selectionne(s)
                      {selectedModule?.phases?.find(p => p.type === 'defense' || p.type === 'exam') && (
                        <> - {selectedModule.phases.find(p => p.type === 'defense' || p.type === 'exam').defenseSlotDuration || 30}min/creneau</>
                      )}
                    </Muted>
                  )}
                </Stack>
                <Inline gap={2}>
                  <Button
                    variant="secondary"
                    icon={CheckCircle}
                    onClick={generateDefenseSlots}
                    disabled={!formData.promotionId || formData.pedagogoIds.length === 0}
                  >
                    Generer auto
                  </Button>
                  <Button variant="secondary" icon={Plus} onClick={addDefenseSlot}>
                    Ajouter
                  </Button>
                </Inline>
              </Flex>

              {formData.pedagogoIds.length === 0 && (
                <Alert variant="warning" className="mb-4">
                  Aucun intervenant selectionne. Ajoutez des intervenants ci-dessus pour la generation automatique des creneaux.
                </Alert>
              )}

              <Stack gap={2} className="max-h-64 overflow-y-auto">
                {(formData.defenseSlots || []).map((slot, idx) => (
                  <Card key={slot.id} bordered className="p-3">
                    <Inline gap={2}>
                      <Muted className="w-8">{idx + 1}.</Muted>
                      <Select
                        value={slot.startTime}
                        onChange={(e) => {
                          const newSlots = [...formData.defenseSlots];
                          newSlots[idx].startTime = e.target.value;
                          setFormData({...formData, defenseSlots: newSlots});
                        }}
                        className="px-2 py-1.5 text-sm"
                      >
                        {TIME_SLOTS.map(time => (
                          <option key={time} value={time}>{time}</option>
                        ))}
                      </Select>
                      <Muted>-</Muted>
                      <Select
                        value={slot.endTime}
                        onChange={(e) => {
                          const newSlots = [...formData.defenseSlots];
                          newSlots[idx].endTime = e.target.value;
                          setFormData({...formData, defenseSlots: newSlots});
                        }}
                        className="px-2 py-1.5 text-sm"
                      >
                        {TIME_SLOTS.map(time => (
                          <option key={time} value={time}>{time}</option>
                        ))}
                      </Select>
                      {slot.assignedPedago && (
                        <Badge variant="info">{slot.assignedPedago}</Badge>
                      )}
                      <IconButton
                        icon={Trash2}
                        variant="danger"
                        size="sm"
                        onClick={() => removeDefenseSlot(slot.id)}
                        className="ml-auto"
                      />
                    </Inline>
                  </Card>
                ))}
                {formData.defenseSlots?.length === 0 && (
                  <Center className="py-6">
                    <Muted>Aucun creneau. Utilisez "Generer auto" ou "Ajouter" pour creer des creneaux.</Muted>
                  </Center>
                )}
              </Stack>
            </Card>
          )}

          {/* Description */}
          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={3}
              placeholder="Notes et details supplementaires..."
            />
          </FormField>

          {/* Status */}
          <FormField label="Statut">
            <Select
              fullWidth
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value})}
            >
              <option value="draft">Brouillon</option>
              <option value="tentative">Provisoire</option>
              <option value="confirmed">Confirme</option>
            </Select>
          </FormField>
        </Stack>
      </form>
    </Modal>
  );
}

function BulkShiftModal({ onClose, onShift }) {
  const [shiftDays, setShiftDays] = useState(1);
  const [shiftType, setShiftType] = useState('forward');

  const handleShift = () => {
    const days = shiftType === 'forward' ? shiftDays : -shiftDays;
    onShift(days);
    onClose();
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Decaler le planning"
      subtitle="Tous les evenements seront deplaces"
      size="sm"
      footer={
        <ModalFooter>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary-solid" onClick={handleShift}>Decaler le planning</Button>
        </ModalFooter>
      }
    >
      <Stack gap={4}>
        <FormField label="Direction">
          <Grid columns={2} gap={3}>
            <Card
              bordered
              hover
              onClick={() => setShiftType('forward')}
              className={`p-3 text-center ${shiftType === 'forward' ? 'border-primary-200' : ''}`}
            >
              <ArrowRight className="mx-auto mb-1" size={14} strokeWidth={1.5} />
              <Title>Avancer</Title>
            </Card>
            <Card
              bordered
              hover
              onClick={() => setShiftType('backward')}
              className={`p-3 text-center ${shiftType === 'backward' ? 'border-primary-200' : ''}`}
            >
              <ChevronLeft className="mx-auto mb-1" size={14} strokeWidth={1.5} />
              <Title>Reculer</Title>
            </Card>
          </Grid>
        </FormField>

        <FormField label="Nombre de jours">
          <Input
            type="number"
            min="1"
            max="365"
            value={shiftDays}
            onChange={(e) => setShiftDays(parseInt(e.target.value))}
          />
        </FormField>

        <Alert variant="warning">
          Cette action deplacera tous les evenements de {shiftDays} jour(s) {shiftType === 'forward' ? 'en avant' : 'en arriere'}.
        </Alert>
      </Stack>
    </Modal>
  );
}

function EventDetailModal({ event, rooms, onClose, onEdit, onDuplicate, onDelete }) {
  if (!event) return null;

  const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;
  const EventIcon = eventType.icon;
  const room = event.roomId ? rooms.find(r => r.id === event.roomId) : null;

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={event.title}
      size="lg"
      footer={
        <ModalFooter className="justify-between">
          <Button variant="primary" icon={Copy} onClick={() => onDuplicate(event)}>Dupliquer</Button>
          <Button
            variant="danger"
            icon={Trash2}
            onClick={() => {
              if (confirm('Etes-vous sur de vouloir supprimer cet evenement ?')) {
                onDelete(event._id || event.id);
                onClose();
              }
            }}
          >
            Supprimer
          </Button>
        </ModalFooter>
      }
    >
      <Stack gap={4}>
        <Inline gap={3}>
          <Center className={`w-10 h-10 ${eventType.color} rounded-lg`}>
            <EventIcon size={14} strokeWidth={1.5} className="text-white" />
          </Center>
          <LabelValue label="Type" value={eventType.label} />
        </Inline>

        <ContentGrid columns={2}>
          <LabelValue
            label="Date"
            value={new Date(event.date).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          />
          <LabelValue
            label="Horaires"
            value={`${event.startTime} - ${event.endTime} (${event.duration}h)`}
          />
        </ContentGrid>

        {room && (
          <Stack gap={1}>
            <Muted>Salle</Muted>
            <InfoRow icon={MapPin}>{room.name} (Capacite: {room.capacity})</InfoRow>
          </Stack>
        )}

        {event.instructor && (
          <Stack gap={1}>
            <Muted>Intervenant(s)</Muted>
            <InfoRow icon={Users}>{event.instructor}</InfoRow>
          </Stack>
        )}

        {event.moduleCode && (
          <LabelValue label="Module" value={event.moduleCode} />
        )}

        {event.deliveryMode && (
          <LabelValue
            label="Mode de livraison"
            value={DELIVERY_MODES[event.deliveryMode]?.label || event.deliveryMode}
          />
        )}

        {event.description && (
          <LabelValue label="Description" value={event.description} />
        )}

        {event.status && (
          <Stack gap={1}>
            <Muted>Statut</Muted>
            <Badge
              variant={
                event.status === 'confirmed' ? 'success' :
                event.status === 'tentative' ? 'warning' : 'default'
              }
            >
              {event.status === 'confirmed' ? 'Confirme' :
               event.status === 'tentative' ? 'Provisoire' : 'Brouillon'}
            </Badge>
          </Stack>
        )}
      </Stack>
    </Modal>
  );
}

export default function Planning() {
  const { campaigns, interviews, candidates: admissionCandidates } = useAdmissionsStore();

  const [planningEvents, setPlanningEvents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [modules, setModules] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [students, setStudents] = useState([]);
  const [pedagogicalTeam, setPedagogicalTeam] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchReferenceData = async () => {
    try {
      const [roomsData, modulesData, promotionsData, studentsData, usersData] = await Promise.all([
        apiService.getRooms(),
        apiService.getModules(),
        apiService.getPromotions(),
        apiService.getStudents(),
        apiService.getUsers(),
      ]);

      setRooms((roomsData || []).map(room => ({ ...room, id: room._id })));
      setModules((modulesData || []).map(m => ({ ...m, id: m._id })));
      setPromotions((promotionsData || []).map(p => ({ ...p, id: p._id })));
      setStudents((studentsData.students || studentsData || []).map(s => ({ ...s, id: s._id })));

      const pedagogues = (usersData.users || usersData || [])
        .filter(u => ['pedagogy', 'teacher', 'director', 'staff'].includes(u.role))
        .map(u => ({ ...u, id: u._id }));
      setPedagogicalTeam(pedagogues);
    } catch (error) {
      console.error('Erreur lors du chargement des donnees:', error);
    }
  };

  const normalizeEvent = (e) => ({
    ...e,
    date: e.date ? new Date(e.date).toISOString().split('T')[0] : e.date,
    roomId: e.roomId?._id || e.roomId || '',
    roomName: e.roomId?.name || e.roomName || '',
    moduleId: e.moduleId?._id || e.moduleId || '',
    moduleCode: e.moduleId?.code || e.moduleCode || '',
    moduleName: e.moduleId?.name || e.moduleName || '',
    promotionId: e.promotionId?._id || e.promotionId || '',
    promotionName: e.promotionId?.name || e.promotionName || '',
    pedagogoIds: (e.pedagogoIds || []).map(p => p?._id || p),
    instructor: e.instructor || (e.pedagogoIds || [])
      .filter(p => p?.firstName)
      .map(p => `${p.firstName} ${p.lastName}`)
      .join(' & ') || '',
  });

  const fetchPlanningEvents = async (params = {}) => {
    try {
      setIsLoading(true);
      const response = await apiService.getPlanningEvents(params);
      const events = (response.events || []).map(normalizeEvent);
      setPlanningEvents(events);
    } catch (error) {
      console.error('Erreur lors du chargement des evenements:', error);
      setPlanningEvents([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const initializeData = async () => {
      await fetchReferenceData();
      await fetchPlanningEvents();
    };
    initializeData();
  }, []);

  const [selectedPromo, setSelectedPromo] = useState('all');
  const [selectedWeek, setSelectedWeek] = useState(() => {
    const now = new Date();
    const firstDay = new Date(now.setDate(now.getDate() - now.getDay() + 1));
    return firstDay.toISOString().split('T')[0];
  });
  const [viewMode, setViewMode] = useState('week');
  const [selectedDay, setSelectedDay] = useState(new Date().toISOString().split('T')[0]);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [showEventModal, setShowEventModal] = useState(false);
  const [showBulkShiftModal, setShowBulkShiftModal] = useState(false);
  const [editEvent, setEditEvent] = useState(null);
  const [selectedEventDetail, setSelectedEventDetail] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [draggedEvent, setDraggedEvent] = useState(null);
  const [dragOverDate, setDragOverDate] = useState(null);

  const getWeekDates = (startDate) => {
    const dates = [];
    const start = new Date(startDate);
    for (let i = 0; i < 5; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const weekDates = getWeekDates(selectedWeek);

  const admissionEvents = useMemo(() => {
    const events = [];

    campaigns.forEach(campaign => {
      if (campaign.startDate && campaign.endDate) {
        events.push({
          id: `campaign-${campaign.id}`,
          type: 'admission_campaign',
          title: campaign.name,
          date: campaign.startDate,
          startTime: '09:00',
          endTime: '18:00',
          promotionId: campaign.promotionId,
          moduleCode: 'ADMISSION',
          instructor: 'Service Admissions',
          description: `Campagne d'admission${campaign.budget ? ` - Budget: ${campaign.budget.toLocaleString()} FCFA` : ''}`,
          isAdmission: true,
          admissionCampaignId: campaign.id,
        });
      }
    });

    interviews.forEach(interview => {
      if (interview.dateTime) {
        const datetime = new Date(interview.dateTime);
        const date = datetime.toISOString().split('T')[0];
        const startTime = datetime.toTimeString().substring(0, 5);
        const endDateTime = new Date(datetime.getTime() + 60 * 60 * 1000);
        const endTime = endDateTime.toTimeString().substring(0, 5);

        const candidate = admissionCandidates.find(c => c.id === interview.candidateId);
        const candidateName = candidate ? `${candidate.firstName} ${candidate.lastName}` : 'Candidat';

        events.push({
          id: `interview-${interview.id}`,
          type: 'admission_interview',
          title: `Entretien - ${candidateName}`,
          date,
          startTime,
          endTime,
          promotionId: null,
          moduleCode: 'ADMISSION',
          instructor: interview.interviewer,
          description: `Entretien d'admission (${interview.interviewType || 'non specifie'})`,
          isAdmission: true,
          admissionInterviewId: interview.id,
        });
      }
    });

    return events;
  }, [campaigns, interviews, admissionCandidates]);

  const allEvents = useMemo(() => {
    return [...planningEvents, ...admissionEvents];
  }, [planningEvents, admissionEvents]);

  const baseFilteredEvents = useMemo(() => {
    return allEvents.filter(e => {
      const matchPromo = selectedPromo === 'all' || e.promotionId === selectedPromo;
      const matchType = filterType === 'all' || e.type === filterType;
      return matchPromo && matchType;
    });
  }, [allEvents, selectedPromo, filterType]);

  const filteredEvents = useMemo(() => {
    if (viewMode === 'week') {
      return baseFilteredEvents.filter(e => {
        const eventDate = new Date(e.date);
        const weekStart = new Date(selectedWeek);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 4);
        return eventDate >= weekStart && eventDate <= weekEnd;
      });
    }
    return baseFilteredEvents;
  }, [baseFilteredEvents, selectedWeek, viewMode]);

  const eventsByDate = useMemo(() => {
    const grouped = {};
    const eventsToGroup = viewMode === 'month' ? baseFilteredEvents : filteredEvents;

    eventsToGroup.forEach(event => {
      if (!grouped[event.date]) {
        grouped[event.date] = [];
      }
      grouped[event.date].push(event);
    });

    Object.keys(grouped).forEach(date => {
      grouped[date].sort((a, b) => a.startTime.localeCompare(b.startTime));
    });

    return grouped;
  }, [baseFilteredEvents, filteredEvents, viewMode]);

  const handleSaveEvent = async (eventData) => {
    try {
      setIsSaving(true);
      if (editEvent && editEvent._id) {
        const updatedEvent = await apiService.updatePlanningEvent(editEvent._id, eventData);
        setPlanningEvents(prev =>
          prev.map(e => e._id === editEvent._id ? normalizeEvent(updatedEvent) : e)
        );
      } else {
        const newEvent = await apiService.createPlanningEvent(eventData);
        setPlanningEvents(prev => [...prev, normalizeEvent(newEvent)]);
      }
      setShowEventModal(false);
      setEditEvent(null);
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement:', error);
      alert('Erreur lors de l\'enregistrement de l\'evenement');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteEvent = async (id) => {
    if (typeof id === 'string' && (id.startsWith('campaign-') || id.startsWith('interview-'))) {
      alert('Les evenements d\'admission ne peuvent pas etre supprimes depuis cette page.');
      return;
    }

    if (confirm('Etes-vous sur de vouloir supprimer cet evenement ?')) {
      try {
        await apiService.deletePlanningEvent(id);
        setPlanningEvents(prev => prev.filter(e => e._id !== id));
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        alert('Erreur lors de la suppression de l\'evenement');
      }
    }
  };

  const handleDuplicateEvent = async (event) => {
    if (event.isAdmission) {
      setEditEvent({ ...event, _id: null, id: null, date: event.date, isAdmission: false });
      setShowEventModal(true);
      return;
    }

    try {
      const duplicatedEvent = await apiService.duplicatePlanningEvent(event._id, event.date);
      const normalized = normalizeEvent(duplicatedEvent);
      setPlanningEvents(prev => [...prev, normalized]);
      setEditEvent(normalized);
      setShowEventModal(true);
    } catch (error) {
      console.error('Erreur lors de la duplication:', error);
      setEditEvent({ ...event, _id: null, id: null, date: event.date });
      setShowEventModal(true);
    }
  };

  const handleShiftPlanning = async (days) => {
    if (selectedPromo !== 'all') {
      try {
        await apiService.shiftPlanningEvents(selectedPromo, days);
        await fetchPlanningEvents();
      } catch (error) {
        console.error('Erreur lors du decalage:', error);
        alert('Erreur lors du decalage du planning');
      }
    } else {
      alert('Veuillez selectionner une promotion pour decaler le planning');
    }
  };

  const navigateWeek = (direction) => {
    const current = new Date(selectedWeek);
    current.setDate(current.getDate() + (direction === 'next' ? 7 : -7));
    setSelectedWeek(current.toISOString().split('T')[0]);
  };

  const goToToday = () => {
    const now = new Date();
    const firstDay = new Date(now.setDate(now.getDate() - now.getDay() + 1));
    setSelectedWeek(firstDay.toISOString().split('T')[0]);
    setSelectedMonth(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
    setSelectedDay(now.toISOString().split('T')[0]);
  };

  const navigateMonth = (direction) => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const date = new Date(year, month - 1, 1);
    date.setMonth(date.getMonth() + (direction === 'next' ? 1 : -1));
    setSelectedMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  };

  const getMonthDays = (yearMonth) => {
    const [year, month] = yearMonth.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);

    let firstDayOfWeek = firstDay.getDay();
    firstDayOfWeek = firstDayOfWeek === 0 ? 7 : firstDayOfWeek;

    const days = [];
    const prevMonthLastDay = new Date(year, month - 1, 0);
    for (let i = firstDayOfWeek - 2; i >= 0; i--) {
      const date = new Date(prevMonthLastDay);
      date.setDate(prevMonthLastDay.getDate() - i);
      days.push({ date, isCurrentMonth: false });
    }

    for (let day = 1; day <= lastDay.getDate(); day++) {
      days.push({ date: new Date(year, month - 1, day), isCurrentMonth: true });
    }

    const remainingDays = 7 - (days.length % 7);
    if (remainingDays < 7) {
      for (let day = 1; day <= remainingDays; day++) {
        days.push({ date: new Date(year, month, day), isCurrentMonth: false });
      }
    }

    return days;
  };

  const handleDragStart = (e, event) => {
    setDraggedEvent(event);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.target);
  };

  const handleDragEnd = () => {
    setDraggedEvent(null);
    setDragOverDate(null);
  };

  const handleDragOver = (e, dateStr) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverDate(dateStr);
  };

  const handleDragLeave = () => {
    setDragOverDate(null);
  };

  const handleDrop = async (e, targetDateStr) => {
    e.preventDefault();

    if (!draggedEvent) return;

    if (draggedEvent.date === targetDateStr || draggedEvent.isAdmission) {
      setDraggedEvent(null);
      setDragOverDate(null);
      return;
    }

    try {
      const updatedEvent = { ...draggedEvent, date: targetDateStr };
      const savedEvent = await apiService.updatePlanningEvent(draggedEvent._id, updatedEvent);
      setPlanningEvents(prev =>
        prev.map(e => e._id === draggedEvent._id ? normalizeEvent(savedEvent) : e)
      );
    } catch (error) {
      console.error('Erreur lors du deplacement:', error);
      alert('Erreur lors du deplacement de l\'evenement');
    }

    setDraggedEvent(null);
    setDragOverDate(null);
  };

  const getEventLayout = (events) => {
    if (events.length === 0) return [];

    const timeToMinutes = (timeStr) => {
      const [h, m] = timeStr.split(':').map(Number);
      return h * 60 + m;
    };

    const sortedEvents = [...events].sort((a, b) =>
      timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
    );

    const layout = sortedEvents.map(event => ({
      ...event,
      column: 0,
      totalColumns: 1,
      startMinutes: timeToMinutes(event.startTime),
      endMinutes: timeToMinutes(event.endTime)
    }));

    for (let i = 0; i < layout.length; i++) {
      const current = layout[i];
      const overlapping = [current];

      for (let j = 0; j < layout.length; j++) {
        if (i === j) continue;
        const other = layout[j];
        if (other.startMinutes < current.endMinutes && other.endMinutes > current.startMinutes) {
          overlapping.push(other);
        }
      }

      if (overlapping.length > 1) {
        overlapping.sort((a, b) => a.startMinutes - b.startMinutes);
        const usedColumns = new Set();
        overlapping.forEach((event) => {
          let column = 0;
          while (usedColumns.has(column)) column++;
          event.column = column;
          event.totalColumns = overlapping.length;
          usedColumns.add(column);
        });
      }
    }

    return layout;
  };

  const stats = {
    totalEvents: filteredEvents.length,
    confirmedEvents: filteredEvents.filter(e => e.status === 'confirmed').length,
    roomsBooked: new Set(filteredEvents.filter(e => e.roomId).map(e => e.roomId)).size,
    hoursScheduled: filteredEvents.reduce((sum, e) => sum + (parseFloat(e.duration) || 0), 0),
  };

  const promotionOptions = promotions.map(p => ({ value: p.id, label: p.name }));
  const eventTypeOptions = Object.entries(EVENT_TYPES).map(([key, val]) => ({
    value: key,
    label: val.label
  }));

  // Convert events to Calendar component format
  const calendarEvents = useMemo(() => {
    return baseFilteredEvents.map(e => {
      const eventType = EVENT_TYPES[e.type] || EVENT_TYPES.other;
      const colorMap = {
        'bg-purple-500': 'purple',
        'bg-orange-500': 'orange',
        'bg-blue-500': 'blue',
        'bg-green-500': 'green',
        'bg-red-500': 'red',
        'bg-yellow-500': 'orange',
        'bg-indigo-500': 'primary',
        'bg-cyan-500': 'blue',
        'bg-teal-500': 'green',
        'bg-pink-500': 'purple',
        'bg-violet-600': 'purple',
        'bg-fuchsia-500': 'purple',
        'bg-rose-500': 'red',
        'bg-amber-500': 'orange',
        'bg-gray-500': 'gray',
      };
      return {
        ...e,
        color: colorMap[eventType.color] || 'gray',
      };
    });
  }, [baseFilteredEvents]);

  return (
    <Page>
      {/* Header */}
      <PageHeader
        title="Planning & Planification"
        subtitle="Gestion des emplois du temps et reservations"
        actions={
          <Inline gap={2}>
            <Button variant="secondary" icon={Move} onClick={() => setShowBulkShiftModal(true)}>
              Decaler planning
            </Button>
            <Button variant="primary-solid" icon={Plus} onClick={() => { setEditEvent(null); setShowEventModal(true); }}>
              Nouvel evenement
            </Button>
          </Inline>
        }
      />

      {/* Stats */}
      <StatsGrid columns={4}>
        <StatCard icon={CalendarIcon} label="Evenements" value={stats.totalEvents} color="primary" />
        <StatCard icon={CheckCircle} label="Confirmes" value={stats.confirmedEvents} color="green" />
        <StatCard icon={MapPin} label="Salles reservees" value={stats.roomsBooked} color="purple" />
        <StatCard icon={Clock} label="Heures planifiees" value={`${stats.hoursScheduled}h`} color="orange" />
      </StatsGrid>

      {/* Filters & Navigation */}
      <FilterBar
        actions={
          <Inline gap={2}>
            <IconButton icon={ChevronLeft} variant="ghost" onClick={() => navigateWeek('prev')} />
            <Button variant="secondary" onClick={goToToday}>Aujourd'hui</Button>
            <IconButton icon={ChevronRight} variant="ghost" onClick={() => navigateWeek('next')} />
          </Inline>
        }
      >
        <TabList value={viewMode} onChange={setViewMode}>
          <TabItem value="week">Semaine</TabItem>
          <TabItem value="day">Jour</TabItem>
          <TabItem value="month">Mois</TabItem>
          <TabItem value="gantt">Gantt</TabItem>
        </TabList>

        <FilterSelect
          value={selectedPromo}
          onChange={setSelectedPromo}
          options={promotionOptions}
          placeholder="Toutes les promotions"
        />

        <FilterSelect
          value={filterType}
          onChange={setFilterType}
          options={eventTypeOptions}
          placeholder="Tous les types"
        />
      </FilterBar>

      {/* Loading indicator */}
      {isLoading && (
        <Center className="py-12">
          <LoadingSpinner size="md" className="text-primary-600" />
          <Muted className="ml-3">Chargement des evenements...</Muted>
        </Center>
      )}

      {/* Week View */}
      {!isLoading && viewMode === 'week' && (
        <Card className="overflow-hidden">
          {/* Header with days */}
          <Flex className="border-b border-gray-200 sticky top-0 bg-white z-10">
            <Stack gap={0} className="w-20 p-3 border-r border-gray-200" />
            {weekDates.map((date, idx) => {
              const isToday = date.toISOString().split('T')[0] === new Date().toISOString().split('T')[0];
              const dayName = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'][idx];
              const dateStr = date.toISOString().split('T')[0];
              const dayEvents = eventsByDate[dateStr] || [];
              const periods = dayEvents.filter(e => e.isPeriod);

              return (
                <Stack
                  key={idx}
                  gap={0}
                  className={`flex-1 border-r border-gray-200 last:border-r-0 ${isToday ? 'bg-primary-50' : ''}`}
                >
                  <Center className="flex-col p-3">
                    <Text variant="value" muted>{dayName}</Text>
                    <Title className={`text-xl mt-1 ${isToday ? 'text-primary-600' : ''}`}>
                      {date.getDate()}
                    </Title>
                    <Muted>{date.toLocaleDateString('fr-FR', { month: 'short' })}</Muted>
                  </Center>
                  {periods.length > 0 && (
                    <Stack gap={1} className="px-2 pb-2">
                      {periods.map(period => {
                        const periodType = EVENT_TYPES[period.type] || EVENT_TYPES.period;
                        return (
                          <Card
                            key={period._id || period.id}
                            hover
                            onClick={() => setSelectedEventDetail(period)}
                            className={`${periodType.color} bg-opacity-20 border-l-2 ${periodType.color.replace('bg-', 'border-')} px-2 py-1 rounded text-[10px]`}
                          >
                            <Title className={`text-[10px] font-semibold ${periodType.color.replace('bg-', 'text-').replace('500', '700')}`}>
                              {period.title}
                            </Title>
                          </Card>
                        );
                      })}
                    </Stack>
                  )}
                </Stack>
              );
            })}
          </Flex>

          {/* Timeline Grid */}
          <Stack gap={0} className="relative overflow-y-auto max-h-[700px]">
            {Array.from({ length: 18 }, (_, i) => i + 6).map(hour => (
              <Flex key={hour} className="border-b border-gray-100">
                <Center className="w-20 p-2 border-r border-gray-200 bg-gray-50">
                  <Text variant="value" muted>{String(hour).padStart(2, '0')}:00</Text>
                </Center>

                {weekDates.map((date, idx) => {
                  const dateStr = date.toISOString().split('T')[0];
                  const dayEvents = eventsByDate[dateStr] || [];
                  const timelineEvents = dayEvents.filter(e => !e.isPeriod);
                  const eventsWithLayout = getEventLayout(timelineEvents);
                  const hourStartingEvents = eventsWithLayout.filter(event => {
                    const [startHour] = event.startTime.split(':').map(Number);
                    return startHour === hour;
                  });

                  return (
                    <Stack
                      key={idx}
                      gap={0}
                      className={`relative flex-1 min-h-[60px] border-r border-gray-200 last:border-r-0 transition-colors ${
                        dragOverDate === dateStr ? 'bg-primary-100' : ''
                      }`}
                      onDragOver={(e) => handleDragOver(e, dateStr)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, dateStr)}
                    >
                      {hourStartingEvents.map(event => {
                        const [startHour, startMin] = event.startTime.split(':').map(Number);
                        const [endHour, endMin] = event.endTime.split(':').map(Number);
                        const startOffset = (startMin / 60) * 60;
                        const durationMinutes = (endHour * 60 + endMin) - (startHour * 60 + startMin);
                        const height = (durationMinutes / 60) * 60;
                        const widthPercent = 100 / event.totalColumns;
                        const leftPercent = widthPercent * event.column;
                        const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;
                        const room = event.roomId ? rooms.find(r => r.id === event.roomId) : null;

                        return (
                          <Card
                            key={event._id || event.id}
                            hover
                            draggable={!event.isPeriod}
                            onDragStart={(e) => handleDragStart(e, event)}
                            onDragEnd={handleDragEnd}
                            onClick={(e) => {
                              if (!draggedEvent) setSelectedEventDetail(event);
                            }}
                            className={`absolute ${eventType.color} bg-opacity-90 hover:bg-opacity-100 rounded-lg p-2 cursor-move border-l-4 border-white overflow-hidden shadow-sm ${
                              (draggedEvent?._id || draggedEvent?.id) === (event._id || event.id) ? 'opacity-50' : ''
                            }`}
                            style={{
                              top: `${startOffset}px`,
                              height: `${Math.max(height, 30)}px`,
                              left: `${leftPercent}%`,
                              width: `${widthPercent - 1}%`,
                            }}
                          >
                            <Stack gap={0} className="text-white h-full">
                              <Title className="text-xs text-white font-bold truncate">{event.startTime}</Title>
                              <Muted className="text-xs text-white truncate font-medium">{event.title}</Muted>
                              {room && height > 50 && (
                                <Inline gap={1} className="text-[10px] text-white/75 truncate mt-1">
                                  <MapPin size={8} />
                                  <Caption className="text-white/75">{room.name}</Caption>
                                </Inline>
                              )}
                            </Stack>
                          </Card>
                        );
                      })}
                    </Stack>
                  );
                })}
              </Flex>
            ))}
          </Stack>
        </Card>
      )}

      {/* Day View */}
      {!isLoading && viewMode === 'day' && (
        <Card className="p-5">
          <Stack gap={4}>
            <Input
              type="date"
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              className="w-auto"
            />
            <Grid columns={1} gap={3}>
              {(eventsByDate[selectedDay] || []).map(event => (
                <DetailedEventCard
                  key={event._id || event.id}
                  event={event}
                  rooms={rooms}
                  onEdit={(e) => { setEditEvent(e); setShowEventModal(true); }}
                  onDelete={handleDeleteEvent}
                  onDuplicate={handleDuplicateEvent}
                  onClick={() => setSelectedEventDetail(event)}
                />
              ))}
              {(!eventsByDate[selectedDay] || eventsByDate[selectedDay].length === 0) && (
                <EmptyState
                  icon={CalendarIcon}
                  title="Aucun evenement pour ce jour"
                  action={() => { setEditEvent(null); setShowEventModal(true); }}
                  actionLabel="Ajouter un evenement"
                  actionIcon={Plus}
                />
              )}
            </Grid>
          </Stack>
        </Card>
      )}

      {/* Month View */}
      {!isLoading && viewMode === 'month' && (
        <Calendar
          date={new Date(selectedMonth + '-01')}
          events={calendarEvents}
          onDateClick={(date) => {
            setSelectedDay(date.toISOString().split('T')[0]);
            setViewMode('day');
          }}
          onEventClick={(event) => setSelectedEventDetail(event)}
          onPrevMonth={() => navigateMonth('prev')}
          onNextMonth={() => navigateMonth('next')}
        />
      )}

      {/* Gantt View */}
      {!isLoading && viewMode === 'gantt' && (() => {
        const promosToDisplay = selectedPromo === 'all'
          ? promotions
          : promotions.filter(p => p.id === selectedPromo);

        if (promosToDisplay.length === 0) {
          return (
            <Card className="p-5">
              <EmptyState
                icon={AlertCircle}
                title="Aucune promotion trouvee"
              />
            </Card>
          );
        }

        const ganttEvents = planningEvents
          .filter(e => promosToDisplay.some(p => p.id === e.promotionId))
          .filter(e => filterType === 'all' || e.type === filterType)
          .sort((a, b) => a.date.localeCompare(b.date));

        if (ganttEvents.length === 0) {
          return (
            <Card className="p-5">
              <EmptyState
                icon={AlertCircle}
                title="Aucun evenement planifie"
              />
            </Card>
          );
        }

        const promosWithEvents = promosToDisplay.filter(p =>
          ganttEvents.some(e => e.promotionId === p.id)
        );

        let startDate, endDate;
        if (promosWithEvents.length > 0) {
          const promoStartDates = promosWithEvents.filter(p => p.startDate).map(p => new Date(p.startDate));
          const promoEndDates = promosWithEvents.filter(p => p.endDate).map(p => new Date(p.endDate));

          startDate = promoStartDates.length > 0
            ? new Date(Math.min(...promoStartDates))
            : new Date(ganttEvents[0].date);

          endDate = promoEndDates.length > 0
            ? new Date(Math.max(...promoEndDates))
            : new Date(ganttEvents[ganttEvents.length - 1].date);
        } else {
          startDate = new Date(ganttEvents[0].date);
          endDate = new Date(ganttEvents[ganttEvents.length - 1].date);
        }

        const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

        const ganttData = [];
        promosToDisplay.forEach(promo => {
          const promoEvents = ganttEvents.filter(e => e.promotionId === promo.id);
          if (promoEvents.length === 0) return;

          const eventsByModule = {};
          promoEvents.forEach(event => {
            const moduleKey = event.moduleCode || 'Autres';
            if (!eventsByModule[moduleKey]) {
              eventsByModule[moduleKey] = { events: [], moduleId: event.moduleId };
            }
            eventsByModule[moduleKey].events.push(event);
          });

          Object.values(eventsByModule).forEach(module => {
            module.events.sort((a, b) => new Date(a.date) - new Date(b.date));
          });

          ganttData.push({ promo, modules: eventsByModule });
        });

        return (
          <Card>
            <Stack gap={0}>
              {/* Header */}
              <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
                <Stack gap={1}>
                  <Heading level={3}>
                    Vue Gantt - Planning {selectedPromo === 'all' ? 'Global' : 'Promotion'}
                  </Heading>
                  <Muted>
                    Du {startDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} au {endDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} - {totalDays} jours
                  </Muted>
                </Stack>
              </Flex>

              {/* Timeline header */}
              <Stack gap={0} className="sticky top-16 bg-white z-20 border-b border-gray-100">
                <Flex className="overflow-x-auto px-5">
                  <Stack gap={0} className="min-w-[1200px]">
                    <Flex className="py-3">
                      <Stack gap={0} className="w-80 flex-shrink-0">
                        <Text variant="value" muted>
                          {selectedPromo === 'all' ? 'Promotion / Module' : 'Module'}
                        </Text>
                      </Stack>
                      <Stack gap={0} className="flex-1 relative h-12">
                        {(() => {
                          const months = [];
                          const currentDate = new Date(startDate);
                          while (currentDate <= endDate) {
                            const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
                            const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
                            const displayStart = monthStart < startDate ? startDate : monthStart;
                            const displayEnd = monthEnd > endDate ? endDate : monthEnd;
                            const monthStartOffset = ((displayStart - startDate) / (1000 * 60 * 60 * 24)) / totalDays * 100;
                            const monthWidth = ((displayEnd - displayStart) / (1000 * 60 * 60 * 24)) / totalDays * 100;

                            months.push(
                              <Stack
                                key={`${currentDate.getFullYear()}-${currentDate.getMonth()}`}
                                gap={0}
                                className="absolute border-r border-gray-300"
                                style={{ left: `${monthStartOffset}%`, width: `${monthWidth}%`, height: '100%' }}
                              >
                                <Title className="px-2">
                                  {currentDate.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}
                                </Title>
                              </Stack>
                            );
                            currentDate.setMonth(currentDate.getMonth() + 1);
                          }
                          return months;
                        })()}
                      </Stack>
                    </Flex>
                  </Stack>
                </Flex>
              </Stack>

              {/* Gantt rows */}
              <Stack gap={0} className="p-6 pt-0">
                <Stack gap={0} className="overflow-x-auto mt-6">
                  <Stack gap={0} className="min-w-[1200px]">
                    {ganttData.map(({ promo, modules: eventsByModule }) => (
                      <Stack key={promo.id} gap={0} className="mb-8">
                        {selectedPromo === 'all' && (
                          <Flex className="mb-3 bg-primary-50 p-3 rounded-lg border-l-4 border-primary-500">
                            <Strong className="w-80 flex-shrink-0 text-primary-700">{promo.name}</Strong>
                            <Muted className="flex-1">
                              {Object.keys(eventsByModule).length} module(s) - {ganttEvents.filter(e => e.promotionId === promo.id).length} evenement(s)
                            </Muted>
                          </Flex>
                        )}

                        <Stack gap={1}>
                          {Object.entries(eventsByModule).map(([moduleCode, { events }]) => {
                            const module = modules.find(m => m.code === moduleCode);
                            const eventsByPhase = {};
                            events.forEach(event => {
                              const baseTitle = event.title.replace(/\s*\(\d+\/\d+\)\s*$/, '').trim();
                              if (!eventsByPhase[baseTitle]) eventsByPhase[baseTitle] = [];
                              eventsByPhase[baseTitle].push(event);
                            });

                            return (
                              <Stack key={`${promo.id}-${moduleCode}`} gap={1}>
                                <Flex className="py-1 bg-gray-50 rounded px-2 mt-3">
                                  <Stack gap={0} className="w-80 flex-shrink-0 pr-4">
                                    <Title className="text-sm truncate" title={module?.name}>
                                      {selectedPromo === 'all' && <Muted className="mr-2">|</Muted>}
                                      {moduleCode}
                                    </Title>
                                  </Stack>
                                  <Muted className="flex-1">
                                    {Object.keys(eventsByPhase).length} phase{Object.keys(eventsByPhase).length > 1 ? 's' : ''} - {events.length} evenement{events.length > 1 ? 's' : ''}
                                  </Muted>
                                </Flex>

                                {Object.entries(eventsByPhase).map(([phaseTitle, phaseEvents]) => {
                                  const sortedEvents = [...phaseEvents].sort((a, b) => new Date(a.date) - new Date(b.date));
                                  const firstEvent = sortedEvents[0];
                                  const lastEvent = sortedEvents[sortedEvents.length - 1];
                                  const phaseStartDate = new Date(firstEvent.date);
                                  const phaseEndDate = new Date(lastEvent.date);
                                  const phaseStartOffset = ((phaseStartDate - startDate) / (1000 * 60 * 60 * 24)) / totalDays * 100;
                                  const phaseDuration = ((phaseEndDate - phaseStartDate) / (1000 * 60 * 60 * 24) + 1) / totalDays * 100;
                                  const eventType = EVENT_TYPES[firstEvent.type] || EVENT_TYPES.other;

                                  return (
                                    <Flex key={phaseTitle} className="group hover:bg-gray-50 py-1 px-2 rounded transition-colors">
                                      <Stack gap={0} className="w-80 flex-shrink-0 pr-4 pl-6">
                                        <Title className="text-xs truncate" title={phaseTitle}>{phaseTitle}</Title>
                                        <Muted className="text-[10px] mt-0.5">
                                          {phaseStartDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} - {phaseEndDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                                          {sortedEvents.length > 1 && ` - ${sortedEvents.length} session${sortedEvents.length > 1 ? 's' : ''}`}
                                        </Muted>
                                      </Stack>
                                      <Stack gap={0} className="flex-1 relative h-8 bg-gray-50 rounded border border-gray-200">
                                        <Card
                                          hover
                                          className={`absolute h-full ${eventType.color} rounded flex items-center px-2 border border-white`}
                                          style={{
                                            left: `${Math.max(0, phaseStartOffset)}%`,
                                            width: `${Math.max(phaseDuration, 1.5)}%`,
                                          }}
                                          onClick={() => setSelectedEventDetail(firstEvent)}
                                        >
                                          <Inline gap={1} className="w-full">
                                            <Title className="text-white text-[10px] font-bold truncate">{eventType.label}</Title>
                                            {sortedEvents.length > 1 && (
                                              <Badge className="ml-auto bg-white/30 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                                                {sortedEvents.length}
                                              </Badge>
                                            )}
                                          </Inline>
                                        </Card>
                                      </Stack>
                                    </Flex>
                                  );
                                })}
                              </Stack>
                            );
                          })}
                        </Stack>
                      </Stack>
                    ))}
                  </Stack>
                </Stack>

                {/* Legend */}
                <Divider className="mt-6 pt-4" />
                <Stack gap={3} className="mt-4">
                  <Text variant="value" muted>Legende des types d'evenements :</Text>
                  <Inline gap={4} wrap>
                    {Object.entries(EVENT_TYPES).slice(0, 6).map(([key, val]) => (
                      <Inline key={key} gap={2}>
                        <Stack gap={0} className={`w-3 h-3 ${val.color} rounded`} />
                        <Muted>{val.label}</Muted>
                      </Inline>
                    ))}
                  </Inline>
                </Stack>
              </Stack>
            </Stack>
          </Card>
        );
      })()}

      {/* Modals */}
      {showEventModal && (
        <EventModal
          event={editEvent}
          onClose={() => { setShowEventModal(false); setEditEvent(null); }}
          onSave={handleSaveEvent}
          modules={modules}
          rooms={rooms}
          promotions={promotions}
          pedagogicalTeam={pedagogicalTeam}
          students={students}
        />
      )}

      {showBulkShiftModal && (
        <BulkShiftModal
          onClose={() => setShowBulkShiftModal(false)}
          onShift={handleShiftPlanning}
        />
      )}

      {selectedEventDetail && (
        <EventDetailModal
          event={selectedEventDetail}
          rooms={rooms}
          onClose={() => setSelectedEventDetail(null)}
          onEdit={() => {
            setEditEvent(selectedEventDetail);
            setShowEventModal(true);
            setSelectedEventDetail(null);
          }}
          onDuplicate={handleDuplicateEvent}
          onDelete={handleDeleteEvent}
        />
      )}
    </Page>
  );
}
