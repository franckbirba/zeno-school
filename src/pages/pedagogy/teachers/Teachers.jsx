import React, { useState } from 'react';
import {
  Plus, Eye, Edit2, X, Mail, Phone, Calendar, DollarSign, Star, Clock,
  FileText, Download, Users, BookOpen
} from 'lucide-react';
import { useAppStore } from '../../../store/appStore';
import {
  Page,
  PageHeader,
  StatCard,
  StatsGrid,
  FilterBar,
  FilterSelect,
  ResultsCount,
  EmptyState,
  TabList,
  TabItem,
  Tabs,
  Tab,
  TabPanel,
  Button,
  IconButton,
  Modal,
  DataTable,
  DataList,
  Grid,
  Flex,
  Stack,
  Inline,
  Divider,
  ContentGrid,
  LabelValue,
  InfoRow,
  Title,
  Description,
  Card,
  CardContent,
  Badge,
  Avatar,
  FormField,
  Input,
  Select,
  Textarea,
  Center,
  Text,
  Caption,
  Small,
  Strong
} from '../../../components/ui';

// Badge Components using UI Badge
function TeacherStatusBadge({ status }) {
  const config = {
    active: { label: 'Actif', variant: 'success' },
    inactive: { label: 'Inactif', variant: 'default' },
  };
  const { label, variant } = config[status] || config.inactive;
  return <Badge variant={variant} dot>{label}</Badge>;
}

function AvailabilityBadge({ availability }) {
  const config = {
    available: { label: 'Disponible', variant: 'success' },
    busy: { label: 'Occupe', variant: 'warning' },
    unavailable: { label: 'Indisponible', variant: 'error' },
  };
  const { label, variant } = config[availability] || config.available;
  return <Badge variant={variant} dot>{label}</Badge>;
}

function ContractTypeBadge({ type }) {
  const config = {
    vacation: { label: 'Vacation', variant: 'info' },
    cdi: { label: 'CDI', variant: 'purple' },
    cdd: { label: 'CDD', variant: 'info' },
    freelance: { label: 'Freelance', variant: 'purple' },
  };
  const { label, variant } = config[type] || config.vacation;
  return <Badge variant={variant}>{label}</Badge>;
}

// Teacher Card Component for Grid View
function TeacherCard({ teacher, onClick }) {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
  };

  return (
    <Card bordered hover onClick={() => onClick(teacher)}>
      <Stack gap={4}>
        <Flex justify="between" align="start">
          <Inline gap={3}>
            <Avatar
              firstName={teacher.firstName}
              lastName={teacher.lastName}
              size="lg"
              shape="square"
              className="bg-gradient-to-br from-violet-500 to-purple-600"
            />
            <Stack gap={1}>
              <Title>{teacher.firstName} {teacher.lastName}</Title>
              <Description>{teacher.email}</Description>
              <Inline gap={2}>
                <ContractTypeBadge type={teacher.contractType} />
                <AvailabilityBadge availability={teacher.availability} />
              </Inline>
            </Stack>
          </Inline>
          <TeacherStatusBadge status={teacher.status} />
        </Flex>

        <Inline gap={1} className="flex-wrap">
          {teacher.specialties.slice(0, 3).map((spec, index) => (
            <Badge key={index} variant="info">{spec}</Badge>
          ))}
          {teacher.specialties.length > 3 && (
            <Badge variant="default">+{teacher.specialties.length - 3}</Badge>
          )}
        </Inline>

        <Divider />

        <ContentGrid columns={3}>
          <Center className="flex-col">
            <Inline gap={1}>
              <Star size={14} strokeWidth={1.5} className="text-amber-500" />
              <Text variant="stat" className="text-lg text-amber-600">{teacher.averageRating.toFixed(1)}</Text>
            </Inline>
            <Description>Note</Description>
          </Center>
          <Center className="flex-col">
            <Text variant="stat" className="text-lg text-primary-600">{teacher.totalHoursCompleted}h</Text>
            <Description>Realisees</Description>
          </Center>
          <Center className="flex-col">
            <Strong className="text-lg">{formatCurrency(teacher.hourlyRate)}/h</Strong>
            <Description>Taux</Description>
          </Center>
        </ContentGrid>
      </Stack>
    </Card>
  );
}

