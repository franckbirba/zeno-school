import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../../../services/apiService';
import { useAuthStore } from '../../../store/authStore';
import {
  Page,
  FormPage,
  FormField,
  FormRow,
  Input,
  DateInput,
  Select,
  SearchableSelect,
  Textarea,
  Toast,
  useToast,
  LoadingState,
} from '../../../components/ui';
import { AlertOctagon } from 'lucide-react';

const INCIDENT_CATEGORIES = [
  { value: 'violence', label: 'Violence' },
  { value: 'cheating', label: 'Fraude/Tricherie' },
  { value: 'harassment', label: 'Harcelement' },
  { value: 'theft', label: 'Vol' },
  { value: 'insubordination', label: 'Insubordination' },
  { value: 'absence', label: 'Absences repetees' },
  { value: 'misconduct', label: 'Mauvaise conduite' },
  { value: 'other', label: 'Autre' },
];

export default function IncidentForm() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { toastProps, showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [students, setStudents] = useState([]);
  const [formData, setFormData] = useState({
    studentId: '',
    category: 'misconduct',
    date: new Date().toISOString().split('T')[0],
    description: '',
    location: '',
    witnesses: '',
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const data = await apiService.getStudents();
      setStudents(Array.isArray(data) ? data : data?.data || data?.students || []);
    } catch (error) {
      console.error('Error fetching students:', error);
      showToast('Erreur lors du chargement des etudiants', 'error');
    } finally {
      setLoading(false);
    }
  };

  const studentOptions = students.map(s => ({
    value: s._id,
    label: `${s.firstName} ${s.lastName} (${s.matricule})`,
  }));

  const selectedStudent = students.find(s => s._id === formData.studentId);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.studentId) {
      showToast('Veuillez selectionner un etudiant', 'warning');
      return;
    }

    if (!formData.description) {
      showToast('La description est requise', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      await apiService.createDisciplinaryCouncil({
        incident: {
          date: formData.date,
          description: formData.description,
          location: formData.location,
          witnesses: formData.witnesses.split(',').map(w => w.trim()).filter(Boolean),
          category: formData.category,
          reportedBy: user?.name || user?.email,
          reportedById: user?.id,
        },
        student: selectedStudent ? {
          studentId: selectedStudent._id,
          matricule: selectedStudent.matricule,
          name: `${selectedStudent.firstName} ${selectedStudent.lastName}`,
          email: selectedStudent.email,
          phone: selectedStudent.phone,
          program: selectedStudent.program,
          promotion: selectedStudent.promotionName,
        } : null,
      });

      navigate('/disciplinary-councils');
    } catch (error) {
      console.error('Error creating incident:', error);
      showToast('Erreur lors du signalement de l\'incident', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Page>
        <LoadingState message="Chargement des donnees..." />
      </Page>
    );
  }

  return (
    <Page>
      <FormPage
        title="Signaler un incident"
        subtitle="Créer un nouveau signalement disciplinaire"
        icon={AlertOctagon}
        backPath="/disciplinary-councils"
        onSubmit={handleSubmit}
        submitting={submitting}
        submitLabel="Signaler l'incident"
        submitDisabled={!formData.studentId || !formData.description}
        sections={[
          {
            title: 'Étudiant et catégorie',
            icon: AlertOctagon,
            content: (
              <>
                <FormField label="Étudiant concerné" required>
                  <SearchableSelect
                    value={formData.studentId}
                    onChange={(val) => setFormData({ ...formData, studentId: val })}
                    options={studentOptions}
                    placeholder="Rechercher un étudiant..."
                  />
                </FormField>
                <FormRow cols={2}>
                  <FormField label="Catégorie" required>
                    <Select
                      value={formData.category}
                      onChange={(val) => setFormData({ ...formData, category: val })}
                      options={INCIDENT_CATEGORIES}
                      fullWidth
                    />
                  </FormField>
                  <FormField label="Date de l'incident" required>
                    <DateInput
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
                    />
                  </FormField>
                </FormRow>
              </>
            ),
          },
          {
            title: 'Details de l\'incident',
            content: (
              <>
                <FormField label="Description de l'incident" required>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    placeholder="Decrivez les faits en detail..."
                    required
                  />
                </FormField>
                <FormRow cols={2}>
                  <FormField label="Lieu">
                    <Input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="Ex: Salle de cours B102"
                    />
                  </FormField>
                  <FormField label="Temoins" hint="Separes par des virgules">
                    <Input
                      type="text"
                      value={formData.witnesses}
                      onChange={(e) => setFormData({ ...formData, witnesses: e.target.value })}
                      placeholder="Ex: Jean Dupont, Marie Martin"
                    />
                  </FormField>
                </FormRow>
              </>
            ),
          },
        ]}
      />
      <Toast {...toastProps} />
    </Page>
  );
}
