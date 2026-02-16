import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AlertTriangle, Info, Zap } from 'lucide-react';
import { useAuthStore } from '../../../../store/authStore';
import { useApiStore } from '../../../../store/apiStore';
import apiService from '../../../../services/apiService';
import {
  FormPage,
  FormRow,
  LoadingState,
  Page,
} from '../../../../components/ui';
import { Select, Textarea, Input, Label } from '../../../../components/ui';

const ALERT_TYPE_OPTIONS = [
  { value: 'attendance', label: 'Assiduite' },
  { value: 'grades', label: 'Notes' },
  { value: 'behavior', label: 'Comportement' },
  { value: 'health', label: 'Sante' },
  { value: 'financial', label: 'Financier' },
  { value: 'social', label: 'Social' },
  { value: 'other', label: 'Autre' },
];

const SEVERITY_OPTIONS = [
  { value: 'low', label: 'Faible' },
  { value: 'medium', label: 'Moyenne' },
  { value: 'high', label: 'Elevee' },
  { value: 'critical', label: 'Critique' },
];

export default function PedagogicalAlertForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { students, fetchStudents } = useApiStore();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    type: 'attendance',
    severity: 'medium',
    title: '',
    description: '',
    actionRequired: '',
  });

  useEffect(() => {
    if (students.length === 0) fetchStudents();
  }, [fetchStudents, students.length]);

  useEffect(() => {
    if (students.length > 0 && id) {
      const found = students.find(s =>
        (s._id === id) || (s.id === id) || (String(s._id) === String(id))
      );
      setStudent(found);
      setLoading(false);
    }
  }, [students, id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiService.addPedagogicalAlert(id, {
        ...formData,
        author: user?.name || user?.email,
        authorId: user?.id,
      });
      navigate(`/students/${id}/pedagogical`);
    } catch (error) {
      console.error('Error adding alert:', error);
      setSubmitting(false);
    }
  };

  if (loading || !student) {
    return (
      <Page>
        <LoadingState message="Chargement..." />
      </Page>
    );
  }

  const sections = [
    {
      title: 'Classification',
      icon: Info,
      content: (
        <FormRow>
          <div>
            <Label required>Type d'alerte</Label>
            <Select
              value={formData.type}
              onChange={(val) => setFormData({ ...formData, type: val })}
              options={ALERT_TYPE_OPTIONS}
              fullWidth
              required
            />
          </div>
          <div>
            <Label required>Gravite</Label>
            <Select
              value={formData.severity}
              onChange={(val) => setFormData({ ...formData, severity: val })}
              options={SEVERITY_OPTIONS}
              fullWidth
              required
            />
          </div>
        </FormRow>
      ),
    },
    {
      title: 'Details',
      icon: AlertTriangle,
      content: (
        <>
          <div>
            <Label required>Titre</Label>
            <Input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Ex: Absence repetee aux cours"
              required
            />
          </div>
          <div>
            <Label required>Description</Label>
            <Textarea
              value={formData.description}
              onChange={(value) => setFormData({ ...formData, description: value })}
              rows={4}
              placeholder="Details de la situation..."
              required
            />
          </div>
        </>
      ),
    },
    {
      title: 'Actions',
      icon: Zap,
      content: (
        <div>
          <Label>Action requise</Label>
          <Textarea
            value={formData.actionRequired}
            onChange={(value) => setFormData({ ...formData, actionRequired: value })}
            rows={3}
            placeholder="Actions a entreprendre..."
          />
        </div>
      ),
    },
  ];

  return (
    <FormPage
      title="Creer une alerte"
      subtitle={`${student.firstName} ${student.lastName}`}
      icon={AlertTriangle}
      backPath={`/students/${id}/pedagogical`}
      onSubmit={handleSubmit}
      submitLabel="Creer l'alerte"
      submitIcon={AlertTriangle}
      submitVariant="warning"
      submitting={submitting}
      submitDisabled={!formData.title || !formData.description}
      sections={sections}
    />
  );
}
