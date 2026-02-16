import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FileText, Info, Settings, ToggleLeft } from 'lucide-react';
import { useFormsStore } from '../../../store/formsStore';
import {
  Page,
  FormPage,
  FormField,
  FormRow,
  Input,
  Select,
  Textarea,
  Checkbox,
  NumberInput,
  LoadingSpinner,
  Center,
  Toast,
  useToast,
} from '../../../components/ui';

const CONTEXT_OPTIONS = [
  { value: 'admission', label: 'Preinscription' },
  { value: 'enrollment', label: 'Inscription definitive' },
  { value: 'satisfaction', label: 'Satisfaction' },
  { value: 'campus_life', label: 'Vie du campus' },
  { value: 'feedback', label: 'Feedback general' },
  { value: 'evaluation', label: 'Evaluation' },
  { value: 'survey', label: 'Sondage divers' },
];

const ROLE_OPTIONS = [
  { value: 'candidate', label: 'Candidat' },
  { value: 'student', label: 'Etudiant' },
  { value: 'alumni', label: 'Alumni' },
  { value: 'staff', label: 'Personnel' },
];

/**
 * FormManagerForm - Create/Edit form configuration page
 * Uses the formsStore for CRUD operations on form configurations.
 */
export default function FormManagerForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const {
    forms,
    getFormById,
    addForm,
    updateForm,
  } = useFormsStore();

  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    surveyId: '',
    title: '',
    description: '',
    context: 'admission',
    targetRole: 'candidate',
    order: 1,
    active: true,
    required: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const { toastProps, showToast } = useToast();

  // Load existing form data in edit mode
  useEffect(() => {
    if (isEdit) {
      const existingForm = getFormById(id);
      if (existingForm) {
        setFormData({
          surveyId: existingForm.surveyId || '',
          title: existingForm.title || '',
          description: existingForm.description || '',
          context: existingForm.context || 'admission',
          targetRole: existingForm.targetRole || 'candidate',
          order: existingForm.order ?? 1,
          active: existingForm.active !== false,
          required: existingForm.required === true,
        });
      }
    }
    setLoading(false);
  }, [isEdit, id, forms, getFormById]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = 'Le titre est requis';
    }
    if (!formData.context) {
      newErrors.context = 'Le contexte est requis';
    }
    if (!formData.targetRole) {
      newErrors.targetRole = 'Le role cible est requis';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        surveyId: formData.surveyId.trim(),
        title: formData.title.trim(),
        description: formData.description.trim(),
        context: formData.context,
        targetRole: formData.targetRole,
        order: formData.order,
        active: formData.active,
        required: formData.required,
      };

      if (isEdit) {
        updateForm(id, payload);
      } else {
        addForm(payload);
      }

      navigate('/forms-manager');
    } catch (error) {
      console.error('Error saving form:', error);
      showToast('Erreur lors de l\'enregistrement', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Page>
        <Center className="h-96">
          <LoadingSpinner size="lg" />
        </Center>
      </Page>
    );
  }

  const sections = [
    {
      title: 'Informations generales',
      icon: Info,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Titre du formulaire" required error={errors.title}>
              <Input
                type="text"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder="Ex: Formulaire de preinscription"
              />
            </FormField>
            <FormField label="Survey ID (Formbricks)" hint="Identifiant du formulaire dans Formbricks">
              <Input
                type="text"
                value={formData.surveyId}
                onChange={(e) => handleChange('surveyId', e.target.value)}
                placeholder="Ex: clx..."
              />
            </FormField>
          </FormRow>

          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
              placeholder="Decrivez l'objectif de ce formulaire..."
            />
          </FormField>
        </>
      ),
    },
    {
      title: 'Configuration',
      icon: Settings,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Contexte" required error={errors.context}>
              <Select
                value={formData.context}
                onChange={(val) => handleChange('context', val)}
                options={CONTEXT_OPTIONS}
              />
            </FormField>
            <FormField label="Role cible" required error={errors.targetRole}>
              <Select
                value={formData.targetRole}
                onChange={(val) => handleChange('targetRole', val)}
                options={ROLE_OPTIONS}
              />
            </FormField>
          </FormRow>

          <FormField label="Ordre d'affichage" hint="Determine l'ordre d'affichage dans le portail">
            <NumberInput
              value={formData.order}
              onChange={(val) => handleChange('order', val)}
              min={1}
              max={999}
              step={1}
            />
          </FormField>
        </>
      ),
    },
    {
      title: 'Options',
      icon: ToggleLeft,
      content: (
        <>
          <Checkbox
            checked={formData.active}
            onChange={(val) => handleChange('active', val)}
            label="Formulaire actif (visible dans les portails)"
          />
          <Checkbox
            checked={formData.required}
            onChange={(val) => handleChange('required', val)}
            label="Formulaire obligatoire"
          />
        </>
      ),
    },
  ];

  return (
    <>
      <FormPage
        title={isEdit ? 'Modifier le formulaire' : 'Nouveau formulaire'}
        subtitle={isEdit ? formData.title : 'Configurer un nouveau formulaire'}
        icon={FileText}
        backPath="/forms-manager"
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Enregistrer' : 'Creer le formulaire'}
        submitting={submitting}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
