import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MessageSquare, Tag, Eye } from 'lucide-react';
import { useAuthStore } from '../../../../store/authStore';
import { useApiStore } from '../../../../store/apiStore';
import apiService from '../../../../services/apiService';
import {
  FormPage,
  FormRow,
  LoadingState,
  Page,
} from '../../../../components/ui';
import { Select, Textarea } from '../../../../components/ui';

const COMMENT_CATEGORIES = [
  { id: 'general', label: 'General' },
  { id: 'academic', label: 'Academique' },
  { id: 'behavior', label: 'Comportement' },
  { id: 'progress', label: 'Progres' },
  { id: 'warning', label: 'Avertissement' },
  { id: 'positive', label: 'Positif' },
];

export default function PedagogicalCommentForm() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { students, fetchStudents } = useApiStore();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    content: '',
    category: 'general',
    visibility: 'staff',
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
      await apiService.addPedagogicalComment(studentId, {
        ...formData,
        author: user?.name || user?.email,
        authorId: user?.id,
      });
      navigate(`/students/${studentId}/pedagogical`);
    } catch (error) {
      console.error('Error adding comment:', error);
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
      icon: Tag,
      content: (
        <FormRow>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Categorie
            </label>
            <Select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              fullWidth
            >
              {COMMENT_CATEGORIES.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.label}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Visibilite
            </label>
            <Select
              value={formData.visibility}
              onChange={(e) => setFormData({ ...formData, visibility: e.target.value })}
              fullWidth
            >
              <option value="staff">Personnel uniquement</option>
              <option value="teachers">Enseignants</option>
              <option value="all">Tous</option>
            </Select>
          </div>
        </FormRow>
      ),
    },
    {
      title: 'Commentaire',
      icon: MessageSquare,
      content: (
        <div>
          <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
            Contenu <span className="text-[var(--accent-error)]">*</span>
          </label>
          <Textarea
            value={formData.content}
            onChange={(value) => setFormData({ ...formData, content: value })}
            rows={6}
            required
            placeholder="Saisissez votre commentaire..."
          />
        </div>
      ),
    },
  ];

  return (
    <FormPage
      title="Nouveau Commentaire"
      subtitle={`${student.firstName} ${student.lastName}`}
      icon={MessageSquare}
      backPath={`/students/${studentId}/pedagogical`}
      onSubmit={handleSubmit}
      submitLabel="Ajouter le commentaire"
      submitIcon={MessageSquare}
      submitVariant="primary-solid"
      submitting={submitting}
      submitDisabled={!formData.content}
      sections={sections}
    />
  );
}
