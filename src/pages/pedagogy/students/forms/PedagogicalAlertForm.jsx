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
import { Select, Textarea, Input } from '../../../../components/ui';

const ALERT_TYPES = [
  { id: 'attendance', label: 'Assiduite' },
  { id: 'grades', label: 'Notes' },
  { id: 'behavior', label: 'Comportement' },
  { id: 'health', label: 'Sante' },
  { id: 'financial', label: 'Financier' },
  { id: 'social', label: 'Social' },
  { id: 'other', label: 'Autre' },
];

const SEVERITY_LEVELS = [
  { id: 'low', label: 'Faible' },
  { id: 'medium', label: 'Moyenne' },
  { id: 'high', label: 'Elevee' },
  { id: 'critical', label: 'Critique' },
];

export default function PedagogicalAlertForm() {
  const { studentId } = useParams();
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
    if (students.length > 0 && studentId) {
      const found = students.find(s =>
        (s._id === studentId) || (s.id === studentId) || (String(s._id) === String(studentId))
      );
      setStudent(found);
      setLoading(false);
    }
  }, [students, studentId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiService.addPedagogicalAlert(studentId, {
        ...formData,
        author: user?.name || user?.email,
        authorId: user?.id,
      });
      navigate(`/students/${studentId}/pedagogical`);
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
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Type d'alerte <span className="text-[var(--accent-error)]">*</span>
            </label>
            <Select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              fullWidth
              required
            >
              {ALERT_TYPES.map(type => (
                <option key={type.id} value={type.id}>{type.label}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Gravite <span className="text-[var(--accent-error)]">*</span>
            </label>
            <Select
              value={formData.severity}
              onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
              fullWidth
              required
            >
              {SEVERITY_LEVELS.map(level => (
                <option key={level.id} value={level.id}>{level.label}</option>
              ))}
            </Select>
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
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Titre <span className="text-[var(--accent-error)]">*</span>
            </label>
            <Input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Ex: Absence repetee aux cours"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Description <span className="text-[var(--accent-error)]">*</span>
            </label>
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
          <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
            Action requise
          </label>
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
      backPath={`/students/${studentId}/pedagogical`}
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
