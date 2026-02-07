import React, { useState, useEffect } from 'react';
import { useApiStore } from '../../../store/apiStore';
import { useAppStore } from '../../../store/appStore';
import { generatePlanningFromPhases } from '../../../utils/generatePlanningFromPhases';
import {
  // Page Structure
  Page,
  PageHeader,
  // Layout
  Stack,
  Flex,
  Inline,
  Grid,
  Divider,
  // Data Display
  StatsGrid,
  StatCard,
  DataTable,
  DataList,
  Badge,
  StatusBadge,
  ProgressBar,
  // Cards
  Card,
  // Content
  ContentGrid,
  LabelValue,
  ActionBar,
  InfoRow,
  Title,
  Muted,
  // Filters
  FilterBar,
  FilterSelect,
  ResultsCount,
  // Feedback
  Modal,
  EmptyState,
  LoadingState,
  Alert,
  // Navigation
  Tabs,
  Tab,
  TabPanel,
  // Forms
  Button,
  IconButton,
  FormField,
  Input,
  Select,
  Textarea,
} from '../../../components/ui';
import {
  Users,
  Plus,
  Calendar,
  GraduationCap,
  TrendingUp,
  CheckCircle,
  Edit,
  Trash2,
  BookOpen,
  Award,
  UserCheck,
  AlertTriangle,
  BarChart3,
  Eye,
  Upload,
  Download,
  FileText,
  PlayCircle,
  RotateCcw
} from 'lucide-react';

function PromotionCard({ promotion, students, cursus, onView, onEdit, onGeneratePlanning, onResetPlanning, planningEventsCount }) {
  const promotionStudents = students.filter(s => String(s.promotionId) === String(promotion._id || promotion.id));
  const activeStudents = promotionStudents.filter(s => s.status === 'active');
  const averageCredits = promotionStudents.length > 0
    ? Math.round(promotionStudents.reduce((sum, s) => sum + s.credits, 0) / promotionStudents.length)
    : 0;

  const promotionCursus = cursus.find(c => c.id === promotion.cursusId);

  return (
    <Card hover className="py-4 border-b border-gray-100 group">
      <Flex justify="between" align="start" className="mb-3">
        <Stack gap={1}>
          <Inline gap={2}>
            <Title className="group-hover:text-primary-600 transition-colors">
              {promotion.name}
            </Title>
            <StatusBadge status={promotion.status} />
          </Inline>
          <Inline gap={2}>
            <Muted>Annee {promotion.year}</Muted>
            {promotionCursus && (
              <>
                <Muted>-</Muted>
                <Badge variant="purple">{promotionCursus.name}</Badge>
              </>
            )}
          </Inline>
        </Stack>
        <Muted>{promotion.name.slice(0, 2)}</Muted>
      </Flex>

      <Inline gap={6} className="mb-3">
        <Inline gap={1}>
          <span className="font-semibold text-gray-900 text-sm">{promotionStudents.length}</span>
          <Muted>etudiants</Muted>
        </Inline>
        <Inline gap={1}>
          <span className="font-semibold text-emerald-600 text-sm">{activeStudents.length}</span>
          <Muted>actifs</Muted>
        </Inline>
        <Inline gap={1}>
          <span className="font-semibold text-gray-900 text-sm">{averageCredits}</span>
          <Muted>credits moy.</Muted>
        </Inline>
        <Muted>{planningEventsCount} evt</Muted>
      </Inline>

      <Flex justify="between" align="center">
        <InfoRow icon={Calendar}>
          {promotion.startDate} - {promotion.endDate}
        </InfoRow>
        <Inline gap={0}>
          <IconButton
            icon={PlayCircle}
            onClick={() => onGeneratePlanning(promotion)}
            title="Generer planning"
          />
          <IconButton
            icon={RotateCcw}
            variant="danger-ghost"
            onClick={() => onResetPlanning(promotion)}
            title="Reinitialiser"
          />
          <IconButton
            icon={Eye}
            onClick={() => onView(promotion)}
            title="Voir details"
          />
          <IconButton
            icon={Edit}
            onClick={() => onEdit(promotion)}
            title="Modifier"
          />
        </Inline>
      </Flex>
    </Card>
  );
}

