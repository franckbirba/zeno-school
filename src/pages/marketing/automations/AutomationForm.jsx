import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApiStore } from '../../../store/apiStore';
import {
  Page,
  Button, IconButton,
  Input, Textarea, Select,
  FormField, FormRow,
  Card, CardContent,
  Stack, Flex, Inline,
  Text, Strong, Caption, Muted, Title,
  Badge,
  Toggle,
  ChipInput,
  useToast,
} from '../../../components/ui';
import {
  Zap, Save, ChevronDown, ChevronUp, Settings2, ArrowLeft, Rocket,
} from 'lucide-react';
import WorkflowBuilder from './components/WorkflowBuilder';

const ENTITY_TYPE_OPTIONS = [
  { value: 'candidate', label: 'Candidat' },
  { value: 'student', label: 'Etudiant' },
  { value: 'contact', label: 'Contact' },
  { value: 'payment', label: 'Paiement' },
  { value: 'enrollment', label: 'Inscription' },
  { value: 'event', label: 'Evenement' },
];

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Brouillon', color: 'default' },
  { value: 'active', label: 'Active', color: 'success' },
  { value: 'paused', label: 'En pause', color: 'warning' },
];

export default function AutomationForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { showToast } = useToast();

  const automations = useApiStore(s => s.automations);
  const addAutomation = useApiStore(s => s.addAutomation);
  const updateAutomation = useApiStore(s => s.updateAutomation);
  const fetchAutomations = useApiStore(s => s.fetchAutomations);

  const [submitting, setSubmitting] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    entityType: 'candidate',
    status: 'draft',
    tags: [],
    trigger: { type: 'status_change', config: {} },
    actions: [],
  });

  // Load existing automation for edit
  useEffect(() => {
    if (isEdit && automations.length === 0) {
      fetchAutomations();
    }
  }, [isEdit, automations.length, fetchAutomations]);

  useEffect(() => {
    if (isEdit && automations.length > 0) {
      const found = automations.find(a => String(a._id || a.id) === String(id));
      if (found) {
        setFormData({
          name: found.name || '',
          description: found.description || '',
          entityType: found.entityType || 'candidate',
          status: found.status || 'draft',
          tags: found.tags || [],
          trigger: found.trigger || { type: 'status_change', config: {} },
          actions: found.actions || [],
        });
      }
    }
  }, [isEdit, automations, id]);

  const handleChange = useCallback((field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!formData.name.trim()) return;
    setSubmitting(true);
    try {
      if (isEdit) {
        await updateAutomation(id, formData);
        showToast('Automation mise a jour', 'success');
        navigate(`/marketing/automations/${id}`);
      } else {
        const result = await addAutomation(formData);
        showToast('Automation creee', 'success');
        navigate(`/marketing/automations/${result?._id || ''}`);
      }
    } catch (err) {
      showToast('Erreur lors de la sauvegarde', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const currentStatus = STATUS_OPTIONS.find(s => s.value === formData.status) || STATUS_OPTIONS[0];
  const isActive = formData.status === 'active';

  return (
    <Page>
      {/* ── Header: Title + Toggle + Actions ── */}
      <div className="max-w-3xl mx-auto w-full">
        <Flex align="start" justify="between" className="mb-8">
          <div className="flex-1 min-w-0">
            <Flex align="center" gap={3} className="mb-2">
              <IconButton
                icon={ArrowLeft}
                variant="ghost"
                onClick={() => navigate(isEdit ? `/marketing/automations/${id}` : '/marketing/automations')}
              />
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Nom de l'automation..."
                className="w-full text-xl font-bold bg-transparent border-0 outline-none focus:ring-0 placeholder:text-[var(--text-muted)] text-[var(--text-primary)]"
              />
            </Flex>
            <div className="pl-12">
              <input
                type="text"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Decrivez le parcours automatise de votre client..."
                className="w-full text-base bg-transparent border-0 outline-none focus:ring-0 placeholder:text-[var(--text-muted)] text-[var(--text-secondary)]"
              />
            </div>
          </div>

          <Inline gap={3} align="center" className="flex-shrink-0 pt-1">
            <Inline gap={2} align="center">
              <Text className={`text-sm font-medium ${isActive ? 'text-emerald-600' : 'text-[var(--text-muted)]'}`}>
                {isActive ? 'Active' : 'Inactive'}
              </Text>
              <Toggle
                checked={isActive}
                onChange={() => handleChange('status', isActive ? 'draft' : 'active')}
              />
            </Inline>
            <Button
              variant="ghost"
              icon={Settings2}
              onClick={() => setShowSettings(!showSettings)}
            />
          </Inline>
        </Flex>

        {/* ── Collapsible Settings Panel ── */}
        {showSettings && (
          <Card className="mb-8 rounded-2xl">
            <CardContent className="p-6">
              <Stack gap={4}>
                <FormRow cols={2}>
                  <FormField label="Type d'entite">
                    <Select
                      value={formData.entityType}
                      onChange={(e) => handleChange('entityType', e.target.value)}
                    >
                      {ENTITY_TYPE_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </Select>
                  </FormField>
                  <FormField label="Statut">
                    <Select
                      value={formData.status}
                      onChange={(e) => handleChange('status', e.target.value)}
                    >
                      {STATUS_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </Select>
                  </FormField>
                </FormRow>
                <FormField label="Tags">
                  <ChipInput
                    value={formData.tags}
                    onChange={(tags) => handleChange('tags', tags)}
                    placeholder="Ajouter des tags..."
                    allowCreate
                  />
                </FormField>
              </Stack>
            </CardContent>
          </Card>
        )}

        {/* ── Workflow Builder (Stitch visual flow) ── */}
        <WorkflowBuilder
          trigger={formData.trigger}
          actions={formData.actions}
          onTriggerChange={(trigger) => handleChange('trigger', trigger)}
          onActionsChange={(actions) => handleChange('actions', actions)}
        />

        {/* ── Bottom CTA ── */}
        <div className="flex justify-center mt-10 mb-8">
          <Button
            variant="primary-solid"
            icon={isEdit ? Save : Rocket}
            onClick={handleSubmit}
            disabled={submitting || !formData.name.trim()}
            className="px-8 py-3 text-base rounded-xl bg-emerald-600 hover:bg-emerald-700 border-emerald-600 hover:border-emerald-700"
          >
            {submitting ? 'Sauvegarde...' : isEdit ? 'Enregistrer' : 'Mettre en ligne'}
          </Button>
        </div>
      </div>
    </Page>
  );
}
