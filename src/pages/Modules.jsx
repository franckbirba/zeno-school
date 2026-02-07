import React, { useState, useEffect } from 'react';
import { useApiStore } from '../store/apiStore';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { useMoodleStore } from '../store/moodleStore';
import { MoodleService } from '../services/moodleService';
import apiService from '../services/apiService';
import {
  Page,
  PageHeader,
  SectionHeader,
  StatsGrid,
  StatCard,
  FilterBar,
  FilterSelect,
  Grid,
  Flex,
  Stack,
  Inline,
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  Modal,
  ContentGrid,
  LabelValue,
  ActionBar,
  InfoRow,
  Description,
  Title,
  Muted,
  Divider,
  Button,
  IconButton,
  Badge,
  StatusBadge,
  EmptyState,
  Alert,
  Tabs,
  Tab,
  TabPanel,
  FormField,
  Input,
  Select,
  Textarea,
  Checkbox,
  Text,
  Heading,
  Caption,
  Small,
  Strong,
} from '../components/ui';
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  X,
  Clock,
  Users,
  Award,
  Calendar,
  Eye,
  GraduationCap,
  CheckCircle,
  BarChart3,
  FileText,
  Target,
  Code,
  Database,
  Globe,
  Cpu,
  Palette,
  Copy,
  FolderTree,
  Play,
  School,
  Monitor,
  XCircle,
  GripVertical,
  Folder,
  FolderOpen,
  Wrench,
  Zap
} from 'lucide-react';

const MODULE_CATEGORIES = [
  { id: 'programming', label: 'Programmation', icon: Code, color: 'text-blue-600' },
  { id: 'web', label: 'Web Development', icon: Globe, color: 'text-green-600' },
  { id: 'data', label: 'Data & IA', icon: Database, color: 'text-purple-600' },
  { id: 'systems', label: 'Systemes & Reseaux', icon: Cpu, color: 'text-orange-600' },
  { id: 'design', label: 'Design & UX', icon: Palette, color: 'text-pink-600' },
  { id: 'soft_skills', label: 'Soft Skills', icon: Users, color: 'text-amber-600' },
  { id: 'project', label: 'Projet', icon: Target, color: 'text-red-600' },
];

const SEMESTERS = [
  { id: 'S1', label: 'Semestre 1' },
  { id: 'S2', label: 'Semestre 2' },
  { id: 'S3', label: 'Semestre 3' },
  { id: 'S4', label: 'Semestre 4' },
  { id: 'S5', label: 'Semestre 5' },
  { id: 'S6', label: 'Semestre 6' },
  { id: 'S7', label: 'Semestre 7' },
  { id: 'S8', label: 'Semestre 8' },
  { id: 'S9', label: 'Semestre 9' },
  { id: 'S10', label: 'Semestre 10' },
];

// Helper function to calculate total hours from phases
const calculateModuleHours = (module) => {
  if (!module.phases || module.phases.length === 0) {
    if (typeof module.hours === 'object' && module.hours !== null) {
      return (module.hours.lecture || 0) + (module.hours.practical || 0) + (module.hours.project || 0);
    }
    return module.hours || 0;
  }
  const totalHours = module.phases.reduce((sum, phase) => {
    const phaseHours = phase.hours || 0;
    const occurrences = phase.recurrence === 'once' ? 1 : (phase.recurrencePattern?.occurrences || 1);
    return sum + (phaseHours * occurrences);
  }, 0);
  return Math.ceil(totalHours);
};

const ICON_MAP = {
  'Code': Code,
  'GraduationCap': GraduationCap,
  'Award': Award,
  'BookOpen': BookOpen,
  'FolderTree': FolderTree,
};

function ModuleCard({ module, onView, onEdit, onDelete }) {
  if (!module) return null;

  const moduleCategory = module.category || 'programming';
  const category = MODULE_CATEGORIES.find(c => c.id === moduleCategory);
  const CategoryIcon = category?.icon || BookOpen;

  const statusConfig = {
    active: { label: 'En cours', variant: 'success' },
    upcoming: { label: 'A venir', variant: 'info' },
    completed: { label: 'Termine', variant: 'default' },
  };
  const status = statusConfig[module.status] || statusConfig.upcoming;

  return (
    <Card className="py-4 border-b border-gray-100 group">
      <Flex justify="between" align="start" className="mb-2">
        <Inline gap={3}>
          <Flex className="w-9 h-9 bg-gray-50 rounded-lg">
            <CategoryIcon size={14} strokeWidth={1.5} className="text-gray-600" />
          </Flex>
          <Stack gap={0}>
            <Muted className="font-mono">{module.code}</Muted>
            <Title className="group-hover:text-primary-600 transition-colors">
              {module.name}
            </Title>
          </Stack>
        </Inline>
        <Badge variant={status.variant} dot>{status.label}</Badge>
      </Flex>

      <Description className="mb-3 line-clamp-2">{module.description}</Description>

      <Inline gap={6} className="mb-3">
        <InfoRow icon={Award}>{module.credits || 0} credits</InfoRow>
        <InfoRow icon={Clock}>{calculateModuleHours(module)}h</InfoRow>
        <InfoRow icon={Users}>{module.enrolledStudents || 0}</InfoRow>
      </Inline>

      <Flex justify="between" className="mb-2">
        <Caption>{category?.label || 'N/A'}</Caption>
        <Caption>{SEMESTERS.find(s => s.id === module.semester)?.label || module.semester}</Caption>
      </Flex>

      {module.averageGrade && (
        <Inline gap={2} className="mb-2">
          <Text variant="body" muted>Moyenne:</Text>
          <Text variant="value" className="text-primary-600">{module.averageGrade}/20</Text>
        </Inline>
      )}

      <Flex justify="between" className="pt-2">
        <Muted>{module.instructor || 'N/A'}</Muted>
        <Inline gap={1}>
          <IconButton icon={Eye} onClick={() => onView(module)} />
          <IconButton icon={Edit2} onClick={() => onEdit(module)} />
          <IconButton icon={Trash2} variant="danger-ghost" onClick={() => onDelete(module._id || module.id)} />
        </Inline>
      </Flex>
    </Card>
  );
}

function ModuleDetailModal({ module, onClose }) {
  if (!module) return null;

  const category = MODULE_CATEGORIES.find(c => c.id === module.category);
  const CategoryIcon = category?.icon || BookOpen;

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={module.name}
      subtitle={`${module.code} - ${category?.label || 'N/A'} - ${SEMESTERS.find(s => s.id === module.semester)?.label || module.semester}`}
      size="lg"
      footer={
        <ActionBar>
          <Button variant="ghost" icon={FileText}>Voir les notes</Button>
          <Button variant="primary-solid" onClick={onClose}>Fermer</Button>
        </ActionBar>
      }
    >
      <Stack gap={5}>
        <Flex gap={8}>
          <Stack gap={1}>
            <InfoRow icon={Award}>
              <Muted className="uppercase tracking-wide">Credits</Muted>
            </InfoRow>
            <Strong className="text-lg">{module.credits || 0}</Strong>
          </Stack>
          <Stack gap={1}>
            <InfoRow icon={Clock}>
              <Muted className="uppercase tracking-wide">Heures</Muted>
            </InfoRow>
            <Strong className="text-lg">{calculateModuleHours(module)}h</Strong>
          </Stack>
          <Stack gap={1}>
            <InfoRow icon={Users}>
              <Muted className="uppercase tracking-wide">Inscrits</Muted>
            </InfoRow>
            <Strong className="text-lg">{module.enrolledStudents || 0}</Strong>
          </Stack>
          <Stack gap={1}>
            <InfoRow icon={BarChart3}>
              <Muted className="uppercase tracking-wide">Moyenne</Muted>
            </InfoRow>
            <Strong className="text-lg">{module.averageGrade || '-'}</Strong>
          </Stack>
        </Flex>

        <Stack gap={1}>
          <Title>Description</Title>
          <Description>{module.description || 'Aucune description'}</Description>
        </Stack>

        {module.objectives && module.objectives.length > 0 && (
          <Stack gap={2}>
            <Title>Objectifs pedagogiques</Title>
            <Stack gap={1.5}>
              {module.objectives.map((obj, i) => (
                <Inline key={i} gap={2} align="start">
                  <CheckCircle size={14} strokeWidth={1.5} className="text-green-500 mt-0.5 flex-shrink-0" />
                  <Description>{obj}</Description>
                </Inline>
              ))}
            </Stack>
          </Stack>
        )}

        <ContentGrid columns={2}>
          <LabelValue label="Responsable" value={module.instructor || 'N/A'} />
          <LabelValue
            label="Promotions"
            value={
              module.promotions && module.promotions.length > 0
                ? module.promotions.join(', ')
                : 'Aucune'
            }
          />
        </ContentGrid>
      </Stack>
    </Modal>
  );
}

