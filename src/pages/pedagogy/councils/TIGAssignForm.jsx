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
  SearchableSelect,
  Textarea,
  Toast,
  useToast,
  LoadingState,
} from '../../../components/ui';
import { ClipboardCheck } from 'lucide-react';

export default function TIGAssignForm() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { toastProps, showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [students, setStudents] = useState([]);
  const [tigTypes, setTigTypes] = useState([]);
  const [formData, setFormData] = useState({
    studentId: '',
    reason: '',
    tigType: '',
    hoursRequired: 2,
    deadline: '',
    notes: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [studentsData, settingsData] = await Promise.all([
        apiService.getStudents(),
        apiService.getSettings(),
      ]);
      setStudents(Array.isArray(studentsData) ? studentsData : studentsData?.data || studentsData?.students || []);
      setTigTypes(settingsData.tigTypes || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      showToast('Erreur lors du chargement des donnees', 'error');
    } finally {
      setLoading(false);
    }
  };

  const studentOptions = students.map(s => ({
    value: s._id,
    label: `${s.firstName} ${s.lastName} (${s.matricule})`,
  }));

  const tigTypeOptions = (tigTypes || [])
    .filter(t => t.active !== false)
    .map(type => ({
      value: type.id,
      label: type.label,
    }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.studentId) {
      showToast('Veuillez selectionner un etudiant', 'warning');
      return;
    }

    if (!formData.reason) {
      showToast('Le motif est requis', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      await apiService.createTIG(formData.studentId, {
        reason: formData.reason,
        hoursRequired: parseInt(formData.hoursRequired),
        tigType: formData.tigType,
        deadline: formData.deadline || undefined,
        notes: formData.notes,
        assignedBy: user?.name || user?.email,
        assignedById: user?.id,
      });

      navigate('/tig-management');
    } catch (error) {
      console.error('Error creating TIG:', error);
      showToast('Erreur lors de la creation du TIG', 'error');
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
        title="Assigner un TIG"
        subtitle="Attribuer un travail d'interet general a un etudiant"
        icon={ClipboardCheck}
        backPath="/tig-management"
        onSubmit={handleSubmit}
        submitting={submitting}
        submitLabel="Assigner le TIG"
        submitDisabled={!formData.studentId || !formData.reason}
        sections={[
          {
            title: 'Étudiant et motif',
            icon: ClipboardCheck,
            content: (
              <>
                <FormField label="Étudiant" required>
                  <SearchableSelect
                    value={formData.studentId}
                    onChange={(val) => setFormData({ ...formData, studentId: val })}
                    options={studentOptions}
                    placeholder="Rechercher un étudiant..."
                  />
                </FormField>
                <FormField label="Motif" required>
                  <Input
                    type="text"
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    placeholder="Ex: Retards repetes, comportement inapproprie..."
                    required
                  />
                </FormField>
              </>
            ),
          },
          {
            title: 'Details du TIG',
            content: (
              <>
                <FormRow cols={2}>
                  <FormField label="Type de TIG">
                    <SearchableSelect
                      value={formData.tigType}
                      onChange={(val) => setFormData({ ...formData, tigType: val })}
                      options={tigTypeOptions}
                      placeholder="Selectionner un type"
                    />
                  </FormField>
                  <FormField label="Heures requises" required>
                    <Input
                      type="number"
                      min="1"
                      max="100"
                      value={formData.hoursRequired}
                      onChange={(e) => setFormData({ ...formData, hoursRequired: e.target.value })}
                      required
                    />
                  </FormField>
                </FormRow>
                <FormField label="Date limite">
                  <DateInput
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  />
                </FormField>
                <FormField label="Notes">
                  <Textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    placeholder="Instructions ou details supplementaires..."
                  />
                </FormField>
              </>
            ),
          },
        ]}
      />
      <Toast {...toastProps} />
    </Page>
  );
}
