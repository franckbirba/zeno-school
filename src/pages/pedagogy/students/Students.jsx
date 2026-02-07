import React, { useState, useEffect } from 'react';
import {
  Plus, Download, Eye, Edit2, MoreVertical,
  GraduationCap, Mail, Phone, MapPin, Calendar,
  AlertTriangle, CheckCircle, X, Target,
  BookOpen, ExternalLink, Users
} from 'lucide-react';
import {
  // Page Structure
  Page,
  PageHeader,
  // Layout
  Grid,
  Flex,
  Stack,
  Divider,
  ContentGrid,
  LabelValue,
  ActionBar,
  InfoRow,
  Title,
  Muted,
  // Cards
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  // Stats
  StatsGrid,
  StatCard,
  // Data Display
  DataTable,
  DataList,
  Badge,
  Avatar,
  ProgressBar,
  // Feedback
  Modal,
  EmptyState,
  LoadingState,
  // Navigation
  Tabs,
  Tab,
  TabPanel,
  TabList,
  TabItem,
  // Forms
  Button,
  IconButton,
  FormField,
  Input,
  Select,
  // Filters
  FilterBar,
  FilterSelect,
  ResultsCount,
} from '../../../components/ui';
import { useApiStore } from '../../../store/apiStore';
import { useAppStore } from '../../../store/appStore';
import { exportStudentsToExcel } from '../../../utils/exportUtils';
import PedagogicalRecord from '../analytics/PedagogicalRecord';

// Status badge helper
function StudentStatusBadge({ status }) {
  const config = {
    active: { label: 'Actif', variant: 'success' },
    inactive: { label: 'Inactif', variant: 'default' },
    suspended: { label: 'Suspendu', variant: 'error' },
  };
  const { label, variant } = config[status] || config.inactive;
  return <Badge variant={variant} dot>{label}</Badge>;
}

// Tuition badge helper
function TuitionBadge({ status }) {
  const config = {
    paid: { label: 'Solde', variant: 'success' },
    partial: { label: 'Partiel', variant: 'warning' },
    late: { label: 'En retard', variant: 'error' },
  };
  const { label, variant } = config[status] || config.late;
  return <Badge variant={variant} dot>{label}</Badge>;
}

// Student card for grid view
function StudentGridCard({ student, onClick }) {
  const attendanceColor = student.attendanceRate >= 90 ? 'green' : student.attendanceRate >= 70 ? 'amber' : 'red';

  return (
    <Card bordered hover onClick={() => onClick(student)}>
      <CardHeader>
        <Flex gap={3} align="start">
          <Avatar firstName={student.firstName} lastName={student.lastName} size="md" shape="square" />
          <Stack gap={1} className="flex-1 min-w-0">
            <Flex justify="between" align="start">
              <Title>{student.firstName} {student.lastName}</Title>
              <StudentStatusBadge status={student.status} />
            </Flex>
            <Muted>{student.matricule}</Muted>
            <Flex gap={1}>
              <GraduationCap size={12} strokeWidth={1.5} className="text-gray-400" />
              <Muted>{student.promoName}</Muted>
            </Flex>
          </Stack>
        </Flex>
      </CardHeader>

      <Divider />

      <CardContent className="pt-3">
        <ContentGrid columns={3}>
          <LabelValue label="GPA" value={student.gpa.toFixed(2)} />
          <LabelValue
            label="Presence"
            value={<span className={attendanceColor === 'green' ? 'text-emerald-600' : attendanceColor === 'amber' ? 'text-amber-600' : 'text-red-500'}>{student.attendanceRate}%</span>}
          />
          <LabelValue label="Credits" value={student.credits} />
        </ContentGrid>
      </CardContent>
    </Card>
  );
}

