import React, { useState } from 'react';
import { Plus, Users, XCircle, CheckCircle, Trash2 } from 'lucide-react';
import { TIME_SLOTS_30MIN } from '../../../../config/planning.constants';
import {
  Modal, ModalFooter, Stack, ContentGrid, Grid, Flex, Inline, Center,
  FormField, Input, Select, Textarea, ChipInput, FilterSelect,
  Button, IconButton, Badge, Card, Alert, Title, Muted, Text,
} from '../../../../components/ui';

export default function EventModal({ event, onClose, onSave, modules, rooms, promotions, pedagogicalTeam, students }) {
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

  const selectedModule = modules.find(m => (m._id || m.id) === formData.moduleId);
  const promoStudents = (students || []).filter(s => s.promotionId === formData.promotionId);

  const handleModuleChange = (moduleId) => {
    const module = modules.find(m => (m._id || m.id) === moduleId);
    const assignedPedagos = module
      ? pedagogicalTeam.filter(p => p.moduleIds?.includes(module._id || module.id))
      : [];

    setFormData({
      ...formData,
      moduleId,
      moduleCode: module?.code || '',
      pedagogoIds: assignedPedagos.map(p => p._id || p.id),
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
    const selectedPedagos = pedagogicalTeam.filter(p => formData.pedagogoIds.includes(p._id || p.id));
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
    const eventPedagos = pedagogicalTeam.filter(p => formData.pedagogoIds.includes(p._id || p.id));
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
          pedagoId: pedago._id || pedago.id,
        });
        slotIndex++;
      }
    });

    setFormData({ ...formData, defenseSlots: generatedSlots, autoGenerateSlots: true });
  };

  const addDefenseSlot = () => {
    const firstPedago = formData.pedagogoIds.length > 0
      ? pedagogicalTeam.find(p => (p._id || p.id) === formData.pedagogoIds[0])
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
          pedagoId: firstPedago?._id || firstPedago?.id || '',
        },
      ],
    });
  };

  const removeDefenseSlot = (slotId) => {
    setFormData({
      ...formData,
      defenseSlots: formData.defenseSlots.filter(s => s.id !== slotId),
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
          <ContentGrid columns={2}>
            <FormField label="Type d'evenement" required>
              <ChipInput
                singleValue
                dataType="eventType"
                allowCreate={false}
                value={formData.type ? [formData.type] : []}
                onChange={(val) => setFormData({ ...formData, type: val || '' })}
                placeholder="Selectionner un type..."
              />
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
                  <option key={m._id || m.id} value={m._id || m.id}>{m.code} - {m.name}</option>
                ))}
              </Select>
            </FormField>
          </ContentGrid>

          <ContentGrid columns={2}>
            <FormField label="Titre" required>
              <Input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Ex: Introduction au C"
              />
            </FormField>
            <FormField label="Promotion" required>
              <Select
                fullWidth
                required
                value={formData.promotionId}
                onChange={(e) => setFormData({ ...formData, promotionId: e.target.value })}
              >
                <option value="">Selectionner une promotion</option>
                {promotions.map(p => (
                  <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>
                ))}
              </Select>
            </FormField>
          </ContentGrid>

          <Grid columns={4} gap={4}>
            <FormField label="Date" required className="col-span-2">
              <Input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </FormField>
            <FormField label="Debut" required>
              <FilterSelect
                value={formData.startTime}
                onChange={(val) => handleTimeChange('startTime', val)}
                options={TIME_SLOTS_30MIN.map(t => ({ value: t, label: t }))}
              />
            </FormField>
            <FormField label="Fin" required>
              <FilterSelect
                value={formData.endTime}
                onChange={(val) => handleTimeChange('endTime', val)}
                options={TIME_SLOTS_30MIN.map(t => ({ value: t, label: t }))}
              />
            </FormField>
          </Grid>

          <ContentGrid columns={2}>
            <FormField label="Mode de livraison" required>
              <ChipInput
                singleValue
                dataType="deliveryMode"
                allowCreate={false}
                value={formData.deliveryMode ? [formData.deliveryMode] : []}
                onChange={(val) => setFormData({ ...formData, deliveryMode: val || '' })}
                placeholder="Selectionner un mode..."
              />
            </FormField>
            {formData.deliveryMode !== 'online' && (
              <FormField label="Salle">
                <Select
                  fullWidth
                  value={formData.roomId}
                  onChange={(e) => {
                    const room = rooms.find(r => (r._id || r.id) === e.target.value);
                    setFormData({ ...formData, roomId: e.target.value, capacity: room?.capacity || 0 });
                  }}
                >
                  <option value="">Aucune salle</option>
                  {rooms.map(r => (
                    <option key={r._id || r.id} value={r._id || r.id}>{r.name} (Cap: {r.capacity})</option>
                  ))}
                </Select>
              </FormField>
            )}
          </ContentGrid>

          <FormField label="Intervenants">
            {formData.pedagogoIds.length > 0 && (
              <Inline gap={2} wrap className="mb-3">
                {formData.pedagogoIds.map(pedagoId => {
                  const pedago = pedagogicalTeam.find(p => (p._id || p.id) === pedagoId);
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
                  .filter(p => !formData.pedagogoIds.includes(p._id || p.id))
                  .map(p => (
                    <option key={p._id || p.id} value={p._id || p.id}>{p.firstName} {p.lastName} ({p.role})</option>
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
                      <FilterSelect
                        value={slot.startTime}
                        onChange={(val) => {
                          const newSlots = [...formData.defenseSlots];
                          newSlots[idx].startTime = val;
                          setFormData({ ...formData, defenseSlots: newSlots });
                        }}
                        options={TIME_SLOTS_30MIN.map(t => ({ value: t, label: t }))}
                      />
                      <Muted>-</Muted>
                      <FilterSelect
                        value={slot.endTime}
                        onChange={(val) => {
                          const newSlots = [...formData.defenseSlots];
                          newSlots[idx].endTime = val;
                          setFormData({ ...formData, defenseSlots: newSlots });
                        }}
                        options={TIME_SLOTS_30MIN.map(t => ({ value: t, label: t }))}
                      />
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

          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              placeholder="Notes et details supplementaires..."
            />
          </FormField>

          <FormField label="Statut">
            <ChipInput
              singleValue
              dataType="eventStatus"
              allowCreate={false}
              value={formData.status ? [formData.status] : []}
              onChange={(val) => setFormData({ ...formData, status: val || 'draft' })}
              placeholder="Brouillon"
            />
          </FormField>
        </Stack>
      </form>
    </Modal>
  );
}
