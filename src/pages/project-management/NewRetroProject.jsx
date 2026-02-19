import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePlanningStore } from '../../store/planningStore';
import { useApiStore } from '../../store/apiStore';
import { PLANNING_TEMPLATES } from '../../config/planning';
import {
  FormPage,
  FormField,
  FormRow,
  Input,
  Textarea,
  Card,
  Stack,
  Flex,
  Grid,
  Inline,
  Badge,
  Text,
  Small,
  Heading,
  Toast,
  useToast,
  ColorPicker,
} from '../../components/ui';
import {
  GanttChartSquare,
  Clock,
  LayoutGrid,
  Layers,
  Check,
} from 'lucide-react';

/**
 * NewRetroProject - Form page for creating a retro-planning project from a template
 *
 * URL: /retro-planning/new
 * Replaces the old Modal approach — all state in URL, no modals.
 *
 * Flow:
 *   Section 1: Choose a template (hardcoded + DB templates)
 *   Section 2: Configure project details (name, dates, manager, color)
 *   Submit → createProjectFromTemplate → navigate to /retro-planning
 */
export default function NewRetroProject() {
  const navigate = useNavigate();
  const { showToast, toastProps } = useToast();
  const { createProjectFromTemplate } = usePlanningStore();
  const { planningTemplates: dbTemplates, fetchPlanningTemplates, fetchRetroProjects, fetchRetroTasks } = useApiStore();

  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    manager: '',
    startDate: '',
    endDate: '',
    color: '#6366f1',
  });

  // Fetch DB templates on mount
  useEffect(() => {
    fetchPlanningTemplates();
  }, [fetchPlanningTemplates]);

  // Merge hardcoded + DB templates
  const allTemplates = useMemo(() => {
    const fromDb = (dbTemplates || [])
      .filter((t) => t.isActive !== false)
      .map((t) => ({
        ...t,
        id: t._id || t.id,
        name: t.name,
        description: t.description || '',
        duration: t.duration || `${t.durationValue || '?'} ${t.durationUnit || ''}`,
        color: t.color || '#8B5CF6',
        categories: t.categories || [],
        _isDbTemplate: true,
      }));
    return [...PLANNING_TEMPLATES, ...fromDb];
  }, [dbTemplates]);

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template);

    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() + 1);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 6);

    setFormData({
      name: `${template.name} ${startDate.getFullYear()}`,
      description: template.description || '',
      manager: '',
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      color: template.color || '#6366f1',
    });
  };

  const isValid = selectedTemplate && formData.name.trim().length > 0 && formData.startDate;

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    if (!isValid) return;

    setSubmitting(true);
    try {
      await createProjectFromTemplate(selectedTemplate, formData);
      // Refresh the project list and tasks in apiStore so Dataset shows the new data
      await Promise.all([fetchRetroProjects(), fetchRetroTasks()]);
      showToast('Projet cree avec succes', 'success');
      navigate('/retro-planning');
    } catch (err) {
      showToast('Erreur: ' + err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }, [isValid, selectedTemplate, formData, createProjectFromTemplate, fetchRetroProjects, fetchRetroTasks, navigate, showToast]);

  const totalTasks = selectedTemplate
    ? selectedTemplate.categories.reduce((sum, cat) => sum + (cat.tasks?.length || 0), 0)
    : 0;

  const sections = [
    {
      title: 'Choix du modele',
      content: (
        <Grid columns={2} gap={4}>
          {allTemplates.map((template) => {
            const isSelected = selectedTemplate?.id === template.id;
            const catCount = template.categories?.length || 0;
            const taskCount = template.categories?.reduce(
              (sum, cat) => sum + (cat.tasks?.length || 0), 0
            ) || 0;

            return (
              <Card
                key={template.id}
                bordered
                hover
                onClick={() => handleSelectTemplate(template)}
                className={`p-5 cursor-pointer transition-all ${
                  isSelected
                    ? 'ring-2 ring-primary-500 border-primary-500'
                    : ''
                }`}
              >
                <Flex align="start" justify="between" className="mb-3">
                  <Heading level={4}>{template.name}</Heading>
                  <Inline gap={2}>
                    {template._isDbTemplate && (
                      <Badge variant="info" className="text-xs">Personnalise</Badge>
                    )}
                    {isSelected && (
                      <div className="w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center">
                        <Check size={12} className="text-white" />
                      </div>
                    )}
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: template.color }}
                    />
                  </Inline>
                </Flex>
                <Text variant="body" muted className="mb-3 line-clamp-2">
                  {template.description}
                </Text>
                <Inline gap={4}>
                  <Inline gap={1}>
                    <Clock size={14} strokeWidth={1.5} className="text-gray-400" />
                    <Small muted>{template.duration}</Small>
                  </Inline>
                  <Inline gap={1}>
                    <Layers size={14} strokeWidth={1.5} className="text-gray-400" />
                    <Small muted>{catCount} categories</Small>
                  </Inline>
                  <Small muted>{taskCount} taches</Small>
                </Inline>
              </Card>
            );
          })}
        </Grid>
      ),
    },
  ];

  // Add configuration section only when a template is selected
  if (selectedTemplate) {
    sections.push({
      title: `Configuration du projet (${selectedTemplate.name} - ${totalTasks} taches)`,
      content: (
        <Stack gap={4}>
          <FormField label="Nom du projet" required>
            <Input
              value={formData.name}
              onChange={(e) => setFormData((d) => ({ ...d, name: e.target.value }))}
              placeholder="Ex: Rentree Tek1 2026-2027"
            />
          </FormField>

          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData((d) => ({ ...d, description: e.target.value }))}
              rows={2}
              placeholder="Description du projet"
            />
          </FormField>

          <FormRow cols={2}>
            <FormField label="Date de debut" required>
              <Input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData((d) => ({ ...d, startDate: e.target.value }))}
              />
            </FormField>
            <FormField label="Date de fin">
              <Input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData((d) => ({ ...d, endDate: e.target.value }))}
              />
            </FormField>
          </FormRow>

          <FormRow cols={2}>
            <FormField label="Responsable">
              <Input
                value={formData.manager}
                onChange={(e) => setFormData((d) => ({ ...d, manager: e.target.value }))}
                placeholder="Ex: Direction"
              />
            </FormField>
            <FormField label="Couleur">
              <ColorPicker
                value={formData.color}
                onChange={(color) => setFormData((d) => ({ ...d, color }))}
              />
            </FormField>
          </FormRow>
        </Stack>
      ),
    });
  }

  return (
    <>
      <FormPage
        title="Nouveau Projet"
        icon={GanttChartSquare}
        backPath="/retro-planning"
        onSubmit={handleSubmit}
        submitLabel="Creer le projet"
        submitting={submitting}
        submitDisabled={!isValid}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
