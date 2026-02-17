import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApiStore } from '../../../store/apiStore';
import {
  FormPage,
  FormField,
  Input,
  Textarea,
  ColorPicker,
  Stack,
  Flex,
  Select,
} from '../../../components/ui';
import { LayoutTemplate } from 'lucide-react';

/**
 * PlanningTemplateForm - Formulaire création/édition de template
 *
 * Routes:
 * - /planning/templates/new        → Création
 * - /planning/templates/:id/edit   → Édition
 */
export default function PlanningTemplateForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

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

  // Validation
  const isValid = formData.name.trim().length > 0;

  const [submitting, setSubmitting] = useState(false);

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
        // Parse existing duration string (e.g., "6 mois") into value + unit
        const durationMatch = found.duration?.match(/^(\d+)\s*(mois|semaines?|jours?|months?|weeks?|days?)$/i);
        const durationValue = durationMatch ? parseInt(durationMatch[1]) : 6;
        const durationUnit = durationMatch
          ? (durationMatch[2].toLowerCase().startsWith('mois') || durationMatch[2].toLowerCase().startsWith('month') ? 'months'
            : durationMatch[2].toLowerCase().startsWith('semaine') || durationMatch[2].toLowerCase().startsWith('week') ? 'weeks'
            : 'days')
          : 'months';

        setFormData({
          name: found.name,
          description: found.description || '',
          durationValue,
          durationUnit,
          color: found.color || '#8B5CF6',
          icon: found.icon || '📋',
        });
      }
    }
  }, [templates, id, isEdit]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Format duration as human-readable string
      const unitLabels = {
        months: formData.durationValue > 1 ? 'mois' : 'mois',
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
        categories: [],
        isActive: true,
      };

      if (isEdit) {
        // Update existing template
        console.log('📝 Updating template:', templateData);
        await updatePlanningTemplate(id, templateData);
      } else {
        // Create new template
        console.log('✨ Creating new template:', templateData);
        await createPlanningTemplate(templateData);
      }

      navigate('/planning-templates');
    } catch (err) {
      console.error('Error saving template:', err);
      alert('Erreur lors de la sauvegarde: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  }, [formData, isEdit, id, createPlanningTemplate, updatePlanningTemplate, navigate]);

  const sections = [
    {
      title: 'Informations générales',
      icon: LayoutTemplate,
      content: (
        <Stack gap={4}>
          <FormField label="Nom du modèle" required>
            <Input
              value={formData.name}
              onChange={(e) => setFormData(d => ({ ...d, name: e.target.value }))}
              placeholder="Ex: Rentrée Tek1"
            />
          </FormField>

          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData(d => ({ ...d, description: e.target.value }))}
              rows={3}
              placeholder="Description du modèle de rétro-planning"
            />
          </FormField>

          <FormField label="Durée du planning">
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
                onChange={(e) => setFormData(d => ({ ...d, durationUnit: e.target.value }))}
                className="flex-1"
              >
                <option value="days">Jours</option>
                <option value="weeks">Semaines</option>
                <option value="months">Mois</option>
              </Select>
            </Flex>
          </FormField>

          <FormField label="Couleur">
            <ColorPicker
              value={formData.color}
              onChange={(color) => setFormData(d => ({ ...d, color }))}
            />
          </FormField>

          <FormField label="Icône (emoji)">
            <Input
              value={formData.icon}
              onChange={(e) => setFormData(d => ({ ...d, icon: e.target.value }))}
              placeholder="📋"
              maxLength={2}
            />
          </FormField>
        </Stack>
      ),
    },
  ];

  return (
    <FormPage
      title={isEdit ? 'Modifier le modèle' : 'Nouveau modèle'}
      icon={LayoutTemplate}
      backPath="/planning-templates"
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Enregistrer' : 'Créer'}
      submitting={submitting}
      submitDisabled={!isValid}
      sections={sections}
    />
  );
}
