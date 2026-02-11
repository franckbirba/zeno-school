import React, { useState, useEffect } from 'react';
import { Dataset } from '../../../components/dataset';
import { useApiStore } from '../../../store/apiStore';
import apiService from '../../../services/apiService';
import { useAuthStore } from '../../../store/authStore';
import {
  Page,
  PageHeader,
  Modal,
  Stack,
  Flex,
  Inline,
  Grid,
  Card,
  Input,
  Select,
  Center,
  Text,
  Small,
  Heading,
  Button,
  LoadingSpinner,
} from '../../../components/ui';
import {
  Users,
  Calendar,
  Plus,
  Building2,
} from 'lucide-react';

// ============================================
// Create Council Modal
// ============================================
function CreateCouncilModal({ isOpen, onClose, promotions, onRefetch }) {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    academicYear: '2024-2025',
    semester: 'S1',
    promotionId: '',
    scheduledDate: '',
    startTime: '09:00',
    endTime: '12:00',
    location: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const selectedPromo = promotions.find(p => p._id === formData.promotionId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.promotionId || !formData.scheduledDate) return;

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

      setFormData({
        academicYear: '2024-2025',
        semester: 'S1',
        promotionId: '',
        scheduledDate: '',
        startTime: '09:00',
        endTime: '12:00',
        location: '',
      });
      onRefetch();
      onClose();
    } catch (error) {
      console.error('Error creating council:', error);
      alert('Erreur lors de la creation du conseil');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Planifier un Conseil de Classe" size="lg">
      <form onSubmit={handleSubmit}>
        <Stack gap={6}>
          {/* Section Contexte academique */}
          <Stack gap={4}>
            <Inline gap={2}>
              <Users size={14} strokeWidth={1.5} className="text-[var(--accent-primary)]" />
              <Text variant="h4">Contexte academique</Text>
            </Inline>

            <Grid columns={2} gap={4}>
              <Stack gap={2}>
                <label className="block text-sm font-medium text-[var(--text-primary)]">Annee academique *</label>
                <Input
                  type="text"
                  value={formData.academicYear}
                  onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                  required
                />
              </Stack>
              <Stack gap={2}>
                <label className="block text-sm font-medium text-[var(--text-primary)]">Semestre *</label>
                <Select
                  value={formData.semester}
                  onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                  fullWidth
                  required
                >
                  <option value="S1">Semestre 1</option>
                  <option value="S2">Semestre 2</option>
                </Select>
              </Stack>
            </Grid>

            <Stack gap={2}>
              <label className="block text-sm font-medium text-[var(--text-primary)]">Promotion *</label>
              <Select
                value={formData.promotionId}
                onChange={(e) => setFormData({ ...formData, promotionId: e.target.value })}
                fullWidth
                required
              >
                <option value="">Selectionner une promotion</option>
                {promotions.map(promo => (
                  <option key={promo._id} value={promo._id}>
                    {promo.name} - {promo.program} ({promo.studentCount || '?'} etudiants)
                  </option>
                ))}
              </Select>
            </Stack>
          </Stack>

          {/* Section Date et horaires */}
          <Stack gap={4}>
            <Inline gap={2}>
              <Calendar size={14} strokeWidth={1.5} className="text-[var(--accent-primary)]" />
              <Text variant="h4">Date et horaires</Text>
            </Inline>

            <Grid columns={3} gap={4}>
              <Stack gap={2}>
                <label className="block text-sm font-medium text-[var(--text-primary)]">Date *</label>
                <Input
                  type="date"
                  value={formData.scheduledDate}
                  onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                  required
                />
              </Stack>
              <Stack gap={2}>
                <label className="block text-sm font-medium text-[var(--text-primary)]">Heure debut</label>
                <Input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                />
              </Stack>
              <Stack gap={2}>
                <label className="block text-sm font-medium text-[var(--text-primary)]">Heure fin</label>
                <Input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                />
              </Stack>
            </Grid>
          </Stack>

          {/* Section Lieu */}
          <Stack gap={4}>
            <Inline gap={2}>
              <Building2 size={14} strokeWidth={1.5} className="text-[var(--accent-primary)]" />
              <Text variant="h4">Lieu</Text>
            </Inline>

            <Stack gap={2}>
              <label className="block text-sm font-medium text-[var(--text-primary)]">Salle / Emplacement</label>
              <Input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Ex: Salle de reunion A, Visioconference..."
              />
            </Stack>
          </Stack>

          <Flex gap={3} justify="end" className="pt-4 border-t border-[var(--border-default)]">
            <Button variant="ghost" onClick={onClose}>Annuler</Button>
            <Button
              type="submit"
              disabled={submitting || !formData.promotionId || !formData.scheduledDate}
              loading={submitting}
            >
              Creer le conseil
            </Button>
          </Flex>
        </Stack>
      </form>
    </Modal>
  );
}

// ============================================
// Main Class Councils Dataset Component
// ============================================
export default function ClassCouncilsDataset() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [promotions, setPromotions] = useState([]);
  const [loadingPromotions, setLoadingPromotions] = useState(true);
  const { fetchClassCouncils } = useApiStore();

  useEffect(() => {
    fetchPromotions();
  }, []);

  const fetchPromotions = async () => {
    setLoadingPromotions(true);
    try {
      const data = await apiService.getPromotions();
      setPromotions(data || []);
    } catch (error) {
      console.error('Error fetching promotions:', error);
    } finally {
      setLoadingPromotions(false);
    }
  };

  const handleRefetch = () => {
    fetchClassCouncils();
  };

  // Custom header actions for the Dataset
  const customActions = (
    <Button icon={Plus} onClick={() => setShowCreateModal(true)}>
      Planifier un conseil
    </Button>
  );

  if (loadingPromotions) {
    return (
      <Page>
        <Center className="h-96">
          <LoadingSpinner size="lg" />
        </Center>
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title="Conseils de Classe"
        subtitle="Gestion des sessions de conseil de classe"
      />

      <Flex justify="end" className="mb-4">
        {customActions}
      </Flex>

      <Dataset configId="classCouncils" embedded />

      <CreateCouncilModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        promotions={promotions}
        onRefetch={handleRefetch}
      />
    </Page>
  );
}
