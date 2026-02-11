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
  Center,
  Input,
  Select,
  Textarea,
  Text,
  Small,
  Button,
  LoadingSpinner,
} from '../../../components/ui';
import {
  Gavel,
  Plus,
  User,
  X,
  AlertOctagon,
} from 'lucide-react';

const INCIDENT_CATEGORIES = [
  { id: 'violence', label: 'Violence' },
  { id: 'cheating', label: 'Fraude/Tricherie' },
  { id: 'harassment', label: 'Harcelement' },
  { id: 'theft', label: 'Vol' },
  { id: 'insubordination', label: 'Insubordination' },
  { id: 'absence', label: 'Absences repetees' },
  { id: 'misconduct', label: 'Mauvaise conduite' },
  { id: 'other', label: 'Autre' },
];

// ============================================
// Create Incident Modal
// ============================================
function CreateIncidentModal({ isOpen, onClose, students, onRefetch }) {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    studentId: '',
    category: 'misconduct',
    date: new Date().toISOString().split('T')[0],
    description: '',
    location: '',
    witnesses: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');

  const filteredStudents = students.filter(s =>
    !studentSearch ||
    `${s.firstName} ${s.lastName}`.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.matricule?.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const selectedStudent = students.find(s => s._id === formData.studentId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.studentId) return;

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

      setFormData({
        studentId: '',
        category: 'misconduct',
        date: new Date().toISOString().split('T')[0],
        description: '',
        location: '',
        witnesses: '',
      });
      setStudentSearch('');
      onRefetch();
      onClose();
    } catch (error) {
      console.error('Error creating incident:', error);
      alert('Erreur lors du signalement de l\'incident');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Signaler un incident" size="lg">
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          {/* Student Selection */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Etudiant concerne *</label>
            {selectedStudent ? (
              <Flex justify="between" className="py-4 border-b border-[var(--border-default)]">
                <Inline gap={3}>
                  <User size={14} strokeWidth={1.5} className="text-[var(--accent-error)]" />
                  <Stack gap={0}>
                    <Text variant="value">{selectedStudent.firstName} {selectedStudent.lastName}</Text>
                    <Small muted>{selectedStudent.matricule} - {selectedStudent.promotionName}</Small>
                  </Stack>
                </Inline>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, studentId: '' })}
                  className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X size={14} strokeWidth={1.5} />
                </button>
              </Flex>
            ) : (
              <Stack gap={2}>
                <Input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Rechercher un etudiant..."
                />
                <div className="max-h-48 overflow-y-auto border border-[var(--border-default)] rounded-lg">
                  {filteredStudents.length === 0 ? (
                    <Text muted className="text-center py-4">Aucun etudiant trouve</Text>
                  ) : (
                    filteredStudents.slice(0, 10).map(student => (
                      <button
                        key={student._id}
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, studentId: student._id });
                          setStudentSearch('');
                        }}
                        className="w-full py-4 px-3 border-b border-[var(--border-default)] last:border-b-0 hover:bg-[var(--bg-elevated)] text-left"
                      >
                        <Inline gap={3}>
                          <User size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                          <Stack gap={0}>
                            <Text variant="value">{student.firstName} {student.lastName}</Text>
                            <Small muted>{student.matricule}</Small>
                          </Stack>
                        </Inline>
                      </button>
                    ))
                  )}
                </div>
              </Stack>
            )}
          </div>

          {/* Category and Date */}
          <Grid columns={2} gap={4}>
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Categorie *</label>
              <Select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                fullWidth
                required
              >
                {INCIDENT_CATEGORIES.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.label}</option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Date de l'incident *</label>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>
          </Grid>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Description de l'incident *</label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              placeholder="Decrivez les faits en detail..."
              required
            />
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Lieu</label>
            <Input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Ex: Salle de cours B102"
            />
          </div>

          {/* Witnesses */}
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">Temoins (separes par des virgules)</label>
            <Input
              type="text"
              value={formData.witnesses}
              onChange={(e) => setFormData({ ...formData, witnesses: e.target.value })}
              placeholder="Ex: Jean Dupont, Marie Martin"
            />
          </div>

          <Flex gap={3} justify="end" className="pt-4 border-t border-[var(--border-default)]">
            <Button variant="ghost" onClick={onClose}>Annuler</Button>
            <Button
              type="submit"
              disabled={submitting || !formData.studentId || !formData.description}
              loading={submitting}
            >
              Signaler l'incident
            </Button>
          </Flex>
        </Stack>
      </form>
    </Modal>
  );
}

// ============================================
// Main Disciplinary Councils Dataset Component
// ============================================
export default function DisciplinaryCouncilsDataset() {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const { fetchDisciplinaryCouncils } = useApiStore();

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoadingStudents(true);
    try {
      const data = await apiService.getStudents();
      setStudents(data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoadingStudents(false);
    }
  };

  const handleRefetch = () => {
    fetchDisciplinaryCouncils();
  };

  // Custom header actions for the Dataset
  const customActions = (
    <Button icon={Plus} onClick={() => setShowCreateModal(true)}>
      Signaler un incident
    </Button>
  );

  if (loadingStudents) {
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
        title="Conseils de Discipline"
        subtitle="Gestion des incidents et procedures disciplinaires"
      />

      <Flex justify="end" className="mb-4">
        {customActions}
      </Flex>

      <Dataset configId="disciplinaryCouncils" embedded />

      <CreateIncidentModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        students={students}
        onRefetch={handleRefetch}
      />
    </Page>
  );
}