function CSVImportModal({ promotion, onClose, onImport }) {
  const [csvContent, setCsvContent] = useState('');
  const [preview, setPreview] = useState([]);
  const [error, setError] = useState('');

  const parseCSV = (content) => {
    const lines = content.trim().split('\n').filter(line => {
      const trimmed = line.trim();
      return trimmed && !trimmed.startsWith('#');
    });

    const parsed = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      const parts = line.split(/\s+/);

      if (parts.length < 2) continue;

      const firstName = parts[0];
      const lastName = parts[1];
      const group = parts[2] || 'students';
      const tel = parts[3] && parts[3] !== '-' ? parts[3] : '';
      const email = parts[4] && parts[4] !== '-' ? parts[4] : `${firstName.toLowerCase()}.${lastName.toLowerCase()}@epitech.ci`;
      const language = parts[5] || 'fr';

      parsed.push({
        firstName,
        lastName,
        group,
        phone: tel,
        email,
        language,
        lineNumber: i + 1
      });
    }

    return parsed;
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target.result;
      setCsvContent(content);
      try {
        const parsed = parseCSV(content);
        setPreview(parsed);
        setError('');
      } catch {
        setError('Erreur lors de la lecture du fichier CSV');
      }
    };
    reader.readAsText(file);
  };

  const handleTextChange = (e) => {
    const content = e.target.value;
    setCsvContent(content);
    try {
      const parsed = parseCSV(content);
      setPreview(parsed);
      setError('');
    } catch {
      setError('Format CSV invalide');
    }
  };

  const handleImport = () => {
    if (preview.length === 0) {
      setError('Aucune donnee a importer');
      return;
    }
    onImport(preview);
    onClose();
  };

  const downloadTemplate = () => {
    const template = `# ============================================
# FORMAT: firstname lastname group tel external_email default_language
# Champs optionnels: utiliser "-" ou laisser vide pour ignorer
# ============================================
# firstname lastname group tel external_email default_language
John Doe students +33123456789 john.doe@example.com FR
Jane Smith students - jane.smith@example.com EN
Bob Johnson students +33987654321 - FR`;

    const blob = new Blob([template], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template_import_students.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const previewColumns = [
    { key: 'index', label: '#', render: (_, row, idx) => idx + 1 },
    { key: 'firstName', label: 'Prenom' },
    { key: 'lastName', label: 'Nom' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Telephone', render: (val) => val || '-' },
  ];

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Importer des etudiants"
      subtitle={`Promotion: ${promotion.name}`}
      size="xl"
      footer={
        <ActionBar>
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button
            variant="primary-solid"
            icon={Upload}
            onClick={handleImport}
            disabled={preview.length === 0}
          >
            Importer {preview.length > 0 && `${preview.length} etudiant${preview.length > 1 ? 's' : ''}`}
          </Button>
        </ActionBar>
      }
    >
      <Stack gap={5}>
        {/* Template Download */}
        <Flex gap={3} align="start" className="py-3 border-b border-gray-100">
          <FileText className="text-primary-600 flex-shrink-0 mt-0.5" size={16} strokeWidth={1.5} />
          <Stack gap={2} className="flex-1">
            <Title>Besoin d'un modele ?</Title>
            <Muted>Telechargez le modele CSV pour voir le format attendu</Muted>
            <Button variant="primary" icon={Download} onClick={downloadTemplate}>
              Telecharger le modele
            </Button>
          </Stack>
        </Flex>

        {/* File Upload */}
        <FormField label="Charger un fichier CSV/TXT">
          <Input
            type="file"
            accept=".csv,.txt"
            onChange={handleFileUpload}
            className="file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
          />
        </FormField>

        {/* Text Input */}
        <FormField label="Ou collez le contenu directement">
          <Textarea
            value={csvContent}
            onChange={handleTextChange}
            placeholder="firstname lastname group tel external_email default_language
John Doe students +33123456789 john.doe@example.com FR"
            className="h-32 font-mono"
          />
        </FormField>

        {/* Error Message */}
        {error && (
          <Alert variant="error" icon={AlertTriangle}>
            {error}
          </Alert>
        )}

        {/* Preview */}
        {preview.length > 0 && (
          <Stack gap={2}>
            <Title>Apercu ({preview.length} etudiant{preview.length > 1 ? 's' : ''})</Title>
            <DataTable
              columns={previewColumns}
              data={preview}
              pageSize={10}
            />
          </Stack>
        )}
      </Stack>
    </Modal>
  );
}

function PromotionDetailModal({ promotion, students, cursus, onClose, onEdit, onDelete, onImportStudents }) {
  const promotionStudents = students.filter(s => String(s.promotionId) === String(promotion._id || promotion.id));
  const promotionCursus = cursus.find(c => c.id === promotion.cursusId);
  const [activeTab, setActiveTab] = useState('overview');
  const [showImportModal, setShowImportModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredStudents = promotionStudents.filter(student => {
    if (!searchQuery) return true;
    const search = searchQuery.toLowerCase();
    return (
      student.firstName.toLowerCase().includes(search) ||
      student.lastName.toLowerCase().includes(search) ||
      student.email.toLowerCase().includes(search) ||
      student.matricule?.toLowerCase().includes(search)
    );
  });

  const stats = {
    total: promotionStudents.length,
    active: promotionStudents.filter(s => s.status === 'active').length,
    warning: promotionStudents.filter(s => s.status === 'warning').length,
    suspended: promotionStudents.filter(s => s.status === 'suspended').length,
    averageCredits: promotionStudents.length > 0
      ? Math.round(promotionStudents.reduce((sum, s) => sum + s.credits, 0) / promotionStudents.length)
      : 0,
    totalCredits: promotion.totalCredits || 60,
  };

  const progressPercent = Math.round((stats.averageCredits / stats.totalCredits) * 100);

  const studentColumns = [
    { key: 'index', label: '#', render: (_, row, idx) => idx + 1, muted: true },
    {
      key: 'name',
      label: 'Etudiant',
      render: (_, row) => `${row.firstName} ${row.lastName}`
    },
    { key: 'matricule', label: 'Matricule', render: (val) => val || '-', muted: true },
    { key: 'email', label: 'Email', muted: true },
    {
      key: 'credits',
      label: 'Credits',
      align: 'center',
      render: (val) => (
        <Inline gap={0} justify="center">
          <span className="font-medium text-gray-900">{val || 0}</span>
          <Muted>/{stats.totalCredits}</Muted>
        </Inline>
      )
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: (val) => <StatusBadge status={val} />
    },
  ];

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={promotion.name}
      subtitle={
        <Inline gap={2}>
          <span>Annee {promotion.year}</span>
          {promotionCursus && (
            <>
              <span>-</span>
              <Badge variant="purple">{promotionCursus.name}</Badge>
            </>
          )}
          <span>-</span>
          <span>{promotion.startDate} - {promotion.endDate}</span>
        </Inline>
      }
      size="xl"
      footer={
        <ActionBar align="between">
          <Button variant="danger" icon={Trash2} onClick={() => onDelete(promotion.id)}>
            Supprimer
          </Button>
          <Inline gap={2}>
            <Button variant="ghost" onClick={onClose}>
              Fermer
            </Button>
            <Button variant="primary-solid" icon={Edit} onClick={() => onEdit(promotion)}>
              Modifier
            </Button>
          </Inline>
        </ActionBar>
      }
    >
      <Stack gap={0}>
        <Tabs value={activeTab} onChange={setActiveTab}>
          <Tab value="overview" icon={BarChart3}>Vue d'ensemble</Tab>
          <Tab value="students" icon={Users}>Etudiants</Tab>
        </Tabs>

        <TabPanel value="overview" activeValue={activeTab}>
          <Stack gap={6}>
            <ContentGrid columns={4}>
              <StatCard
                icon={Users}
                label="Total"
                value={stats.total}
                color="blue"
              />
              <StatCard
                icon={UserCheck}
                label="Actifs"
                value={stats.active}
                color="green"
              />
              <StatCard
                icon={AlertTriangle}
                label="Alerte"
                value={stats.warning}
                color="orange"
              />
              <StatCard
                icon={Award}
                label="Credits moy."
                value={stats.averageCredits}
                color="purple"
              />
            </ContentGrid>

            <Divider />

            <Stack gap={3}>
              <Flex justify="between" align="center">
                <Title>Progression</Title>
                <span className="text-sm font-medium text-gray-900">{progressPercent}%</span>
              </Flex>
              <ProgressBar value={progressPercent} size="sm" color="primary" />
              <Muted>{stats.averageCredits} / {stats.totalCredits} credits en moyenne</Muted>
            </Stack>

            <Divider />

            <Stack gap={3}>
              <Title>Repartition</Title>
              <Flex gap={1} className="h-2 rounded overflow-hidden">
                <span
                  className="bg-emerald-500"
                  style={{ width: `${(stats.active / stats.total) * 100}%` }}
                />
                <span
                  className="bg-amber-500"
                  style={{ width: `${(stats.warning / stats.total) * 100}%` }}
                />
                <span
                  className="bg-red-500"
                  style={{ width: `${(stats.suspended / stats.total) * 100}%` }}
                />
              </Flex>
              <Inline gap={4}>
                <Inline gap={1}>
                  <span className="w-2 h-2 bg-emerald-500 rounded-full" />
                  <Muted>Actifs ({stats.active})</Muted>
                </Inline>
                <Inline gap={1}>
                  <span className="w-2 h-2 bg-amber-500 rounded-full" />
                  <Muted>En alerte ({stats.warning})</Muted>
                </Inline>
                <Inline gap={1}>
                  <span className="w-2 h-2 bg-red-500 rounded-full" />
                  <Muted>Suspendus ({stats.suspended})</Muted>
                </Inline>
              </Inline>
            </Stack>
          </Stack>
        </TabPanel>

        <TabPanel value="students" activeValue={activeTab}>
          <Stack gap={4}>
            <FilterBar
              search={searchQuery}
              onSearchChange={setSearchQuery}
              searchPlaceholder="Rechercher..."
              actions={
                <Button variant="primary" icon={Upload} onClick={() => setShowImportModal(true)}>
                  Importer
                </Button>
              }
            />

            <ResultsCount
              count={filteredStudents.length}
              total={searchQuery ? promotionStudents.length : undefined}
              label="etudiant"
            />

            {filteredStudents.length > 0 ? (
              <DataTable
                columns={studentColumns}
                data={filteredStudents}
                pageSize={20}
              />
            ) : (
              <EmptyState
                title={searchQuery ? 'Aucun resultat' : 'Aucun etudiant'}
                action={searchQuery ? () => setSearchQuery('') : undefined}
                actionLabel={searchQuery ? 'Effacer' : undefined}
              />
            )}
          </Stack>
        </TabPanel>
      </Stack>

      {/* CSV Import Modal */}
      {showImportModal && (
        <CSVImportModal
          promotion={promotion}
          onClose={() => setShowImportModal(false)}
          onImport={(studentsData) => {
            onImportStudents(studentsData);
            setShowImportModal(false);
          }}
        />
      )}
    </Modal>
  );
}

function AddEditPromotionModal({ promotion, onClose, onSave, cursus }) {
  const [formData, setFormData] = useState({
    name: promotion?.name || '',
    year: promotion?.year || new Date().getFullYear(),
    startDate: promotion?.startDate || '',
    endDate: promotion?.endDate || '',
    totalCredits: promotion?.totalCredits || 60,
    status: promotion?.status || 'upcoming',
    cursusId: promotion?.cursusId || '',
    airtableTableId: promotion?.airtableTableId || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  const statusOptions = [
    { value: 'upcoming', label: 'A venir' },
    { value: 'active', label: 'En cours' },
    { value: 'completed', label: 'Terminee' },
  ];

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={promotion ? 'Modifier la promotion' : 'Nouvelle promotion'}
      size="md"
      footer={
        <ActionBar>
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button variant="primary-solid" onClick={handleSubmit}>
            {promotion ? 'Enregistrer' : 'Creer'}
          </Button>
        </ActionBar>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <FormField label="Nom de la promotion" required>
            <Input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="Ex: Tek1 2024"
            />
          </FormField>

          <FormField label="Cursus" required>
            <Select
              required
              fullWidth
              value={formData.cursusId}
              onChange={(e) => setFormData({...formData, cursusId: e.target.value})}
            >
              <option value="">Selectionner un cursus</option>
              {cursus.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </FormField>

          <Grid columns={2} gap={3}>
            <FormField label="Annee" required>
              <Input
                type="number"
                required
                value={formData.year}
                onChange={(e) => setFormData({...formData, year: parseInt(e.target.value)})}
              />
            </FormField>
            <FormField label="Credits totaux" required>
              <Input
                type="number"
                required
                value={formData.totalCredits}
                onChange={(e) => setFormData({...formData, totalCredits: parseInt(e.target.value)})}
              />
            </FormField>
          </Grid>

          <Grid columns={2} gap={3}>
            <FormField label="Date de debut" required>
              <Input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({...formData, startDate: e.target.value})}
              />
            </FormField>
            <FormField label="Date de fin" required>
              <Input
                type="date"
                required
                value={formData.endDate}
                onChange={(e) => setFormData({...formData, endDate: e.target.value})}
              />
            </FormField>
          </Grid>

          <FormField label="Statut">
            <FilterSelect
              value={formData.status}
              onChange={(val) => setFormData({...formData, status: val})}
              options={statusOptions}
              className="w-full"
            />
          </FormField>

          <Divider />

          <FormField label="Airtable Table ID">
            <Input
              type="text"
              value={formData.airtableTableId}
              onChange={(e) => setFormData({...formData, airtableTableId: e.target.value})}
              placeholder="Ex: tbl0nMwHqrgWB1y0u"
              className="font-mono"
            />
            <Muted className="mt-1 block">Pour l'import de candidats (optionnel)</Muted>
          </FormField>
        </Stack>
      </form>
    </Modal>
  );
}

export default function Promotions() {
  const {
    promotions,
    loading,
    errors,
    fetchPromotions,
    addPromotion: apiAddPromotion,
    updatePromotion: apiUpdatePromotion,
    deletePromotion: apiDeletePromotion
  } = useApiStore();

  const {
    students,
    fetchStudents,
    addStudent
  } = useApiStore();

  const {
    cursus,
    modules,
    pedagogicalTeam,
    rooms,
    planningEvents,
    addPlanningEvent,
    deletePlanningEvent
  } = useAppStore();

  const [selectedPromotion, setSelectedPromotion] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchPromotions();
    fetchStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSavePromotion = async (formData) => {
    try {
      if (editingPromotion) {
        await apiUpdatePromotion(editingPromotion._id || editingPromotion.id, formData);
      } else {
        await apiAddPromotion(formData);
      }
      setShowAddModal(false);
      setEditingPromotion(null);
    } catch (error) {
      console.error('Error saving promotion:', error);
      alert(`Erreur: ${error.message}`);
    }
  };

  const handleEditPromotion = (promotion) => {
    setEditingPromotion(promotion);
    setShowAddModal(true);
    setSelectedPromotion(null);
  };

  const handleDeletePromotion = async (id) => {
    if (confirm('Etes-vous sur de vouloir supprimer cette promotion ? Cette action est irreversible.')) {
      try {
        await apiDeletePromotion(id);
        setSelectedPromotion(null);
      } catch (error) {
        console.error('Error deleting promotion:', error);
        alert(`Erreur: ${error.message}`);
      }
    }
  };

  const handleImportStudents = (promotion, studentsData) => {
    studentsData.forEach(data => {
      const newStudent = {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        promotionId: promotion.id,
        promoName: promotion.name,
        status: 'active',
        gpa: 0,
        credits: 0,
        totalCredits: promotion.totalCredits || 60,
        attendanceRate: 100,
        tuitionTotal: 3000000,
        tuitionPaid: 0,
        tuitionStatus: 'late',
        address: '-',
        birthDate: '2000-01-01',
        emergencyContact: '-',
      };
      addStudent(newStudent);
    });
  };

  const handleGeneratePlanning = (promotion) => {
    if (!confirm(`Generer la planification pour ${promotion.name}?\n\nCela va creer tous les evenements a partir des phases configurees dans les modules.`)) {
      return;
    }

    try {
      const generatedEvents = generatePlanningFromPhases(promotion, modules, pedagogicalTeam, rooms);

      if (generatedEvents.length === 0) {
        console.log('Aucun evenement a generer. Verifiez que les modules ont des phases configurees.');
        return;
      }

      generatedEvents.forEach(event => {
        addPlanningEvent(event);
      });

      console.log(`${generatedEvents.length} evenements generes avec succes pour ${promotion.name}!`);
    } catch (error) {
      console.error('Erreur lors de la generation du planning:', error);
      console.log('Erreur lors de la generation du planning. Verifiez la console pour plus de details.');
    }
  };

  const handleResetPlanning = (promotion) => {
    const promotionEvents = planningEvents.filter(e => String(e.promotionId) === String(promotion._id || promotion.id));

    if (promotionEvents.length === 0) {
      console.log('Aucun evenement de planning pour cette promotion.');
      return;
    }

    if (!confirm(`Supprimer tous les ${promotionEvents.length} evenements de planning pour ${promotion.name}?\n\nCette action est irreversible.`)) {
      return;
    }

    promotionEvents.forEach(event => {
      deletePlanningEvent(event.id);
    });

    console.log(`${promotionEvents.length} evenements supprimes avec succes!`);
  };

  const filteredPromotions = promotions.filter(p => {
    const matchesSearch = searchQuery === '' ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || p.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: promotions.length,
    active: promotions.filter(p => p.status === 'active').length,
    totalStudents: students.length,
    averageSize: promotions.length > 0
      ? Math.round(students.length / promotions.length)
      : 0
  };

  const statusOptions = [
    { value: 'all', label: 'Tous' },
    { value: 'active', label: 'En cours' },
    { value: 'upcoming', label: 'A venir' },
    { value: 'completed', label: 'Terminees' },
  ];

  if (loading.promotions && promotions.length === 0) {
    return (
      <Page>
        <LoadingState message="Chargement des promotions..." />
      </Page>
    );
  }

  if (errors.promotions) {
    return (
      <Page>
        <EmptyState
          icon={AlertTriangle}
          title="Erreur de chargement"
          description={errors.promotions}
          action={() => fetchPromotions()}
          actionLabel="Reessayer"
        />
      </Page>
    );
  }

  return (
    <Page>
      {/* Stats */}
      <StatsGrid columns={4}>
        <StatCard
          icon={GraduationCap}
          label="Total promotions"
          value={stats.total}
          color="blue"
        />
        <StatCard
          icon={CheckCircle}
          label="Promotions actives"
          value={stats.active}
          color="green"
        />
        <StatCard
          icon={Users}
          label="Total etudiants"
          value={stats.totalStudents}
          color="purple"
        />
        <StatCard
          icon={TrendingUp}
          label="Taille moyenne"
          value={stats.averageSize}
          subValue="etudiants/promo"
          color="orange"
        />
      </StatsGrid>

      {/* Toolbar */}
      <FilterBar
        search={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Rechercher..."
        actions={
          <Button variant="primary" icon={Plus} onClick={() => setShowAddModal(true)}>
            Nouvelle promotion
          </Button>
        }
      >
        <FilterSelect
          value={filterStatus}
          onChange={setFilterStatus}
          options={statusOptions}
        />
      </FilterBar>

      {/* Promotions List */}
      {filteredPromotions.length > 0 ? (
        <DataList
          data={filteredPromotions}
          renderItem={(promotion) => {
            const promotionEventsCount = planningEvents.filter(e => String(e.promotionId) === String(promotion._id || promotion.id)).length;

            return (
              <PromotionCard
                key={promotion._id || promotion.id}
                promotion={promotion}
                students={students}
                cursus={cursus}
                onView={setSelectedPromotion}
                onEdit={handleEditPromotion}
                onGeneratePlanning={handleGeneratePlanning}
                onResetPlanning={handleResetPlanning}
                planningEventsCount={promotionEventsCount}
              />
            );
          }}
          pageSize={50}
        />
      ) : (
        <EmptyState
          icon={GraduationCap}
          title="Aucune promotion trouvee"
          action={() => setShowAddModal(true)}
          actionLabel="Creer une promotion"
          actionIcon={Plus}
        />
      )}

      {/* Modals */}
      {selectedPromotion && (
        <PromotionDetailModal
          promotion={selectedPromotion}
          students={students}
          cursus={cursus}
          onClose={() => setSelectedPromotion(null)}
          onEdit={handleEditPromotion}
          onDelete={handleDeletePromotion}
          onImportStudents={(studentsData) => handleImportStudents(selectedPromotion, studentsData)}
        />
      )}

      {showAddModal && (
        <AddEditPromotionModal
          promotion={editingPromotion}
          cursus={cursus}
          onClose={() => {
            setShowAddModal(false);
            setEditingPromotion(null);
          }}
          onSave={handleSavePromotion}
        />
      )}
    </Page>
  );
}
