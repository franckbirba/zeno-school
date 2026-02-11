import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { UserX, Calendar, FileText, Bell } from 'lucide-react';
import { useAuthStore } from '../../../../store/authStore';
import { useApiStore } from '../../../../store/apiStore';
import apiService from '../../../../services/apiService';
import {
  FormPage,
  FormRow,
  Flex,
  LoadingState,
  Page,
} from '../../../../components/ui';
import { Input, Select, Textarea, Checkbox } from '../../../../components/ui';

const SANCTION_TYPES = [
  { id: 'warning', label: 'Avertissement' },
  { id: 'exclusion_temporary', label: 'Exclusion temporaire' },
  { id: 'exclusion_definitive', label: 'Exclusion definitive' },
  { id: 'work_service', label: 'Travail d\'interet general' },
  { id: 'other', label: 'Autre' },
];

export default function PedagogicalSanctionForm() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { students, fetchStudents } = useApiStore();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    type: 'warning',
    reason: '',
    description: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    notifiedStudent: false,
    notifiedParents: false,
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
      await apiService.addPedagogicalSanction(studentId, {
        ...formData,
        author: user?.name || user?.email,
        authorId: user?.id,
      });
      navigate(`/students/${studentId}/pedagogical`);
    } catch (error) {
      console.error('Error adding sanction:', error);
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
      title: 'Type & Date',
      icon: Calendar,
      content: (
        <FormRow>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Type de sanction <span className="text-[var(--accent-error)]">*</span>
            </label>
            <Select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              fullWidth
              required
            >
              {SANCTION_TYPES.map(type => (
                <option key={type.id} value={type.id}>{type.label}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Date de debut <span className="text-[var(--accent-error)]">*</span>
            </label>
            <Input
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              required
            />
          </div>
        </FormRow>
      ),
    },
    {
      title: 'Details',
      icon: FileText,
      content: (
        <>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Raison <span className="text-[var(--accent-error)]">*</span>
            </label>
            <Input
              type="text"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              required
              placeholder="Motif de la sanction..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Description
            </label>
            <Textarea
              value={formData.description}
              onChange={(value) => setFormData({ ...formData, description: value })}
              rows={4}
              placeholder="Details supplementaires..."
            />
          </div>
          {formData.type === 'exclusion_temporary' && (
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Date de fin
              </label>
              <Input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              />
            </div>
          )}
        </>
      ),
    },
    {
      title: 'Notifications',
      icon: Bell,
      content: (
        <Flex gap={6}>
          <Checkbox
            checked={formData.notifiedStudent}
            onChange={(e) => setFormData({ ...formData, notifiedStudent: e.target.checked })}
            label="Notifier l'etudiant"
          />
          <Checkbox
            checked={formData.notifiedParents}
            onChange={(e) => setFormData({ ...formData, notifiedParents: e.target.checked })}
            label="Notifier les parents"
          />
        </Flex>
      ),
    },
  ];

  return (
    <FormPage
      title="Nouvelle Sanction"
      subtitle={`${student.firstName} ${student.lastName}`}
      icon={UserX}
      backPath={`/students/${studentId}/pedagogical`}
      onSubmit={handleSubmit}
      submitLabel="Ajouter la sanction"
      submitIcon={UserX}
      submitVariant="error"
      submitting={submitting}
      submitDisabled={!formData.reason}
      sections={sections}
    />
  );
}