// Teacher Detail Modal
function TeacherDetailModal({ teacher, onClose, onEdit }) {
  const [activeTab, setActiveTab] = useState('info');
  const { students } = useAppStore();

  if (!teacher) return null;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={`${teacher.firstName} ${teacher.lastName}`}
      subtitle={teacher.email}
      size="full"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Fermer</Button>
          <Button variant="primary" onClick={onEdit}>Modifier</Button>
        </>
      }
    >
      <Stack gap={6}>
        {/* Header with Avatar and Badges */}
        <Flex justify="between" align="start">
          <Inline gap={4}>
            <Avatar
              firstName={teacher.firstName}
              lastName={teacher.lastName}
              size="xl"
              shape="square"
              className="bg-gradient-to-br from-violet-500 to-purple-600"
            />
            <Stack gap={2}>
              <Inline gap={2}>
                <TeacherStatusBadge status={teacher.status} />
                <AvailabilityBadge availability={teacher.availability} />
                <ContractTypeBadge type={teacher.contractType} />
              </Inline>
            </Stack>
          </Inline>
        </Flex>

        {/* Stats */}
        <StatsGrid columns={5}>
          <StatCard
            icon={Star}
            label="Note moyenne"
            value={teacher.averageRating.toFixed(2)}
            color="amber"
          />
          <StatCard
            icon={Clock}
            label="Heures planifiees"
            value={`${teacher.totalHoursPlanned}h`}
            color="primary"
          />
          <StatCard
            icon={Clock}
            label="Heures realisees"
            value={`${teacher.totalHoursCompleted}h`}
            color="emerald"
          />
          <StatCard
            icon={Calendar}
            label="Interventions"
            value={teacher.interventions?.length || 0}
            color="violet"
          />
          <StatCard
            icon={Star}
            label="Evaluations"
            value={teacher.evaluations?.length || 0}
            color="gray"
          />
        </StatsGrid>

        {/* Tabs */}
        <Tabs value={activeTab} onChange={setActiveTab}>
          <Tab value="info" icon={Users}>Informations</Tab>
          <Tab value="specialties" icon={BookOpen}>Specialites</Tab>
          <Tab value="interventions" icon={Calendar}>Interventions</Tab>
          <Tab value="payments" icon={DollarSign}>Remuneration</Tab>
          <Tab value="evaluations" icon={Star}>Evaluations</Tab>
          <Tab value="documents" icon={FileText}>Documents</Tab>
        </Tabs>

        {/* Tab Panels */}
        <TabPanel value="info" activeValue={activeTab}>
          <ContentGrid columns={2}>
            <Card bordered>
              <Stack gap={4}>
                <Title>Informations de contact</Title>
                <Stack gap={3}>
                  <InfoRow icon={Mail}>{teacher.email}</InfoRow>
                  <InfoRow icon={Phone}>{teacher.phone}</InfoRow>
                  <InfoRow icon={Calendar}>
                    Embauche le {new Date(teacher.hireDate).toLocaleDateString('fr-FR')}
                  </InfoRow>
                </Stack>
              </Stack>
            </Card>

            <Card bordered>
              <Stack gap={4}>
                <Title>Informations contractuelles</Title>
                <Stack gap={2}>
                  <LabelValue horizontal label="Type de contrat" value={<ContractTypeBadge type={teacher.contractType} />} />
                  <LabelValue horizontal label="Taux horaire" value={`${formatCurrency(teacher.hourlyRate)}/h`} />
                  <LabelValue horizontal label="Disponibilite" value={<AvailabilityBadge availability={teacher.availability} />} />
                </Stack>
              </Stack>
            </Card>
          </ContentGrid>

          {teacher.bio && (
            <Card bordered className="mt-4">
              <Stack gap={2}>
                <Title>Biographie</Title>
                <Description>{teacher.bio}</Description>
              </Stack>
            </Card>
          )}
        </TabPanel>

        <TabPanel value="specialties" activeValue={activeTab}>
          <Inline gap={2} className="flex-wrap">
            {teacher.specialties.map((spec, index) => (
              <Badge key={index} variant="info" size="lg">{spec}</Badge>
            ))}
          </Inline>
        </TabPanel>

        <TabPanel value="interventions" activeValue={activeTab}>
          {teacher.interventions && teacher.interventions.length > 0 ? (
            <DataList
              data={teacher.interventions}
              emptyMessage="Aucune intervention enregistree"
              emptyIcon={Calendar}
              renderItem={(intervention) => (
                <Card key={intervention.id} className="p-4">
                  <Flex justify="between" align="start">
                    <Stack gap={2}>
                      <Inline gap={3}>
                        <Title>{intervention.moduleName}</Title>
                        <Badge variant={intervention.status === 'completed' ? 'success' : 'info'}>
                          {intervention.status === 'completed' ? 'Realisee' : 'Planifiee'}
                        </Badge>
                      </Inline>
                      <Inline gap={4}>
                        <InfoRow icon={Calendar}>
                          {new Date(intervention.date).toLocaleDateString('fr-FR')}
                        </InfoRow>
                        <InfoRow icon={Clock}>{intervention.hours}h</InfoRow>
                      </Inline>
                    </Stack>
                  </Flex>
                </Card>
              )}
            />
          ) : (
            <EmptyState
              icon={Calendar}
              title="Aucune intervention"
              description="Aucune intervention enregistree"
            />
          )}
        </TabPanel>

        <TabPanel value="payments" activeValue={activeTab}>
          <Stack gap={6}>
            <ContentGrid columns={2}>
              <Card bordered>
                <Stack gap={1}>
                  <Description>Heures realisees (total)</Description>
                  <Text variant="stat" className="text-3xl text-primary-600">{teacher.totalHoursCompleted}h</Text>
                </Stack>
              </Card>
              <Card bordered>
                <Stack gap={1}>
                  <Description>Montant total estime</Description>
                  <Text variant="stat" className="text-3xl text-emerald-600">
                    {formatCurrency(teacher.totalHoursCompleted * teacher.hourlyRate)}
                  </Text>
                </Stack>
              </Card>
            </ContentGrid>

            <Card bordered>
              <Stack gap={4}>
                <Title>Detail des heures</Title>
                <Stack gap={2}>
                  <LabelValue horizontal label="Taux horaire" value={`${formatCurrency(teacher.hourlyRate)}/h`} />
                  <LabelValue horizontal label="Heures planifiees" value={`${teacher.totalHoursPlanned}h`} />
                  <LabelValue horizontal label="Heures realisees" value={`${teacher.totalHoursCompleted}h`} />
                  <Divider />
                  <LabelValue horizontal label="Heures restantes" value={`${teacher.totalHoursPlanned - teacher.totalHoursCompleted}h`} />
                </Stack>
              </Stack>
            </Card>
          </Stack>
        </TabPanel>

        <TabPanel value="evaluations" activeValue={activeTab}>
          {teacher.evaluations && teacher.evaluations.length > 0 ? (
            <DataList
              data={teacher.evaluations}
              emptyMessage="Aucune evaluation disponible"
              emptyIcon={Star}
              renderItem={(evaluation) => {
                const student = students.find(s => s.id === evaluation.studentId);
                return (
                  <Card key={evaluation.id} className="p-4">
                    <Stack gap={3}>
                      <Flex justify="between" align="start">
                        <Inline gap={3}>
                          <Avatar
                            firstName={student?.firstName}
                            lastName={student?.lastName}
                            size="md"
                            shape="square"
                            className="bg-gradient-to-br from-primary-500 to-violet-500"
                          />
                          <Stack gap={0}>
                            <Title>
                              {student ? `${student.firstName} ${student.lastName}` : 'Etudiant anonyme'}
                            </Title>
                            <Description>
                              {new Date(evaluation.date).toLocaleDateString('fr-FR')}
                            </Description>
                          </Stack>
                        </Inline>
                        <Inline gap={1}>
                          <Star size={14} strokeWidth={1.5} className="text-amber-500 fill-amber-500" />
                          <Text variant="stat" className="text-lg text-amber-600">{evaluation.rating.toFixed(1)}</Text>
                        </Inline>
                      </Flex>

                      <ContentGrid columns={4}>
                        {Object.entries(evaluation.criteria).map(([key, value]) => (
                          <Card key={key} bordered className="text-center p-2">
                            <Description className="capitalize">{key}</Description>
                            <Text variant="value">{value}/5</Text>
                          </Card>
                        ))}
                      </ContentGrid>

                      {evaluation.comment && (
                        <Card bordered>
                          <Description className="italic">"{evaluation.comment}"</Description>
                        </Card>
                      )}
                    </Stack>
                  </Card>
                );
              }}
            />
          ) : (
            <EmptyState
              icon={Star}
              title="Aucune evaluation"
              description="Aucune evaluation disponible"
            />
          )}
        </TabPanel>

        <TabPanel value="documents" activeValue={activeTab}>
          {teacher.documents && teacher.documents.length > 0 ? (
            <DataList
              data={teacher.documents}
              emptyMessage="Aucun document disponible"
              emptyIcon={FileText}
              renderItem={(doc) => (
                <Card key={doc.id} className="p-4">
                  <Flex justify="between" align="center">
                    <Inline gap={3}>
                      <FileText size={14} strokeWidth={1.5} className="text-primary-600" />
                      <Stack gap={0}>
                        <Title>{doc.name}</Title>
                        <Description>
                          Ajoute le {new Date(doc.uploadedAt).toLocaleDateString('fr-FR')}
                        </Description>
                      </Stack>
                    </Inline>
                    <Inline gap={2}>
                      <IconButton icon={Eye} variant="ghost" />
                      <IconButton icon={Download} variant="ghost" />
                    </Inline>
                  </Flex>
                </Card>
              )}
            />
          ) : (
            <EmptyState
              icon={FileText}
              title="Aucun document"
              description="Aucun document disponible"
            />
          )}
        </TabPanel>
      </Stack>
    </Modal>
  );
}

