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
import { Input, Select, Textarea } from '../../../../components/ui';

const CONVOCATION_TYPES = [
  { id: 'disciplinary', label: 'Disciplinaire' },
  { id: 'academic', label: 'Academique' },
  { id: 'administrative', label: 'Administratif' },
  { id: 'orientation', label: 'Orientation' },
  { id: 'other', label: 'Autre' },
];

export default function PedagogicalConvocationForm() {
  const { studentId } = useParams();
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
      await apiService.addPedagogicalConvocation(studentId, {
        ...formData,
        scheduledBy: user?.name || user?.email,
        userId: user?.id,
      });
      navigate(`/students/${studentId}/pedagogical`);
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
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Type de convocation <span className="text-[var(--accent-error)]">*</span>
            </label>
            <Select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              fullWidth
              required
            >
              {CONVOCATION_TYPES.map(type => (
                <option key={type.id} value={type.id}>{type.label}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Motif <span className="text-[var(--accent-error)]">*</span>
            </label>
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
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Heure <span className="text-[var(--accent-error)]">*</span>
              </label>
              <Input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                required
              />
            </div>
          </FormRow>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Lieu <span className="text-[var(--accent-error)]">*</span>
            </label>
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
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Participants
            </label>
            <Input
              type="text"
              value={formData.attendees}
              onChange={(e) => setFormData({ ...formData, attendees: e.target.value })}
              placeholder="Ex: Directeur, Referent pedagogique"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Notes
            </label>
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
      backPath={`/students/${studentId}/pedagogical`}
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
