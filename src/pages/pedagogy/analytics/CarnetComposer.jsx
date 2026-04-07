import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Plus } from 'lucide-react';
import apiService from '../../../services/apiService';
import { useAuthStore } from '../../../store/authStore';
import {
  Card,
  CardContent,
  Stack,
  Flex,
  Button,
  Text,
  Muted,
  Input,
  Textarea,
  Select,
  DateInput,
  TimeInput,
  NumberInput,
  Checkbox,
  useToast,
} from '../../../components/ui';
import {
  ENTRY_TYPES,
  TYPE_CONFIG,
  COMMENT_CATEGORIES,
  VISIBILITY_OPTIONS,
  ALERT_TYPE_OPTIONS,
  SEVERITY_OPTIONS,
  SANCTION_TYPE_OPTIONS,
  TRACKING_TYPE_OPTIONS,
  CONVOCATION_TYPE_OPTIONS,
  COUNCIL_TYPE_OPTIONS,
  DECISION_OPTIONS,
} from './carnet-constants';

// === Initial form data per type ===
const INITIAL_DATA = {
  comments: { content: '', category: 'general', visibility: 'staff' },
  alerts: { title: '', description: '', type: 'attendance', severity: 'medium' },
  sanctions: { type: 'warning', reason: '', startDate: '', notifiedStudent: false, notifiedParents: false },
  tracking: { type: 'meeting', description: '', participants: '', outcomes: '' },
  convocations: { type: 'disciplinary', reason: '', date: '', time: '', location: '' },
  tig: { reason: '', hoursRequired: '', tigType: '', deadline: '' },
  decisions: { councilType: 'class_council', decision: 'pass', details: '', conditions: '' },
};

// === Type pill component (text-only, no emoji/icons) ===
function TypePill({ entry, isActive, onClick }) {
  const config = TYPE_CONFIG[entry.id];
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); onClick(entry.id); }}
      className={`
        inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium
        transition-all cursor-pointer whitespace-nowrap
        ${isActive
          ? 'text-white shadow-sm'
          : 'bg-[var(--bg-base)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-high)]'
        }
      `}
      style={isActive ? { backgroundColor: config?.color || 'var(--accent-primary)' } : undefined}
    >
      {entry.label}
    </button>
  );
}

