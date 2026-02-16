import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { GraduationCap, Info, Calendar, Settings } from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import {
  Page,
  FormPage,
  FormField,
  FormRow,
  Input,
  Select,
  SearchableSelect,
  Textarea,
  LoadingSpinner,
  Center,
  Toast,
  useToast,
} from '../../../components/ui';

const PROMOTION_STATUS_OPTIONS = [
  { value: 'planned', label: 'Planifiee' },
  { value: 'active', label: 'En cours' },
  { value: 'completed', label: 'Terminee' },
  { value: 'archived', label: 'Archivee' },
];

// Generate years dynamically
const currentYear = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 10 }, (_, i) => {
  const y = currentYear + 2 - i;
  return { value: String(y), label: String(y) };
});

/**
 * PromotionForm - Create/Edit promotion form page
 */
export default function PromotionForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const {
    promotions,
    cursus,
    loading,
    fetchPromotions,
    fetchCursus,
    addPromotion,
    updatePromotion,
  } = useApiStore();

  const { toastProps, showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    year: currentYear,
    cursusId: '',
    startDate: '',
    endDate: '',
    status: 'planned',
    capacity: 30,
    description: '',
    airtableTableId: '',
  });

  // Fetch data on mount
  useEffect(() => {
    if (promotions.length === 0) fetchPromotions();
    if (cursus.length === 0) fetchCursus();
  }, [fetchPromotions, fetchCursus, promotions.length, cursus.length]);

  // Load promotion data in edit mode
  useEffect(() => {
    if (isEdit && promotions.length > 0) {
      const promotion = promotions.find(p => (p._id || p.id) === id);
      if (promotion) {
        setFormData({
          name: promotion.name || '',
          code: promotion.code || '',
          year: promotion.year || currentYear,
          cursusId: promotion.cursusId || '',
          startDate: promotion.startDate ? promotion.startDate.split('T')[0] : '',
          endDate: promotion.endDate ? promotion.endDate.split('T')[0] : '',
          status: promotion.status || 'planned',
          capacity: promotion.capacity || 30,
          description: promotion.description || '',
          airtableTableId: promotion.airtableTableId || '',
        });
      }
    }
  }, [isEdit, id, promotions]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Le nom est requis';
    }
    if (!formData.cursusId) {
      newErrors.cursusId = 'Le cursus est requis';
    }
    if (!formData.startDate) {
      newErrors.startDate = 'La date de debut est requise';
    }
    if (!formData.endDate) {
      newErrors.endDate = 'La date de fin est requise';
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
      const promotionData = {
        name: formData.name.trim(),
        code: formData.code.trim() || undefined,
        year: parseInt(formData.year),
        cursusId: formData.cursusId,
        startDate: formData.startDate,
        endDate: formData.endDate,
        status: formData.status,
        capacity: parseInt(formData.capacity) || 30,
        description: formData.description.trim() || undefined,
        airtableTableId: formData.airtableTableId.trim() || undefined,
      };

      if (isEdit) {
        await updatePromotion(id, promotionData);
      } else {
        await addPromotion(promotionData);
      }

      navigate('/promotions');
    } catch (error) {
      console.error('Error saving promotion:', error);
      showToast(`Erreur: ${error.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading.promotions || loading.cursus) {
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
            <FormField label="Nom de la promotion" required error={errors.name}>
              <Input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Ex: TEK5 Abidjan 2025"
              />
            </FormField>
            <FormField label="Code">
              <Input
                type="text"
                value={formData.code}
                onChange={(e) => handleChange('code', e.target.value.toUpperCase())}
                placeholder="Ex: TEK5-ABJ-2025"
              />
            </FormField>
          </FormRow>

          <FormRow cols={2}>
            <FormField label="Cursus" required error={errors.cursusId}>
              <SearchableSelect
                fullWidth
                value={formData.cursusId}
                onChange={(val) => handleChange('cursusId', val)}
                options={cursus.map(c => ({ value: c._id || c.id, label: c.name }))}
                placeholder="Selectionner un cursus"
              />
            </FormField>
            <FormField label="Annee">
              <Select
                fullWidth
                value={String(formData.year)}
                onChange={(val) => handleChange('year', val)}
                options={YEAR_OPTIONS}
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Periode',
      icon: Calendar,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Date de debut" required error={errors.startDate}>
              <Input
                type="date"
                value={formData.startDate}
                onChange={(e) => handleChange('startDate', e.target.value)}
              />
            </FormField>
            <FormField label="Date de fin" required error={errors.endDate}>
              <Input
                type="date"
                value={formData.endDate}
                onChange={(e) => handleChange('endDate', e.target.value)}
              />
            </FormField>
          </FormRow>

          <FormRow cols={2}>
            <FormField label="Statut">
              <Select
                fullWidth
                value={formData.status}
                onChange={(val) => handleChange('status', val)}
                options={PROMOTION_STATUS_OPTIONS}
              />
            </FormField>
            <FormField label="Capacite (places)">
              <Input
                type="number"
                min="1"
                value={formData.capacity}
                onChange={(e) => handleChange('capacity', e.target.value)}
                placeholder="30"
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Configuration avancee',
      icon: Settings,
      content: (
        <>
          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
              placeholder="Description de la promotion..."
            />
          </FormField>

          <FormField label="Airtable Table ID" hint="Pour l'import de candidats (optionnel)">
            <Input
              type="text"
              value={formData.airtableTableId}
              onChange={(e) => handleChange('airtableTableId', e.target.value)}
              placeholder="Ex: tbl0nMwHqrgWB1y0u"
              className="font-mono"
            />
          </FormField>
        </>
      ),
    },
  ];

  return (
    <>
      <FormPage
        title={isEdit ? 'Modifier la promotion' : 'Nouvelle promotion'}
        subtitle={isEdit ? formData.name : 'Creer une nouvelle promotion'}
        icon={GraduationCap}
        backPath="/promotions"
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Enregistrer' : 'Creer la promotion'}
        submitting={submitting}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
