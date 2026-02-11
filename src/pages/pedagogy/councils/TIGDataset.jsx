import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useURLTab } from '../../../hooks';
import { Dataset } from '../../../components/dataset';
import { useApiStore } from '../../../store/apiStore';
import apiService from '../../../services/apiService';
import { useAuthStore } from '../../../store/authStore';
import {
  Page,
  PageHeader,
  Tabs,
  Tab,
  Modal,
  Stack,
  Flex,
  Inline,
  Grid,
  Card,
  CardContent,
  Input,
  Select,
  Textarea,
  Text,
  Muted,
  Button,
  IconButton,
  Badge,
  MiniDatasetSection,
  FormField,
} from '../../../components/ui';
import {
  ClipboardCheck,
  Settings,
  Search,
  User,
  X,
  Plus,
  Trash2,
  ChevronRight,
} from 'lucide-react';

// ============================================
// Create TIG Modal
// ============================================
function CreateTIGModal({ isOpen, onClose, students, tigTypes, onRefetch }) {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    studentId: '',
    reason: '',
    hoursRequired: 2,
    tigType: '',
    deadline: '',
    notes: '',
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
      await apiService.createTIG(formData.studentId, {
        reason: formData.reason,
        hoursRequired: parseInt(formData.hoursRequired),
        tigType: formData.tigType,
        deadline: formData.deadline || undefined,
        notes: formData.notes,
        assignedBy: user?.name || user?.email,
        assignedById: user?.id,
      });

      setFormData({
        studentId: '',
        reason: '',
        hoursRequired: 2,
        tigType: '',
        deadline: '',
        notes: '',
      });
      setStudentSearch('');
      onRefetch();
      onClose();
    } catch (error) {
      console.error('Error creating TIG:', error);
      alert('Erreur lors de la creation du TIG');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Assigner un TIG" size="lg">
      <form onSubmit={handleSubmit}>
        <Stack gap={5}>
          {/* Student Selection */}
          <FormField label="Etudiant" required>
            {selectedStudent ? (
              <Flex justify="between" align="center" className="py-3 px-4 bg-[var(--bg-secondary)] rounded-lg">
                <Inline gap={3}>
                  <User size={16} className="text-[var(--accent-primary)]" />
                  <Stack gap={0}>
                    <Text>{selectedStudent.firstName} {selectedStudent.lastName}</Text>
                    <Muted>{selectedStudent.matricule} - {selectedStudent.promotionName}</Muted>
                  </Stack>
                </Inline>
                <IconButton
                  icon={X}
                  variant="ghost"
                  size="sm"
                  onClick={() => setFormData({ ...formData, studentId: '' })}
                />
              </Flex>
            ) : (
              <Stack gap={2}>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={14} />
                  <Input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="pl-10"
                    placeholder="Rechercher un etudiant..."
                  />
                </div>
                <Card className="max-h-48 overflow-y-auto">
                  <CardContent className="p-0">
                    {filteredStudents.length === 0 ? (
                      <div className="py-6 text-center">
                        <Muted>Aucun etudiant trouve</Muted>
                      </div>
                    ) : (
                      <Stack gap={0} className="divide-y divide-[var(--border-secondary)]">
                        {filteredStudents.slice(0, 8).map(student => (
                          <button
                            key={student._id}
                            type="button"
                            onClick={() => {
                              setFormData({ ...formData, studentId: student._id });
                              setStudentSearch('');
                            }}
                            className="w-full py-3 px-4 hover:bg-[var(--bg-tertiary)] text-left transition-colors"
                          >
                            <Inline gap={3}>
                              <User size={14} className="text-[var(--text-muted)]" />
                              <Stack gap={0}>
                                <Text>{student.firstName} {student.lastName}</Text>
                                <Muted>{student.matricule}</Muted>
                              </Stack>
                            </Inline>
                          </button>
                        ))}
                      </Stack>
                    )}
                  </CardContent>
                </Card>
              </Stack>
            )}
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

          <Grid columns={2} gap={4}>
            <FormField label="Type de TIG">
              <Select
                value={formData.tigType}
                onChange={(e) => setFormData({ ...formData, tigType: e.target.value })}
                fullWidth
              >
                <option value="">Selectionner un type</option>
                {tigTypes?.filter(t => t.active !== false).map(type => (
                  <option key={type.id} value={type.id}>{type.label}</option>
                ))}
              </Select>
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
          </Grid>

          <FormField label="Date limite">
            <Input
              type="date"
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

          <Flex gap={3} justify="end" className="pt-4 border-t border-[var(--border-secondary)]">
            <Button variant="ghost" onClick={onClose}>Annuler</Button>
            <Button
              type="submit"
              disabled={submitting || !formData.studentId || !formData.reason}
              loading={submitting}
            >
              Assigner le TIG
            </Button>
          </Flex>
        </Stack>
      </form>
    </Modal>
  );
}

