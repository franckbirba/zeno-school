import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApiStore } from '../../../store/apiStore';
import {
  FormPage,
  FormField,
  FormRow,
  Input,
  Textarea,
  ColorPicker,
  ChipInput,
  Stack,
  Flex,
  Inline,
  Select,
  Button,
  IconButton,
  Card,
  Badge,
  Text,
  Small,
  Muted,
  Label,
  Toast,
  useToast,
} from '../../../components/ui';
import {
  LayoutTemplate,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  GripVertical,
  Layers,
  ListTodo,
} from 'lucide-react';

// Default new category
const newCategory = () => ({
  id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  label: '',
  color: '#6366f1',
  tasks: [],
});

// Default new task
const newTask = () => ({
  id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  label: '',
  description: '',
  offset: 0,
  duration: 1,
  lead: '',
  status: 'not_started',
  tags: [],
  dependencies: [],
  automationType: 'none',
  automationConfig: {},
});

/**
 * PlanningTemplateForm - Formulaire création/édition de template
 * Includes full category & task editing
 */
export default function PlanningTemplateForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { showToast, toastProps } = useToast();

  const {
    planningTemplates: templates,
    fetchPlanningTemplates,
    createPlanningTemplate,
    updatePlanningTemplate,
  } = useApiStore();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    durationValue: 6,
    durationUnit: 'months',
    color: '#8B5CF6',
    icon: '📋',
  });

  const [categories, setCategories] = useState([]);
  const [expandedCats, setExpandedCats] = useState(new Set());
  const [submitting, setSubmitting] = useState(false);

  const isValid = formData.name.trim().length > 0;

  // Load templates on mount
  useEffect(() => {
    if (templates.length === 0) {
      fetchPlanningTemplates();
    }
  }, [templates.length, fetchPlanningTemplates]);

  // Load template for edit mode
  useEffect(() => {
    if (isEdit && templates.length > 0) {
      const found = templates.find(t => (t._id || t.id) === id);
      if (found) {
        const durationMatch = found.duration?.match(/^(\d+)\s*(mois|semaines?|jours?|months?|weeks?|days?)$/i);
        const durationValue = durationMatch ? parseInt(durationMatch[1]) : (found.durationValue || 6);
        const durationUnit = durationMatch
          ? (durationMatch[2].toLowerCase().startsWith('mois') || durationMatch[2].toLowerCase().startsWith('month') ? 'months'
            : durationMatch[2].toLowerCase().startsWith('semaine') || durationMatch[2].toLowerCase().startsWith('week') ? 'weeks'
            : 'days')
          : (found.durationUnit || 'months');

        setFormData({
          name: found.name,
          description: found.description || '',
          durationValue,
          durationUnit,
          color: found.color || '#8B5CF6',
          icon: found.icon || '📋',
        });

        setCategories((found.categories || []).map(cat => ({
          id: cat.id || `cat-${Math.random().toString(36).slice(2, 8)}`,
          label: cat.label || cat.name || '',
          color: cat.color || '#6366f1',
          tasks: (cat.tasks || []).map(t => ({
            id: t.id || `task-${Math.random().toString(36).slice(2, 8)}`,
            label: t.label || t.title || '',
            description: t.description || '',
            offset: t.offset ?? 0,
            duration: t.duration ?? 1,
            lead: t.lead || '',
            status: t.status || 'not_started',
            tags: t.tags || [],
            dependencies: t.dependencies || [],
          })),
        })));

        // Expand all categories by default in edit mode
        setExpandedCats(new Set((found.categories || []).map((_, i) => i)));
      }
    }
  }, [templates, id, isEdit]);

  // --- Category handlers ---
  const addCategory = () => {
    setCategories(prev => [...prev, newCategory()]);
    setExpandedCats(prev => new Set([...prev, categories.length]));
  };

  const removeCategory = (idx) => {
    setCategories(prev => prev.filter((_, i) => i !== idx));
    setExpandedCats(prev => {
      const next = new Set();
      prev.forEach(i => {
        if (i < idx) next.add(i);
        else if (i > idx) next.add(i - 1);
      });
      return next;
    });
  };

  const updateCategory = (idx, field, value) => {
    setCategories(prev => prev.map((cat, i) =>
      i === idx ? { ...cat, [field]: value } : cat
    ));
  };

  const toggleCategory = (idx) => {
    setExpandedCats(prev => {
      const next = new Set(prev);
      next.has(idx) ? next.delete(idx) : next.add(idx);
      return next;
    });
  };

  // --- Task handlers ---
  const addTask = (catIdx) => {
    setCategories(prev => prev.map((cat, i) =>
      i === catIdx ? { ...cat, tasks: [...cat.tasks, newTask()] } : cat
    ));
  };

  const removeTask = (catIdx, taskIdx) => {
    setCategories(prev => prev.map((cat, i) =>
      i === catIdx
        ? { ...cat, tasks: cat.tasks.filter((_, j) => j !== taskIdx) }
        : cat
    ));
  };

  const updateTask = (catIdx, taskIdx, field, value) => {
    setCategories(prev => prev.map((cat, i) =>
      i === catIdx
        ? {
          ...cat,
          tasks: cat.tasks.map((t, j) =>
            j === taskIdx ? { ...t, [field]: value } : t
          ),
        }
        : cat
    ));
  };

  // --- Submit ---
  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const unitLabels = {
        months: 'mois',
        weeks: formData.durationValue > 1 ? 'semaines' : 'semaine',
        days: formData.durationValue > 1 ? 'jours' : 'jour',
      };
      const duration = `${formData.durationValue} ${unitLabels[formData.durationUnit]}`;

      const templateData = {
        name: formData.name,
        description: formData.description,
        duration,
        durationValue: formData.durationValue,
        durationUnit: formData.durationUnit,
        color: formData.color,
        icon: formData.icon,
        categories,
        isActive: true,
      };

      if (isEdit) {
        await updatePlanningTemplate(id, templateData);
        showToast('Modèle mis à jour', 'success');
      } else {
        await createPlanningTemplate(templateData);
        showToast('Modèle créé', 'success');
      }

      navigate('/planning-templates');
    } catch (err) {
      showToast('Erreur: ' + err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }, [formData, categories, isEdit, id, createPlanningTemplate, updatePlanningTemplate, navigate, showToast]);

  // --- Stats ---
  const totalTasks = categories.reduce((sum, cat) => sum + cat.tasks.length, 0);

  const sections = [
    {
      title: 'Informations generales',
      content: (
        <Stack gap={4}>
          <FormField label="Nom du modele" required>
            <Input
              value={formData.name}
              onChange={(e) => setFormData(d => ({ ...d, name: e.target.value }))}
              placeholder="Ex: Rentree Tek1"
            />
          </FormField>

          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData(d => ({ ...d, description: e.target.value }))}
              rows={3}
              placeholder="Description du modele de retro-planning"
            />
          </FormField>

          <FormRow cols={2}>
            <FormField label="Duree du planning">
              <Flex gap={2}>
                <Input
                  type="number"
                  min="1"
                  value={formData.durationValue}
                  onChange={(e) => setFormData(d => ({ ...d, durationValue: parseInt(e.target.value) || 1 }))}
                  className="w-24"
                />
                <Select
                  value={formData.durationUnit}
                  onChange={(val) => setFormData(d => ({ ...d, durationUnit: val }))}
                  options={[
                    { value: 'days', label: 'Jours' },
                    { value: 'weeks', label: 'Semaines' },
                    { value: 'months', label: 'Mois' },
                  ]}
                />
              </Flex>
            </FormField>
            <FormField label="Couleur">
              <ColorPicker
                value={formData.color}
                onChange={(color) => setFormData(d => ({ ...d, color }))}
              />
            </FormField>
          </FormRow>
        </Stack>
      ),
    },
    {
      title: `Catégories & Tâches (${categories.length} catégories, ${totalTasks} tâches)`,
      content: (
        <Stack gap={4}>
          {categories.length === 0 && (
            <Card className="p-8 text-center border-dashed">
              <Layers size={24} strokeWidth={1.5} className="mx-auto mb-3 text-gray-300" />
              <Muted>Aucune catégorie. Ajoutez-en une pour commencer.</Muted>
            </Card>
          )}

          {categories.map((cat, catIdx) => {
            const isExpanded = expandedCats.has(catIdx);
            return (
              <Card key={cat.id} className="overflow-hidden p-0" bordered>
                {/* Category header */}
                <div
                  className="flex items-center gap-3 px-4 py-3 cursor-pointer select-none hover:bg-gray-50 transition-colors"
                  onClick={() => toggleCategory(catIdx)}
                >
                  <div
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  {isExpanded
                    ? <ChevronDown size={16} strokeWidth={1.5} className="text-gray-400 shrink-0" />
                    : <ChevronRight size={16} strokeWidth={1.5} className="text-gray-400 shrink-0" />
                  }
                  <Text className="font-medium flex-1">
                    {cat.label || <Muted>Sans nom</Muted>}
                  </Text>
                  <Badge variant="neutral">
                    {cat.tasks.length} tâche{cat.tasks.length !== 1 ? 's' : ''}
                  </Badge>
                  <IconButton
                    icon={Trash2}
                    size="sm"
                    variant="danger-ghost"
                    onClick={(e) => { e.stopPropagation(); removeCategory(catIdx); }}
                    title="Supprimer la catégorie"
                  />
                </div>

                {/* Category edit + tasks */}
                {isExpanded && (
                  <div className="border-t border-gray-100">
                    {/* Category fields */}
                    <div className="px-4 py-3 bg-gray-50/50">
                      <Flex gap={3}>
                        <div className="flex-1">
                          <Input
                            value={cat.label}
                            onChange={(e) => updateCategory(catIdx, 'label', e.target.value)}
                            placeholder="Nom de la catégorie"
                          />
                        </div>
                        <div className="w-32">
                          <Input
                            type="color"
                            value={cat.color}
                            onChange={(e) => updateCategory(catIdx, 'color', e.target.value)}
                            className="h-10 cursor-pointer"
                          />
                        </div>
                      </Flex>
                    </div>

                    {/* Tasks list */}
                    <Stack gap={0} className="divide-y divide-gray-100">
                      {cat.tasks.map((task, taskIdx) => (
                        <div key={task.id} className="px-4 py-3">
                          <Stack gap={2}>
                            {/* Task row 1: label + delete */}
                            <Flex gap={2} align="center">
                              <Small className="text-gray-400 w-6 text-center shrink-0">{taskIdx + 1}</Small>
                              <Input
                                value={task.label}
                                onChange={(e) => updateTask(catIdx, taskIdx, 'label', e.target.value)}
                                placeholder="Nom de la tâche"
                                className="flex-1"
                              />
                              <IconButton
                                icon={Trash2}
                                size="sm"
                                variant="danger-ghost"
                                onClick={() => removeTask(catIdx, taskIdx)}
                                title="Supprimer"
                              />
                            </Flex>
                            {/* Task row 2: description */}
                            <div className="pl-8">
                              <Input
                                value={task.description}
                                onChange={(e) => updateTask(catIdx, taskIdx, 'description', e.target.value)}
                                placeholder="Description (optionnel)"
                                className="text-sm"
                              />
                            </div>
                            {/* Task row 3: offset, duration, lead */}
                            <Flex gap={2} className="pl-8">
                              <div className="w-24">
                                <Label className="text-xs text-gray-500 mb-0.5 block">Debut (J+)</Label>
                                <Input
                                  type="number"
                                  min="0"
                                  value={task.offset}
                                  onChange={(e) => updateTask(catIdx, taskIdx, 'offset', parseInt(e.target.value) || 0)}
                                />
                              </div>
                              <div className="w-24">
                                <Label className="text-xs text-gray-500 mb-0.5 block">Duree (j)</Label>
                                <Input
                                  type="number"
                                  min="1"
                                  value={task.duration}
                                  onChange={(e) => updateTask(catIdx, taskIdx, 'duration', parseInt(e.target.value) || 1)}
                                />
                              </div>
                              <div className="flex-1">
                                <Label className="text-xs text-gray-500 mb-0.5 block">Responsable</Label>
                                <Input
                                  value={task.lead}
                                  onChange={(e) => updateTask(catIdx, taskIdx, 'lead', e.target.value)}
                                  placeholder="Ex: Pedago"
                                />
                              </div>
                              <div className="flex-1">
                                <Label className="text-xs text-gray-500 mb-0.5 block">Tags</Label>
                                <ChipInput
                                  value={task.tags || []}
                                  onChange={(tags) => updateTask(catIdx, taskIdx, 'tags', tags)}
                                  placeholder="Ajouter un tag..."
                                />
                              </div>
                            </Flex>

                            {/* Automation config */}
                            <Flex gap={3} align="end">
                              <div className="w-40">
                                <Label className="text-xs text-gray-500 mb-0.5 block">Automation</Label>
                                <Select
                                  value={task.automationType || 'none'}
                                  onChange={(e) => updateTask(catIdx, taskIdx, 'automationType', e.target.value)}
                                >
                                  <option value="none">Manuel</option>
                                  <option value="auto">Automatisé</option>
                                  <option value="partial">Partiel</option>
                                </Select>
                              </div>
                              {task.automationType && task.automationType !== 'none' && (
                                <>
                                  <div className="w-44">
                                    <Label className="text-xs text-gray-500 mb-0.5 block">Déclencher sur</Label>
                                    <Select
                                      value={task.automationConfig?.triggeredOn || ''}
                                      onChange={(e) => updateTask(catIdx, taskIdx, 'automationConfig', {
                                        ...task.automationConfig,
                                        triggeredOn: e.target.value,
                                      })}
                                    >
                                      <option value="">Choisir...</option>
                                      <option value="task_start">Début de tâche</option>
                                      <option value="task_complete">Fin de tâche</option>
                                      <option value="task_overdue">Tâche en retard</option>
                                    </Select>
                                  </div>
                                  <div className="flex-1">
                                    <Label className="text-xs text-gray-500 mb-0.5 block">Description automation</Label>
                                    <Input
                                      value={task.automationConfig?.description || ''}
                                      onChange={(e) => updateTask(catIdx, taskIdx, 'automationConfig', {
                                        ...task.automationConfig,
                                        description: e.target.value,
                                      })}
                                      placeholder="Ex: Envoie un email de relance si DocuSeal non signé"
                                    />
                                  </div>
                                </>
                              )}
                            </Flex>
                          </Stack>
                        </div>
                      ))}
                    </Stack>

                    {/* Add task button */}
                    <div className="px-4 py-2 border-t border-gray-100">
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={Plus}
                        onClick={() => addTask(catIdx)}
                      >
                        Ajouter une tâche
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}

          <Button
            variant="secondary"
            icon={Plus}
            onClick={addCategory}
          >
            Ajouter une catégorie
          </Button>
        </Stack>
      ),
    },
  ];

  return (
    <>
      <FormPage
        title={isEdit ? 'Modifier le modele' : 'Nouveau modele'}
        icon={LayoutTemplate}
        backPath="/planning-templates"
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Enregistrer' : 'Créer'}
        submitting={submitting}
        submitDisabled={!isValid}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
