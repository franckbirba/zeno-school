import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ClipboardCheck, FileText, Clock, Settings } from 'lucide-react';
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

export default function PedagogicalTIGForm() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { students, fetchStudents } = useApiStore();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [tigTypes, setTigTypes] = useState([]);
  const [formData, setFormData] = useState({
    reason: '',
    hoursRequired: 2,
    tigType: '',
    deadline: '',
    notes: '',
  });

  useEffect(() => {
    if (students.length === 0) fetchStudents();
    fetchTigTypes();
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

  const fetchTigTypes = async () => {
    try {
      const data = await apiService.getSettings();
      setTigTypes(data.tigTypes || []);
    } catch (error) {
      console.error('Error fetching TIG types:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiService.createTIG(studentId, {
        ...formData,
        hoursRequired: parseInt(formData.hoursRequired),
        assignedBy: user?.name || user?.email,
        assignedById: user?.id,
      });
      navigate(`/students/${studentId}/pedagogical`);
    } catch (error) {
      console.error('Error adding TIG:', error);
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
      title: 'Motif',
      icon: FileText,
      content: (
        <div>
          <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
            Motif du TIG <span className="text-[var(--accent-error)]">*</span>
          </label>
          <Input
            type="text"
            value={formData.reason}
            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
            placeholder="Ex: Retards repetes en cours"
            required
          />
        </div>
      ),
    },
    {
      title: 'Configuration',
      icon: Settings,
      content: (
        <>
          <FormRow>
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Type de TIG
              </label>
              <Select
                value={formData.tigType}
                onChange={(e) => setFormData({ ...formData, tigType: e.target.value })}
                fullWidth
              >
                <option value="">Selectionner un type</option>
                {tigTypes.map(type => (
                  <option key={type.id} value={type.id}>{type.label}</option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Heures requises <span className="text-[var(--accent-error)]">*</span>
              </label>
              <Input
                type="number"
                min="1"
                max="100"
                value={formData.hoursRequired}
                onChange={(e) => setFormData({ ...formData, hoursRequired: e.target.value })}
                required
              />
            </div>
          </FormRow>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Date limite
            </label>
            <Input
              type="date"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
            />
          </div>
        </>
      ),
    },
    {
      title: 'Instructions',
      icon: ClipboardCheck,
      content: (
        <div>
          <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
            Notes & Instructions
          </label>
          <Textarea
            value={formData.notes}
            onChange={(value) => setFormData({ ...formData, notes: value })}
            rows={4}
            placeholder="Instructions ou details supplementaires..."
          />
        </div>
      ),
    },
  ];

  return (
    <FormPage
      title="Assigner un TIG"
      subtitle={`${student.firstName} ${student.lastName}`}
      icon={ClipboardCheck}
      backPath={`/students/${studentId}/pedagogical`}
      onSubmit={handleSubmit}
      submitLabel="Assigner le TIG"
      submitIcon={ClipboardCheck}
      submitVariant="primary-solid"
      submitting={submitting}
      submitDisabled={!formData.reason}
      sections={sections}
    />
  );
}
