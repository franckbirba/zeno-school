import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Calendar, FileText, Users, Clock, Plus, XCircle, Trash2, CheckCircle,
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { TIME_SLOTS_30MIN } from '../../../config/planning.constants';
import {
  FormPage,
  FormField,
  FormRow,
  Input,
  Textarea,
  ChipInput,
  SearchableSelect,
  FilterSelect,
  Inline,
  Stack,
  Flex,
  Card,
  Badge,
  Button,
  IconButton,
  Alert,
  Muted,
  Text,
  Center,
} from '../../../components/ui';

export default function PlanningForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    planningEvents, fetchPlanningEvents, getPlanningEventById,
    addPlanningEvent, updatePlanningEvent,
    modules, fetchModules,
    rooms, fetchRooms,
    promotions, fetchPromotions,
    contacts, fetchContacts,
    pedagogicalTeam, fetchPedagogicalTeam,
    teachers, fetchTeachers,
    students, fetchStudents,
  } = useApiStore();

  const isEdit = Boolean(id);

  // Fetch data if store is empty (direct navigation)
  useEffect(() => {
    if (isEdit && planningEvents.length === 0) fetchPlanningEvents();
    if (modules.length === 0) fetchModules();
    if (rooms.length === 0) fetchRooms();
    if (promotions.length === 0) fetchPromotions();
    if (contacts.length === 0) fetchContacts().catch(() => {});
    if (pedagogicalTeam.length === 0) fetchPedagogicalTeam();
    if (teachers.length === 0) fetchTeachers();
    if (students.length === 0) fetchStudents();
  }, []);

  const existingEvent = isEdit ? getPlanningEventById(id) : null;

  const [formData, setFormData] = useState({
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
  });

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  useEffect(() => {
    if (existingEvent) {
      const pedagogoIds = existingEvent.pedagogoIds || [];
      setFormData({
        title: existingEvent.title || '',
        type: existingEvent.type || 'course',
        moduleId: existingEvent.moduleId || '',
        moduleCode: existingEvent.moduleCode || '',
        promotionId: existingEvent.promotionId || '',
        date: existingEvent.date || new Date().toISOString().split('T')[0],
        startTime: existingEvent.startTime || '09:00',
        endTime: existingEvent.endTime || '12:00',
        duration: existingEvent.duration || 3,
        deliveryMode: existingEvent.deliveryMode || 'onsite',
        roomId: existingEvent.roomId || '',
        pedagogoIds,
        instructor: existingEvent.instructor || '',
        capacity: existingEvent.capacity || 0,
        description: existingEvent.description || '',
        status: existingEvent.status || 'draft',
        defenseSlots: existingEvent.defenseSlots || [],
      });
    }
  }, [existingEvent]);

  const selectedModule = modules.find(m => (m._id || m.id) === formData.moduleId);
  const promoStudents = (students || []).filter(s => s.promotionId === formData.promotionId);

  // Merge pedagogicalTeam + teachers + contacts into a single intervenants list (deduplicated by id)
  const allIntervenants = React.useMemo(() => {
    const map = new Map();
    for (const p of pedagogicalTeam) {
      const pid = p._id || p.id;
      map.set(pid, { id: pid, firstName: p.firstName, lastName: p.lastName, tag: p.role || 'Equipe' });
    }
    for (const t of teachers) {
      const tid = t._id || t.id;
      if (!map.has(tid)) {
        const contractLabel = { vacation: 'Vacataire', cdi: 'CDI', cdd: 'CDD', freelance: 'Freelance' };
        map.set(tid, { id: tid, firstName: t.firstName, lastName: t.lastName, tag: contractLabel[t.contractType] || 'Intervenant' });
      }
    }
    for (const c of contacts) {
      const cid = c._id || c.id;
      if (!map.has(cid)) {
        const tag = c.type === 'partner' ? (c.company || 'Partenaire') : c.type === 'staff' ? 'Staff' : c.type || 'Contact';
        map.set(cid, { id: cid, firstName: c.firstName, lastName: c.lastName, tag });
      }
    }
    return Array.from(map.values());
  }, [pedagogicalTeam, teachers, contacts]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: null }));
  };

  const handleModuleChange = (moduleId) => {
    const module = modules.find(m => (m._id || m.id) === moduleId);
    const assignedPedagos = module
      ? allIntervenants.filter(p => pedagogicalTeam.some(pt => (pt._id || pt.id) === p.id && pt.moduleIds?.includes(module._id || module.id)))
      : [];

    setFormData(prev => ({
      ...prev,
      moduleId,
      moduleCode: module?.code || '',
      pedagogoIds: assignedPedagos.map(p => p.id),
      title: prev.title || module?.name || '',
    }));
  };

  const calculateDuration = (start, end) => {
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    return ((endH * 60 + endM - startH * 60 - startM) / 60).toFixed(1);
  };

  const handleTimeChange = (field, value) => {
    const newData = { ...formData, [field]: value };
    if (field === 'startTime' || field === 'endTime') {
      newData.duration = calculateDuration(newData.startTime, newData.endTime);
    }
    setFormData(newData);
  };

  const addPedago = (pedagoId) => {
    if (!pedagoId || formData.pedagogoIds.includes(pedagoId)) return;
    setFormData(prev => ({ ...prev, pedagogoIds: [...prev.pedagogoIds, pedagoId] }));
  };

  const removePedago = (pedagoId) => {
    setFormData(prev => ({
      ...prev,
      pedagogoIds: prev.pedagogoIds.filter(pid => pid !== pedagoId),
    }));
  };

  const generateDefenseSlots = () => {
    const eventPedagos = allIntervenants.filter(p => formData.pedagogoIds.includes(p.id));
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

    setFormData(prev => ({ ...prev, defenseSlots: generatedSlots }));
  };

  const addDefenseSlot = () => {
    const firstPedago = formData.pedagogoIds.length > 0
      ? allIntervenants.find(p => p.id === formData.pedagogoIds[0])
      : null;

    setFormData(prev => ({
      ...prev,
      defenseSlots: [
        ...(prev.defenseSlots || []),
        {
          id: `slot-${Date.now()}`,
          startTime: '09:00',
          endTime: '09:30',
          capacity: 1,
          studentId: null,
          available: true,
          assignedPedago: firstPedago ? `${firstPedago.firstName} ${firstPedago.lastName}` : '',
          pedagoId: firstPedago?.id || '',
        },
      ],
    }));
  };

  const removeDefenseSlot = (slotId) => {
    setFormData(prev => ({
      ...prev,
      defenseSlots: prev.defenseSlots.filter(s => s.id !== slotId),
    }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Le titre est requis';
    if (!formData.moduleId) newErrors.moduleId = 'Le module est requis';
    if (!formData.promotionId) newErrors.promotionId = 'La promotion est requise';
    if (!formData.date) newErrors.date = 'La date est requise';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const selectedPedagos = allIntervenants.filter(p => formData.pedagogoIds.includes(p.id));
      const instructor = selectedPedagos.map(p => `${p.firstName} ${p.lastName}`).join(' & ');

      const eventData = {
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
        instructor,
        duration: Number(formData.duration) || 0,
        capacity: Number(formData.capacity) || 0,
      };

      if (isEdit) {
        await updatePlanningEvent(id, eventData);
      } else {
        await addPlanningEvent(eventData);
      }

      navigate('/planning');
    } catch (error) {
      console.error('Error saving planning event:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const sections = [
    {
      title: 'Informations generales',
      icon: FileText,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Type d'evenement" required>
              <ChipInput
                singleValue
                dataType="eventType"
                allowCreate={false}
                value={formData.type ? [formData.type] : []}
                onChange={(val) => handleChange('type', val || '')}
                placeholder="Selectionner un type..."
              />
            </FormField>
            <FormField label="Module" required error={errors.moduleId}>
              <SearchableSelect
                value={formData.moduleId}
                onChange={(val) => handleModuleChange(val)}
                options={modules.map(m => ({ value: m._id || m.id, label: `${m.code} - ${m.name}` }))}
                placeholder="Selectionner un module"
                maxDisplayed={3}
              />
            </FormField>
          </FormRow>
          <FormRow cols={2}>
            <FormField label="Titre" required error={errors.title}>
              <Input
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder="Ex: Introduction au C"
              />
            </FormField>
            <FormField label="Promotion" required error={errors.promotionId}>
              <SearchableSelect
                value={formData.promotionId}
                onChange={(val) => handleChange('promotionId', val)}
                options={promotions.map(p => ({ value: p._id || p.id, label: p.name }))}
                placeholder="Selectionner une promotion"
                maxDisplayed={3}
              />
            </FormField>
          </FormRow>
          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
              placeholder="Notes et details supplementaires..."
            />
          </FormField>
          <FormRow cols={2}>
            <FormField label="Statut">
              <ChipInput
                singleValue
                dataType="eventStatus"
                allowCreate={false}
                value={formData.status ? [formData.status] : []}
                onChange={(val) => handleChange('status', val || 'draft')}
                placeholder="Brouillon"
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Date et horaires',
      icon: Clock,
      content: (
        <>
          <FormRow cols={3}>
            <FormField label="Date" required error={errors.date}>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => handleChange('date', e.target.value)}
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
          </FormRow>
          <FormRow cols={2}>
            <FormField label="Mode de livraison" required>
              <ChipInput
                singleValue
                dataType="deliveryMode"
                allowCreate={false}
                value={formData.deliveryMode ? [formData.deliveryMode] : []}
                onChange={(val) => handleChange('deliveryMode', val || '')}
                placeholder="Selectionner un mode..."
              />
            </FormField>
            {formData.deliveryMode !== 'online' && (
              <FormField label="Salle">
                <SearchableSelect
                  value={formData.roomId}
                  onChange={(val) => {
                    const room = rooms.find(r => (r._id || r.id) === val);
                    setFormData(prev => ({ ...prev, roomId: val || '', capacity: room?.capacity || 0 }));
                  }}
                  options={rooms.map(r => ({ value: r._id || r.id, label: `${r.name} (Cap: ${r.capacity})` }))}
                  placeholder="Aucune salle"
                  maxDisplayed={3}
                />
              </FormField>
            )}
          </FormRow>
        </>
      ),
    },
    {
      title: 'Intervenants',
      icon: Users,
      content: (
        <>
          {formData.pedagogoIds.length > 0 && (
            <Inline gap={2} wrap className="mb-3">
              {formData.pedagogoIds.map(pedagoId => {
                const pedago = allIntervenants.find(p => p.id === pedagoId);
                if (!pedago) return null;
                return (
                  <Badge key={pedagoId} variant="info" className="px-2 py-1">
                    <Inline gap={1}>
                      <Users size={14} strokeWidth={1.5} />
                      <Text variant="small">{pedago.firstName} {pedago.lastName} ({pedago.tag})</Text>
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
          <SearchableSelect
            value=""
            onChange={(val) => { if (val) addPedago(val); }}
            options={allIntervenants
              .filter(p => !formData.pedagogoIds.includes(p.id))
              .map(p => ({ value: p.id, label: `${p.firstName} ${p.lastName} (${p.tag})` }))}
            placeholder="Ajouter un intervenant..."
            maxDisplayed={3}
          />
        </>
      ),
    },
    ...(formData.type === 'defense' ? [{
      title: 'Creneaux de soutenance',
      icon: Calendar,
      content: (
        <>
          <Flex justify="between" align="center" className="mb-4">
            <Stack gap={1}>
              {formData.promotionId && (
                <Muted>
                  {promoStudents.length} etudiant(s) - {formData.pedagogoIds.length} intervenant(s)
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
              Aucun intervenant selectionne. Ajoutez des intervenants ci-dessus pour la generation automatique.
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
                      newSlots[idx] = { ...newSlots[idx], startTime: val };
                      setFormData(prev => ({ ...prev, defenseSlots: newSlots }));
                    }}
                    options={TIME_SLOTS_30MIN.map(t => ({ value: t, label: t }))}
                  />
                  <Muted>-</Muted>
                  <FilterSelect
                    value={slot.endTime}
                    onChange={(val) => {
                      const newSlots = [...formData.defenseSlots];
                      newSlots[idx] = { ...newSlots[idx], endTime: val };
                      setFormData(prev => ({ ...prev, defenseSlots: newSlots }));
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
        </>
      ),
    }] : []),
  ];

  return (
    <FormPage
      title={isEdit ? "Modifier l'evenement" : 'Nouvel evenement'}
      subtitle={isEdit ? formData.title : 'Planifier un evenement pedagogique'}
      icon={Calendar}
      backPath="/planning"
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Enregistrer' : "Creer l'evenement"}
      submitting={submitting}
      sections={sections}
    />
  );
}