// === Main component ===
export default function CarnetComposer({ studentId, onEntryAdded }) {
  const [expanded, setExpanded] = useState(false);
  const [selectedType, setSelectedType] = useState('comments');
  const [formData, setFormData] = useState({ ...INITIAL_DATA.comments });
  const [submitting, setSubmitting] = useState(false);
  const [tigTypes, setTigTypes] = useState([]);
  const firstInputRef = useRef(null);
  const user = useAuthStore(s => s.user);
  const toast = useToast();

  // Fetch TIG types from settings
  useEffect(() => {
    apiService.getSettings?.()
      .then(res => {
        if (res?.data?.tigTypes) {
          setTigTypes(res.data.tigTypes.map(t => ({ value: t, label: t })));
        }
      })
      .catch(() => {});
  }, []);

  // Auto-focus first input when expanding
  useEffect(() => {
    if (expanded && firstInputRef.current) {
      const timer = setTimeout(() => firstInputRef.current.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [expanded, selectedType]);

  const handleExpand = useCallback((typeId) => {
    const type = typeId || 'comments';
    setSelectedType(type);
    setFormData({ ...INITIAL_DATA[type] });
    setExpanded(true);
  }, []);

  const handleTypeChange = useCallback((typeId) => {
    setSelectedType(typeId);
    setFormData({ ...INITIAL_DATA[typeId] });
  }, []);

  const handleCancel = useCallback(() => {
    setExpanded(false);
    setSelectedType('comments');
    setFormData({ ...INITIAL_DATA.comments });
  }, []);

  // Accept both raw values (from Select/Textarea) and events (from Input/native)
  const updateField = useCallback((field, valueOrEvent) => {
    const value = valueOrEvent?.target !== undefined ? valueOrEvent.target.value : valueOrEvent;
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleSubmit = useCallback(async () => {
    setSubmitting(true);
    try {
      const authorFields = {
        author: user?.name || user?.email || 'Unknown',
        authorId: user?.id,
      };

      switch (selectedType) {
        case 'comments':
          await apiService.addPedagogicalComment(studentId, {
            content: formData.content,
            category: formData.category,
            visibility: formData.visibility,
            ...authorFields,
          });
          break;
        case 'alerts':
          await apiService.addPedagogicalAlert(studentId, {
            type: formData.type,
            severity: formData.severity,
            title: formData.title,
            description: formData.description,
            ...authorFields,
          });
          break;
        case 'sanctions':
          await apiService.addPedagogicalSanction(studentId, {
            type: formData.type,
            reason: formData.reason,
            startDate: formData.startDate,
            notifiedStudent: formData.notifiedStudent,
            notifiedParents: formData.notifiedParents,
            ...authorFields,
          });
          break;
        case 'tracking':
          await apiService.addPedagogicalTracking(studentId, {
            type: formData.type,
            description: formData.description,
            participants: formData.participants,
            outcomes: formData.outcomes,
            ...authorFields,
          });
          break;
        case 'convocations':
          await apiService.addPedagogicalConvocation(studentId, {
            type: formData.type,
            reason: formData.reason,
            date: formData.date,
            time: formData.time,
            location: formData.location,
            organizer: authorFields.author,
            organizerId: authorFields.authorId,
          });
          break;
        case 'tig':
          await apiService.createTIG(studentId, {
            reason: formData.reason,
            hoursRequired: Number(formData.hoursRequired) || 0,
            tigType: formData.tigType,
            deadline: formData.deadline,
            assignedBy: authorFields.author,
            assignedById: authorFields.authorId,
          });
          break;
        case 'decisions':
          await apiService.post(`/pedagogical-records/${studentId}/council-decisions`, {
            councilType: formData.councilType,
            decision: formData.decision,
            details: formData.details,
            conditions: formData.conditions,
            ...authorFields,
          });
          break;
        default:
          break;
      }

      toast.showToast('Entree ajoutee avec succes', 'success');
      handleCancel();
      onEntryAdded?.();
    } catch (err) {
      toast.showToast(err?.message || 'Erreur lors de l\'ajout', 'error');
    } finally {
      setSubmitting(false);
    }
  }, [selectedType, formData, studentId, user, toast, handleCancel, onEntryAdded]);

  // Keyboard handler for comment quick-submit
  const handleKeyDown = useCallback((e) => {
    if (selectedType === 'comments' && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (formData.content?.trim()) handleSubmit();
    }
  }, [selectedType, formData.content, handleSubmit]);

  // === Collapsed state ===
  if (!expanded) {
    return (
      <Card
        className="cursor-pointer hover:border-[var(--border-strong)] transition-colors"
        onClick={() => handleExpand('comments')}
      >
        <CardContent className="py-3.5 px-5">
          <Flex align="center" gap="3">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent-primary)]/10 flex items-center justify-center flex-shrink-0">
              <Plus size={18} className="text-[var(--accent-primary)]" />
            </div>
            <Text className="flex-1 text-base text-[var(--text-tertiary)]">Ajouter a l&apos;histoire...</Text>
          </Flex>
        </CardContent>
      </Card>
    );
  }

  // === Expanded state ===
  const typeConfig = TYPE_CONFIG[selectedType];

  return (
    <Card className="border-[var(--border-strong)]">
      <CardContent className="py-4 px-4">
        <Stack gap="4">
          {/* Type selector pills */}
          <Flex gap="2" className="flex-wrap">
            {ENTRY_TYPES.map(entry => (
              <TypePill
                key={entry.id}
                entry={entry}
                isActive={entry.id === selectedType}
                onClick={handleTypeChange}
              />
            ))}
          </Flex>

          {/* Dynamic form fields */}
          <div className="space-y-3">
            {selectedType === 'comments' && (
              <>
                <Textarea
                  ref={firstInputRef}
                  placeholder="Votre commentaire..."
                  value={formData.content}
                  onChange={v => updateField('content', v)}
                  onKeyDown={handleKeyDown}
                  rows={3}
                  className="text-base"
                />
                <Flex gap="3" className="flex-wrap">
                  <div className="flex-1 min-w-[180px]">
                    <Select
                      label="Categorie"
                      value={formData.category}
                      onChange={v => updateField('category', v)}
                      options={COMMENT_CATEGORIES}
                    />
                  </div>
                  <div className="flex-1 min-w-[180px]">
                    <Select
                      label="Visibilite"
                      value={formData.visibility}
                      onChange={v => updateField('visibility', v)}
                      options={VISIBILITY_OPTIONS}
                    />
                  </div>
                </Flex>
              </>
            )}

            {selectedType === 'alerts' && (
              <>
                <Input
                  ref={firstInputRef}
                  placeholder="Titre de l'alerte"
                  value={formData.title}
                  onChange={v => updateField('title', v)}
                  className="text-base"
                />
                <Textarea
                  placeholder="Description..."
                  value={formData.description}
                  onChange={v => updateField('description', v)}
                  rows={3}
                  className="text-base"
                />
                <Flex gap="3" className="flex-wrap">
                  <div className="flex-1 min-w-[180px]">
                    <Select
                      label="Type"
                      value={formData.type}
                      onChange={v => updateField('type', v)}
                      options={ALERT_TYPE_OPTIONS}
                    />
                  </div>
                  <div className="flex-1 min-w-[180px]">
                    <Select
                      label="Severite"
                      value={formData.severity}
                      onChange={v => updateField('severity', v)}
                      options={SEVERITY_OPTIONS}
                    />
                  </div>
                </Flex>
              </>
            )}

            {selectedType === 'sanctions' && (
              <>
                <Select
                  ref={firstInputRef}
                  label="Type de sanction"
                  value={formData.type}
                  onChange={v => updateField('type', v)}
                  options={SANCTION_TYPE_OPTIONS}
                />
                <Textarea
                  placeholder="Motif de la sanction..."
                  value={formData.reason}
                  onChange={v => updateField('reason', v)}
                  rows={3}
                  className="text-base"
                />
                <DateInput
                  label="Date de debut"
                  value={formData.startDate}
                  onChange={v => updateField('startDate', v)}
                />
                <Flex gap="4" className="flex-wrap">
                  <Checkbox
                    label="Etudiant notifie"
                    checked={formData.notifiedStudent}
                    onChange={v => updateField('notifiedStudent', v)}
                  />
                  <Checkbox
                    label="Parents notifies"
                    checked={formData.notifiedParents}
                    onChange={v => updateField('notifiedParents', v)}
                  />
                </Flex>
              </>
            )}

            {selectedType === 'tracking' && (
              <>
                <Select
                  ref={firstInputRef}
                  label="Type de suivi"
                  value={formData.type}
                  onChange={v => updateField('type', v)}
                  options={TRACKING_TYPE_OPTIONS}
                />
                <Textarea
                  placeholder="Description du suivi..."
                  value={formData.description}
                  onChange={v => updateField('description', v)}
                  rows={3}
                  className="text-base"
                />
                <Input
                  placeholder="Participants (separes par des virgules)"
                  value={formData.participants}
                  onChange={v => updateField('participants', v)}
                  className="text-base"
                />
                <Textarea
                  placeholder="Resultats / outcomes..."
                  value={formData.outcomes}
                  onChange={v => updateField('outcomes', v)}
                  rows={2}
                  className="text-base"
                />
              </>
            )}

            {selectedType === 'convocations' && (
              <>
                <Select
                  ref={firstInputRef}
                  label="Type de convocation"
                  value={formData.type}
                  onChange={v => updateField('type', v)}
                  options={CONVOCATION_TYPE_OPTIONS}
                />
                <Input
                  placeholder="Motif de la convocation"
                  value={formData.reason}
                  onChange={v => updateField('reason', v)}
                  className="text-base"
                />
                <Flex gap="3" className="flex-wrap">
                  <div className="flex-1 min-w-[180px]">
                    <DateInput
                      label="Date"
                      value={formData.date}
                      onChange={v => updateField('date', v)}
                    />
                  </div>
                  <div className="flex-1 min-w-[180px]">
                    <TimeInput
                      label="Heure"
                      value={formData.time}
                      onChange={v => updateField('time', v)}
                    />
                  </div>
                </Flex>
                <Input
                  placeholder="Lieu"
                  value={formData.location}
                  onChange={v => updateField('location', v)}
                  className="text-base"
                />
              </>
            )}

            {selectedType === 'tig' && (
              <>
                <Textarea
                  ref={firstInputRef}
                  placeholder="Motif du TIG..."
                  value={formData.reason}
                  onChange={v => updateField('reason', v)}
                  rows={3}
                  className="text-base"
                />
                <Flex gap="3" className="flex-wrap">
                  <div className="flex-1 min-w-[180px]">
                    <NumberInput
                      label="Heures requises"
                      value={formData.hoursRequired}
                      onChange={v => updateField('hoursRequired', v)}
                      min={1}
                    />
                  </div>
                  <div className="flex-1 min-w-[180px]">
                    <Select
                      label="Type de TIG"
                      value={formData.tigType}
                      onChange={v => updateField('tigType', v)}
                      options={tigTypes.length > 0 ? tigTypes : [{ value: '', label: 'Chargement...' }]}
                    />
                  </div>
                </Flex>
                <DateInput
                  label="Date limite"
                  value={formData.deadline}
                  onChange={v => updateField('deadline', v)}
                />
              </>
            )}

            {selectedType === 'decisions' && (
              <>
                <Select
                  ref={firstInputRef}
                  label="Type de conseil"
                  value={formData.councilType}
                  onChange={v => updateField('councilType', v)}
                  options={COUNCIL_TYPE_OPTIONS}
                />
                <Select
                  label="Decision"
                  value={formData.decision}
                  onChange={v => updateField('decision', v)}
                  options={DECISION_OPTIONS}
                />
                <Textarea
                  placeholder="Details de la decision..."
                  value={formData.details}
                  onChange={v => updateField('details', v)}
                  rows={3}
                  className="text-base"
                />
                <Input
                  placeholder="Conditions (le cas echeant)"
                  value={formData.conditions}
                  onChange={v => updateField('conditions', v)}
                  className="text-base"
                />
              </>
            )}
          </div>

          {/* Actions */}
          <Flex justify="end" gap="2">
            <Button variant="ghost" size="lg" onClick={handleCancel} disabled={submitting}>
              Annuler
            </Button>
            <Button
              variant="primary-solid"
              size="lg"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting ? 'Publication...' : 'Publier'}
            </Button>
          </Flex>
        </Stack>
      </CardContent>
    </Card>
  );
}