// ============================================
// TIG Types Configuration Tab
// ============================================
function TIGTypesConfig({ tigTypes, onDelete }) {
  const navigate = useNavigate();

  const handleDelete = async (typeId) => {
    if (!confirm('Supprimer ce type de TIG ?')) return;
    onDelete(typeId);
  };

  const renderTypeItem = (type) => (
    <Flex justify="between" align="center">
      <button
        onClick={() => navigate(`/tig-management/types/${type.id}`)}
        className="flex-1 text-left"
      >
        <Inline gap={3}>
          <Stack gap={0}>
            <Inline gap={2}>
              <Text>{type.label}</Text>
              <Badge variant="default" size="sm">{type.id}</Badge>
              {!type.active && <Badge variant="warning" size="sm">Inactif</Badge>}
            </Inline>
            <Muted>{type.description || `${type.defaultHours}h par defaut`}</Muted>
          </Stack>
        </Inline>
      </button>
      <Inline gap={2}>
        <IconButton
          icon={Trash2}
          variant="ghost"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            handleDelete(type.id);
          }}
          className="text-[var(--accent-error)]"
        />
        <ChevronRight size={14} className="text-[var(--text-muted)]" />
      </Inline>
    </Flex>
  );

  return (
    <MiniDatasetSection
      title={`Types de TIG (${tigTypes.length})`}
      icon={ClipboardCheck}
      emptyTitle="Aucun type de TIG configure"
      emptyDescription="Ajoutez des types pour categoriser les travaux d'interet general"
      data={tigTypes}
      renderItem={renderTypeItem}
      addPath="/tig-management/types/new"
      addLabel="Ajouter un type"
      showAddButton={true}
    />
  );
}

// ============================================
// Main TIG Dataset Component
// ============================================
export default function TIGDataset() {
  const [activeTab, setActiveTab] = useURLTab('tracking');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [students, setStudents] = useState([]);
  const [tigTypes, setTigTypes] = useState([]);
  const { fetchTIGs } = useApiStore();

  useEffect(() => {
    fetchStudents();
    fetchTigTypes();
  }, []);

  const fetchStudents = async () => {
    try {
      const data = await apiService.getStudents();
      setStudents(data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const fetchTigTypes = async () => {
    try {
      const data = await apiService.getSettings();
      setTigTypes(data.tigTypes || []);
    } catch (error) {
      console.error('Error fetching TIG types:', error);
    }
  };

  const handleDeleteType = async (typeId) => {
    try {
      const updatedTypes = tigTypes.filter(t => t.id !== typeId);
      await apiService.updateSettings({ tigTypes: updatedTypes });
      setTigTypes(updatedTypes);
    } catch (error) {
      console.error('Error deleting TIG type:', error);
      alert('Erreur lors de la suppression');
    }
  };

  const handleRefetch = () => {
    fetchTIGs();
  };

  return (
    <Page>
      <PageHeader
        title="Gestion des TIG"
        subtitle="Travaux d'Interet General"
        actions={
          activeTab === 'tracking' && (
            <Button icon={Plus} onClick={() => setShowCreateModal(true)}>
              Assigner un TIG
            </Button>
          )
        }
      />

      <Tabs value={activeTab} onChange={setActiveTab} className="mb-6">
        <Tab value="tracking" icon={ClipboardCheck}>Suivi des TIG</Tab>
        <Tab value="config" icon={Settings}>Types de TIG</Tab>
      </Tabs>

      {activeTab === 'tracking' && (
        <Dataset configId="tigs" embedded />
      )}

      {activeTab === 'config' && (
        <TIGTypesConfig
          tigTypes={tigTypes}
          onDelete={handleDeleteType}
        />
      )}

      <CreateTIGModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        students={students}
        tigTypes={tigTypes}
        onRefetch={handleRefetch}
      />
    </Page>
  );
}
