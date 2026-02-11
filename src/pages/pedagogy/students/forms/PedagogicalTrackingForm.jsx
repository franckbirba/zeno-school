import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Users, Calendar, FileText, CheckCircle } from 'lucide-react';
import { useAuthStore } from '../../../../store/authStore';
import { useApiStore } from '../../../../store/apiStore';
import apiService from '../../../../services/apiService';
import {
  FormPage,
  FormRow,
  LoadingState,
  Page,
} from '../../../../components/ui';
import { Input, Select, Textarea } from '../../../../components/ui';

const TRACKING_TYPES = [
  { id: 'meeting', label: 'Reunion' },
  { id: 'tutoring', label: 'Tutorat' },
  { id: 'counseling', label: 'Accompagnement' },
  { id: 'mentoring', label: 'Mentorat' },
  { id: 'workshop', label: 'Atelier' },
  { id: 'other', label: 'Autre' },
];

export default function PedagogicalTrackingForm() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { students, fetchStudents } = useApiStore();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    type: 'meeting',
    description: '',
    date: new Date().toISOString().split('T')[0],
    duration: '',
    participants: '',
    outcomes: '',
    nextSteps: '',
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
      await apiService.addPedagogicalTracking(studentId, {
        ...formData,
        recordedBy: user?.name || user?.email,
        userId: user?.id,
      });
      navigate(`/students/${studentId}/pedagogical`);
    } catch (error) {
      console.error('Error adding tracking:', error);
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
      title: 'Informations generales',
      icon: Calendar,
      content: (
        <>
          <FormRow>
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Type <span className="text-[var(--accent-error)]">*</span>
              </label>
              <Select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                fullWidth
                required
              >
                {TRACKING_TYPES.map(type => (
                  <option key={type.id} value={type.id}>{type.label}</option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Date <span className="text-[var(--accent-error)]">*</span>
              </label>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>
          </FormRow>
          <FormRow>
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Duree
              </label>
              <Input
                type="text"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                placeholder="Ex: 1h30"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Participants
              </label>
              <Input
                type="text"
                value={formData.participants}
                onChange={(e) => setFormData({ ...formData, participants: e.target.value })}
                placeholder="Ex: Tuteur, Etudiant"
              />
            </div>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Contenu',
      icon: FileText,
      content: (
        <div>
          <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
            Description <span className="text-[var(--accent-error)]">*</span>
          </label>
          <Textarea
            value={formData.description}
            onChange={(value) => setFormData({ ...formData, description: value })}
            rows={4}
            placeholder="Objet et contexte de la seance..."
            required
          />
        </div>
      ),
    },
    {
      title: 'Resultats & Suites',
      icon: CheckCircle,
      content: (
        <>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Resultats / Points cles
            </label>
            <Textarea
              value={formData.outcomes}
              onChange={(value) => setFormData({ ...formData, outcomes: value })}
              rows={3}
              placeholder="Points principaux discutes..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Prochaines etapes
            </label>
            <Textarea
              value={formData.nextSteps}
              onChange={(value) => setFormData({ ...formData, nextSteps: value })}
              rows={3}
              placeholder="Actions a suivre..."
            />
          </div>
        </>
      ),
    },
  ];

  return (
    <FormPage
      title="Ajouter un suivi"
      subtitle={`${student.firstName} ${student.lastName}`}
      icon={Users}
      backPath={`/students/${studentId}/pedagogical`}
      onSubmit={handleSubmit}
      submitLabel="Enregistrer le suivi"
      submitIcon={Users}
      submitVariant="primary-solid"
      submitting={submitting}
      submitDisabled={!formData.description}
      sections={sections}
    />
  );
}
