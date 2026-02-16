import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Users, FileText } from 'lucide-react';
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

const CONVOCATION_TYPE_OPTIONS = [
  { value: 'disciplinary', label: 'Disciplinaire' },
  { value: 'academic', label: 'Academique' },
  { value: 'administrative', label: 'Administratif' },
  { value: 'orientation', label: 'Orientation' },
  { value: 'other', label: 'Autre' },
];

export default function PedagogicalConvocationForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { students, fetchStudents } = useApiStore();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    type: 'disciplinary',
    reason: '',
    date: '',
    time: '',
    location: '',
    attendees: '',
    notes: '',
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
      await apiService.addPedagogicalConvocation(id, {
        ...formData,
        scheduledBy: user?.name || user?.email,
        userId: user?.id,
      });
      navigate(`/students/${id}/pedagogical`);
    } catch (error) {
      console.error('Error adding convocation:', error);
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
      title: 'Type & Motif',
      icon: FileText,
      content: (
        <>
          <div>
            <Label required>Type de convocation</Label>
            <Select
              value={formData.type}
              onChange={(val) => setFormData({ ...formData, type: val })}
              options={CONVOCATION_TYPE_OPTIONS}
              fullWidth
              required
            />
          </div>
          <div>
            <Label required>Motif</Label>
            <Input
              type="text"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="Objet de la convocation..."
              required
            />
          </div>
        </>
      ),
    },
    {
      title: 'Date & Lieu',
      icon: Calendar,
      content: (
        <>
          <FormRow>
            <div>
              <Label required>Date</Label>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>
            <div>
              <Label required>Heure</Label>
              <Input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                required
              />
            </div>
          </FormRow>
          <div>
            <Label required>Lieu</Label>
            <Input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Bureau du directeur pedagogique"
              required
            />
          </div>
        </>
      ),
    },
    {
      title: 'Participants & Notes',
      icon: Users,
      content: (
        <>
          <div>
            <Label>Participants</Label>
            <Input
              type="text"
              value={formData.attendees}
              onChange={(e) => setFormData({ ...formData, attendees: e.target.value })}
              placeholder="Ex: Directeur, Referent pedagogique"
            />
          </div>
          <div>
            <Label>Notes</Label>
            <Textarea
              value={formData.notes}
              onChange={(value) => setFormData({ ...formData, notes: value })}
              rows={3}
              placeholder="Informations complementaires..."
            />
          </div>
        </>
      ),
    },
  ];

  return (
    <FormPage
      title="Planifier une convocation"
      subtitle={`${student.firstName} ${student.lastName}`}
      icon={Calendar}
      backPath={`/students/${id}/pedagogical`}
      onSubmit={handleSubmit}
      submitLabel="Planifier la convocation"
      submitIcon={Calendar}
      submitVariant="primary-solid"
      submitting={submitting}
      submitDisabled={!formData.reason || !formData.date}
      sections={sections}
    />
  );
}
