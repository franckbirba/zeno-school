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
import { Input, Select, Textarea, Checkbox, Label } from '../../../../components/ui';

const SANCTION_TYPE_OPTIONS = [
  { value: 'warning', label: 'Avertissement' },
  { value: 'exclusion_temporary', label: 'Exclusion temporaire' },
  { value: 'exclusion_definitive', label: 'Exclusion definitive' },
  { value: 'work_service', label: 'Travail d\'interet general' },
  { value: 'other', label: 'Autre' },
];

export default function PedagogicalSanctionForm() {
  const { id } = useParams();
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
      await apiService.addPedagogicalSanction(id, {
        ...formData,
        author: user?.name || user?.email,
        authorId: user?.id,
      });
      navigate(`/students/${id}/pedagogical`);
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
            <Label required>Type de sanction</Label>
            <Select
              value={formData.type}
              onChange={(val) => setFormData({ ...formData, type: val })}
              options={SANCTION_TYPE_OPTIONS}
              fullWidth
              required
            />
          </div>
          <div>
            <Label required>Date de debut</Label>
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
            <Label required>Raison</Label>
            <Input
              type="text"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              required
              placeholder="Motif de la sanction..."
            />
          </div>
          <div>
            <Label>Description</Label>
            <Textarea
              value={formData.description}
              onChange={(value) => setFormData({ ...formData, description: value })}
              rows={4}
              placeholder="Details supplementaires..."
            />
          </div>
          {formData.type === 'exclusion_temporary' && (
            <div>
              <Label>Date de fin</Label>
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
      backPath={`/students/${id}/pedagogical`}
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
