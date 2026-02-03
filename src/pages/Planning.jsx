import React, { useState, useMemo, useEffect } from 'react';
import {
  Calendar, Clock, MapPin, Users, Monitor, Plus, ChevronLeft, ChevronRight,
  Filter, Download, Edit2, Trash2, Copy, Move, AlertCircle, CheckCircle,
  Video, School, FileText, Award, Play, X, Save, MoreVertical, ArrowRight, UserCheck, XCircle, Loader2
} from 'lucide-react';
import { useAdmissionsStore } from '../store/admissionsStore';
import apiService from '../services/apiService';

const EVENT_TYPES = {
  kickoff: { label: 'Kickoff', color: 'bg-purple-500', icon: Play },
  bootcamp: { label: 'Bootcamp', color: 'bg-orange-500', icon: School },
  course: { label: 'Cours', color: 'bg-blue-500', icon: FileText },
  tp: { label: 'TP', color: 'bg-green-500', icon: Monitor },
  defense: { label: 'Soutenance', color: 'bg-red-500', icon: Award },
  exam: { label: 'Examen', color: 'bg-yellow-500', icon: FileText },
  meeting: { label: 'Réunion', color: 'bg-indigo-500', icon: Users },
  period: { label: 'Période', color: 'bg-cyan-500', icon: Calendar },
  online: { label: 'En ligne', color: 'bg-teal-500', icon: Video },
  recruitment: { label: 'Recrutement', color: 'bg-pink-500', icon: UserCheck },
  masterclass: { label: 'Masterclass', color: 'bg-violet-600', icon: Users },
  intervention: { label: 'Intervention', color: 'bg-fuchsia-500', icon: Users },
  admission_campaign: { label: 'Campagne admission', color: 'bg-rose-500', icon: UserCheck },
  admission_interview: { label: 'Entretien admission', color: 'bg-amber-500', icon: Users },
  other: { label: 'Autre', color: 'bg-gray-500', icon: Calendar },
};

const DELIVERY_MODES = {
  onsite: { label: 'Présentiel', icon: School, color: 'text-blue-600' },
  online: { label: 'En ligne', icon: Video, color: 'text-green-600' },
  hybrid: { label: 'Hybride', icon: Monitor, color: 'text-purple-600' },
};