// Add/Edit Teacher Modal
function AddEditTeacherModal({ teacher, onClose, onSave }) {
  const [formData, setFormData] = useState(teacher || {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    specialties: [],
    contractType: 'vacation',
    hourlyRate: 15000,
    availability: 'available',
    status: 'active',
    bio: '',
  });

  const [newSpecialty, setNewSpecialty] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addSpecialty = () => {
    if (newSpecialty.trim()) {
      setFormData(prev => ({
        ...prev,
        specialties: [...(prev.specialties || []), newSpecialty.trim()]
      }));
      setNewSpecialty('');
    }
  };

  const removeSpecialty = (index) => {
    setFormData(prev => ({
      ...prev,
      specialties: prev.specialties.filter((_, i) => i !== index)
    }));
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={teacher ? "Modifier l'enseignant" : 'Nouvel enseignant'}
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Annuler</Button>
          <Button variant="primary" onClick={handleSubmit}>
            {teacher ? 'Enregistrer' : "Creer l'enseignant"}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={6}>
          {/* Personal Information */}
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
                  placeholder="jean.kouassi@epitech.ci"
                />
              </FormField>
              <FormField label="Telephone" required>
                <Input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+225 07 12 34 56 78"
                />
              </FormField>
            </ContentGrid>
          </Stack>

          <Divider />

          {/* Contract Information */}
          <Stack gap={4}>
            <Title>Informations contractuelles</Title>
            <ContentGrid columns={2}>
              <FormField label="Type de contrat">
                <Select
                  fullWidth
                  value={formData.contractType}
                  onChange={(e) => handleChange('contractType', e.target.value)}
                >
                  <option value="vacation">Vacation</option>
                  <option value="cdi">CDI</option>
                  <option value="cdd">CDD</option>
                  <option value="freelance">Freelance</option>
                </Select>
              </FormField>
              <FormField label="Taux horaire (FCFA)">
                <Input
                  type="number"
                  value={formData.hourlyRate}
                  onChange={(e) => handleChange('hourlyRate', parseInt(e.target.value))}
                  placeholder="15000"
                />
              </FormField>
              <FormField label="Disponibilite">
                <Select
                  fullWidth
                  value={formData.availability}
                  onChange={(e) => handleChange('availability', e.target.value)}
                >
                  <option value="available">Disponible</option>
                  <option value="busy">Occupe</option>
                  <option value="unavailable">Indisponible</option>
                </Select>
              </FormField>
              <FormField label="Statut">
                <Select
                  fullWidth
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                >
                  <option value="active">Actif</option>
                  <option value="inactive">Inactif</option>
                </Select>
              </FormField>
            </ContentGrid>
          </Stack>

          <Divider />

          {/* Specialties */}
          <Stack gap={4}>
            <Title>Specialites</Title>
            <Inline gap={2}>
              <Input
                type="text"
                value={newSpecialty}
                onChange={(e) => setNewSpecialty(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSpecialty())}
                placeholder="Ex: JavaScript, React, Python..."
                className="flex-1"
              />
              <Button type="button" variant="primary-solid" icon={Plus} onClick={addSpecialty} />
            </Inline>
            <Inline gap={2} className="flex-wrap">
              {(formData.specialties || []).map((spec, index) => (
                <Inline key={index} gap={1} className="px-3 py-2 bg-primary-500/10 text-primary-600 rounded-lg text-sm font-medium">
                  <span>{spec}</span>
                  <button
                    type="button"
                    onClick={() => removeSpecialty(index)}
                    className="hover:text-red-600 transition-colors"
                  >
                    <X size={14} strokeWidth={1.5} />
                  </button>
                </Inline>
              ))}
            </Inline>
          </Stack>

          <Divider />

          {/* Bio */}
          <FormField label="Biographie">
            <Textarea
              value={formData.bio}
              onChange={(e) => handleChange('bio', e.target.value)}
              rows={4}
              placeholder="Decrivez le parcours et l'expertise de l'enseignant..."
            />
          </FormField>
        </Stack>
      </form>
    </Modal>
  );
}