const PHASE_TYPES = [
  { id: 'kickoff', label: 'Kickoff', icon: Play },
  { id: 'bootcamp', label: 'Bootcamp', icon: School },
  { id: 'course', label: 'Cours', icon: FileText },
  { id: 'tp', label: 'TP', icon: Monitor },
  { id: 'project', label: 'Project', icon: Folder },
  { id: 'mini-project', label: 'Mini-project', icon: FolderOpen },
  { id: 'workshop', label: 'Workshop', icon: Wrench },
  { id: 'bttf', label: 'BTTF (Back To The Future)', icon: Clock },
  { id: 'rush', label: 'Rush', icon: Zap },
  { id: 'defense', label: 'Defense (Soutenance)', icon: Award },
  { id: 'exam', label: 'Examen', icon: FileText },
  { id: 'meeting', label: 'Reunion', icon: Users },
  { id: 'other', label: 'Autre', icon: Calendar },
];

const RECURRENCE_TYPES = [
  { id: 'once', label: 'Une seule fois' },
  { id: 'daily', label: 'Quotidien' },
  { id: 'weekly', label: 'Hebdomadaire' },
  { id: 'biweekly', label: 'Toutes les 2 semaines' },
  { id: 'monthly', label: 'Mensuel' },
  { id: 'custom', label: 'Personnalise' },
];

const WEEKDAYS = [
  { id: 1, label: 'Lun', full: 'Lundi' },
  { id: 2, label: 'Mar', full: 'Mardi' },
  { id: 3, label: 'Mer', full: 'Mercredi' },
  { id: 4, label: 'Jeu', full: 'Jeudi' },
  { id: 5, label: 'Ven', full: 'Vendredi' },
  { id: 6, label: 'Sam', full: 'Samedi' },
  { id: 0, label: 'Dim', full: 'Dimanche' },
];

const WORK_MODES = [
  { id: 'individual', label: 'Individuel', icon: Users, groupSize: [1, 1] },
  { id: 'pair', label: 'Binome', icon: Users, groupSize: [2, 2] },
  { id: 'small_group', label: 'Petit groupe (3-6)', icon: Users, groupSize: [3, 6] },
  { id: 'large_group', label: 'Grand groupe (7+)', icon: Users, groupSize: [7, 12] },
  { id: 'custom', label: 'Personnalise', icon: Users, groupSize: [1, 20] },
];

