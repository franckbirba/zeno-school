import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../../../services/apiService';
import {
  Page,
  FormPage,
  FormField,
  FormRow,
  Input,
  Select,
  SearchableSelect,
  Toast,
  useToast,
  LoadingState,
} from '../../../components/ui';
import { Users, Calendar, Building2 } from 'lucide-react';

const SEMESTER_OPTIONS = [
  { value: 'S1', label: 'Semestre 1' },
  { value: 'S2', label: 'Semestre 2' },
];

export default function ClassCouncilForm() {
  const navigate = useNavigate();
  const { toastProps, showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [promotions, setPromotions] = useState([]);
  const [formData, setFormData] = useState({
    academicYear: '2024-2025',
    semester: 'S1',
    promotionId: '',
    scheduledDate: '',
    startTime: '09:00',
    endTime: '12:00',
    location: '',
  });

  useEffect(() => {
    fetchPromotions();
  }, []);

  const fetchPromotions = async () => {
    try {
      const data = await apiService.getPromotions();
      setPromotions(data || []);
    } catch (error) {
      console.error('Error fetching promotions:', error);
      showToast('Erreur lors du chargement des promotions', 'error');
    } finally {
      setLoading(false);
    }
  };

  const promotionOptions = promotions.map(p => ({
    value: p._id,
    label: `${p.name} - ${p.program} (${p.studentCount || '?'} etudiants)`,
  }));

  const selectedPromo = promotions.find(p => p._id === formData.promotionId);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.promotionId) {
      showToast('Veuillez selectionner une promotion', 'warning');
      return;
    }

    if (!formData.scheduledDate) {
      showToast('La date est requise', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      // Get students from selected promotion
      const students = await apiService.getStudents();
      const promoStudents = (students || []).filter(s => s.promotionId === formData.promotionId);
      const studentIds = promoStudents.map(s => s._id);

      await apiService.createClassCouncil({
        ...formData,
        promotionName: selectedPromo?.name,
        program: selectedPromo?.program,
        studentIds,
      });

      navigate('/class-councils');
    } catch (error) {
      console.error('Error creating council:', error);
      showToast('Erreur lors de la creation du conseil', 'error');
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
        title="Planifier un Conseil de Classe"
        subtitle="Creer une nouvelle session de conseil de classe"
        icon={Users}
        backPath="/class-councils"
        onSubmit={handleSubmit}
        submitting={submitting}
        submitLabel="Creer le conseil"
        submitDisabled={!formData.promotionId || !formData.scheduledDate}
        sections={[
          {
            title: 'Contexte academique',
            icon: Users,
            content: (
              <>
                <FormRow cols={2}>
                  <FormField label="Annee academique" required>
                    <Input
                      type="text"
                      value={formData.academicYear}
                      onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                      required
                    />
                  </FormField>
                  <FormField label="Semestre" required>
                    <Select
                      value={formData.semester}
                      onChange={(val) => setFormData({ ...formData, semester: val })}
                      options={SEMESTER_OPTIONS}
                      fullWidth
                    />
                  </FormField>
                </FormRow>
                <FormField label="Promotion" required>
                  <SearchableSelect
                    value={formData.promotionId}
                    onChange={(val) => setFormData({ ...formData, promotionId: val })}
                    options={promotionOptions}
                    placeholder="Selectionner une promotion"
                  />
                </FormField>
              </>
            ),
          },
          {
            title: 'Date et horaires',
            icon: Calendar,
            content: (
              <>
                <FormRow cols={3}>
                  <FormField label="Date" required>
                    <Input
                      type="date"
                      value={formData.scheduledDate}
                      onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                      required
                    />
                  </FormField>
                  <FormField label="Heure debut">
                    <Input
                      type="time"
                      value={formData.startTime}
                      onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    />
                  </FormField>
                  <FormField label="Heure fin">
                    <Input
                      type="time"
                      value={formData.endTime}
                      onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    />
                  </FormField>
                </FormRow>
              </>
            ),
          },
          {
            title: 'Lieu',
            icon: Building2,
            content: (
              <>
                <FormField label="Salle / Emplacement">
                  <Input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Ex: Salle de reunion A, Visioconference..."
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