const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00'
];

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-xl p-4 border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center`}>
          <Icon size={20} className="text-white" />
        </div>
      </div>
    </div>
  );
}

// Compact event card for week view
function CompactEventCard({ event, rooms, onClick }) {
  const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;
  const room = event.roomId ? rooms.find(r => r.id === event.roomId) : null;

  return (
    <div
      onClick={() => onClick && onClick(event)}
      className={`${eventType.color} bg-opacity-90 rounded-lg p-2 mb-1 cursor-pointer hover:bg-opacity-100 transition-all text-white text-xs group`}
      title={`${event.title}\n${event.startTime} - ${event.endTime}\n${room?.name || 'Pas de salle'}\n${event.instructor || ''}`}
    >
      <div className="font-semibold truncate">{event.startTime}</div>
      <div className="truncate opacity-90">{event.title}</div>
      {room && (
        <div className="flex items-center gap-1 mt-1 opacity-75">
          <MapPin size={10} />
          <span className="truncate text-[10px]">{room.name}</span>
        </div>
      )}
    </div>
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
    <div
      onClick={() => onClick && onClick(event)}
      className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-all cursor-pointer group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3 flex-1">
          <div className={`w-10 h-10 ${eventType.color} rounded-lg flex items-center justify-center flex-shrink-0`}>
            <EventIcon size={20} className="text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="font-semibold text-gray-900 truncate">{event.title}</h4>
            <p className="text-sm text-gray-500 truncate">{event.moduleCode}</p>
          </div>
        </div>
        {!event.isAdmission && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={(e) => { e.stopPropagation(); onEdit(event); }}
              className="p-1.5 hover:bg-gray-100 rounded transition-colors"
              title="Modifier"
            >
              <Edit2 size={14} className="text-gray-600" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDuplicate(event); }}
              className="p-1.5 hover:bg-gray-100 rounded transition-colors"
              title="Dupliquer"
            >
              <Copy size={14} className="text-gray-600" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(event._id || event.id); }}
              className="p-1.5 hover:bg-red-50 rounded transition-colors"
              title="Supprimer"
            >
              <Trash2 size={14} className="text-red-600" />
            </button>
          </div>
        )}
        {event.isAdmission && (
          <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
            Depuis le module Admissions
          </div>
        )}
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2 text-gray-600">
          <Clock size={14} />
          <span>{startTime} - {endTime} ({duration}h)</span>
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <DeliveryIcon size={14} className={deliveryMode.color} />
          <span>{deliveryMode.label}</span>
        </div>
        {room && (
          <div className="flex items-center gap-2 text-gray-600">
            <MapPin size={14} />
            <span>{room.name} (Cap: {room.capacity})</span>
          </div>
        )}
        {event.instructor && (
          <div className="flex items-center gap-2 text-gray-600">
            <Users size={14} />
            <span>{event.instructor}</span>
          </div>
        )}
      </div>

      {event.status && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <span className={`text-xs px-2 py-1 rounded-full ${
            event.status === 'confirmed' ? 'bg-green-100 text-green-700' :
            event.status === 'tentative' ? 'bg-yellow-100 text-yellow-700' :
            'bg-gray-100 text-gray-700'
          }`}>
            {event.status === 'confirmed' ? 'Confirmé' :
             event.status === 'tentative' ? 'Provisoire' : 'Brouillon'}
          </span>
        </div>
      )}
    </div>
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
      instructor: '', // Kept for backward compatibility, will be computed
      capacity: 0,
      description: '',
      status: 'draft',
      defenseSlots: [],
      autoGenerateSlots: false,
    };

    if (!event) return defaultData;

    // Handle existing events - convert old format to new
    const pedagogoIds = event.pedagogoIds || [];

    // If no pedagogoIds but has instructorId (old format), migrate it
    if (pedagogoIds.length === 0 && event.instructorId) {
      pedagogoIds.push(event.instructorId);
    }

    return {
      ...defaultData,
      ...event,
      pedagogoIds,
    };
  });

  const [selectedPedagoToAdd, setSelectedPedagoToAdd] = useState('');

  const selectedModule = modules.find(m => m.id === formData.moduleId);
  const selectedPromotion = promotions.find(p => p.id === formData.promotionId);
  const promoStudents = students.filter(s => s.promotionId === formData.promotionId);

  // Get pedagogical team members assigned to this module
  const modulePedagos = selectedModule
    ? pedagogicalTeam.filter(p => p.moduleIds?.includes(selectedModule.id))
    : [];

  const handleModuleChange = (moduleId) => {
    const module = modules.find(m => m.id === moduleId);

    // Get pedagogos assigned to this module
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

    // Compute instructor field from pedagogoIds for backward compatibility
    const selectedPedagos = pedagogicalTeam.filter(p => formData.pedagogoIds.includes(p.id));
    const instructor = selectedPedagos.map(p => `${p.firstName} ${p.lastName}`).join(' & ');

    onSave({
      ...formData,
      instructor,
    });
  };

  const addPedago = (pedagoId) => {
    if (!pedagoId || formData.pedagogoIds.includes(pedagoId)) return;

    setFormData({
      ...formData,
      pedagogoIds: [...formData.pedagogoIds, pedagoId],
    });
    setSelectedPedagoToAdd('');
  };

  const removePedago = (pedagoId) => {
    setFormData({
      ...formData,
      pedagogoIds: formData.pedagogoIds.filter(id => id !== pedagoId),
    });
  };

  const generateDefenseSlots = () => {
    // Use selected pedagogos from the event instead of module pedagogos
    const eventPedagos = pedagogicalTeam.filter(p => formData.pedagogoIds.includes(p.id));

    if (!formData.promotionId || eventPedagos.length === 0) {
      console.log('Veuillez sélectionner une promotion et ajouter au moins un intervenant');
      return;
    }

    const studentsCount = promoStudents.length;
    const pedagosCount = eventPedagos.length;

    if (studentsCount === 0) {
      console.log('Aucun étudiant dans cette promotion');
      return;
    }

    // Get slot duration and work mode from module's defense phase configuration
    const defensePhase = selectedModule?.phases?.find(p => p.type === 'defense' || p.type === 'exam');
    const slotDuration = defensePhase?.defenseSlotDuration || 30; // Default to 30 minutes if not configured
    const workMode = defensePhase?.workMode || 'individual';
    const groupSizeMin = defensePhase?.groupSizeMin || 1;
    const groupSizeMax = defensePhase?.groupSizeMax || 1;

    // Calculate number of slots needed based on work mode
    let totalSlotsNeeded;
    if (workMode === 'individual') {
      totalSlotsNeeded = studentsCount; // 1 slot per student
    } else if (workMode === 'pair') {
      totalSlotsNeeded = Math.ceil(studentsCount / 2); // 1 slot per pair
    } else {
      // For groups, use average group size
      const avgGroupSize = Math.ceil((groupSizeMin + groupSizeMax) / 2);
      totalSlotsNeeded = Math.ceil(studentsCount / avgGroupSize);
    }

    // Calculate slots per pedago
    const slotsPerPedago = Math.ceil(totalSlotsNeeded / pedagosCount);

    const generatedSlots = [];
    let slotIndex = 0;

    // Distribute slots among pedagogos
    eventPedagos.forEach((pedago, pedagoIndex) => {
      const pedagoSlots = pedagoIndex === eventPedagos.length - 1
        ? totalSlotsNeeded - slotIndex // Last pedago takes remaining slots
        : Math.min(slotsPerPedago, totalSlotsNeeded - slotIndex);

      // Generate time slots for this pedago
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

    setFormData({
      ...formData,
      defenseSlots: generatedSlots,
      autoGenerateSlots: true,
    });

    const workModeLabel = workMode === 'individual' ? 'individuel' :
                          workMode === 'pair' ? 'en binôme' :
                          `en groupe de ${groupSizeMin}-${groupSizeMax}`;
    console.log(`${generatedSlots.length} créneaux générés pour ${studentsCount} étudiants (${workModeLabel}), répartis entre ${pedagosCount} pédago(s)`);
  };

  const addDefenseSlot = () => {
    // Use first selected pedagogo as default, or empty if none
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
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-100 p-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              {event ? 'Modifier l\'événement' : 'Nouvel événement'}
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Type & Module */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type d'événement *</label>
              <select
                required
                value={formData.type}
                onChange={(e) => setFormData({...formData, type: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                {Object.entries(EVENT_TYPES).map(([key, val]) => (
                  <option key={key} value={key}>{val.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Module *</label>
              <select
                required
                value={formData.moduleId}
                onChange={(e) => handleModuleChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Sélectionner un module</option>
                {modules.map(m => (
                  <option key={m.id} value={m.id}>{m.code} - {m.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Title & Promotion */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Titre *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="Ex: Introduction au C"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Promotion *</label>
              <select
                required
                value={formData.promotionId}
                onChange={(e) => setFormData({...formData, promotionId: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Sélectionner une promotion</option>
                {promotions.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-4 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Début *</label>
              <select
                required
                value={formData.startTime}
                onChange={(e) => handleTimeChange('startTime', e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                {TIME_SLOTS.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fin *</label>
              <select
                required
                value={formData.endTime}
                onChange={(e) => handleTimeChange('endTime', e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                {TIME_SLOTS.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Delivery Mode & Room */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Mode de livraison *</label>
              <select
                required
                value={formData.deliveryMode}
                onChange={(e) => setFormData({...formData, deliveryMode: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                {Object.entries(DELIVERY_MODES).map(([key, val]) => (
                  <option key={key} value={key}>{val.label}</option>
                ))}
              </select>
            </div>
            {formData.deliveryMode !== 'online' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Salle</label>
                <select
                  value={formData.roomId}
                  onChange={(e) => {
                    const room = rooms.find(r => r.id === e.target.value);
                    setFormData({
                      ...formData,
                      roomId: e.target.value,
                      capacity: room?.capacity || 0
                    });
                  }}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">Aucune salle</option>
                  {rooms.map(r => (
                    <option key={r.id} value={r.id}>
                      {r.name} (Cap: {r.capacity})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Intervenants (Pedagogos) - Multi-select with chips */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Intervenants</label>

            {/* Selected pedagogos as chips */}
            {formData.pedagogoIds.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {formData.pedagogoIds.map(pedagoId => {
                  const pedago = pedagogicalTeam.find(p => p.id === pedagoId);
                  if (!pedago) return null;

                  return (
                    <div
                      key={pedagoId}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-100 text-primary-700 rounded-full text-sm font-medium"
                    >
                      <Users size={14} />
                      <span>{pedago.firstName} {pedago.lastName}</span>
                      <button
                        type="button"
                        onClick={() => removePedago(pedagoId)}
                        className="hover:bg-primary-200 rounded-full p-0.5 transition-colors"
                      >
                        <XCircle size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Add pedagogo selector */}
            <div className="flex gap-2">
              <select
                value={selectedPedagoToAdd}
                onChange={(e) => setSelectedPedagoToAdd(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Ajouter un intervenant...</option>
                {pedagogicalTeam
                  .filter(p => !formData.pedagogoIds.includes(p.id))
                  .map(p => (
                    <option key={p.id} value={p.id}>
                      {p.firstName} {p.lastName} ({p.role})
                    </option>
                  ))}
              </select>
              <button
                type="button"
                onClick={() => addPedago(selectedPedagoToAdd)}
                disabled={!selectedPedagoToAdd}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

          {/* Defense Slots - Only for defense type */}
          {formData.type === 'defense' && (
            <div className="border border-gray-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-gray-900">Créneaux de soutenance</h4>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {formData.promotionId && (
                      <>
                        {promoStudents.length} étudiant(s) • {formData.pedagogoIds.length} intervenant(s) sélectionné(s)
                        {selectedModule?.phases?.find(p => p.type === 'defense' || p.type === 'exam') && (
                          <> • {selectedModule.phases.find(p => p.type === 'defense' || p.type === 'exam').defenseSlotDuration || 30}min/créneau</>
                        )}
                      </>
                    )}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={generateDefenseSlots}
                    disabled={!formData.promotionId || formData.pedagogoIds.length === 0}
                    className="text-sm px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Génère automatiquement les créneaux pour tous les étudiants"
                  >
                    <CheckCircle size={14} className="inline mr-1" />
                    Générer auto
                  </button>
                  <button
                    type="button"
                    onClick={addDefenseSlot}
                    className="text-sm px-3 py-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    <Plus size={14} className="inline mr-1" />
                    Ajouter
                  </button>
                </div>
              </div>

              {formData.pedagogoIds.length === 0 && (
                <div className="mb-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    <AlertCircle size={14} className="inline mr-1" />
                    Aucun intervenant sélectionné. Ajoutez des intervenants ci-dessus pour la génération automatique des créneaux.
                  </p>
                </div>
              )}

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {(formData.defenseSlots || []).map((slot, idx) => (
                  <div key={slot.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700 w-8">{idx + 1}.</span>
                    <select
                      value={slot.startTime}
                      onChange={(e) => {
                        const newSlots = [...formData.defenseSlots];
                        newSlots[idx].startTime = e.target.value;
                        setFormData({...formData, defenseSlots: newSlots});
                      }}
                      className="px-2 py-1 border border-gray-200 rounded text-sm"
                    >
                      {TIME_SLOTS.map(time => (
                        <option key={time} value={time}>{time}</option>
                      ))}
                    </select>
                    <span className="text-gray-500">-</span>
                    <select
                      value={slot.endTime}
                      onChange={(e) => {
                        const newSlots = [...formData.defenseSlots];
                        newSlots[idx].endTime = e.target.value;
                        setFormData({...formData, defenseSlots: newSlots});
                      }}
                      className="px-2 py-1 border border-gray-200 rounded text-sm"
                    >
                      {TIME_SLOTS.map(time => (
                        <option key={time} value={time}>{time}</option>
                      ))}
                    </select>
                    {slot.assignedPedago && (
                      <span className="text-xs text-gray-600 px-2 py-1 bg-blue-100 rounded">
                        {slot.assignedPedago}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => removeDefenseSlot(slot.id)}
                      className="ml-auto p-1 hover:bg-red-100 rounded text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                {formData.defenseSlots?.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">
                    Aucun créneau. Utilisez "Générer auto" ou "Ajouter" pour créer des créneaux.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={3}
              placeholder="Notes et détails supplémentaires..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
            >
              <option value="draft">Brouillon</option>
              <option value="tentative">Provisoire</option>
              <option value="confirmed">Confirmé</option>
            </select>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button
              type="submit"
              className="flex-1 bg-primary-600 text-white py-2.5 rounded-xl hover:bg-primary-700 transition-colors font-medium"
            >
              {event ? 'Enregistrer' : 'Créer l\'événement'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function BulkShiftModal({ onClose, onShift }) {
  const [shiftDays, setShiftDays] = useState(1);
  const [shiftType, setShiftType] = useState('forward'); // 'forward' or 'backward'

  const handleShift = () => {
    const days = shiftType === 'forward' ? shiftDays : -shiftDays;
    onShift(days);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Décaler le planning</h2>
          <p className="text-sm text-gray-500 mt-1">Tous les événements seront déplacés</p>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Direction</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShiftType('forward')}
                className={`p-3 border-2 rounded-lg transition-all ${
                  shiftType === 'forward'
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <ArrowRight className="mx-auto mb-1" size={20} />
                <p className="text-sm font-medium">Avancer</p>
              </button>
              <button
                type="button"
                onClick={() => setShiftType('backward')}
                className={`p-3 border-2 rounded-lg transition-all ${
                  shiftType === 'backward'
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <ChevronLeft className="mx-auto mb-1" size={20} />
                <p className="text-sm font-medium">Reculer</p>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre de jours
            </label>
            <input
              type="number"
              min="1"
              max="365"
              value={shiftDays}
              onChange={(e) => setShiftDays(parseInt(e.target.value))}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <p className="text-sm text-yellow-800">
              <AlertCircle size={14} className="inline mr-1" />
              Cette action déplacera tous les événements de {shiftDays} jour(s) {shiftType === 'forward' ? 'en avant' : 'en arrière'}.
            </p>
          </div>
        </div>

        <div className="p-6 border-t border-gray-100 flex gap-3">
          <button
            onClick={handleShift}
            className="flex-1 bg-primary-600 text-white py-2.5 rounded-xl hover:bg-primary-700 transition-colors font-medium"
          >
            Décaler le planning
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Planning() {
  // Get admission data from store (kept for admission events integration)
  const {
    campaigns,
    interviews,
    candidates: admissionCandidates,
  } = useAdmissionsStore();

  // Local state for data from API
  const [planningEvents, setPlanningEvents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [modules, setModules] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [students, setStudents] = useState([]);
  const [pedagogicalTeam, setPedagogicalTeam] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch all reference data from API
  const fetchReferenceData = async () => {
    try {
      const [roomsData, modulesData, promotionsData, studentsData, usersData] = await Promise.all([
        apiService.getRooms(),
        apiService.getModules(),
        apiService.getPromotions(),
        apiService.getStudents(),
        apiService.getUsers(),
      ]);

      // Transform rooms to have both id and _id for compatibility
      setRooms((roomsData || []).map(room => ({ ...room, id: room._id })));

      // Transform modules to have both id and _id
      setModules((modulesData || []).map(m => ({ ...m, id: m._id })));

      // Transform promotions to have both id and _id
      setPromotions((promotionsData || []).map(p => ({ ...p, id: p._id })));

      // Transform students to have both id and _id
      setStudents((studentsData.students || studentsData || []).map(s => ({ ...s, id: s._id })));

      // Filter users to get pedagogical team (teachers, pedagogy staff)
      const pedagogues = (usersData.users || usersData || [])
        .filter(u => ['pedagogy', 'teacher', 'director', 'staff'].includes(u.role))
        .map(u => ({ ...u, id: u._id }));
      setPedagogicalTeam(pedagogues);
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    }
  };

  // Helper to normalize event data from API
  const normalizeEvent = (e) => ({
    ...e,
    // Ensure date is in YYYY-MM-DD format for grouping
    date: e.date ? new Date(e.date).toISOString().split('T')[0] : e.date,
    // Extract IDs if populated objects are returned
    roomId: e.roomId?._id || e.roomId || '',
    roomName: e.roomId?.name || e.roomName || '',
    moduleId: e.moduleId?._id || e.moduleId || '',
    moduleCode: e.moduleId?.code || e.moduleCode || '',
    moduleName: e.moduleId?.name || e.moduleName || '',
    promotionId: e.promotionId?._id || e.promotionId || '',
    promotionName: e.promotionId?.name || e.promotionName || '',
    // Handle pedagogos array
    pedagogoIds: (e.pedagogoIds || []).map(p => p?._id || p),
    instructor: e.instructor || (e.pedagogoIds || [])
      .filter(p => p?.firstName)
      .map(p => `${p.firstName} ${p.lastName}`)
      .join(' & ') || '',
  });

  // Fetch planning events from API
  const fetchPlanningEvents = async (params = {}) => {
    try {
      setIsLoading(true);
      const response = await apiService.getPlanningEvents(params);
      // API returns { events, total, ... }
      const events = (response.events || []).map(normalizeEvent);
      setPlanningEvents(events);
    } catch (error) {
      console.error('Erreur lors du chargement des événements:', error);
      setPlanningEvents([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial fetch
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
  const [viewMode, setViewMode] = useState('week'); // 'week', 'day', 'month', 'gantt'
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

  // Get week dates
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

  // Convertir les campagnes et interviews en événements de planning
  const admissionEvents = useMemo(() => {
    const events = [];

    // Ajouter les campagnes d'admission
    campaigns.forEach(campaign => {
      if (campaign.startDate && campaign.endDate) {
        // Créer un événement pour la période complète de la campagne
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

    // Ajouter les entretiens planifiés
    interviews.forEach(interview => {
      if (interview.dateTime) {
        const datetime = new Date(interview.dateTime);
        const date = datetime.toISOString().split('T')[0];
        const startTime = datetime.toTimeString().substring(0, 5);
        const endDateTime = new Date(datetime.getTime() + 60 * 60 * 1000); // +1h par défaut
        const endTime = endDateTime.toTimeString().substring(0, 5);

        // Trouver le candidat pour afficher son nom
        const candidate = admissionCandidates.find(c => c.id === interview.candidateId);
        const candidateName = candidate ? `${candidate.firstName} ${candidate.lastName}` : 'Candidat';

        events.push({
          id: `interview-${interview.id}`,
          type: 'admission_interview',
          title: `Entretien - ${candidateName}`,
          date,
          startTime,
          endTime,
          promotionId: null, // Les entretiens ne sont pas liés à une promo spécifique
          moduleCode: 'ADMISSION',
          instructor: interview.interviewer,
          description: `Entretien d'admission (${interview.interviewType || 'non spécifié'})`,
          isAdmission: true,
          admissionInterviewId: interview.id,
        });
      }
    });

    return events;
  }, [campaigns, interviews, admissionCandidates]);

  // Combiner les événements du planning avec les événements d'admission
  const allEvents = useMemo(() => {
    return [...planningEvents, ...admissionEvents];
  }, [planningEvents, admissionEvents]);

  // Filter events by promo and type only (for month and gantt views)
  const baseFilteredEvents = useMemo(() => {
    return allEvents.filter(e => {
      const matchPromo = selectedPromo === 'all' || e.promotionId === selectedPromo;
      const matchType = filterType === 'all' || e.type === filterType;
      return matchPromo && matchType;
    });
  }, [allEvents, selectedPromo, filterType]);

  // Filter events for week view (includes week filter)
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
    // For day view, no week filtering needed - eventsByDate will filter by selectedDay
    return baseFilteredEvents;
  }, [baseFilteredEvents, selectedWeek, viewMode]);

  // Group events by date
  const eventsByDate = useMemo(() => {
    const grouped = {};
    // Use baseFilteredEvents for month view to show all events
    const eventsToGroup = viewMode === 'month' ? baseFilteredEvents : filteredEvents;

    eventsToGroup.forEach(event => {
      if (!grouped[event.date]) {
        grouped[event.date] = [];
      }
      grouped[event.date].push(event);
    });

    // Sort events by start time
    Object.keys(grouped).forEach(date => {
      grouped[date].sort((a, b) => a.startTime.localeCompare(b.startTime));
    });

    return grouped;
  }, [baseFilteredEvents, filteredEvents, viewMode]);

  const handleSaveEvent = async (eventData) => {
    try {
      setIsSaving(true);
      if (editEvent && editEvent._id) {
        // Update existing event
        const updatedEvent = await apiService.updatePlanningEvent(editEvent._id, eventData);
        setPlanningEvents(prev =>
          prev.map(e => e._id === editEvent._id ? normalizeEvent(updatedEvent) : e)
        );
      } else {
        // Create new event
        const newEvent = await apiService.createPlanningEvent(eventData);
        setPlanningEvents(prev => [...prev, normalizeEvent(newEvent)]);
      }
      setShowEventModal(false);
      setEditEvent(null);
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement:', error);
      alert('Erreur lors de l\'enregistrement de l\'événement');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteEvent = async (id) => {
    // Don't allow deleting admission events (they start with 'campaign-' or 'interview-')
    if (typeof id === 'string' && (id.startsWith('campaign-') || id.startsWith('interview-'))) {
      alert('Les événements d\'admission ne peuvent pas être supprimés depuis cette page.');
      return;
    }

    if (confirm('Êtes-vous sûr de vouloir supprimer cet événement ?')) {
      try {
        await apiService.deletePlanningEvent(id);
        setPlanningEvents(prev => prev.filter(e => e._id !== id));
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        alert('Erreur lors de la suppression de l\'événement');
      }
    }
  };

  const handleDuplicateEvent = async (event) => {
    // For admission events, just open modal with a copy
    if (event.isAdmission) {
      setEditEvent({ ...event, _id: null, id: null, date: event.date, isAdmission: false });
      setShowEventModal(true);
      return;
    }

    try {
      const duplicatedEvent = await apiService.duplicatePlanningEvent(event._id, event.date);
      const normalized = normalizeEvent(duplicatedEvent);
      setPlanningEvents(prev => [...prev, normalized]);
      // Open modal with duplicated event for editing
      setEditEvent(normalized);
      setShowEventModal(true);
    } catch (error) {
      console.error('Erreur lors de la duplication:', error);
      // Fallback to local duplication
      setEditEvent({ ...event, _id: null, id: null, date: event.date });
      setShowEventModal(true);
    }
  };

  const handleShiftPlanning = async (days) => {
    if (selectedPromo !== 'all') {
      try {
        await apiService.shiftPlanningEvents(selectedPromo, days);
        // Refresh events
        await fetchPlanningEvents();
      } catch (error) {
        console.error('Erreur lors du décalage:', error);
        alert('Erreur lors du décalage du planning');
      }
    } else {
      alert('Veuillez sélectionner une promotion pour décaler le planning');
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

  // Get all days in the month (including padding for calendar grid)
  const getMonthDays = (yearMonth) => {
    const [year, month] = yearMonth.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);

    // Get the day of week for the first day (0 = Sunday, 1 = Monday, etc.)
    let firstDayOfWeek = firstDay.getDay();
    // Convert Sunday (0) to 7 for Monday-based week
    firstDayOfWeek = firstDayOfWeek === 0 ? 7 : firstDayOfWeek;

    const days = [];

    // Add padding days from previous month
    const prevMonthLastDay = new Date(year, month - 1, 0);
    for (let i = firstDayOfWeek - 2; i >= 0; i--) {
      const date = new Date(prevMonthLastDay);
      date.setDate(prevMonthLastDay.getDate() - i);
      days.push({ date, isCurrentMonth: false });
    }

    // Add current month days
    for (let day = 1; day <= lastDay.getDate(); day++) {
      days.push({ date: new Date(year, month - 1, day), isCurrentMonth: true });
    }

    // Add padding days from next month to complete the grid (7 columns)
    const remainingDays = 7 - (days.length % 7);
    if (remainingDays < 7) {
      for (let day = 1; day <= remainingDays; day++) {
        days.push({ date: new Date(year, month, day), isCurrentMonth: false });
      }
    }

    return days;
  };

  // Drag & Drop handlers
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

    // Don't do anything if dropped on the same day or if it's an admission event
    if (draggedEvent.date === targetDateStr || draggedEvent.isAdmission) {
      setDraggedEvent(null);
      setDragOverDate(null);
      return;
    }

    // Update the event with the new date via API
    try {
      const updatedEvent = {
        ...draggedEvent,
        date: targetDateStr,
      };
      const savedEvent = await apiService.updatePlanningEvent(draggedEvent._id, updatedEvent);
      setPlanningEvents(prev =>
        prev.map(e => e._id === draggedEvent._id ? normalizeEvent(savedEvent) : e)
      );
    } catch (error) {
      console.error('Erreur lors du déplacement:', error);
      alert('Erreur lors du déplacement de l\'événement');
    }

    setDraggedEvent(null);
    setDragOverDate(null);
  };

  // Function to detect overlapping events and assign columns
  const getEventLayout = (events) => {
    if (events.length === 0) return [];

    // Convert time to minutes for easier comparison
    const timeToMinutes = (timeStr) => {
      const [h, m] = timeStr.split(':').map(Number);
      return h * 60 + m;
    };

    // Sort events by start time
    const sortedEvents = [...events].sort((a, b) =>
      timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
    );

    // Assign columns to events
    const layout = sortedEvents.map(event => ({
      ...event,
      column: 0,
      totalColumns: 1,
      startMinutes: timeToMinutes(event.startTime),
      endMinutes: timeToMinutes(event.endTime)
    }));

    // Find overlapping events and assign columns
    for (let i = 0; i < layout.length; i++) {
      const current = layout[i];
      const overlapping = [current];

      // Find all events that overlap with current
      for (let j = 0; j < layout.length; j++) {
        if (i === j) continue;
        const other = layout[j];

        // Check if they overlap
        if (
          (other.startMinutes < current.endMinutes && other.endMinutes > current.startMinutes)
        ) {
          overlapping.push(other);
        }
      }

      // Assign columns based on overlaps
      if (overlapping.length > 1) {
        overlapping.sort((a, b) => a.startMinutes - b.startMinutes);

        const usedColumns = new Set();
        overlapping.forEach((event, idx) => {
          // Find first available column
          let column = 0;
          while (usedColumns.has(column)) {
            column++;
          }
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Planning & Planification</h1>
          <p className="text-gray-500">Gestion des emplois du temps et réservations</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowBulkShiftModal(true)}
            className="px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium flex items-center gap-2"
          >
            <Move size={18} />
            Décaler planning
          </button>
          <button
            onClick={() => { setEditEvent(null); setShowEventModal(true); }}
            className="px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium flex items-center gap-2"
          >
            <Plus size={18} />
            Nouvel événement
          </button>
        </div>
      </div>

      {/* Filters & Navigation */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            {/* View Mode Selector */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('week')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'week' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Semaine
              </button>
              <button
                onClick={() => setViewMode('day')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'day' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Jour
              </button>
              <button
                onClick={() => setViewMode('month')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'month' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Mois
              </button>
              <button
                onClick={() => setViewMode('gantt')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                  viewMode === 'gantt' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Gantt
              </button>
            </div>

            <select
              value={selectedPromo}
              onChange={(e) => setSelectedPromo(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">Toutes les promotions</option>
              {promotions.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">Tous les types</option>
              {Object.entries(EVENT_TYPES).map(([key, val]) => (
                <option key={key} value={key}>{val.label}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigateWeek('prev')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={goToToday}
              className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
            >
              Aujourd'hui
            </button>
            <button
              onClick={() => navigateWeek('next')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Loading indicator */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-primary-600" size={32} />
          <span className="ml-3 text-gray-600">Chargement des événements...</span>
        </div>
      )}

      {/* Week View - Timeline Grid */}
      {!isLoading && viewMode === 'week' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {/* Header with days */}
          <div className="grid grid-cols-[80px_repeat(5,1fr)] border-b border-gray-200 sticky top-0 bg-white z-10">
            <div className="p-3 border-r border-gray-200"></div>
            {weekDates.map((date, idx) => {
              const isToday = date.toISOString().split('T')[0] === new Date().toISOString().split('T')[0];
              const dayName = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'][idx];
              const dateStr = date.toISOString().split('T')[0];
              const dayEvents = eventsByDate[dateStr] || [];
              const periods = dayEvents.filter(e => e.isPeriod);

              return (
                <div
                  key={idx}
                  className={`border-r border-gray-200 last:border-r-0 ${
                    isToday ? 'bg-primary-50' : ''
                  }`}
                >
                  <div className="text-center p-3">
                    <p className="text-xs font-medium text-gray-500">{dayName}</p>
                    <p className={`text-xl font-bold mt-1 ${
                      isToday ? 'text-primary-600' : 'text-gray-900'
                    }`}>
                      {date.getDate()}
                    </p>
                    <p className="text-xs text-gray-500">
                      {date.toLocaleDateString('fr-FR', { month: 'short' })}
                    </p>
                  </div>
                  {/* Display periods as badges */}
                  {periods.length > 0 && (
                    <div className="px-2 pb-2 space-y-1">
                      {periods.map(period => {
                        const periodType = EVENT_TYPES[period.type] || EVENT_TYPES.period;
                        return (
                          <div
                            key={period._id || period.id}
                            className={`${periodType.color} bg-opacity-20 border-l-2 ${periodType.color.replace('bg-', 'border-')} px-2 py-1 rounded text-[10px] cursor-pointer hover:bg-opacity-30 transition-all`}
                            onClick={() => setSelectedEventDetail(period)}
                            title={period.description}
                          >
                            <div className={`font-semibold ${periodType.color.replace('bg-', 'text-').replace('500', '700')}`}>
                              {period.title}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Timeline Grid */}
          <div className="relative overflow-y-auto max-h-[700px]">
            {/* Hour rows */}
            {Array.from({ length: 18 }, (_, i) => i + 6).map(hour => (
              <div key={hour} className="grid grid-cols-[80px_repeat(5,1fr)] border-b border-gray-100">
                {/* Hour label */}
                <div className="p-2 text-xs text-gray-500 font-medium border-r border-gray-200 bg-gray-50">
                  {String(hour).padStart(2, '0')}:00
                </div>

                {/* Day columns */}
                {weekDates.map((date, idx) => {
                  const dateStr = date.toISOString().split('T')[0];
                  const dayEvents = eventsByDate[dateStr] || [];

                  // Filter out periods from timeline (they're shown in header)
                  const timelineEvents = dayEvents.filter(e => !e.isPeriod);

                  // Get layout with overlap detection
                  const eventsWithLayout = getEventLayout(timelineEvents);

                  // Filter events that start during this hour
                  const hourStartingEvents = eventsWithLayout.filter(event => {
                    const [startHour] = event.startTime.split(':').map(Number);
                    return startHour === hour;
                  });

                  return (
                    <div
                      key={idx}
                      className={`relative min-h-[60px] border-r border-gray-200 last:border-r-0 transition-colors ${
                        dragOverDate === dateStr ? 'bg-primary-100' : ''
                      }`}
                      onDragOver={(e) => handleDragOver(e, dateStr)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, dateStr)}
                    >
                      {hourStartingEvents.map(event => {
                        const [startHour, startMin] = event.startTime.split(':').map(Number);
                        const [endHour, endMin] = event.endTime.split(':').map(Number);

                        // Calculate position and height
                        const startOffset = (startMin / 60) * 60; // pixels from top
                        const durationMinutes = (endHour * 60 + endMin) - (startHour * 60 + startMin);
                        const height = (durationMinutes / 60) * 60; // 60px per hour

                        // Calculate horizontal position for overlapping events
                        const widthPercent = 100 / event.totalColumns;
                        const leftPercent = widthPercent * event.column;

                        const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;
                        const room = event.roomId ? rooms.find(r => r.id === event.roomId) : null;

                        return (
                          <div
                            key={event._id || event.id}
                            draggable={!event.isPeriod}
                            onDragStart={(e) => handleDragStart(e, event)}
                            onDragEnd={handleDragEnd}
                            onClick={(e) => {
                              if (!draggedEvent) setSelectedEventDetail(event);
                            }}
                            className={`absolute ${eventType.color} bg-opacity-90 hover:bg-opacity-100 rounded-lg p-2 cursor-move transition-all border-l-4 border-white overflow-hidden shadow-sm ${
                              (draggedEvent?._id || draggedEvent?.id) === (event._id || event.id) ? 'opacity-50' : ''
                            }`}
                            style={{
                              top: `${startOffset}px`,
                              height: `${Math.max(height, 30)}px`,
                              left: `${leftPercent}%`,
                              width: `${widthPercent - 1}%`,
                            }}
                            title={`${event.title}\n${event.startTime} - ${event.endTime}\n${room?.name || 'Pas de salle'}\n(Glisser-déposer pour déplacer)`}
                          >
                            <div className="text-white h-full flex flex-col">
                              <div className="text-xs font-bold truncate">{event.startTime}</div>
                              <div className="text-xs truncate font-medium">{event.title}</div>
                              {room && height > 50 && (
                                <div className="text-[10px] opacity-75 truncate flex items-center gap-1 mt-1">
                                  <MapPin size={8} />
                                  {room.name}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Day View */}
      {!isLoading && viewMode === 'day' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden p-6">
          <div className="mb-4">
            <input
              type="date"
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="grid grid-cols-1 gap-3">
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
              <div className="text-center py-12 text-gray-400">
                Aucun événement pour ce jour
              </div>
            )}
          </div>
        </div>
      )}

      {/* Month View */}
      {!isLoading && viewMode === 'month' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {/* Month navigation */}
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <h2 className="text-xl font-bold text-gray-900">
              {new Date(selectedMonth + '-01').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
            </h2>
            <button
              onClick={() => navigateMonth('next')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Calendar grid */}
          <div className="p-4">
            {/* Day headers */}
            <div className="grid grid-cols-7 gap-2 mb-2">
              {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map(day => (
                <div key={day} className="text-center text-xs font-semibold text-gray-600 py-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar days */}
            <div className="grid grid-cols-7 gap-2">
              {getMonthDays(selectedMonth).map((dayInfo, idx) => {
                const dateStr = dayInfo.date.toISOString().split('T')[0];
                const dayEvents = eventsByDate[dateStr] || [];
                const periods = dayEvents.filter(e => e.isPeriod);
                const regularEvents = dayEvents.filter(e => !e.isPeriod);
                const isToday = dateStr === new Date().toISOString().split('T')[0];

                return (
                  <div
                    key={idx}
                    className={`min-h-[100px] border rounded-lg p-2 transition-colors ${
                      dayInfo.isCurrentMonth ? 'bg-white' : 'bg-gray-50'
                    } ${isToday ? 'ring-2 ring-primary-500' : 'border-gray-200'} ${
                      dragOverDate === dateStr ? 'bg-primary-100' : ''
                    }`}
                    onDragOver={(e) => handleDragOver(e, dateStr)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, dateStr)}
                  >
                    <div className={`text-sm font-semibold mb-1 ${
                      dayInfo.isCurrentMonth ? 'text-gray-900' : 'text-gray-400'
                    } ${isToday ? 'text-primary-600' : ''}`}>
                      {dayInfo.date.getDate()}
                    </div>

                    {/* Periods as mini badges */}
                    {periods.length > 0 && (
                      <div className="space-y-0.5 mb-1">
                        {periods.slice(0, 1).map(period => {
                          const periodType = EVENT_TYPES[period.type] || EVENT_TYPES.period;
                          return (
                            <div
                              key={period.id}
                              className={`text-[9px] px-1 py-0.5 rounded ${periodType.color} bg-opacity-20 truncate`}
                              title={period.title}
                            >
                              {period.title}
                            </div>
                          );
                        })}
                        {periods.length > 1 && (
                          <div className="text-[8px] text-gray-500">+{periods.length - 1}</div>
                        )}
                      </div>
                    )}

                    {/* Regular events as dots */}
                    <div className="space-y-0.5">
                      {regularEvents.slice(0, 3).map(event => {
                        const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;
                        return (
                          <div
                            key={event._id || event.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, event)}
                            onDragEnd={handleDragEnd}
                            onClick={() => setSelectedEventDetail(event)}
                            className={`text-[9px] px-1 py-0.5 rounded ${eventType.color} text-white truncate cursor-move hover:opacity-80 transition-opacity`}
                            title={`${event.startTime} - ${event.title}`}
                          >
                            {event.startTime} {event.title}
                          </div>
                        );
                      })}
                      {regularEvents.length > 3 && (
                        <div className="text-[8px] text-gray-500 pl-1">+{regularEvents.length - 3} autres</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Gantt View */}
      {!isLoading && viewMode === 'gantt' && (() => {
        // Get promotions to display
        const promosToDisplay = selectedPromo === 'all'
          ? promotions
          : promotions.filter(p => p.id === selectedPromo);

        if (promosToDisplay.length === 0) {
          return (
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden p-6">
              <div className="text-center py-12 text-gray-400">
                <AlertCircle size={48} className="mx-auto mb-4 opacity-50" />
                <p>Aucune promotion trouvée</p>
              </div>
            </div>
          );
        }

        // Get all events for displayed promotions
        const allEvents = planningEvents
          .filter(e => promosToDisplay.some(p => p.id === e.promotionId))
          .filter(e => filterType === 'all' || e.type === filterType)
          .sort((a, b) => a.date.localeCompare(b.date));

        if (allEvents.length === 0) {
          return (
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden p-6">
              <div className="text-center py-12 text-gray-400">
                <AlertCircle size={48} className="mx-auto mb-4 opacity-50" />
                <p>Aucun événement planifié</p>
              </div>
            </div>
          );
        }

        // Determine timeline based on actual promotions' start and end dates
        // Use the earliest start date and latest end date from promotions with events
        const promosWithEvents = promosToDisplay.filter(p =>
          allEvents.some(e => e.promotionId === p.id)
        );

        let startDate, endDate;

        if (promosWithEvents.length > 0) {
          // Get actual promotion dates if available
          const promoStartDates = promosWithEvents
            .filter(p => p.startDate)
            .map(p => new Date(p.startDate));
          const promoEndDates = promosWithEvents
            .filter(p => p.endDate)
            .map(p => new Date(p.endDate));

          // Use promotion dates if available, otherwise fallback to event dates
          if (promoStartDates.length > 0) {
            startDate = new Date(Math.min(...promoStartDates));
          } else {
            startDate = new Date(allEvents[0].date);
          }

          if (promoEndDates.length > 0) {
            endDate = new Date(Math.max(...promoEndDates));
          } else {
            endDate = new Date(allEvents[allEvents.length - 1].date);
          }
        } else {
          // Fallback to event dates
          startDate = new Date(allEvents[0].date);
          endDate = new Date(allEvents[allEvents.length - 1].date);
        }

        // Calculate total days and weeks
        const totalDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
        const totalWeeks = Math.ceil(totalDays / 7);

        // Group events by promotion, module, then show each event individually
        const ganttData = [];
        promosToDisplay.forEach(promo => {
          const promoEvents = allEvents.filter(e => e.promotionId === promo.id);

          if (promoEvents.length === 0) return;

          const eventsByModule = {};
          promoEvents.forEach(event => {
            const moduleKey = event.moduleCode || 'Autres';
            if (!eventsByModule[moduleKey]) {
              eventsByModule[moduleKey] = {
                events: [],
                moduleId: event.moduleId,
              };
            }
            eventsByModule[moduleKey].events.push(event);
          });

          // Sort events within each module by date
          Object.values(eventsByModule).forEach(module => {
            module.events.sort((a, b) => new Date(a.date) - new Date(b.date));
          });

          ganttData.push({
            promo,
            modules: eventsByModule,
          });
        });

        return (
          <div className="bg-white rounded-2xl border border-gray-100">
            {/* Header section - not scrollable */}
            <div className="p-6 pb-0">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    Vue Gantt - Planning {selectedPromo === 'all' ? 'Global' : 'Promotion'}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Du {startDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} au {endDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })} • {totalDays} jours
                  </p>
                </div>
              </div>
            </div>

            {/* Timeline header - Sticky - collé sous le header principal (h-16 = 64px) */}
            <div className="sticky top-16 bg-white z-20 border-b-2 border-gray-200 shadow-sm">
              <div className="overflow-x-auto px-6">
                <div className="min-w-[1200px]">
                  <div className="flex py-3">
                    <div className="w-80 flex-shrink-0 font-bold text-gray-800 text-base">
                      {selectedPromo === 'all' ? 'Promotion / Module' : 'Module'}
                    </div>
                    <div className="flex-1 relative h-12">
                      {/* Month markers */}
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
                            <div
                              key={`${currentDate.getFullYear()}-${currentDate.getMonth()}`}
                              className="absolute border-r border-gray-300"
                              style={{
                                left: `${monthStartOffset}%`,
                                width: `${monthWidth}%`,
                                height: '100%'
                              }}
                            >
                              <div className="text-sm font-semibold text-gray-700 px-2">
                                {currentDate.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}
                              </div>
                            </div>
                          );

                          currentDate.setMonth(currentDate.getMonth() + 1);
                        }
                        return months;
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Scrollable content */}
            <div className="p-6 pt-0">
              <div className="overflow-x-auto mt-6">
                <div className="min-w-[1200px]">

                  {/* Gantt rows grouped by promotion */}
                  {ganttData.map(({ promo, modules: eventsByModule }) => (
                    <div key={promo.id} className="mb-8">
                      {/* Promotion header (only if showing multiple promos) */}
                      {selectedPromo === 'all' && (
                        <div className="flex items-center mb-3 bg-primary-50 p-3 rounded-lg border-l-4 border-primary-500">
                          <div className="w-80 flex-shrink-0 font-bold text-primary-700 text-base">
                            {promo.name}
                          </div>
                          <div className="flex-1 text-sm text-gray-600">
                            {Object.keys(eventsByModule).length} module(s) • {allEvents.filter(e => e.promotionId === promo.id).length} événement(s)
                          </div>
                        </div>
                      )}

                      {/* Module rows - Group events by phase name */}
                      <div className="space-y-1">
                        {Object.entries(eventsByModule).map(([moduleCode, { events, moduleId }]) => {
                          const module = modules.find(m => m.code === moduleCode);

                          // Group events by base title (remove (X/Y) pattern)
                          const eventsByPhase = {};
                          events.forEach(event => {
                            // Extract base title by removing (1/4), (2/4) etc.
                            const baseTitle = event.title.replace(/\s*\(\d+\/\d+\)\s*$/, '').trim();
                            if (!eventsByPhase[baseTitle]) {
                              eventsByPhase[baseTitle] = [];
                            }
                            eventsByPhase[baseTitle].push(event);
                          });

                          return (
                            <div key={`${promo.id}-${moduleCode}`} className="space-y-1">
                              {/* Module header */}
                              <div className="flex items-center py-1 bg-gray-50 rounded px-2 mt-3">
                                <div className="w-80 flex-shrink-0 pr-4">
                                  <div className="font-bold text-gray-800 text-sm truncate" title={module?.name}>
                                    {selectedPromo === 'all' && <span className="text-gray-400 mr-2">└</span>}
                                    {moduleCode}
                                  </div>
                                </div>
                                <div className="flex-1 text-xs text-gray-500">
                                  {Object.keys(eventsByPhase).length} phase{Object.keys(eventsByPhase).length > 1 ? 's' : ''} • {events.length} événement{events.length > 1 ? 's' : ''}
                                </div>
                              </div>

                              {/* Phases grouped */}
                              {Object.entries(eventsByPhase).map(([phaseTitle, phaseEvents]) => {
                                // Sort events by date
                                const sortedEvents = [...phaseEvents].sort((a, b) => new Date(a.date) - new Date(b.date));
                                const firstEvent = sortedEvents[0];
                                const lastEvent = sortedEvents[sortedEvents.length - 1];

                                const phaseStartDate = new Date(firstEvent.date);
                                const phaseEndDate = new Date(lastEvent.date);

                                const phaseStartOffset = ((phaseStartDate - startDate) / (1000 * 60 * 60 * 24)) / totalDays * 100;
                                const phaseDuration = ((phaseEndDate - phaseStartDate) / (1000 * 60 * 60 * 24) + 1) / totalDays * 100;

                                const eventType = EVENT_TYPES[firstEvent.type] || EVENT_TYPES.other;

                                return (
                                  <div key={phaseTitle} className="flex items-center group hover:bg-gray-50 py-1 px-2 rounded transition-colors">
                                    <div className="w-80 flex-shrink-0 pr-4 pl-6">
                                      <div className="font-medium text-gray-700 text-xs truncate" title={phaseTitle}>
                                        {phaseTitle}
                                      </div>
                                      <div className="text-[10px] text-gray-500 mt-0.5">
                                        {phaseStartDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} - {phaseEndDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                                        {sortedEvents.length > 1 && ` • ${sortedEvents.length} session${sortedEvents.length > 1 ? 's' : ''}`}
                                      </div>
                                    </div>
                                    <div className="flex-1 relative h-8 bg-gray-50 rounded border border-gray-200">
                                      <div
                                        className={`absolute h-full ${eventType.color} rounded flex items-center px-2 cursor-pointer hover:opacity-90 transition-all hover:shadow-md border border-white`}
                                        style={{
                                          left: `${Math.max(0, phaseStartOffset)}%`,
                                          width: `${Math.max(phaseDuration, 1.5)}%`,
                                        }}
                                        onClick={() => setSelectedEventDetail(firstEvent)}
                                        title={`${phaseTitle}\n${phaseStartDate.toLocaleDateString('fr-FR')} - ${phaseEndDate.toLocaleDateString('fr-FR')}\nType: ${eventType.label}\n${sortedEvents.length} session(s)\nCliquer pour voir les détails`}
                                      >
                                        <span className="text-white text-[10px] font-bold truncate">
                                          {eventType.label}
                                        </span>
                                        {sortedEvents.length > 1 && (
                                          <span className="ml-auto bg-white/30 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                                            {sortedEvents.length}
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Legend */}
              <div className="mt-8 pt-6 border-t-2 border-gray-200">
                <p className="text-sm font-semibold text-gray-700 mb-3">Légende des types d'événements :</p>
                <div className="flex flex-wrap gap-4">
                  {Object.entries(EVENT_TYPES).slice(0, 6).map(([key, val]) => (
                    <div key={key} className="flex items-center gap-2">
                      <div className={`w-4 h-4 ${val.color} rounded border-2 border-white shadow-sm`}></div>
                      <span className="text-sm font-medium text-gray-700">{val.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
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

      {/* Event Detail Modal */}
      {selectedEventDetail && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setSelectedEventDetail(null)}>
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-100 p-6 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900">{selectedEventDetail.title}</h2>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditEvent(selectedEventDetail);
                      setShowEventModal(true);
                      setSelectedEventDetail(null);
                    }}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2"
                  >
                    <Edit2 size={16} />
                    Modifier
                  </button>
                  <button onClick={() => setSelectedEventDetail(null)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <X size={20} />
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                {(() => {
                  const eventType = EVENT_TYPES[selectedEventDetail.type] || EVENT_TYPES.other;
                  const EventIcon = eventType.icon;
                  return (
                    <>
                      <div className={`w-12 h-12 ${eventType.color} rounded-xl flex items-center justify-center`}>
                        <EventIcon size={24} className="text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Type</p>
                        <p className="font-medium text-gray-900">{eventType.label}</p>
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Date</p>
                  <p className="font-medium text-gray-900">{new Date(selectedEventDetail.date).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Horaires</p>
                  <p className="font-medium text-gray-900">{selectedEventDetail.startTime} - {selectedEventDetail.endTime} ({selectedEventDetail.duration}h)</p>
                </div>
              </div>

              {selectedEventDetail.roomId && (() => {
                const room = rooms.find(r => r.id === selectedEventDetail.roomId);
                return room ? (
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Salle</p>
                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-gray-400" />
                      <p className="font-medium text-gray-900">{room.name} (Capacité: {room.capacity})</p>
                    </div>
                  </div>
                ) : null;
              })()}

              {selectedEventDetail.instructor && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Intervenant(s)</p>
                  <div className="flex items-center gap-2">
                    <Users size={16} className="text-gray-400" />
                    <p className="font-medium text-gray-900">{selectedEventDetail.instructor}</p>
                  </div>
                </div>
              )}

              {selectedEventDetail.moduleCode && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Module</p>
                  <p className="font-medium text-gray-900">{selectedEventDetail.moduleCode}</p>
                </div>
              )}

              {selectedEventDetail.deliveryMode && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Mode de livraison</p>
                  <p className="font-medium text-gray-900">
                    {DELIVERY_MODES[selectedEventDetail.deliveryMode]?.label || selectedEventDetail.deliveryMode}
                  </p>
                </div>
              )}

              {selectedEventDetail.description && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Description</p>
                  <p className="text-gray-900">{selectedEventDetail.description}</p>
                </div>
              )}

              {selectedEventDetail.status && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Statut</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                    selectedEventDetail.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                    selectedEventDetail.status === 'tentative' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {selectedEventDetail.status === 'confirmed' ? 'Confirmé' :
                     selectedEventDetail.status === 'tentative' ? 'Provisoire' : 'Brouillon'}
                  </span>
                </div>
              )}
            </div>

            <div className="border-t border-gray-100 p-6 flex gap-3">
              <button
                onClick={() => handleDuplicateEvent(selectedEventDetail)}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors font-medium flex items-center justify-center gap-2"
              >
                <Copy size={18} />
                Dupliquer
              </button>
              <button
                onClick={() => {
                  if (confirm('Êtes-vous sûr de vouloir supprimer cet événement ?')) {
                    handleDeleteEvent(selectedEventDetail.id);
                    setSelectedEventDetail(null);
                  }
                }}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-medium flex items-center justify-center gap-2"
              >
                <Trash2 size={18} />
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