function AddModuleModal({ onClose, onAdd, editModule, cursus }) {
  const { pedagogicalTeam } = useAppStore();
  const { isConfigured } = useMoodleStore();
  const [activeTab, setActiveTab] = useState('general');
  const [availableQuizzes, setAvailableQuizzes] = useState([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState(false);
  const [quizzesError, setQuizzesError] = useState(null);
  const [gradingTemplates, setGradingTemplates] = useState([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);

  const initialFormData = editModule ? (() => {
    let pedagogoIds = editModule.pedagogoIds || [];

    if (pedagogoIds.length === 0 && editModule.instructor) {
      const instructorNames = editModule.instructor.split(' & ');
      instructorNames.forEach(name => {
        const parts = name.trim().split(' ');
        if (parts.length >= 2) {
          const firstName = parts[0];
          const lastName = parts.slice(1).join(' ');
          const match = pedagogicalTeam.find(p =>
            p.firstName === firstName && p.lastName === lastName
          );
          if (match && !pedagogoIds.includes(match.id)) {
            pedagogoIds.push(match.id);
          }
        }
      });
    }

    return {
      code: editModule.code || '',
      name: editModule.name || '',
      title: editModule.title || '',
      section: editModule.section || 'bachelor',
      defaultGradingTemplate: editModule.defaultGradingTemplate || '',
      category: editModule.category || 'programming',
      semester: editModule.semester || 'S1',
      credits: editModule.credits || 4,
      description: editModule.description || '',
      objectives: editModule.objectives || [],
      pedagogoIds,
      instructor: editModule.instructor || '',
      promotions: editModule.promotions || [],
      status: editModule.status || 'upcoming',
      phases: editModule.phases || [],
      gradingScale: editModule.gradingScale || [],
      moodleQuizId: editModule.moodleQuizId || '',
      testType: editModule.testType || 'technical',
      isAdmissionTest: editModule.isAdmissionTest || false,
    };
  })() : {
    code: '',
    name: '',
    title: '',
    section: 'bachelor',
    defaultGradingTemplate: '',
    category: 'programming',
    semester: 'S1',
    credits: 4,
    description: '',
    objectives: [],
    pedagogoIds: [],
    instructor: '',
    promotions: [],
    status: 'upcoming',
    phases: [],
    gradingScale: [],
    moodleQuizId: '',
    testType: 'technical',
    isAdmissionTest: false,
  };

  const [formData, setFormData] = useState(initialFormData);
  const [selectedPedagoToAdd, setSelectedPedagoToAdd] = useState('');
  const [newObjective, setNewObjective] = useState('');
  const [editingPhaseIndex, setEditingPhaseIndex] = useState(null);
  const [newPhase, setNewPhase] = useState({
    name: '',
    type: 'course',
    hours: 3,
    description: '',
    recurrence: 'once',
    recurrencePattern: {
      frequency: 1,
      weekdays: [],
      occurrences: 1,
    },
    defenseSlotDuration: 30,
    workMode: 'individual',
    groupSizeMin: 1,
    groupSizeMax: 1,
  });
  const [newGrading, setNewGrading] = useState({ name: '', weight: 0, type: 'tp' });
  const [draggedPhaseIndex, setDraggedPhaseIndex] = useState(null);
  const [showAddPhaseForm, setShowAddPhaseForm] = useState(false);

  useEffect(() => {
    const loadQuizzes = async () => {
      if (!isConfigured()) {
        return;
      }

      setLoadingQuizzes(true);
      setQuizzesError(null);

      try {
        const moodleService = new MoodleService();
        const quizzes = await moodleService.getAvailableQuizzes();
        setAvailableQuizzes(quizzes);
      } catch (err) {
        console.error('[Modules] Erreur chargement quiz:', err);
        setQuizzesError(err.message);
      } finally {
        setLoadingQuizzes(false);
      }
    };

    loadQuizzes();
  }, [isConfigured]);

  useEffect(() => {
    const loadGradingTemplates = async () => {
      setLoadingTemplates(true);
      try {
        const templates = await apiService.request('/grading-templates');
        setGradingTemplates(templates);
      } catch (error) {
        console.error('[Modules] Erreur chargement templates:', error);
        setGradingTemplates([]);
      } finally {
        setLoadingTemplates(false);
      }
    };

    loadGradingTemplates();
  }, []);

  const handlePhaseDragStart = (e, index) => {
    setDraggedPhaseIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handlePhaseDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    if (draggedPhaseIndex !== null && draggedPhaseIndex !== index) {
      e.currentTarget.classList.add('border-primary-500', 'bg-primary-50');
    }
  };

  const handlePhaseDragLeave = (e) => {
    e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50');
  };

  const handlePhaseDrop = (e, dropIndex) => {
    e.preventDefault();
    e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50');

    if (draggedPhaseIndex === null || draggedPhaseIndex === dropIndex) {
      return;
    }

    const newPhases = [...formData.phases];
    const draggedPhase = newPhases[draggedPhaseIndex];

    newPhases.splice(draggedPhaseIndex, 1);
    newPhases.splice(dropIndex, 0, draggedPhase);

    setFormData({ ...formData, phases: newPhases });
    setDraggedPhaseIndex(null);
  };

  const handlePhaseDragEnd = () => {
    setDraggedPhaseIndex(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const totalHours = formData.phases.reduce((sum, phase) => {
      const phaseHours = phase.hours || 0;
      const occurrences = phase.recurrence === 'once' ? 1 : (phase.recurrencePattern?.occurrences || 1);
      return sum + (phaseHours * occurrences);
    }, 0);

    const totalWeight = formData.gradingScale.reduce((sum, g) => sum + g.weight, 0);
    if (formData.gradingScale.length > 0 && Math.abs(totalWeight - 100) > 0.01) {
      console.warn('Le total du bareme doit faire 100%');
      return;
    }

    const selectedPedagos = pedagogicalTeam.filter(p => formData.pedagogoIds.includes(p.id));
    const instructor = selectedPedagos.map(p => `${p.firstName} ${p.lastName}`).join(' & ');

    onAdd({
      ...formData,
      instructor,
      hours: totalHours,
      id: editModule?.id || Date.now(),
      enrolledStudents: editModule?.enrolledStudents || 0,
      averageGrade: editModule?.averageGrade || null,
    });
    onClose();
  };

  const addPedago = (pedagoId) => {
    if (!pedagoId || formData.pedagogoIds.includes(pedagoId)) return;

    setFormData({
      ...formData,
      pedagogoIds: [...formData.pedagogoIds, pedagoId],
    });
    setSelectedPedagoToAdd('');
  };

  const removePedago = (pedagoId) => {
    setFormData({
      ...formData,
      pedagogoIds: formData.pedagogoIds.filter(id => id !== pedagoId),
    });
  };

  const addObjective = () => {
    if (newObjective.trim()) {
      setFormData({...formData, objectives: [...formData.objectives, newObjective.trim()]});
      setNewObjective('');
    }
  };

  const removeObjective = (index) => {
    setFormData({
      ...formData,
      objectives: formData.objectives.filter((_, i) => i !== index)
    });
  };

  const addPhase = () => {
    if (newPhase.name.trim() && newPhase.hours > 0) {
      if (editingPhaseIndex !== null) {
        const updatedPhases = [...formData.phases];
        updatedPhases[editingPhaseIndex] = {
          ...newPhase,
          id: formData.phases[editingPhaseIndex].id || `phase-${Date.now()}`
        };
        setFormData({
          ...formData,
          phases: updatedPhases
        });
        setEditingPhaseIndex(null);
      } else {
        setFormData({
          ...formData,
          phases: [...formData.phases, {
            ...newPhase,
            id: `phase-${Date.now()}`
          }]
        });
        setShowAddPhaseForm(false);
      }
      setNewPhase({
        name: '',
        type: 'course',
        hours: 3,
        description: '',
        recurrence: 'once',
        recurrencePattern: {
          frequency: 1,
          weekdays: [],
          occurrences: 1,
        },
        defenseSlotDuration: 30,
        workMode: 'individual',
        groupSizeMin: 1,
        groupSizeMax: 1,
      });
    }
  };

  const editPhase = (index) => {
    const phase = formData.phases[index];
    setNewPhase({
      ...phase,
      defenseSlotDuration: phase.defenseSlotDuration || 30,
      workMode: phase.workMode || 'individual',
      groupSizeMin: phase.groupSizeMin || 1,
      groupSizeMax: phase.groupSizeMax || 1,
    });
    setEditingPhaseIndex(index);
    setShowAddPhaseForm(true);
  };

  const cancelEditPhase = () => {
    setNewPhase({
      name: '',
      type: 'course',
      hours: 3,
      description: '',
      recurrence: 'once',
      recurrencePattern: {
        frequency: 1,
        weekdays: [],
        occurrences: 1,
      },
      defenseSlotDuration: 30,
      workMode: 'individual',
      groupSizeMin: 1,
      groupSizeMax: 1,
    });
    setEditingPhaseIndex(null);
  };

  const removePhase = (index) => {
    setFormData({...formData, phases: formData.phases.filter((_, i) => i !== index)});
    if (editingPhaseIndex === index) {
      cancelEditPhase();
    }
  };

  const toggleWeekday = (day) => {
    const weekdays = newPhase.recurrencePattern.weekdays;
    const updated = weekdays.includes(day)
      ? weekdays.filter(d => d !== day)
      : [...weekdays, day];
    setNewPhase({
      ...newPhase,
      recurrencePattern: { ...newPhase.recurrencePattern, weekdays: updated }
    });
  };

  const addGrading = () => {
    if (newGrading.name.trim() && newGrading.weight > 0) {
      setFormData({...formData, gradingScale: [...formData.gradingScale, {...newGrading}]});
      setNewGrading({ name: '', weight: 0, type: 'tp' });
    }
  };

  const removeGrading = (index) => {
    setFormData({...formData, gradingScale: formData.gradingScale.filter((_, i) => i !== index)});
  };

  const totalWeight = (formData.gradingScale || []).reduce((sum, g) => sum + g.weight, 0);
  const totalHours = (formData.phases || []).reduce((sum, phase) => {
    const phaseHours = phase.hours || 0;
    const occurrences = phase.recurrence === 'once' ? 1 : (phase.recurrencePattern?.occurrences || 1);
    return sum + (phaseHours * occurrences);
  }, 0);

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={editModule ? 'Modifier le module' : 'Nouveau module'}
      subtitle={editModule && formData.name ? `${formData.code} - ${formData.name}` : undefined}
      size="xl"
    >
      <Stack gap={4}>
        <Tabs value={activeTab} onChange={setActiveTab}>
          <Tab value="general" icon={BookOpen}>General</Tab>
          <Tab value="phases" icon={Calendar}>Phases & Planning</Tab>
          <Tab value="grading" icon={BarChart3}>Bareme</Tab>
        </Tabs>

        <form onSubmit={handleSubmit}>
          <TabPanel value="general" activeValue={activeTab}>
            <Stack gap={4}>
              <ContentGrid columns={2}>
                <FormField label="Code module" required>
                  <Input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                    placeholder="Ex: B-CPE-100"
                    className="font-mono"
                  />
                </FormField>
                <FormField label="Semestre" required>
                  <Select
                    required
                    value={formData.semester}
                    onChange={(e) => setFormData({...formData, semester: e.target.value})}
                    fullWidth
                  >
                    {SEMESTERS.map(s => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </Select>
                </FormField>
              </ContentGrid>

              <FormField label="Cursus">
                <Select
                  value={formData.cursusId || ''}
                  onChange={(e) => setFormData({...formData, cursusId: e.target.value})}
                  fullWidth
                >
                  <option value="">Aucun (a definir plus tard)</option>
                  {cursus.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Nom du module" required>
                <Input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Ex: Programmation C"
                />
              </FormField>

              <FormField label="Titre complet (Epitech)">
                <Input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="Ex: G1 - Unix System Programming"
                />
                <Muted className="mt-1">Titre complet incluant le code et la description</Muted>
              </FormField>

              <ContentGrid columns={2}>
                <FormField label="Section (Epitech)">
                  <Select
                    value={formData.section}
                    onChange={(e) => setFormData({...formData, section: e.target.value})}
                    fullWidth
                  >
                    <option value="bachelor">Bachelor</option>
                    <option value="master">Master</option>
                    <option value="foundation">Foundation</option>
                  </Select>
                </FormField>
                <FormField label="Template de notation">
                  {loadingTemplates ? (
                    <Muted className="px-3 py-2 bg-gray-50 rounded-lg">Chargement...</Muted>
                  ) : (
                    <Select
                      value={formData.defaultGradingTemplate}
                      onChange={(e) => setFormData({...formData, defaultGradingTemplate: e.target.value})}
                      fullWidth
                    >
                      <option value="">Aucun (defaut)</option>
                      {gradingTemplates.map(template => (
                        <option key={template.name} value={template.name}>
                          {template.name} ({template.sourceModule || 'N/A'})
                        </option>
                      ))}
                    </Select>
                  )}
                  <Muted className="mt-1">Template de criteres et competences Epitech</Muted>
                </FormField>
              </ContentGrid>

              <ContentGrid columns={2}>
                <FormField label="Categorie" required>
                  <Select
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    fullWidth
                  >
                    {MODULE_CATEGORIES.map(c => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </Select>
                </FormField>
                <FormField label="Credits ECTS" required>
                  <Input
                    type="number"
                    required
                    min="1"
                    max="30"
                    value={formData.credits}
                    onChange={(e) => setFormData({...formData, credits: parseInt(e.target.value)})}
                  />
                </FormField>
              </ContentGrid>

              <FormField label="Description" required>
                <Textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows={3}
                  placeholder="Description du contenu du module..."
                />
              </FormField>

              <FormField label="Objectifs pedagogiques">
                <Flex gap={2} className="mb-2">
                  <Input
                    type="text"
                    value={newObjective}
                    onChange={(e) => setNewObjective(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addObjective())}
                    placeholder="Ajouter un objectif..."
                    className="flex-1"
                  />
                  <Button type="button" onClick={addObjective} variant="secondary" icon={Plus} />
                </Flex>
                {formData.objectives.length > 0 && (
                  <Stack gap={1}>
                    {formData.objectives.map((obj, i) => (
                      <Flex key={i} justify="between" align="center" className="py-2 border-b border-gray-100 text-sm">
                        <Text variant="body">{obj}</Text>
                        <IconButton icon={X} variant="danger-ghost" onClick={() => removeObjective(i)} />
                      </Flex>
                    ))}
                  </Stack>
                )}
              </FormField>

              <FormField label="Intervenants / Responsables">
                {formData.pedagogoIds.length > 0 && (
                  <Flex wrap gap={2} className="mb-2">
                    {formData.pedagogoIds.map(pedagoId => {
                      const pedago = pedagogicalTeam.find(p => p.id === pedagoId);
                      if (!pedago) return null;

                      return (
                        <Inline key={pedagoId} gap={1.5} className="px-3 py-1.5 text-primary-600 text-sm font-medium">
                          <Users size={14} strokeWidth={1.5} />
                          <span>{pedago.firstName} {pedago.lastName}</span>
                          <IconButton icon={XCircle} size="sm" variant="danger-ghost" onClick={() => removePedago(pedagoId)} />
                        </Inline>
                      );
                    })}
                  </Flex>
                )}

                <Flex gap={2}>
                  <Select
                    value={selectedPedagoToAdd}
                    onChange={(e) => setSelectedPedagoToAdd(e.target.value)}
                    fullWidth
                  >
                    <option value="">Ajouter un intervenant...</option>
                    {pedagogicalTeam
                      .filter(p => !formData.pedagogoIds.includes(p.id))
                      .map(p => (
                        <option key={p.id} value={p.id}>
                          {p.firstName} {p.lastName} ({p.role})
                        </option>
                      ))}
                  </Select>
                  <Button
                    type="button"
                    onClick={() => addPedago(selectedPedagoToAdd)}
                    disabled={!selectedPedagoToAdd}
                    variant="primary-solid"
                    icon={Plus}
                  />
                </Flex>
              </FormField>

              <FormField label="Statut">
                <Select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                  fullWidth
                >
                  <option value="upcoming">A venir</option>
                  <option value="active">En cours</option>
                  <option value="completed">Termine</option>
                </Select>
              </FormField>

              <Divider className="mt-6 pt-6" />

              <Stack gap={4}>
                <Inline gap={2}>
                  <GraduationCap size={14} strokeWidth={1.5} className="text-primary-600" />
                  <Title>Integration Moodle</Title>
                </Inline>

                {!isConfigured() && (
                  <Alert variant="warning">
                    Moodle n'est pas configure. Configurez Moodle dans Parametres - Integrations pour recuperer automatiquement la liste des quiz.
                  </Alert>
                )}

                {quizzesError && (
                  <Alert variant="error">
                    Erreur lors du chargement des quiz : {quizzesError}
                  </Alert>
                )}

                <ContentGrid columns={2}>
                  <FormField label={`Quiz Moodle ${loadingQuizzes ? '(Chargement...)' : ''}`}>
                    <Select
                      value={formData.moodleQuizId}
                      onChange={(e) => setFormData({...formData, moodleQuizId: e.target.value})}
                      disabled={loadingQuizzes || !isConfigured()}
                      fullWidth
                    >
                      <option value="">-- Selectionner un quiz --</option>
                      {availableQuizzes.map(quiz => (
                        <option key={quiz.id} value={quiz.id}>
                          {quiz.name} ({quiz.course}) - ID: {quiz.id}
                        </option>
                      ))}
                    </Select>
                    <Muted className="mt-1">
                      {availableQuizzes.length > 0
                        ? `${availableQuizzes.length} quiz disponible${availableQuizzes.length > 1 ? 's' : ''}`
                        : 'Aucun quiz disponible'}
                    </Muted>
                  </FormField>

                  <FormField label="Type de test">
                    <Select
                      value={formData.testType}
                      onChange={(e) => setFormData({...formData, testType: e.target.value})}
                      fullWidth
                    >
                      <option value="technical">Technique</option>
                      <option value="diagnostic">Diagnostic</option>
                      <option value="soft-skills">Soft Skills</option>
                      <option value="language">Langue</option>
                      <option value="project">Projet</option>
                    </Select>
                  </FormField>
                </ContentGrid>

                <Stack gap={1}>
                  <Checkbox
                    label="Utiliser comme test d'admission"
                    checked={formData.isAdmissionTest}
                    onChange={(e) => setFormData({...formData, isAdmissionTest: e.target.checked})}
                  />
                  <Muted className="ml-6">
                    Si active, ce module pourra etre propose aux candidats dans le pipeline d'admission
                  </Muted>
                </Stack>
              </Stack>
            </Stack>
          </TabPanel>

          <TabPanel value="phases" activeValue={activeTab}>
            <Stack gap={6}>
              <Alert variant="info" title="Nouveau">
                Configurez les phases du module avec recurrence. Les phases seront automatiquement planifiees lors de l'affectation a une promotion.
              </Alert>

              {!showAddPhaseForm && editingPhaseIndex === null ? (
                <Card
                  bordered
                  hover
                  onClick={() => setShowAddPhaseForm(true)}
                  className="py-4 border-dashed"
                >
                  <Flex justify="center" className="text-gray-500">
                    <Inline gap={2}>
                      <Plus size={14} strokeWidth={1.5} />
                      <Text variant="body">Ajouter une phase</Text>
                    </Inline>
                  </Flex>
                </Card>
              ) : (
                <Card bordered className={`p-4 ${editingPhaseIndex !== null ? 'bg-primary-50/50' : ''}`}>
                  <Flex justify="between" className="mb-4">
                    <Title>
                      {editingPhaseIndex !== null ? 'Modifier la phase' : 'Ajouter une phase'}
                    </Title>
                    <Button
                      type="button"
                      variant="ghost"
                      icon={X}
                      onClick={() => {
                        if (editingPhaseIndex !== null) {
                          cancelEditPhase();
                        } else {
                          setShowAddPhaseForm(false);
                        }
                      }}
                    >
                      Annuler
                    </Button>
                  </Flex>

                  <Stack gap={4}>
                    <ContentGrid columns={2}>
                      <FormField label="Type de phase">
                        <Select
                          value={newPhase.type}
                          onChange={(e) => setNewPhase({...newPhase, type: e.target.value})}
                          fullWidth
                        >
                          {PHASE_TYPES.map(type => (
                            <option key={type.id} value={type.id}>{type.label}</option>
                          ))}
                        </Select>
                      </FormField>
                      <FormField label="Nom de la phase">
                        <Input
                          type="text"
                          value={newPhase.name}
                          onChange={(e) => setNewPhase({...newPhase, name: e.target.value})}
                          placeholder="Ex: Introduction au C"
                        />
                      </FormField>
                    </ContentGrid>

                    <ContentGrid columns={3}>
                      <FormField label="Duree (heures)">
                        <Input
                          type="number"
                          min="0.5"
                          step="0.5"
                          value={newPhase.hours}
                          onChange={(e) => setNewPhase({...newPhase, hours: parseFloat(e.target.value) || 0})}
                        />
                      </FormField>
                      <FormField label="Recurrence" className="col-span-2">
                        <Select
                          value={newPhase.recurrence}
                          onChange={(e) => setNewPhase({...newPhase, recurrence: e.target.value})}
                          fullWidth
                        >
                          {RECURRENCE_TYPES.map(type => (
                            <option key={type.id} value={type.id}>{type.label}</option>
                          ))}
                        </Select>
                      </FormField>
                    </ContentGrid>

                    {(newPhase.type === 'tp' || newPhase.type === 'defense' || newPhase.type === 'exam' || newPhase.type === 'project' || newPhase.type === 'mini-project' || newPhase.type === 'workshop' || newPhase.type === 'bttf' || newPhase.type === 'rush' || newPhase.type === 'kickoff' || newPhase.type === 'bootcamp') && (
                      <Card bordered className="p-3">
                        <FormField label="Mode de travail">
                          <Select
                            value={newPhase.workMode}
                            onChange={(e) => {
                              const mode = WORK_MODES.find(m => m.id === e.target.value);
                              setNewPhase({
                                ...newPhase,
                                workMode: e.target.value,
                                groupSizeMin: mode?.groupSize[0] || 1,
                                groupSizeMax: mode?.groupSize[1] || 1,
                              });
                            }}
                            fullWidth
                          >
                            {WORK_MODES.map(mode => (
                              <option key={mode.id} value={mode.id}>{mode.label}</option>
                            ))}
                          </Select>
                        </FormField>

                        {newPhase.workMode === 'custom' && (
                          <ContentGrid columns={2} className="mt-3">
                            <FormField label="Taille min du groupe">
                              <Input
                                type="number"
                                min="1"
                                max="20"
                                value={newPhase.groupSizeMin}
                                onChange={(e) => setNewPhase({
                                  ...newPhase,
                                  groupSizeMin: parseInt(e.target.value) || 1
                                })}
                              />
                            </FormField>
                            <FormField label="Taille max du groupe">
                              <Input
                                type="number"
                                min="1"
                                max="20"
                                value={newPhase.groupSizeMax}
                                onChange={(e) => setNewPhase({
                                  ...newPhase,
                                  groupSizeMax: parseInt(e.target.value) || 1
                                })}
                              />
                            </FormField>
                          </ContentGrid>
                        )}

                        <Muted className="mt-2">
                          {newPhase.workMode === 'individual' && '1 creneau par etudiant'}
                          {newPhase.workMode === 'pair' && '1 creneau pour 2 etudiants'}
                          {newPhase.workMode === 'small_group' && '1 creneau par groupe de 3-6 etudiants'}
                          {newPhase.workMode === 'large_group' && '1 creneau par groupe de 7-12 etudiants'}
                          {newPhase.workMode === 'custom' && `1 creneau par groupe de ${newPhase.groupSizeMin}-${newPhase.groupSizeMax} etudiant(s)`}
                        </Muted>
                      </Card>
                    )}

                    {(newPhase.type === 'defense' || newPhase.type === 'exam') && (
                      <Card bordered className="p-3">
                        <FormField label="Duree d'un creneau (minutes)">
                          <Inline gap={3}>
                            <Input
                              type="number"
                              min="10"
                              max="120"
                              step="5"
                              value={newPhase.defenseSlotDuration}
                              onChange={(e) => setNewPhase({...newPhase, defenseSlotDuration: parseInt(e.target.value) || 30})}
                              className="w-32"
                            />
                            <Description>
                              minutes par {newPhase.type === 'defense' ? 'soutenance' : 'examen'}
                            </Description>
                          </Inline>
                        </FormField>
                        <Muted className="mt-2">
                          Cette duree sera utilisee pour generer automatiquement les creneaux dans le planning.
                        </Muted>
                      </Card>
                    )}

                    {newPhase.recurrence !== 'once' && (
                      <Card bordered className="p-3">
                        <Stack gap={3}>
                          <ContentGrid columns={2}>
                            <FormField label={newPhase.recurrence === 'custom' ? 'Tous les X jours' : "Nombre d'occurrences"}>
                              <Input
                                type="number"
                                min="1"
                                value={newPhase.recurrence === 'custom'
                                  ? newPhase.recurrencePattern.frequency
                                  : newPhase.recurrencePattern.occurrences}
                                onChange={(e) => setNewPhase({
                                  ...newPhase,
                                  recurrencePattern: {
                                    ...newPhase.recurrencePattern,
                                    [newPhase.recurrence === 'custom' ? 'frequency' : 'occurrences']: parseInt(e.target.value) || 1
                                  }
                                })}
                              />
                            </FormField>
                            {newPhase.recurrence === 'custom' && (
                              <FormField label="Nombre de repetitions">
                                <Input
                                  type="number"
                                  min="1"
                                  value={newPhase.recurrencePattern.occurrences}
                                  onChange={(e) => setNewPhase({
                                    ...newPhase,
                                    recurrencePattern: {
                                      ...newPhase.recurrencePattern,
                                      occurrences: parseInt(e.target.value) || 1
                                    }
                                  })}
                                />
                              </FormField>
                            )}
                          </ContentGrid>

                          {(newPhase.recurrence === 'weekly' || newPhase.recurrence === 'biweekly') && (
                            <FormField label="Jour(s) de la semaine">
                              <Inline gap={2}>
                                {WEEKDAYS.map(day => (
                                  <Button
                                    key={day.id}
                                    type="button"
                                    onClick={() => toggleWeekday(day.id)}
                                    variant={newPhase.recurrencePattern.weekdays.includes(day.id) ? 'primary-solid' : 'secondary'}
                                  >
                                    {day.label}
                                  </Button>
                                ))}
                              </Inline>
                            </FormField>
                          )}
                        </Stack>
                      </Card>
                    )}

                    <FormField label="Description (optionnelle)">
                      <Textarea
                        value={newPhase.description}
                        onChange={(e) => setNewPhase({...newPhase, description: e.target.value})}
                        rows={2}
                        placeholder="Details de la phase..."
                      />
                    </FormField>

                    <Button
                      type="button"
                      onClick={addPhase}
                      variant="primary-solid"
                      icon={editingPhaseIndex !== null ? CheckCircle : Plus}
                      className="w-full"
                    >
                      {editingPhaseIndex !== null ? 'Enregistrer les modifications' : 'Ajouter cette phase'}
                    </Button>
                  </Stack>
                </Card>
              )}

              {formData.phases.length > 0 && (
                <Stack gap={2}>
                  <Flex justify="between" className="mb-2">
                    <Title>Phases configurees ({formData.phases.length})</Title>
                    <Muted>
                      <Inline gap={1}>
                        <GripVertical size={14} strokeWidth={1.5} />
                        Glisser-deposer pour reorganiser
                      </Inline>
                    </Muted>
                  </Flex>
                  {formData.phases.map((phase, i) => {
                    const phaseType = PHASE_TYPES.find(t => t.id === phase.type);
                    const PhaseIcon = phaseType?.icon || Calendar;
                    const recurrenceType = RECURRENCE_TYPES.find(t => t.id === phase.recurrence);
                    const phaseTotal = phase.hours * (phase.recurrence === 'once' ? 1 : phase.recurrencePattern?.occurrences || 1);

                    return (
                      <Card
                        key={i}
                        draggable
                        onDragStart={(e) => handlePhaseDragStart(e, i)}
                        onDragOver={(e) => handlePhaseDragOver(e, i)}
                        onDragLeave={handlePhaseDragLeave}
                        onDrop={(e) => handlePhaseDrop(e, i)}
                        onDragEnd={handlePhaseDragEnd}
                        className={`py-4 border-b border-gray-100 cursor-move ${
                          draggedPhaseIndex === i ? 'opacity-50' : ''
                        }`}
                      >
                        <Flex gap={3}>
                          <Flex className="w-8 flex-shrink-0 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing">
                            <GripVertical size={14} strokeWidth={1.5} />
                          </Flex>

                          <Flex gap={3} className="flex-1">
                            <Flex className="w-8 h-8 bg-gray-50 rounded-lg flex-shrink-0">
                              <PhaseIcon size={14} strokeWidth={1.5} className="text-gray-600" />
                            </Flex>
                            <Stack gap={1} className="flex-1">
                              <Inline gap={2}>
                                <Muted className="font-mono">#{i + 1}</Muted>
                                <Title>{phase.name}</Title>
                              </Inline>
                              <Muted>{phaseType?.label}</Muted>
                              <Inline gap={3}>
                                <InfoRow icon={Clock}>
                                  {phase.hours}h x {phase.recurrence === 'once' ? '1' : phase.recurrencePattern?.occurrences || 1} = {phaseTotal}h
                                </InfoRow>
                                <Badge variant="info">{recurrenceType?.label}</Badge>
                                {phase.recurrence === 'weekly' && phase.recurrencePattern.weekdays.length > 0 && (
                                  <Muted>
                                    {phase.recurrencePattern.weekdays.map(d => WEEKDAYS.find(w => w.id === d)?.label).join(', ')}
                                  </Muted>
                                )}
                                {(phase.type === 'defense' || phase.type === 'exam') && phase.defenseSlotDuration && (
                                  <Badge variant="success">{phase.defenseSlotDuration}min/creneau</Badge>
                                )}
                                {phase.workMode && phase.workMode !== 'individual' && (
                                  <Badge variant="purple">
                                    {WORK_MODES.find(m => m.id === phase.workMode)?.label || `Groupe ${phase.groupSizeMin}-${phase.groupSizeMax}`}
                                  </Badge>
                                )}
                              </Inline>
                              {phase.description && (
                                <Muted>{phase.description}</Muted>
                              )}
                            </Stack>
                          </Flex>
                          <Inline gap={1}>
                            <IconButton icon={Edit2} onClick={() => editPhase(i)} title="Modifier" />
                            <IconButton icon={Trash2} variant="danger-ghost" onClick={() => removePhase(i)} title="Supprimer" />
                          </Inline>
                        </Flex>
                      </Card>
                    );
                  })}
                </Stack>
              )}

              <Card className="py-4 border-b border-gray-100">
                <Flex justify="between">
                  <Stack gap={0.5}>
                    <Muted className="uppercase tracking-wide">Volume horaire total</Muted>
                    <Muted>
                      {formData.phases.length} phase{formData.phases.length > 1 ? 's' : ''} configuree{formData.phases.length > 1 ? 's' : ''}
                    </Muted>
                  </Stack>
                  <Strong className="text-2xl">{totalHours}h</Strong>
                </Flex>
              </Card>
            </Stack>
          </TabPanel>

          <TabPanel value="grading" activeValue={activeTab}>
            <Stack gap={4}>
              {formData.defaultGradingTemplate && (
                <Alert variant="success" title={`Template Epitech actif : ${formData.defaultGradingTemplate}`}>
                  Ce module utilise un template de notation Epitech avec criteres et competences definis.
                  Vous pouvez aussi ajouter des elements de bareme personnalises ci-dessous.
                </Alert>
              )}

              <Alert variant="info">
                {formData.defaultGradingTemplate
                  ? "Completez avec un bareme personnalise (optionnel). Le total doit faire 100%."
                  : "Definissez le bareme de notation du module. Le total doit faire 100%."}
              </Alert>

              <Grid columns={4} gap={2} className="items-end">
                <Input
                  type="text"
                  value={newGrading.name}
                  onChange={(e) => setNewGrading({...newGrading, name: e.target.value})}
                  placeholder="Nom de l'evaluation"
                  className="col-span-2"
                />
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={newGrading.weight || ''}
                  onChange={(e) => setNewGrading({...newGrading, weight: parseFloat(e.target.value) || 0})}
                  placeholder="Poids %"
                />
                <Select
                  value={newGrading.type}
                  onChange={(e) => setNewGrading({...newGrading, type: e.target.value})}
                >
                  <option value="tp">TP</option>
                  <option value="project">Project</option>
                  <option value="mini-project">Mini-project</option>
                  <option value="defense">Defense</option>
                  <option value="workshop">Workshop</option>
                  <option value="bttf">BTTF</option>
                  <option value="rush">Rush</option>
                  <option value="exam">Exam</option>
                  <option value="other">Autre</option>
                </Select>
              </Grid>
              <Button
                type="button"
                onClick={addGrading}
                variant="primary-solid"
              >
                Ajouter
              </Button>

              {formData.gradingScale.length > 0 && (
                <Stack gap={1}>
                  {formData.gradingScale.map((grading, i) => (
                    <Flex key={i} justify="between" align="center" className="py-3 border-b border-gray-100">
                      <Inline gap={4}>
                        <Strong className="w-16 text-center text-lg text-primary-600">{grading.weight}%</Strong>
                        <Stack gap={0}>
                          <Title>{grading.name}</Title>
                          <Muted className="capitalize">{grading.type}</Muted>
                        </Stack>
                      </Inline>
                      <IconButton icon={Trash2} variant="danger-ghost" onClick={() => removeGrading(i)} />
                    </Flex>
                  ))}

                  <Card className={`py-4 border-b ${
                    Math.abs(totalWeight - 100) < 0.01 ? 'border-green-200' : 'border-orange-200'
                  }`}>
                    <Flex justify="between" align="center">
                      <Text variant="value" className={
                        Math.abs(totalWeight - 100) < 0.01 ? 'text-green-700' : 'text-orange-700'
                      }>
                        Total du bareme
                      </Text>
                      <Strong className={`text-xl ${
                        Math.abs(totalWeight - 100) < 0.01 ? 'text-green-600' : 'text-orange-600'
                      }`}>
                        {totalWeight}%
                      </Strong>
                    </Flex>
                    {Math.abs(totalWeight - 100) >= 0.01 && (
                      <Muted className="text-orange-600 mt-1">
                        Le total doit faire 100% pour valider le module
                      </Muted>
                    )}
                  </Card>
                </Stack>
              )}
            </Stack>
          </TabPanel>

          <Divider className="mt-6" />
          <ActionBar align="between" className="pt-4">
            <Button type="button" variant="ghost" onClick={onClose}>Annuler</Button>
            <Button type="submit" variant="primary-solid">
              {editModule ? 'Enregistrer' : 'Creer le module'}
            </Button>
          </ActionBar>
        </form>
      </Stack>
    </Modal>
  );
}

function AddCursusModal({ editCursus, onClose, onSave }) {
  const { token } = useAuthStore();
  const [quizzes, setQuizzes] = useState([]);

  const CURSUS_COLORS = [
    { id: 'blue', label: 'Bleu', class: 'bg-blue-500' },
    { id: 'green', label: 'Vert', class: 'bg-green-500' },
    { id: 'purple', label: 'Violet', class: 'bg-purple-500' },
    { id: 'red', label: 'Rouge', class: 'bg-red-500' },
    { id: 'orange', label: 'Orange', class: 'bg-orange-500' },
    { id: 'indigo', label: 'Indigo', class: 'bg-indigo-500' },
    { id: 'pink', label: 'Rose', class: 'bg-pink-500' },
    { id: 'teal', label: 'Sarcelle', class: 'bg-teal-500' },
  ];

  const CURSUS_ICONS = [
    { icon: Code, iconName: 'Code', label: 'Code' },
    { icon: GraduationCap, iconName: 'GraduationCap', label: 'Diplome' },
    { icon: Award, iconName: 'Award', label: 'Trophee' },
    { icon: BookOpen, iconName: 'BookOpen', label: 'Livre' },
    { icon: FolderTree, iconName: 'FolderTree', label: 'Dossier' },
  ];

  const [formData, setFormData] = useState({
    name: editCursus?.name || '',
    description: editCursus?.description || '',
    duration: editCursus?.duration || '',
    level: editCursus?.level || 'Foundation',
    color: editCursus?.color || 'bg-blue-500',
    icon: editCursus?.icon || 'Code',
    admissionQuizId: editCursus?.admissionQuizId?._id || editCursus?.admissionQuizId || '',
    structure: editCursus?.structure || null,
    importedFrom: editCursus?.importedFrom || '',
    importedAt: editCursus?.importedAt || null,
  });

  useEffect(() => {
    const loadQuizzes = async () => {
      try {
        const data = await apiService.request('/quizzes');
        setQuizzes(data);
      } catch (err) {
        console.error('Error loading quizzes:', err);
        setQuizzes([]);
      }
    };

    if (token) {
      loadQuizzes();
    }
  }, [token]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={editCursus ? 'Modifier le cursus' : 'Nouveau cursus'}
      size="lg"
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <FormField label="Nom du cursus" required>
            <Input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="Ex: Bachelor Informatique"
            />
          </FormField>

          <FormField label="Description" required>
            <Textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder="Decrivez le programme de formation..."
            />
          </FormField>

          <ContentGrid columns={2}>
            <FormField label="Duree" required>
              <Input
                type="text"
                required
                value={formData.duration}
                onChange={(e) => setFormData({...formData, duration: e.target.value})}
                placeholder="Ex: 3 ans"
              />
            </FormField>
            <FormField label="Niveau" required>
              <Select
                required
                value={formData.level}
                onChange={(e) => setFormData({...formData, level: e.target.value})}
                fullWidth
              >
                <option value="Foundation">Foundation</option>
                <option value="Undergraduate">Undergraduate</option>
                <option value="Graduate">Graduate</option>
                <option value="Postgraduate">Postgraduate</option>
              </Select>
            </FormField>
          </ContentGrid>

          <FormField label="Quiz technique d'admission">
            <Select
              value={formData.admissionQuizId || ''}
              onChange={(e) => setFormData({...formData, admissionQuizId: e.target.value})}
              fullWidth
            >
              <option value="">Aucun quiz</option>
              {quizzes.map(quiz => (
                <option key={quiz._id} value={quiz._id}>
                  {quiz.name} ({quiz.questions?.length || 0} questions)
                </option>
              ))}
            </Select>
            <Muted className="mt-1">Quiz technique presente aux candidats apres le test d'anglais</Muted>
          </FormField>

          <FormField label="Diplome requis pour l'admission">
            <Select
              value={formData.requiredDiploma || ''}
              onChange={(e) => setFormData({...formData, requiredDiploma: e.target.value})}
              fullWidth
            >
              <option value="">Aucun (carte d'identite uniquement)</option>
              <option value="bac">Baccalaureat</option>
              <option value="bachelor">Bachelor / Licence</option>
              <option value="master">Master</option>
            </Select>
            <Muted className="mt-1">Document academique requis a l'etape administrative du portail candidat</Muted>
          </FormField>

          <FormField label="Couleur" required>
            <Grid columns={4} gap={3}>
              {CURSUS_COLORS.map(color => (
                <Card
                  key={color.id}
                  bordered
                  hover
                  onClick={() => setFormData({...formData, color: color.class})}
                  className={`p-3 ${formData.color === color.class ? 'border-gray-900' : ''}`}
                >
                  <Stack gap={1} align="center">
                    <Flex className={`w-full h-6 rounded ${color.class}`} />
                    <Muted>{color.label}</Muted>
                  </Stack>
                </Card>
              ))}
            </Grid>
          </FormField>

          <FormField label="Icone" required>
            <Grid columns={5} gap={3}>
              {CURSUS_ICONS.map(iconData => {
                const IconComponent = iconData.icon;
                return (
                  <Card
                    key={iconData.label}
                    bordered
                    hover
                    onClick={() => setFormData({...formData, icon: iconData.iconName})}
                    className={`p-3 ${formData.icon === iconData.iconName ? 'border-gray-900 bg-gray-50' : ''}`}
                  >
                    <Stack gap={1} align="center">
                      <IconComponent size={20} strokeWidth={1.5} className="text-gray-700" />
                      <Muted>{iconData.label}</Muted>
                    </Stack>
                  </Card>
                );
              })}
            </Grid>
          </FormField>

          <Divider />

          <Stack gap={3}>
            <Title>Import de structure (Epitech)</Title>
            <Card className="py-3 border-b border-gray-100">
              <Description className="mb-2">
                {formData.structure ? (
                  <Badge variant="success">
                    Structure importee {formData.importedAt && `le ${new Date(formData.importedAt).toLocaleDateString()}`}
                  </Badge>
                ) : (
                  'Aucune structure importee'
                )}
              </Description>
              {formData.importedFrom && (
                <Muted>Source: {formData.importedFrom}</Muted>
              )}
              <input
                type="file"
                accept=".json"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      try {
                        const structure = JSON.parse(event.target.result);
                        setFormData({
                          ...formData,
                          structure,
                          importedFrom: file.name,
                          importedAt: new Date().toISOString(),
                        });
                      } catch {
                        alert('Erreur lors de la lecture du fichier JSON');
                      }
                    };
                    reader.readAsText(file);
                  }
                }}
                className="mt-2 block w-full text-sm text-gray-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gray-50 file:text-gray-700 hover:file:bg-gray-100"
              />
              <Muted className="mt-2">Importer un fichier JSON de structure de cursus (ex: cursus-with-grading.json)</Muted>
            </Card>
          </Stack>

          <Divider />
          <ActionBar align="between">
            <Button type="button" variant="ghost" onClick={onClose}>Annuler</Button>
            <Button type="submit" variant="primary-solid">
              {editCursus ? 'Enregistrer' : 'Creer le cursus'}
            </Button>
          </ActionBar>
        </Stack>
      </form>
    </Modal>
  );
}

function DuplicateModuleModal({ module, cursus, currentCursusId, onClose, onDuplicate }) {
  const [selectedCursusId, setSelectedCursusId] = useState('');

  const availableCursus = cursus.filter(c => c.id !== currentCursusId);

  const handleDuplicate = () => {
    if (selectedCursusId) {
      onDuplicate(selectedCursusId);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Dupliquer le module"
      size="md"
      footer={
        <ActionBar>
          <Button variant="ghost" onClick={onClose}>Annuler</Button>
          <Button
            variant="primary-solid"
            onClick={handleDuplicate}
            disabled={!selectedCursusId}
          >
            Dupliquer
          </Button>
        </ActionBar>
      }
    >
      <Stack gap={4}>
        <LabelValue
          label="Module a dupliquer"
          value={`${module.code} - ${module.name}`}
        />

        <FormField label="Vers quel cursus dupliquer ?" required>
          <Select
            value={selectedCursusId}
            onChange={(e) => setSelectedCursusId(e.target.value)}
            fullWidth
          >
            <option value="">Selectionner un cursus</option>
            {availableCursus.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
        </FormField>

        {availableCursus.length === 0 && (
          <Alert variant="warning">
            Aucun autre cursus disponible. Creez un nouveau cursus pour pouvoir dupliquer ce module.
          </Alert>
        )}

        <Alert variant="info" title="Note">
          Le module sera copie avec toutes ses configurations (phases, TPs, soutenances, bareme de notation).
        </Alert>
      </Stack>
    </Modal>
  );
}

export default function Modules() {
  const {
    modules,
    cursus,
    fetchModules,
    fetchCursus,
    addModule: apiAddModule,
    updateModule: apiUpdateModule,
    deleteModule: apiDeleteModule,
    addCursus,
    updateCursus,
    deleteCursus
  } = useApiStore();

  const {
    duplicateModule
  } = useAppStore();

  const [activeView, setActiveView] = useState('cursus');
  const [selectedCursus, setSelectedCursus] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);
  const [editModule, setEditModule] = useState(null);
  const [editCursus, setEditCursus] = useState(null);
  const [showAddModuleModal, setShowAddModuleModal] = useState(false);
  const [showAddCursusModal, setShowAddCursusModal] = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [moduleToDuplicate, setModuleToDuplicate] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterSemester, setFilterSemester] = useState('all');
  const [draggedModuleIndex, setDraggedModuleIndex] = useState(null);

  useEffect(() => {
    fetchModules();
    fetchCursus();
  }, [fetchModules, fetchCursus]);

  const displayModules = selectedCursus
    ? modules.filter(m => m.cursusId === (selectedCursus._id || selectedCursus.id))
    : modules;

  const filteredModules = displayModules.filter(m => {
    const matchesSearch = searchQuery === '' ||
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || m.category === filterCategory;
    const matchesSemester = filterSemester === 'all' || m.semester === filterSemester;
    return matchesSearch && matchesCategory && matchesSemester;
  }).sort((a, b) => {
    if (selectedCursus) {
      const orderA = a.moduleOrder ?? 999;
      const orderB = b.moduleOrder ?? 999;
      return orderA - orderB;
    }
    return 0;
  });

  const handleAddOrUpdateModule = async (module) => {
    try {
      if (editModule) {
        await apiUpdateModule(editModule._id || editModule.id, module);
      } else {
        await apiAddModule(module);
      }
      setEditModule(null);
      setShowAddModuleModal(false);
    } catch (error) {
      console.error('Error saving module:', error);
      alert(`Erreur: ${error.message}`);
    }
  };

  const handleDeleteModule = async (id) => {
    if (confirm('Etes-vous sur de vouloir supprimer ce module ?')) {
      try {
        await apiDeleteModule(id);
      } catch (error) {
        console.error('Error deleting module:', error);
        alert(`Erreur: ${error.message}`);
      }
    }
  };

  const handleAddOrUpdateCursus = (cursusData) => {
    if (editCursus) {
      updateCursus(editCursus._id, cursusData);
    } else {
      addCursus(cursusData);
    }
    setEditCursus(null);
    setShowAddCursusModal(false);
  };

  const handleDeleteCursus = (id) => {
    const moduleCount = modules.filter(m => m.cursusId === id).length;
    if (moduleCount > 0) {
      if (!confirm(`Ce cursus contient ${moduleCount} module(s). Tous les modules seront supprimes. Continuer ?`)) {
        return;
      }
    } else {
      if (!confirm('Etes-vous sur de vouloir supprimer ce cursus ?')) {
        return;
      }
    }
    deleteCursus(id);
    if (selectedCursus?.id === id) {
      setSelectedCursus(null);
    }
  };

  const handleDuplicateModule = (targetCursusId) => {
    if (moduleToDuplicate) {
      duplicateModule(moduleToDuplicate.id, targetCursusId);
      setShowDuplicateModal(false);
      setModuleToDuplicate(null);
    }
  };

  const handleModuleDragStart = (e, index) => {
    setDraggedModuleIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleModuleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleModuleDragLeave = (e) => {
    e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50');
  };

  const handleModuleDrop = async (e, dropIndex) => {
    e.preventDefault();
    e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50');

    if (draggedModuleIndex === null || draggedModuleIndex === dropIndex) return;

    const reorderedModules = [...filteredModules];
    const draggedModule = reorderedModules[draggedModuleIndex];
    reorderedModules.splice(draggedModuleIndex, 1);
    reorderedModules.splice(dropIndex, 0, draggedModule);

    try {
      await Promise.all(reorderedModules.map((mod, idx) =>
        apiUpdateModule(mod._id || mod.id, { ...mod, moduleOrder: idx })
      ));
    } catch (err) {
      console.error('Error reordering modules:', err);
    }

    setDraggedModuleIndex(null);
  };

  const handleModuleDragEnd = () => {
    setDraggedModuleIndex(null);
  };

  const statsModules = selectedCursus
    ? modules.filter(m => m.cursusId === selectedCursus.id)
    : modules;

  const stats = {
    cursus: cursus.length,
    total: statsModules.length,
    active: statsModules.filter(m => m.status === 'active').length,
    totalCredits: statsModules.reduce((sum, m) => sum + (Number(m.credits) || 0), 0),
    totalHours: statsModules.reduce((sum, m) => sum + (Number(m.hours) || 0), 0),
  };

  const categoryOptions = [
    { value: 'all', label: 'Toutes categories' },
    ...MODULE_CATEGORIES.map(c => ({ value: c.id, label: c.label }))
  ];

  const semesterOptions = [
    { value: 'all', label: 'Tous semestres' },
    ...SEMESTERS.map(s => ({ value: s.id, label: s.label }))
  ];

  return (
    <Page>
      <PageHeader
        title="Modules & Cursus"
        subtitle="Gestion des programmes et modules pedagogiques"
        actions={
          <Inline gap={1}>
            <Button
              onClick={() => { setActiveView('cursus'); setSelectedCursus(null); }}
              variant={activeView === 'cursus' ? 'primary' : 'ghost'}
              icon={FolderTree}
            >
              Cursus
            </Button>
            <Button
              onClick={() => setActiveView('modules')}
              variant={activeView === 'modules' ? 'primary' : 'ghost'}
              icon={BookOpen}
            >
              Modules
            </Button>
          </Inline>
        }
      />

      <StatsGrid columns={5} className="py-4 border-b border-gray-100">
        <StatCard icon={FolderTree} label="Cursus" value={stats.cursus} color="blue" />
        <StatCard icon={BookOpen} label="Total modules" value={stats.total} color="blue" />
        <StatCard icon={CheckCircle} label="Modules actifs" value={stats.active} color="green" />
        <StatCard icon={Award} label="Credits totaux" value={stats.totalCredits} color="purple" />
        <StatCard icon={Clock} label="Volume horaire" value={`${stats.totalHours}h`} color="orange" />
      </StatsGrid>

      {activeView === 'cursus' && (
        <Stack gap={4}>
          <SectionHeader
            title="Liste des cursus"
            actions={
              <Button
                variant="primary"
                icon={Plus}
                onClick={() => { setEditCursus(null); setShowAddCursusModal(true); }}
              >
                Nouveau cursus
              </Button>
            }
          />

          <Grid columns={3}>
            {cursus.map(cur => {
              const cursusId = cur._id || cur.id;
              const curModules = modules.filter(m => m.cursusId === cursusId);
              const CursusIcon = ICON_MAP[cur.icon] || FolderTree;
              return (
                <Card
                  key={cursusId}
                  hover
                  className="py-4 border-b border-gray-100 group"
                  onClick={() => { setSelectedCursus(cur); setActiveView('modules'); }}
                >
                  <Flex justify="between" align="start" className="mb-3">
                    <Flex className={`p-2 rounded-lg ${cur.color}`}>
                      <CursusIcon size={14} strokeWidth={1.5} className="text-white" />
                    </Flex>
                    <Inline gap={1} className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <IconButton
                        icon={Edit2}
                        onClick={(e) => { e.stopPropagation(); setEditCursus(cur); setShowAddCursusModal(true); }}
                      />
                      <IconButton
                        icon={Trash2}
                        variant="danger-ghost"
                        onClick={(e) => { e.stopPropagation(); handleDeleteCursus(cursusId); }}
                      />
                    </Inline>
                  </Flex>
                  <Title className="mb-1">{cur.name}</Title>
                  <Description className="mb-3 line-clamp-2">{cur.description}</Description>
                  <Inline gap={4}>
                    <Caption><InfoRow icon={Clock}>{cur.duration}</InfoRow></Caption>
                    <Caption><InfoRow icon={BookOpen}>
                      {curModules.length} module{curModules.length > 1 ? 's' : ''}
                    </InfoRow></Caption>
                  </Inline>
                  <CardFooter>
                    <Muted>{cur.level}</Muted>
                  </CardFooter>
                </Card>
              );
            })}
          </Grid>

          {cursus.length === 0 && (
            <EmptyState
              icon={FolderTree}
              title="Aucun cursus"
              description="Creez votre premier programme de formation."
              action={() => { setEditCursus(null); setShowAddCursusModal(true); }}
              actionLabel="Nouveau cursus"
              actionIcon={Plus}
            />
          )}
        </Stack>
      )}

      {activeView === 'modules' && (
        <Stack gap={4}>
          {selectedCursus && (
            <Inline gap={2} className="text-sm">
              <Button
                variant="ghost"
                onClick={() => { setSelectedCursus(null); setActiveView('cursus'); }}
              >
                Cursus
              </Button>
              <Muted>/</Muted>
              <Title>{selectedCursus.name}</Title>
            </Inline>
          )}

          <FilterBar
            search={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Rechercher un module..."
            actions={
              <Button
                variant="primary"
                icon={Plus}
                onClick={() => { setEditModule(null); setShowAddModuleModal(true); }}
              >
                Nouveau module
              </Button>
            }
          >
            <FilterSelect
              value={filterCategory}
              onChange={setFilterCategory}
              options={categoryOptions}
            />
            <FilterSelect
              value={filterSemester}
              onChange={setFilterSemester}
              options={semesterOptions}
            />
          </FilterBar>

          {selectedCursus ? (
            <Stack gap={1}>
              <Alert variant="info" title="Ordre de demarrage">
                Glissez-deposez les modules pour definir leur ordre de demarrage dans le planning. Les modules peuvent se chevaucher mais commenceront dans cet ordre.
              </Alert>
              {filteredModules.map((module, index) => (
                <Card
                  key={module._id || module.id}
                  draggable
                  onDragStart={(e) => handleModuleDragStart(e, index)}
                  onDragOver={(e) => handleModuleDragOver(e, index)}
                  onDragLeave={handleModuleDragLeave}
                  onDrop={(e) => handleModuleDrop(e, index)}
                  onDragEnd={handleModuleDragEnd}
                  className={`py-4 border-b border-gray-100 cursor-move ${
                    draggedModuleIndex === index ? 'opacity-50' : ''
                  }`}
                >
                  <Flex gap={4}>
                    <Flex className="flex-shrink-0 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing">
                      <GripVertical size={14} strokeWidth={1.5} />
                    </Flex>

                    <Flex className="w-8 h-8 rounded-lg bg-gray-50 text-gray-600 text-xs font-mono flex-shrink-0">
                      #{index + 1}
                    </Flex>

                    <Stack gap={1} className="flex-1 min-w-0">
                      <Inline gap={2}>
                        <Title className="truncate">{module.name}</Title>
                        <Muted className="font-mono">{module.code}</Muted>
                      </Inline>
                      <Inline gap={4}>
                        <Small muted>{module.semester}</Small>
                        <Small muted>{module.credits} credits</Small>
                        <Small muted>{calculateModuleHours(module)}h</Small>
                        {module.phases && (
                          <Small muted>{module.phases.length} phase(s)</Small>
                        )}
                      </Inline>
                    </Stack>

                    <Inline gap={1} className="flex-shrink-0">
                      <IconButton icon={Eye} onClick={() => setSelectedModule(module)} title="Voir details" />
                      <IconButton icon={Edit2} onClick={() => { setEditModule(module); setShowAddModuleModal(true); }} title="Modifier" />
                      <IconButton icon={Copy} onClick={() => { setModuleToDuplicate(module); setShowDuplicateModal(true); }} title="Dupliquer" />
                      <IconButton icon={Trash2} variant="danger-ghost" onClick={() => handleDeleteModule(module._id || module.id)} title="Supprimer" />
                    </Inline>
                  </Flex>
                </Card>
              ))}
            </Stack>
          ) : (
            <Grid columns={3}>
              {filteredModules.map(module => (
                <Card key={module._id || module.id} className="relative group">
                  <ModuleCard
                    module={module}
                    onView={setSelectedModule}
                    onEdit={(module) => { setEditModule(module); setShowAddModuleModal(true); }}
                    onDelete={handleDeleteModule}
                  />
                  <IconButton
                    icon={Copy}
                    className="absolute top-4 right-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => { setModuleToDuplicate(module); setShowDuplicateModal(true); }}
                    title="Dupliquer vers un autre cursus"
                  />
                </Card>
              ))}
            </Grid>
          )}

          {filteredModules.length === 0 && (
            <EmptyState
              icon={BookOpen}
              title="Aucun module trouve"
              description={selectedCursus ? 'Aucun module dans ce cursus.' : 'Creez votre premier module pedagogique.'}
              action={() => { setEditModule(null); setShowAddModuleModal(true); }}
              actionLabel="Nouveau module"
              actionIcon={Plus}
            />
          )}
        </Stack>
      )}

      {selectedModule && (
        <ModuleDetailModal
          module={selectedModule}
          onClose={() => setSelectedModule(null)}
        />
      )}

      {showAddModuleModal && (
        <AddModuleModal
          editModule={editModule}
          cursus={cursus}
          onClose={() => { setShowAddModuleModal(false); setEditModule(null); }}
          onAdd={handleAddOrUpdateModule}
        />
      )}

      {showAddCursusModal && (
        <AddCursusModal
          editCursus={editCursus}
          onClose={() => { setShowAddCursusModal(false); setEditCursus(null); }}
          onSave={handleAddOrUpdateCursus}
        />
      )}

      {showDuplicateModal && moduleToDuplicate && (
        <DuplicateModuleModal
          module={moduleToDuplicate}
          cursus={cursus}
          currentCursusId={moduleToDuplicate.cursusId}
          onClose={() => { setShowDuplicateModal(false); setModuleToDuplicate(null); }}
          onDuplicate={handleDuplicateModule}
        />
      )}
    </Page>
  );
}
