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
import { Input, Select, Textarea, Label } from '../../../../components/ui';

const TRACKING_TYPE_OPTIONS = [
  { value: 'meeting', label: 'Reunion' },
  { value: 'tutoring', label: 'Tutorat' },
  { value: 'counseling', label: 'Accompagnement' },
  { value: 'mentoring', label: 'Mentorat' },
  { value: 'workshop', label: 'Atelier' },
  { value: 'other', label: 'Autre' },
];

export default function PedagogicalTrackingForm() {
  const { id } = useParams();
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
      await apiService.addPedagogicalTracking(id, {
        ...formData,
        recordedBy: user?.name || user?.email,
        userId: user?.id,
      });
      navigate(`/students/${id}/pedagogical`);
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
              <Label required>Type</Label>
              <Select
                value={formData.type}
                onChange={(val) => setFormData({ ...formData, type: val })}
                options={TRACKING_TYPE_OPTIONS}
                fullWidth
                required
              />
            </div>
            <div>
              <Label required>Date</Label>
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
              <Label>Duree</Label>
              <Input
                type="text"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                placeholder="Ex: 1h30"
              />
            </div>
            <div>
              <Label>Participants</Label>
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
          <Label required>Description</Label>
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
            <Label>Resultats / Points cles</Label>
            <Textarea
              value={formData.outcomes}
              onChange={(value) => setFormData({ ...formData, outcomes: value })}
              rows={3}
              placeholder="Points principaux discutes..."
            />
          </div>
          <div>
            <Label>Prochaines etapes</Label>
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
      backPath={`/students/${id}/pedagogical`}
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