// Add/Edit Student Modal
function AddEditStudentModal({ student, onClose, onSave }) {
  const { promotions } = useApiStore();
  const [formData, setFormData] = useState(student || {
    firstName: '', lastName: '', email: '', phone: '', address: '', birthDate: '',
    promotionId: '', status: 'active', tuitionTotal: 3000000, tuitionPaid: 0,
    tuitionStatus: 'late', emergencyContact: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={student ? 'Modifier l\'etudiant' : 'Nouvel etudiant'}
      size="lg"
      footer={
        <ActionBar>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary-solid" onClick={handleSubmit}>
            {student ? 'Enregistrer' : 'Creer'}
          </Button>
        </ActionBar>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={6}>
          <Stack gap={4}>
            <Title>Informations personnelles</Title>
            <ContentGrid columns={2}>
              <FormField label="Prenom" required>
                <Input
                  type="text"
                  required
                  value={formData.firstName}
                  onChange={(e) => handleChange('firstName', e.target.value)}
                  placeholder="Jean"
                />
              </FormField>
              <FormField label="Nom" required>
                <Input
                  type="text"
                  required
                  value={formData.lastName}
                  onChange={(e) => handleChange('lastName', e.target.value)}
                  placeholder="Kouassi"
                />
              </FormField>
              <FormField label="Email" required>
                <Input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="jean@epitech.ci"
                />
              </FormField>
              <FormField label="Telephone" required>
                <Input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+225 07 00 00 00"
                />
              </FormField>
              <FormField label="Date de naissance" required>
                <Input
                  type="date"
                  required
                  value={formData.birthDate}
                  onChange={(e) => handleChange('birthDate', e.target.value)}
                />
              </FormField>
              <FormField label="Promotion" required>
                <Select
                  required
                  value={formData.promotionId}
                  onChange={(e) => handleChange('promotionId', e.target.value)}
                >
                  <option value="">Selectionner</option>
                  {promotions.map(p => <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>)}
                </Select>
              </FormField>
            </ContentGrid>
            <FormField label="Adresse" required>
              <Input
                type="text"
                required
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                placeholder="Cocody, Abidjan"
              />
            </FormField>
            <FormField label="Contact d'urgence" required>
              <Input
                type="text"
                required
                value={formData.emergencyContact}
                onChange={(e) => handleChange('emergencyContact', e.target.value)}
                placeholder="Nom et telephone"
              />
            </FormField>
          </Stack>

          <Divider />

          <Stack gap={4}>
            <Title>Academique et financier</Title>
            <ContentGrid columns={2}>
              <FormField label="Statut">
                <Select value={formData.status} onChange={(e) => handleChange('status', e.target.value)}>
                  <option value="active">Actif</option>
                  <option value="inactive">Inactif</option>
                  <option value="suspended">Suspendu</option>
                </Select>
              </FormField>
              <FormField label="Scolarite totale (FCFA)">
                <Input
                  type="number"
                  value={formData.tuitionTotal}
                  onChange={(e) => handleChange('tuitionTotal', parseInt(e.target.value))}
                />
              </FormField>
              <FormField label="Montant paye (FCFA)">
                <Input
                  type="number"
                  value={formData.tuitionPaid}
                  onChange={(e) => handleChange('tuitionPaid', parseInt(e.target.value))}
                />
              </FormField>
              <FormField label="Statut paiement">
                <Select value={formData.tuitionStatus} onChange={(e) => handleChange('tuitionStatus', e.target.value)}>
                  <option value="paid">Solde</option>
                  <option value="partial">Partiel</option>
                  <option value="late">En retard</option>
                </Select>
              </FormField>
            </ContentGrid>
          </Stack>
        </Stack>
      </form>
    </Modal>
  );
}

// Student Detail Modal
function StudentDetailModal({ student, onClose, onEdit, onViewProfile }) {
  const { getProjectsByStudent } = useAppStore();
  const [activeTab, setActiveTab] = React.useState('overview');
  if (!student) return null;

  const formatCurrency = (amount) => new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
  const studentProjects = getProjectsByStudent(student.id);
  const attendanceColor = student.attendanceRate >= 90 ? 'green' : student.attendanceRate >= 70 ? 'amber' : 'red';

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={
        <Flex gap={4}>
          <Avatar firstName={student.firstName} lastName={student.lastName} size="lg" shape="square" />
          <Stack gap={1}>
            <Flex gap={2}>
              <span>{student.firstName} {student.lastName}</span>
            </Flex>
            <Muted>{student.matricule} - {student.promoName}</Muted>
          </Stack>
        </Flex>
      }
      subtitle={
        <Flex gap={2} className="mt-2">
          <StudentStatusBadge status={student.status} />
          <TuitionBadge status={student.tuitionStatus} />
        </Flex>
      }
      size="xl"
      footer={
        <ActionBar align="between" className="w-full">
          <Button variant="secondary" onClick={onClose}>Fermer</Button>
          <Flex gap={2}>
            {student.candidateId && (
              <Button variant="secondary" icon={ExternalLink}>CRM</Button>
            )}
            <Button variant="secondary" onClick={onEdit}>Modifier</Button>
            <Button variant="primary-solid" onClick={() => { onViewProfile?.(student._id || student.id); onClose(); }}>
              Profil complet
            </Button>
          </Flex>
        </ActionBar>
      }
    >
      <Stack gap={4}>
        <Tabs value={activeTab} onChange={setActiveTab}>
          <Tab value="overview" icon={Eye}>Apercu</Tab>
          <Tab value="projects" icon={Target} count={studentProjects.length}>Projets</Tab>
          <Tab value="pedagogical" icon={BookOpen}>Pedagogique</Tab>
        </Tabs>

        <TabPanel value="overview" activeValue={activeTab}>
          <Stack gap={6}>
            {/* Stats */}
            <StatsGrid columns={4}>
              <StatCard label="GPA" value={student.gpa.toFixed(2)} />
              <StatCard label="Presence" value={`${student.attendanceRate}%`} color={attendanceColor} />
              <StatCard label="Credits" value={student.credits} />
              <StatCard label="Progression" value={`${Math.round((student.credits / student.totalCredits) * 100)}%`} />
            </StatsGrid>

            {/* Info Sections */}
            <ContentGrid columns={2}>
              <Stack gap={3}>
                <Title className="text-xs text-gray-400 uppercase tracking-wide">Contact</Title>
                <Stack gap={2}>
                  <InfoRow icon={Mail}>{student.email}</InfoRow>
                  <InfoRow icon={Phone}>{student.phone}</InfoRow>
                  <InfoRow icon={MapPin}>{student.address}</InfoRow>
                  <InfoRow icon={Calendar}>Ne(e) le {new Date(student.birthDate).toLocaleDateString('fr-FR')}</InfoRow>
                </Stack>
              </Stack>

              <Stack gap={3}>
                <Title className="text-xs text-gray-400 uppercase tracking-wide">Finance</Title>
                <Stack gap={0}>
                  <LabelValue label="Scolarite" value={formatCurrency(student.tuitionTotal)} horizontal />
                  <LabelValue label="Paye" value={<span className="text-emerald-600">{formatCurrency(student.tuitionPaid)}</span>} horizontal />
                  <LabelValue
                    label="Reste"
                    value={<span className={student.tuitionTotal - student.tuitionPaid > 0 ? 'text-red-500' : 'text-emerald-600'}>{formatCurrency(student.tuitionTotal - student.tuitionPaid)}</span>}
                    horizontal
                  />
                </Stack>
                <ProgressBar
                  value={student.tuitionPaid}
                  max={student.tuitionTotal}
                  size="sm"
                  color="primary"
                />
              </Stack>
            </ContentGrid>

            {/* Emergency Contact */}
            <Divider />
            <Flex gap={2} align="start">
              <AlertTriangle size={14} strokeWidth={1.5} className="text-amber-500 mt-0.5" />
              <Stack gap={1}>
                <Muted className="uppercase tracking-wide">Contact d'urgence</Muted>
                <span className="text-sm text-gray-600">{student.emergencyContact}</span>
              </Stack>
            </Flex>
          </Stack>
        </TabPanel>

        <TabPanel value="projects" activeValue={activeTab}>
          {studentProjects.length > 0 ? (
            <DataList
              data={studentProjects}
              pageSize={10}
              emptyMessage="Aucun projet"
              emptyIcon={Target}
              renderItem={(project) => (
                <Card key={project.id} className="p-4">
                  <Flex justify="between" align="start">
                    <Stack gap={1}>
                      <Title>{project.name}</Title>
                      <Muted>{project.description}</Muted>
                    </Stack>
                    {project.status === 'completed' && (
                      <Badge variant="success">
                        <Flex gap={1}>
                          <CheckCircle size={12} strokeWidth={1.5} /> Termine
                        </Flex>
                      </Badge>
                    )}
                  </Flex>
                </Card>
              )}
            />
          ) : (
            <EmptyState icon={Target} title="Aucun projet" />
          )}
        </TabPanel>

        <TabPanel value="pedagogical" activeValue={activeTab}>
          <PedagogicalRecord studentId={student._id || student.id} studentName={`${student.firstName} ${student.lastName}`} />
        </TabPanel>
      </Stack>
    </Modal>
  );
}

export default function Students({ onViewProfile }) {
  const { students, promotions, loading, errors, fetchStudents, fetchPromotions, addStudent, updateStudent } = useApiStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPromo, setFilterPromo] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [viewMode, setViewMode] = useState('table');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  useEffect(() => { fetchStudents(); fetchPromotions(); }, [fetchStudents, fetchPromotions]);

  const handleSaveStudent = async (formData) => {
    try {
      if (editingStudent) {
        await updateStudent(editingStudent._id || editingStudent.id, formData);
      } else {
        const promoName = promotions.find(p => p.id === formData.promotionId)?.name || '';
        await addStudent({ ...formData, matricule: `EPT${Date.now().toString().slice(-6)}`, promoName, gpa: 0, credits: 0, totalCredits: 180, attendanceRate: 100 });
      }
      setShowAddModal(false);
      setEditingStudent(null);
    } catch (error) {
      alert(`Erreur: ${error.message}`);
    }
  };

  const handleEdit = (student) => { setEditingStudent(student); setShowAddModal(true); setSelectedStudent(null); };

  const filteredStudents = students.filter(s => {
    const matchSearch = `${s.firstName} ${s.lastName} ${s.matricule} ${s.email}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchPromo = !filterPromo || String(s.promotionId) === String(filterPromo);
    const matchStatus = !filterStatus || s.status === filterStatus;
    return matchSearch && matchPromo && matchStatus;
  });

  // Prepare promotion filter options
  const promotionOptions = [
    { value: '', label: 'Toutes les promotions' },
    ...promotions.map(p => ({ value: p._id || p.id, label: p.name }))
  ];

  // Prepare status filter options
  const statusOptions = [
    { value: '', label: 'Tous les statuts' },
    { value: 'active', label: 'Actif' },
    { value: 'inactive', label: 'Inactif' },
    { value: 'suspended', label: 'Suspendu' },
  ];

  // DataTable columns
  const columns = [
    {
      key: 'student',
      label: 'Etudiant',
      render: (_, student) => (
        <Flex gap={3}>
          <Avatar firstName={student.firstName} lastName={student.lastName} size="sm" shape="square" />
          <Stack gap={0}>
            <span className="text-sm font-medium text-gray-900">{student.firstName} {student.lastName}</span>
            <Muted>{student.matricule}</Muted>
          </Stack>
        </Flex>
      )
    },
    {
      key: 'promoName',
      label: 'Promotion',
      sortable: true,
    },
    {
      key: 'gpa',
      label: 'GPA',
      align: 'center',
      sortable: true,
      render: (gpa) => <span className="font-medium">{gpa.toFixed(2)}</span>
    },
    {
      key: 'attendanceRate',
      label: 'Presence',
      align: 'center',
      sortable: true,
      render: (rate) => (
        <span className={`font-medium ${rate >= 90 ? 'text-emerald-600' : rate >= 70 ? 'text-amber-600' : 'text-red-500'}`}>
          {rate}%
        </span>
      )
    },
    {
      key: 'credits',
      label: 'Credits',
      align: 'center',
      render: (_, student) => `${student.credits}/${student.totalCredits}`
    },
    {
      key: 'tuitionStatus',
      label: 'Paiement',
      align: 'center',
      render: (status) => <TuitionBadge status={status} />
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: (status) => <StudentStatusBadge status={status} />
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (_, student) => (
        <Flex gap={0} justify="end">
          <IconButton icon={Eye} size="sm" onClick={(e) => { e.stopPropagation(); setSelectedStudent(student); }} />
          <IconButton icon={Edit2} size="sm" onClick={(e) => { e.stopPropagation(); handleEdit(student); }} />
          <IconButton icon={MoreVertical} size="sm" />
        </Flex>
      )
    },
  ];

  if (loading.students && students.length === 0) {
    return (
      <Page>
        <LoadingState message="Chargement..." />
      </Page>
    );
  }

  if (errors.students) {
    return (
      <Page>
        <EmptyState
          title="Erreur de chargement"
          description={errors.students}
          action={() => fetchStudents()}
          actionLabel="Reessayer"
        />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title="Etudiants"
        subtitle={`${students.length} inscrits`}
        actions={
          <Flex gap={3}>
            <Button variant="secondary" icon={Download} onClick={() => exportStudentsToExcel(filteredStudents)}>
              Exporter
            </Button>
            <Button variant="primary-solid" icon={Plus} onClick={() => setShowAddModal(true)}>
              Ajouter
            </Button>
          </Flex>
        }
      />

      <FilterBar
        search={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Rechercher..."
        actions={
          <Flex gap={2}>
            <ResultsCount count={filteredStudents.length} total={students.length} label="etudiant" />
            <TabList value={viewMode} onChange={setViewMode}>
              <TabItem value="table">Liste</TabItem>
              <TabItem value="grid">Grille</TabItem>
            </TabList>
          </Flex>
        }
      >
        <FilterSelect
          value={filterPromo}
          onChange={setFilterPromo}
          options={promotionOptions}
          placeholder="Toutes les promotions"
        />
        <FilterSelect
          value={filterStatus}
          onChange={setFilterStatus}
          options={statusOptions}
          placeholder="Tous les statuts"
        />
      </FilterBar>

      {viewMode === 'table' ? (
        <DataTable
          columns={columns}
          data={filteredStudents}
          pageSize={20}
          onRowClick={setSelectedStudent}
          emptyMessage="Aucun etudiant"
          emptyIcon={Users}
        />
      ) : (
        filteredStudents.length > 0 ? (
          <Grid columns={3} gap={4}>
            {filteredStudents.map(student => (
              <StudentGridCard key={student._id || student.id} student={student} onClick={setSelectedStudent} />
            ))}
          </Grid>
        ) : (
          <EmptyState icon={Users} title="Aucun etudiant" />
        )
      )}

      {showAddModal && (
        <AddEditStudentModal
          student={editingStudent}
          onClose={() => { setShowAddModal(false); setEditingStudent(null); }}
          onSave={handleSaveStudent}
        />
      )}

      {selectedStudent && (
        <StudentDetailModal
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
          onEdit={() => handleEdit(selectedStudent)}
          onViewProfile={onViewProfile}
        />
      )}
    </Page>
  );
}
