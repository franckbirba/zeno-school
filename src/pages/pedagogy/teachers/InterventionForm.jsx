import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import {
  FormPage, FormField, FormRow, Input, Select, Textarea, Toast, useToast,
} from '../../../components/ui';

const INTERVENTION_TYPE_OPTIONS = [
  { value: 'cours', label: 'Cours' },
  { value: 'td', label: 'TD' },
  { value: 'tp', label: 'TP' },
  { value: 'projet', label: 'Projet' },
  { value: 'soutenance', label: 'Soutenance' },
  { value: 'autre', label: 'Autre' },
];

export default function InterventionForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addTeacherIntervention } = useApiStore();
  const { toastProps, showToast } = useToast();

  const [formData, setFormData] = useState({
    moduleName: '',
    type: 'cours',
    date: '',
    hours: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.moduleName || !formData.date || !formData.hours) return;

    setSubmitting(true);
    try {
      await addTeacherIntervention(id, {
        ...formData,
        hours: Number(formData.hours),
        status: 'planned',
      });
      navigate(`/teachers/${id}?tab=interventions`);
    } catch (error) {
      console.error('Error adding intervention:', error);
      showToast('Erreur lors de l\'ajout', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const sections = [
    {
      title: 'Details de l\'intervention',
      icon: Calendar,
      content: (
        <>
          <FormField label="Module / Matiere" required>
            <Input
              value={formData.moduleName}
              onChange={(e) => handleChange('moduleName', e.target.value)}
              placeholder="Ex: Algorithmique avancee"
            />
          </FormField>
          <FormRow cols={2}>
            <FormField label="Type">
              <Select
                value={formData.type}
                onChange={(val) => handleChange('type', val)}
                options={INTERVENTION_TYPE_OPTIONS}
              />
            </FormField>
            <FormField label="Date" required>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => handleChange('date', e.target.value)}
              />
            </FormField>
          </FormRow>
          <FormRow cols={2}>
            <FormField label="Heures" required>
              <Input
                type="number"
                min="0.5"
                step="0.5"
                value={formData.hours}
                onChange={(e) => handleChange('hours', e.target.value)}
                placeholder="Ex: 3"
              />
            </FormField>
          </FormRow>
          <FormField label="Notes">
            <Textarea
              value={formData.notes}
              onChange={(val) => handleChange('notes', val)}
              rows={2}
              placeholder="Notes additionnelles..."
            />
          </FormField>
        </>
      ),
    },
  ];

  return (
    <>
      <FormPage
        title="Nouvelle intervention"
        subtitle="Ajouter une intervention pour cet enseignant"
        icon={Calendar}
        backPath={`/teachers/${id}?tab=interventions`}
        onSubmit={handleSubmit}
        submitLabel="Ajouter"
        submitting={submitting}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
