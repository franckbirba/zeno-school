import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import {
  FormPage, FormField, Input, Select, Textarea, Toast, useToast,
} from '../../../components/ui';

const RATING_OPTIONS = [
  { value: '5', label: '5 — Excellent' },
  { value: '4', label: '4 — Tres bien' },
  { value: '3', label: '3 — Bien' },
  { value: '2', label: '2 — Moyen' },
  { value: '1', label: '1 — Insuffisant' },
];

export default function EvaluationForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addTeacherEvaluation } = useApiStore();
  const { toastProps, showToast } = useToast();

  const [formData, setFormData] = useState({
    evaluatorName: '',
    rating: '4',
    comment: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.rating) return;

    setSubmitting(true);
    try {
      await addTeacherEvaluation(id, {
        ...formData,
        rating: Number(formData.rating),
      });
      navigate(`/teachers/${id}?tab=evaluations`);
    } catch (error) {
      console.error('Error adding evaluation:', error);
      showToast('Erreur lors de l\'ajout', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const sections = [
    {
      title: 'Evaluation',
      icon: Star,
      content: (
        <>
          <FormField label="Evaluateur">
            <Input
              value={formData.evaluatorName}
              onChange={(e) => handleChange('evaluatorName', e.target.value)}
              placeholder="Nom de l'evaluateur"
            />
          </FormField>
          <FormField label="Note" required>
            <Select
              value={formData.rating}
              onChange={(val) => handleChange('rating', val)}
              options={RATING_OPTIONS}
            />
          </FormField>
          <FormField label="Commentaire">
            <Textarea
              value={formData.comment}
              onChange={(val) => handleChange('comment', val)}
              rows={3}
              placeholder="Commentaires sur la prestation..."
            />
          </FormField>
        </>
      ),
    },
  ];

  return (
    <>
      <FormPage
        title="Nouvelle evaluation"
        subtitle="Evaluer cet enseignant"
        icon={Star}
        backPath={`/teachers/${id}?tab=evaluations`}
        onSubmit={handleSubmit}
        submitLabel="Ajouter"
        submitting={submitting}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
