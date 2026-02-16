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
import { Select, Textarea, Label } from '../../../../components/ui';

const COMMENT_CATEGORY_OPTIONS = [
  { value: 'general', label: 'General' },
  { value: 'academic', label: 'Academique' },
  { value: 'behavior', label: 'Comportement' },
  { value: 'progress', label: 'Progres' },
  { value: 'warning', label: 'Avertissement' },
  { value: 'positive', label: 'Positif' },
];

const VISIBILITY_OPTIONS = [
  { value: 'staff', label: 'Personnel uniquement' },
  { value: 'teachers', label: 'Enseignants' },
  { value: 'all', label: 'Tous' },
];

export default function PedagogicalCommentForm() {
  const { id } = useParams();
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
      await apiService.addPedagogicalComment(id, {
        ...formData,
        author: user?.name || user?.email,
        authorId: user?.id,
      });
      navigate(`/students/${id}/pedagogical`);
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
            <Label>Categorie</Label>
            <Select
              value={formData.category}
              onChange={(val) => setFormData({ ...formData, category: val })}
              options={COMMENT_CATEGORY_OPTIONS}
              fullWidth
            />
          </div>
          <div>
            <Label>Visibilite</Label>
            <Select
              value={formData.visibility}
              onChange={(val) => setFormData({ ...formData, visibility: val })}
              options={VISIBILITY_OPTIONS}
              fullWidth
            />
          </div>
        </FormRow>
      ),
    },
    {
      title: 'Commentaire',
      icon: MessageSquare,
      content: (
        <div>
          <Label required>Contenu</Label>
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
      backPath={`/students/${id}/pedagogical`}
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