// Main Teachers Component
export default function Teachers() {
  const { teachers, addTeacher, updateTeacher } = useAppStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterContract, setFilterContract] = useState('all');
  const [filterAvailability, setFilterAvailability] = useState('all');
  const [filterSpecialty, setFilterSpecialty] = useState('all');
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [viewMode, setViewMode] = useState('grid');

  const handleSaveTeacher = (formData) => {
    if (editingTeacher) {
      updateTeacher(editingTeacher.id, formData);
    } else {
      addTeacher(formData);
    }
    setShowAddModal(false);
    setEditingTeacher(null);
  };

  const handleEdit = (teacher) => {
    setEditingTeacher(teacher);
    setShowAddModal(true);
    setSelectedTeacher(null);
  };

  // Get all unique specialties for filter
  const allSpecialties = [...new Set(teachers.flatMap(t => t.specialties))].sort();

  const filteredTeachers = teachers.filter(t => {
    const matchSearch = `${t.firstName} ${t.lastName} ${t.email} ${t.specialties.join(' ')}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchContract = filterContract === 'all' || t.contractType === filterContract;
    const matchAvailability = filterAvailability === 'all' || t.availability === filterAvailability;
    const matchSpecialty = filterSpecialty === 'all' || t.specialties.includes(filterSpecialty);
    return matchSearch && matchContract && matchAvailability && matchSpecialty;
  });

  // Calculate stats
  const stats = {
    total: teachers.length,
    active: teachers.filter(t => t.status === 'active').length,
    available: teachers.filter(t => t.availability === 'available').length,
    avgRating: (teachers.reduce((sum, t) => sum + t.averageRating, 0) / teachers.length).toFixed(2),
    totalHours: teachers.reduce((sum, t) => sum + t.totalHoursCompleted, 0),
  };

  // Build specialty options for FilterSelect
  const specialtyOptions = allSpecialties.map(spec => ({ value: spec, label: spec }));

  // DataTable columns for list view
  const columns = [
    {
      key: 'name',
      label: 'Enseignant',
      render: (_, teacher) => (
        <Inline gap={3}>
          <Avatar
            firstName={teacher.firstName}
            lastName={teacher.lastName}
            size="sm"
            shape="square"
            className="bg-gradient-to-br from-violet-500 to-purple-500"
          />
          <Stack gap={0}>
            <Text variant="value">{teacher.firstName} {teacher.lastName}</Text>
            <Description>{teacher.email}</Description>
          </Stack>
        </Inline>
      ),
    },
    {
      key: 'specialties',
      label: 'Specialites',
      render: (_, teacher) => (
        <Inline gap={1} className="flex-wrap">
          {teacher.specialties.slice(0, 2).map((spec, i) => (
            <Badge key={i} variant="info">{spec}</Badge>
          ))}
          {teacher.specialties.length > 2 && (
            <Badge variant="default">+{teacher.specialties.length - 2}</Badge>
          )}
        </Inline>
      ),
    },
    {
      key: 'contractType',
      label: 'Contrat',
      align: 'center',
      render: (_, teacher) => <ContractTypeBadge type={teacher.contractType} />,
    },
    {
      key: 'averageRating',
      label: 'Note',
      align: 'center',
      render: (_, teacher) => (
        <Inline gap={1} className="justify-center">
          <Star size={14} strokeWidth={1.5} className="text-amber-500 fill-amber-500" />
          <Strong className="text-amber-600">{teacher.averageRating.toFixed(1)}</Strong>
        </Inline>
      ),
    },
    {
      key: 'totalHoursCompleted',
      label: 'Heures',
      align: 'center',
      render: (_, teacher) => (
        <Text variant="value">{teacher.totalHoursCompleted}h</Text>
      ),
    },
    {
      key: 'hourlyRate',
      label: 'Taux/h',
      align: 'center',
      render: (_, teacher) => (
        <Text variant="body">{new Intl.NumberFormat('fr-FR').format(teacher.hourlyRate)}</Text>
      ),
    },
    {
      key: 'availability',
      label: 'Disponibilite',
      align: 'center',
      render: (_, teacher) => <AvailabilityBadge availability={teacher.availability} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (_, teacher) => (
        <Inline gap={1} className="justify-end">
          <IconButton
            icon={Eye}
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedTeacher(teacher);
            }}
          />
          <IconButton
            icon={Edit2}
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(teacher);
            }}
          />
        </Inline>
      ),
    },
  ];

  return (
    <Page>
      {/* Header */}
      <PageHeader
        title="Gestion des Enseignants"
        subtitle={`${teachers.length} enseignants au total`}
        actions={
          <Button icon={Plus} onClick={() => setShowAddModal(true)}>
            Ajouter
          </Button>
        }
      />

      {/* Stats Cards */}
      <StatsGrid columns={5}>
        <StatCard
          icon={Users}
          label="Total"
          value={stats.total}
          color="primary"
        />
        <StatCard
          icon={Calendar}
          label="Actifs"
          value={stats.active}
          color="emerald"
        />
        <StatCard
          icon={Calendar}
          label="Disponibles"
          value={stats.available}
          color="blue"
        />
        <StatCard
          icon={Star}
          label="Note moyenne"
          value={stats.avgRating}
          color="amber"
        />
        <StatCard
          icon={Clock}
          label="Heures totales"
          value={`${stats.totalHours}h`}
          color="violet"
        />
      </StatsGrid>

      {/* Filters */}
      <FilterBar
        search={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Rechercher par nom, email, specialite..."
        actions={
          <TabList value={viewMode} onChange={setViewMode}>
            <TabItem value="grid">Grille</TabItem>
            <TabItem value="list">Liste</TabItem>
          </TabList>
        }
      >
        <FilterSelect
          value={filterContract}
          onChange={setFilterContract}
          options={[
            { value: 'all', label: 'Tous les contrats' },
            { value: 'vacation', label: 'Vacation' },
            { value: 'cdi', label: 'CDI' },
            { value: 'cdd', label: 'CDD' },
            { value: 'freelance', label: 'Freelance' },
          ]}
        />
        <FilterSelect
          value={filterAvailability}
          onChange={setFilterAvailability}
          options={[
            { value: 'all', label: 'Toutes disponibilites' },
            { value: 'available', label: 'Disponible' },
            { value: 'busy', label: 'Occupe' },
            { value: 'unavailable', label: 'Indisponible' },
          ]}
        />
        <FilterSelect
          value={filterSpecialty}
          onChange={setFilterSpecialty}
          options={[
            { value: 'all', label: 'Toutes les specialites' },
            ...specialtyOptions,
          ]}
        />
      </FilterBar>

      {/* Results count */}
      <ResultsCount count={filteredTeachers.length} total={teachers.length} label="resultat" />

      {/* Teachers Grid/List */}
      {viewMode === 'grid' ? (
        filteredTeachers.length > 0 ? (
          <Grid columns={3} gap={4}>
            {filteredTeachers.map(teacher => (
              <TeacherCard
                key={teacher.id}
                teacher={teacher}
                onClick={setSelectedTeacher}
              />
            ))}
          </Grid>
        ) : (
          <EmptyState
            icon={Users}
            title="Aucun enseignant trouve"
            description={searchTerm ? `Aucun resultat pour "${searchTerm}"` : "Ajoutez votre premier enseignant"}
            action={!searchTerm ? () => setShowAddModal(true) : undefined}
            actionLabel={!searchTerm ? "Ajouter un enseignant" : undefined}
            actionIcon={Plus}
          />
        )
      ) : (
        <DataTable
          columns={columns}
          data={filteredTeachers}
          onRowClick={setSelectedTeacher}
          emptyMessage={searchTerm ? `Aucun resultat pour "${searchTerm}"` : "Ajoutez votre premier enseignant"}
          emptyIcon={Users}
          hoverable
        />
      )}

      {/* Modals */}
      {showAddModal && (
        <AddEditTeacherModal
          teacher={editingTeacher}
          onClose={() => {
            setShowAddModal(false);
            setEditingTeacher(null);
          }}
          onSave={handleSaveTeacher}
        />
      )}

      {selectedTeacher && (
        <TeacherDetailModal
          teacher={selectedTeacher}
          onClose={() => setSelectedTeacher(null)}
          onEdit={() => handleEdit(selectedTeacher)}
        />
      )}
    </Page>
  );
}
