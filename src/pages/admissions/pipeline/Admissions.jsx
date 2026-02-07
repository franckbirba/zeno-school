import { useState, useEffect, useMemo } from 'react';
import { useApiStore } from '../../../store/apiStore';
import { useAdmissionsStore } from '../../../store/admissionsStore';
import { useAuthStore } from '../../../store/authStore';
import { useAppStore } from '../../../store/appStore';
// Components from local ./components folder
import PipelineColumn from './components/PipelineColumn';
import CandidateCard from './components/CandidateCard';
import { SendContractModal } from './components';
// Components from ../tests/components
import SendTestModal from '../tests/components/SendTestModal';
import BulkSendTestModal from '../tests/components/BulkSendTestModal';
import TestRemindersButton from '../tests/components/TestRemindersButton';
// Components from ../interviews/components
import InterviewSlotModal from '../interviews/components/InterviewSlotModal';
import SessionInvitationModal from '../interviews/components/SessionInvitationModal';
// Components from ../enrollments/components
import PaymentTracker from '../enrollments/components/PaymentTracker';
// Components from ../candidates/components
import CSVCandidateImport from '../candidates/components/CSVCandidateImport';
// Components from ../templates/components
import SendEmailModal from '../templates/components/SendEmailModal';
import { ACTION_TYPES, TRIGGER_TYPES, CONTEXT_VARIABLES } from '../../../services/automations';

// Extracted components from pipeline/components
import { CandidateModal } from './components/CandidateModal';
import AddCandidateModal from './components/AddCandidateModal';
import CampaignDashboard from './components/CampaignDashboard';
import WhatsAppModal from './components/WhatsAppModal';
import AppointmentModal from './components/AppointmentModal';
import PlanningView from './components/PlanningView';
import ProcessTemplatesListModal from './components/ProcessTemplatesListModal';
import ProcessTemplateModal from './components/ProcessTemplateModal';
import AutomationConfigModal from './components/AutomationConfigModal';
import CampaignModal from './components/CampaignModal';
import AnalyticsDashboardModal from './components/AnalyticsDashboardModal';
import ContractTemplateSelectModal from './components/ContractTemplateSelectModal';
import { ADMISSION_STATUS, isSuccessStatus, isActiveStatus } from '../../../constants/admissionStatus';
import { PROGRAMS, SOURCES } from '../../../constants/admissionsConstants';
import { useTranslation } from '../../../i18n';
import { apiUrl } from '../../../config/api';
import {
  LoadingSpinner,
  Page,
  PageHeader,
  PageSection,
  StatsGrid,
  StatCard,
  FilterBar,
  FilterSelect,
  Kanban,
  KanbanColumn,
  KanbanCard,
  KanbanCardHeader,
  KanbanCardBody,
  KanbanCardFooter,
  KanbanCardMeta,
  Modal,
  Stack,
  Flex,
  Inline,
  Center,
  ContentGrid,
  LabelValue,
  ActionBar,
  Button,
  IconButton,
  Badge,
  Avatar,
  Tabs,
  Tab,
  TabPanel,
  EmptyState,
  Divider,
  Grid,
  Text,
  Heading,
  Caption,
  Small,
  Strong,
  Label,
  Card,
  CardHeader,
  CardContent,
  CardFooter,
} from '../../../components/ui';
import {
  Users,
  Plus,
  Search,
  RefreshCw,
  Download,
  Upload,
  Send,
  Calendar,
  Code,
  FileSignature,
  Settings,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  Eye,
  EyeOff,
  Edit,
  Trash2,
  X,
  Mail,
  Phone,
  GraduationCap,
  FileText,
  Target,
  TrendingUp,
  MessageSquare,
  History,
  ThumbsUp,
  ThumbsDown,
  Flag,
  Megaphone,
  BarChart2,
  ChevronRight,
  ChevronLeft,
  MessageCircle,
  LayoutGrid,
  List,
  DollarSign,
  GripVertical,
  Zap,
  PlayCircle,
  ChevronDown,
  Filter,
  MapPin,
  Video,
  User,
} from 'lucide-react';

// Templates WhatsApp chargés dynamiquement depuis l'API

/**
 * Configuration du pipeline d'admission
 * Les labels, descriptions et icônes viennent des traductions
 */
const getPipelineConfig = (getStatusInfo) => [
  {
    id: ADMISSION_STATUS.LEAD,
    ...getStatusInfo(ADMISSION_STATUS.LEAD),
    color: 'bg-blue-500',
    lightColor: 'bg-blue-50',
    textColor: 'text-blue-700',
    actions: ['send_tests', 'whatsapp', 'email']
  },
  {
    id: ADMISSION_STATUS.PREREGISTERED,
    ...getStatusInfo(ADMISSION_STATUS.PREREGISTERED),
    color: 'bg-indigo-500',
    lightColor: 'bg-indigo-50',
    textColor: 'text-indigo-700',
    description: 'Tests passés, en attente d\'entretien',
    actions: ['invite_interview', 'whatsapp', 'email']
  },
  {
    id: 'tests_failed',
    label: 'Tests échoués',
    icon: '❌',
    description: 'Candidats ayant échoué aux tests',
    color: 'bg-orange-500',
    lightColor: 'bg-orange-50',
    textColor: 'text-orange-700',
    actions: ['retry', 'reject']
  },
  {
    id: ADMISSION_STATUS.INTERVIEW,
    ...getStatusInfo(ADMISSION_STATUS.INTERVIEW),
    color: 'bg-amber-500',
    lightColor: 'bg-amber-50',
    textColor: 'text-amber-700',
    actions: ['admit', 'reject', 'reschedule']
  },
  {
    id: ADMISSION_STATUS.ADMITTED,
    ...getStatusInfo(ADMISSION_STATUS.ADMITTED),
    color: 'bg-emerald-500',
    lightColor: 'bg-emerald-50',
    textColor: 'text-emerald-700',
    actions: ['start_enrollment', 'whatsapp']
  },
  {
    id: 'rejected',
    label: 'Refusés',
    icon: '🚫',
    description: 'Candidats refusés ou perdus',
    color: 'bg-red-500',
    lightColor: 'bg-red-50',
    textColor: 'text-red-700',
    actions: ['view']
  },
];

// PIPELINE_STAGES sera initialisé dans le composant avec les traductions

// Couleurs pour les étapes dynamiques
const STAGE_COLORS = [
  { color: 'bg-blue-500', lightColor: 'bg-blue-50', textColor: 'text-blue-700' },
  { color: 'bg-yellow-500', lightColor: 'bg-yellow-50', textColor: 'text-yellow-700' },
  { color: 'bg-purple-500', lightColor: 'bg-purple-50', textColor: 'text-purple-700' },
  { color: 'bg-indigo-500', lightColor: 'bg-indigo-50', textColor: 'text-indigo-700' },
  { color: 'bg-orange-500', lightColor: 'bg-orange-50', textColor: 'text-orange-700' },
  { color: 'bg-pink-500', lightColor: 'bg-pink-50', textColor: 'text-pink-700' },
  { color: 'bg-teal-500', lightColor: 'bg-teal-50', textColor: 'text-teal-700' },
  { color: 'bg-cyan-500', lightColor: 'bg-cyan-50', textColor: 'text-cyan-700' },
  { color: 'bg-emerald-500', lightColor: 'bg-emerald-50', textColor: 'text-emerald-700' },
  { color: 'bg-red-500', lightColor: 'bg-red-50', textColor: 'text-red-700' },
];

export default function Admissions() {
  // API Store for candidates data
  const {
    candidates: apiCandidates,
    fetchCandidates,
    updateCandidate: updateCandidateApi,
    loading: apiLoading,
    errors: apiErrors,
  } = useApiStore();

  // Use API candidates if available, fallback to legacy
  const {
    candidates: legacyCandidates,
    campaigns,
    admissionProcesses,
    firstPayments,
    enrollmentAlerts,
    enrollmentDeadlines,
    addCandidate,
    updateCandidate,
    deleteCandidate,
    syncFromAirtable,
    syncFromFormio,
    sendMoodleTest,
    sendCoderbyteChallenge,
    scheduleInterview,
    sendDocuSealContract,
    getAdmissionStats,
    getCampaignProgress,
    addCampaign,
    addAdmissionProcess,
    updateAdmissionProcess,
    deleteAdmissionProcess,
    // Payment methods
    sendPaymentReminder,
    uploadPaymentProof,
    validatePaymentByAccounting,
    rejectPaymentProof,
    sendParentPaymentConfirmation,
    updateEnrollmentDeadlines,
    // Analytics methods
    getConversionRateByStage,
    getAverageTimePerStage,
    getStatsBySource,
    getPredictedAcceptances,
    // Reminders
    getRemindersByCandidate,
    scheduleReminder,
    scheduleDeadlineReminders,
  } = useAdmissionsStore();

  const { user } = useAuthStore();

  const {
    promotions,
  } = useAppStore();

  // Use API candidates directly (no more legacy store)
  const candidates = apiCandidates;

  // Dynamic programs from cursus (fallback to hardcoded PROGRAMS)
  const [dynamicPrograms, setDynamicPrograms] = useState(PROGRAMS);

  // Fetch candidates and cursus on mount
  useEffect(() => {
    fetchCandidates();

    // Fetch cursus to get dynamic programs (using public endpoint - no auth required)
    const fetchCursus = async () => {
      try {
        const response = await fetch(apiUrl('cursus/public'));
        if (response.ok) {
          const cursusData = await response.json();
          // Transform cursus to programs format
          const programsFromCursus = cursusData.map(c => ({
            id: c.name,
            label: c.name,
            description: c.description,
            level: c.level,
          }));
          if (programsFromCursus.length > 0) {
            setDynamicPrograms(programsFromCursus);
            console.log('[Admissions] Programs loaded from cursus:', programsFromCursus);
          }
        }
      } catch (error) {
        console.error('[Admissions] Error fetching cursus:', error);
        // Keep fallback PROGRAMS
      }
    };
    fetchCursus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debug: log candidates count
  useEffect(() => {
    console.log('[Admissions] Candidates in state:', candidates.length);
  }, [candidates]);

  // Hook de traduction pour les labels et descriptions
  const { getStatusInfo } = useTranslation();

  // Initialiser le pipeline de base avec les traductions
  const basePipelineStages = getPipelineConfig(getStatusInfo);

  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCSVImport, setShowCSVImport] = useState(false);
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [showProcessModal, setShowProcessModal] = useState(false);
  const [showAnalyticsDashboard, setShowAnalyticsDashboard] = useState(false);
  const [showStatsPanel, setShowStatsPanel] = useState(true);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [selectedProcess, setSelectedProcess] = useState(null);
  const [whatsappCandidate, setWhatsappCandidate] = useState(null);
  const [testCandidate, setTestCandidate] = useState(null); // Pour l'envoi de tests Moodle
  const [showBulkSendTests, setShowBulkSendTests] = useState(false); // Modal d'envoi en masse
  const [showSessionInvitation, setShowSessionInvitation] = useState(false); // Modal d'invitation à un créneau
  const [sessionInvitationCandidates, setSessionInvitationCandidates] = useState([]); // Candidats à inviter
  const [contractCandidate, setContractCandidate] = useState(null); // Pour l'envoi de contrat DocuSeal
  const [contractTemplate, setContractTemplate] = useState(null); // Template sélectionné pour le contrat
  const [showContractTemplateSelect, setShowContractTemplateSelect] = useState(false); // Sélection de template
  const [emailCandidate, setEmailCandidate] = useState(null); // Pour l'envoi d'email Mailchimp
  const [showPipelineSettings, setShowPipelineSettings] = useState(false); // Modal de config templates
  const [searchQuery, setSearchQuery] = useState('');
  const [filterProgram, setFilterProgram] = useState('all');
  const [filterSource, setFilterSource] = useState('all');
  const [filterCampaign, setFilterCampaign] = useState('all');
  const [filterDecision, setFilterDecision] = useState('all');
  const [filterGender, setFilterGender] = useState('all');
  const [filterCountry, setFilterCountry] = useState('all');
  const [filterAge, setFilterAge] = useState('all');
  const [selectedIntake, setSelectedIntake] = useState('all'); // Nouvelle promo sélectionnée
  const [viewMode, setViewMode] = useState('all'); // 'all' ou campaign ID pour vue spécifique
  const [displayMode, setDisplayMode] = useState('kanban'); // 'kanban', 'list', ou 'planning'
  const [syncLoading, setSyncLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false); // Afficher/masquer les filtres avancés
  const [hiddenColumns, setHiddenColumns] = useState([]); // Colonnes masquées du kanban
  const [showColumnPicker, setShowColumnPicker] = useState(false); // Afficher le sélecteur de colonnes
  const [currentPage, setCurrentPage] = useState(1); // Page actuelle pour la pagination
  const [itemsPerPage, setItemsPerPage] = useState(50); // Nombre d'éléments par page

  // Configuration: Utilise la table Airtable principale configurée dans les paramètres
  const INTAKE_AIRTABLE_CONFIG = useMemo(() => {
    // Utilise la table configurée dans le store d'intégrations
    return {
      'default': {
        tableId: 'tbl0nMwHqrgWB1y0u', // Table par défaut (tous les candidats)
        label: 'Tous les candidats',
        promotionId: null,
        year: null
      }
    };
  }, []);

  // Générer les stages du pipeline en fonction de la campagne sélectionnée
  const getCurrentPipelineStages = () => {
    if (viewMode === 'all') {
      return basePipelineStages;
    }

    const campaign = campaigns.find(c => c.id === viewMode);
    if (!campaign || !campaign.processTemplateId) {
      return basePipelineStages;
    }

    const process = admissionProcesses.find(p => p.id === campaign.processTemplateId);
    if (!process || !process.steps || process.steps.length === 0) {
      return basePipelineStages;
    }

    // Générer les stages à partir des étapes du process
    const stages = process.steps.map((step, index) => ({
      id: step.id.toString(),
      label: step.label || step.type,
      ...STAGE_COLORS[index % STAGE_COLORS.length],
      stepType: step.type,
      required: step.required,
    }));

    // Toujours ajouter "Acceptés" et "Refusés" à la fin
    stages.push(
      { id: 'accepted', label: 'Acceptés', color: 'bg-emerald-500', lightColor: 'bg-emerald-50', textColor: 'text-emerald-700' },
      { id: 'rejected', label: 'Refusés', color: 'bg-red-500', lightColor: 'bg-red-50', textColor: 'text-red-700' }
    );

    return stages;
  };

  const pipelineStages = getCurrentPipelineStages();
  console.log('[Admissions] Pipeline stages:', pipelineStages.map(s => s.id));

  const filteredCandidates = candidates.filter(c => {
    const matchesSearch = searchQuery === '' ||
      `${c.firstName} ${c.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesProgram = filterProgram === 'all' || c.program === filterProgram;
    const matchesSource = filterSource === 'all' || c.source === filterSource;
    const matchesCampaign = filterCampaign === 'all' || c.campaignId === filterCampaign;
    const matchesDecision = filterDecision === 'all' || c.decision === filterDecision;
    const matchesGender = filterGender === 'all' || c.gender === filterGender;
    const matchesCountry = filterCountry === 'all' || c.country === filterCountry;
    const matchesAge = filterAge === 'all' ||
      (filterAge === '<20' && c.age < 20) ||
      (filterAge === '20-25' && c.age >= 20 && c.age <= 25) ||
      (filterAge === '26-30' && c.age >= 26 && c.age <= 30) ||
      (filterAge === '>30' && c.age > 30);
    const matchesIntake = selectedIntake === 'all' || c.intake === selectedIntake;

    // Si on est en mode vue campagne, filtrer par cette campagne
    const matchesViewMode = viewMode === 'all' || c.campaignId === viewMode;

    return matchesSearch && matchesProgram && matchesSource && matchesCampaign &&
           matchesDecision && matchesGender && matchesCountry && matchesAge && matchesIntake && matchesViewMode;
  });

  console.log('[Admissions] Filtered candidates:', filteredCandidates.length, '/', candidates.length);

  // Debug: show stages distribution
  const stagesCount = {};
  filteredCandidates.forEach(c => {
    const stage = c.stage || c.status || 'undefined';
    stagesCount[stage] = (stagesCount[stage] || 0) + 1;
  });
  console.log('[Admissions] Stages distribution:', stagesCount);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterProgram, filterSource, filterCampaign, filterDecision, filterGender, filterCountry, filterAge, selectedIntake, viewMode]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredCandidates.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedCandidates = filteredCandidates.slice(startIndex, endIndex);

  const getCandidatesByStage = (stageId) => {
    const stageCandidates = filteredCandidates.filter(c => (c.stage || c.status) === stageId);
    return stageCandidates;
  };

  const handleDragStart = (e, candidate) => {
    e.dataTransfer.setData('candidateId', String(candidate._id || candidate.id));
  };

  const handleDrop = (candidateId, newStage) => {
    const candidate = candidates.find(c => String(c._id || c.id) === String(candidateId));
    if (candidate) {
      const currentStage = candidate.stage || candidate.status;
      if (currentStage !== newStage) {
        // Update via API if it's a MongoDB candidate
        if (candidate._id) {
          useApiStore.getState().updateCandidate(candidate._id, { stage: newStage });
        } else {
          updateCandidate(candidate.id, { status: newStage });
        }
      }
    } else {
      console.error('[Drag&Drop] Candidate not found:', candidateId);
    }
  };

  const handleInviteToInterview = async (candidates) => {
    // Open the session invitation modal
    setSessionInvitationCandidates(candidates);
    setShowSessionInvitation(true);
  };

  const handleBulkAction = (actionId, stageId, candidates) => {
    console.log(`[Bulk Action] ${actionId} for ${candidates.length} candidates in stage ${stageId}`);

    switch (actionId) {
      case 'send_tests':
        setBulkTestCandidates(candidates);
        setShowBulkSendTests(true);
        break;

      case 'send_email':
        alert(`Envoi d'email pour ${candidates.length} candidat(s)\n\nCette fonctionnalité sera bientôt disponible.`);
        break;

      case 'send_whatsapp':
        alert(`Message WhatsApp pour ${candidates.length} candidat(s)\n\nCette fonctionnalité sera bientôt disponible.`);
        break;

      case 'remind_tests':
        alert(`Relance pour ${candidates.length} candidat(s)\n\nCette fonctionnalité sera bientôt disponible.`);
        break;

      case 'invite_interview':
        handleInviteToInterview(candidates);
        break;

      case 'admit_all':
        if (confirm(`Voulez-vous admettre ${candidates.length} candidat(s) ?`)) {
          candidates.forEach(candidate => {
            if (candidate._id) {
              useApiStore.getState().updateCandidate(candidate._id, { stage: ADMISSION_STATUS.ADMITTED });
            } else {
              updateCandidate(candidate.id, { status: ADMISSION_STATUS.ADMITTED });
            }
          });
        }
        break;

      case 'send_contracts':
        alert(`Envoi de contrats pour ${candidates.length} candidat(s)\n\nCette fonctionnalité sera bientôt disponible.`);
        break;

      case 'send_payment_link':
        alert(`Envoi de lien de paiement pour ${candidates.length} candidat(s)\n\nCette fonctionnalité sera bientôt disponible.`);
        break;

      case 'send_confirmation':
        alert(`Confirmation d'inscription pour ${candidates.length} candidat(s)\n\nCette fonctionnalité sera bientôt disponible.`);
        break;

      default:
        console.warn(`[Bulk Action] Unknown action: ${actionId}`);
    }
  };

  const handleSyncAirtable = async () => {
    console.log('[Sync Airtable] ========== DÉBUT ==========');

    // Import du store d'intégrations
    const { useIntegrationsStore } = await import('../../../store/integrationsStore');
    const integrationsStore = useIntegrationsStore.getState();

    console.log('[Sync Airtable] Configuration actuelle:', integrationsStore.airtable);

    // Vérifier si Airtable est configuré (baseId ET apiKey requis)
    if (!integrationsStore.airtable.baseId || !integrationsStore.airtable.apiKey) {
      const missing = [];
      if (!integrationsStore.airtable.baseId) missing.push('Base ID');
      if (!integrationsStore.airtable.apiKey) missing.push('Personal Access Token');

      alert(`⚠️ Configuration Airtable incomplète.\n\nManquant : ${missing.join(', ')}\n\nAllez dans Paramètres > Intégrations > Airtable pour configurer la connexion.`);
      return;
    }

    setSyncLoading(true);
    try {
      const { fetchCandidatesFromAirtable } = await import('../../../services/integrations');

      // Refresh candidates from API to get current state
      await fetchCandidates();
      // Get fresh candidates list after fetch
      let currentCandidates = useApiStore.getState().candidates;
      console.log(`[Sync Airtable] ${currentCandidates.length} candidats existants dans MongoDB`);

      // Determine which intake(s) to sync
      const intakesToSync = selectedIntake === 'all'
        ? Object.keys(INTAKE_AIRTABLE_CONFIG)
        : [selectedIntake];

      console.log(`[Sync Airtable] selectedIntake: ${selectedIntake}`);
      console.log(`[Sync Airtable] intakesToSync:`, intakesToSync);
      console.log(`[Sync Airtable] INTAKE_AIRTABLE_CONFIG:`, INTAKE_AIRTABLE_CONFIG);

      let totalCandidates = 0;
      let totalSynced = 0;
      let totalUpdated = 0;

      // Sync each intake
      for (const intakeKey of intakesToSync) {
        const intakeConfig = INTAKE_AIRTABLE_CONFIG[intakeKey];
        if (!intakeConfig) continue;

        console.log(`[Sync Airtable] Synchronisation de ${intakeConfig.label} (${intakeConfig.tableId})...`);

        // Fetch from this specific Airtable tab/table
        const airtableCandidates = await fetchCandidatesFromAirtable(intakeConfig.tableId);
        totalCandidates += airtableCandidates.length;

      // Sync to MongoDB via API
      let syncedToMongo = 0;

      // Helper function to transform Airtable data to MongoDB schema
      const transformCandidateForMongo = (candidate) => {
        const transformed = { ...candidate };

        // Map source values from Airtable to MongoDB enum
        const sourceMapping = {
          'Site web': 'website',
          'Recommandation': 'referral',
          'Événement': 'event',
          'Réseaux sociaux': 'social',
          'Réseaux sociaux (Facebook, WhatsApp)': 'social',
          'Partenaire': 'partner',
          'Journée portes ouvertes d\'Epitech Africa': 'event',
          'Séance d\'information dans votre lycée/établissement': 'event',
        };

        if (transformed.source) {
          const matchedSource = Object.keys(sourceMapping).find(key =>
            transformed.source.toLowerCase().includes(key.toLowerCase())
          );
          transformed.source = matchedSource ? sourceMapping[matchedSource] : 'other';
        } else {
          transformed.source = 'other';
        }

        // Transform notes to array of objects
        if (transformed.notes) {
          if (typeof transformed.notes === 'string') {
            // String -> array of objects
            transformed.notes = [{
              content: transformed.notes,
              author: 'Airtable Import',
              createdAt: new Date()
            }];
          } else if (Array.isArray(transformed.notes)) {
            // Array of strings -> array of objects
            transformed.notes = transformed.notes.map(note => {
              if (typeof note === 'string') {
                return {
                  content: note,
                  author: 'Airtable Import',
                  createdAt: new Date()
                };
              }
              // If already an object, keep it
              return note;
            });
          } else {
            // Other type -> convert to array of objects
            transformed.notes = [{
              content: String(transformed.notes),
              author: 'Airtable Import',
              createdAt: new Date()
            }];
          }
        } else {
          transformed.notes = [];
        }

        // Ensure firstName and lastName are present
        if (!transformed.firstName && transformed.lastName) {
          // If only lastName, try to split it
          const parts = transformed.lastName.trim().split(' ');
          if (parts.length > 1) {
            transformed.firstName = parts[0];
            transformed.lastName = parts.slice(1).join(' ');
          } else {
            transformed.firstName = transformed.lastName;
            transformed.lastName = '';
          }
        } else if (!transformed.firstName) {
          transformed.firstName = 'Prénom';
        }
        if (!transformed.lastName) {
          transformed.lastName = 'Nom';
        }

        // Ensure phone is present
        if (!transformed.phone) {
          transformed.phone = 'Non renseigné';
        }

        // Map Airtable workflow status to MongoDB stage
        // Match with existing Kanban columns: lead, preregistered, tests_sent, tests_passed, interview, admitted
        let stage = 'lead'; // default

        // Priority 1: Check inscription first (mapped to admitted, enrollment pipeline handles the rest)
        if (transformed.inscription === 'Inscrit' || transformed.inscription === true) {
          stage = 'admitted';
        }
        // Priority 2: Check decision
        else if (transformed.decision) {
          const decision = transformed.decision.toLowerCase();
          if (decision.includes('admis') && !decision.includes('non')) {
            stage = 'admitted';
          } else if (decision.includes('non admis') || decision.includes('refus') || decision.includes('perdu') || decision.includes('abandon')) {
            stage = 'rejected';
          }
        }
        // Priority 3: Check workflow stages
        else if (transformed.workflow) {
          const workflow = transformed.workflow.toUpperCase();

          if (workflow.includes('ÉTAPE 3') || workflow.includes('ETAPE 3') || workflow.includes('ADMISSION')) {
            stage = 'admitted';
          } else if (workflow.includes('ÉTAPE 2') || workflow.includes('ETAPE 2') || workflow.includes('ENTRETIEN')) {
            stage = 'interview';
          } else if (workflow.includes('ÉTAPE 1') || workflow.includes('ETAPE 1') || workflow.includes('TEST')) {
            // Check if test completed successfully
            if (transformed.testStatus && transformed.testStatus.toLowerCase().includes('succès')) {
              stage = 'tests_passed';
            } else if (transformed.testStatus && (transformed.testStatus.toLowerCase().includes('échec') || transformed.testStatus.toLowerCase().includes('echoué'))) {
              stage = 'tests_failed';
            } else {
              // Tests not yet done
              stage = 'tests_sent';
            }
          }
        }
        // Priority 4: Use recruitment status
        else if (transformed.recruitmentStatus) {
          if (transformed.recruitmentStatus.toLowerCase() === 'done') {
            stage = 'preregistered';
          } else {
            stage = 'lead';
          }
        }

        transformed.stage = stage;

        // Keep decision for filtering
        transformed.decision = candidate.decision;

        // Keep Airtable-specific fields for rejected candidates
        transformed.testDate = candidate.testDate;
        transformed.interviewLink = candidate.interviewLink;
        transformed.testLink = candidate.testLink;
        transformed.interviewDate = candidate.interviewDate;

        // Map status to stage if provided and stage not already set
        if (transformed.status && !transformed.stage) {
          transformed.stage = transformed.status;
        }

        // Remove fields not in MongoDB schema
        delete transformed.id;
        delete transformed.status;
        delete transformed.workflow;
        delete transformed.testStatus;
        delete transformed.inscription;
        delete transformed.recruitmentStatus;

        return transformed;
      };

        let updatedCount = 0;

        for (const candidate of airtableCandidates) {
          try {
            const transformedCandidate = transformCandidateForMongo(candidate);

            // Add intake field to identify which promo this candidate belongs to
            transformedCandidate.intake = intakeKey;

            // Generate contactId: simple hash based on email (for linking multiple applications)
            const candidateEmail = (transformedCandidate.email || '').toLowerCase().trim();
            const contactId = candidateEmail || `${transformedCandidate.firstName}_${transformedCandidate.lastName}`.toLowerCase();
            transformedCandidate.contactId = contactId;

            // Check if this EXACT application exists (same contact + same program)
            const existingApplication = currentCandidates.find(c => {
              // Priority 1: Exact airtableId match
              if (candidate.airtableId && c.airtableId === candidate.airtableId) {
                return true;
              }
              // Priority 2: Same contact (email) AND same program
              const existingEmail = (c.email || '').toLowerCase().trim();
              if (candidateEmail && existingEmail === candidateEmail && c.program === transformedCandidate.program) {
                return true;
              }
              return false;
            });

            // Find all applications from this contact (for updating programs list)
            const contactApplications = candidateEmail
              ? currentCandidates.filter(c => (c.email || '').toLowerCase().trim() === candidateEmail)
              : [];

            // Collect all programs this contact has applied to
            const allPrograms = new Set(contactApplications.map(c => c.program).filter(Boolean));
            if (transformedCandidate.program) {
              allPrograms.add(transformedCandidate.program);
            }
            transformedCandidate.programs = Array.from(allPrograms);

            if (existingApplication) {
              // Update existing application for this program
              console.log(`[Sync Airtable] Mise à jour: ${transformedCandidate.firstName} ${transformedCandidate.lastName} (${transformedCandidate.email})`);

              const stageOrder = ['lead', 'preregistered', 'tests_sent', 'tests_passed', 'tests_failed', 'interview', 'admitted', 'rejected'];
              const existingStageIndex = stageOrder.indexOf(existingApplication.stage);
              const newStageIndex = stageOrder.indexOf(transformedCandidate.stage);

              // Only update if new stage is more advanced (rejected and tests_failed don't progress further)
              const finalStage = (existingApplication.stage === 'rejected' || existingApplication.stage === 'tests_failed')
                ? existingApplication.stage
                : (newStageIndex > existingStageIndex ? transformedCandidate.stage : existingApplication.stage);

              await useApiStore.getState().updateCandidate(existingApplication._id, {
                stage: finalStage,
                programs: transformedCandidate.programs,
                contactId: contactId,
                decision: transformedCandidate.decision,
                intake: intakeKey,
                // Champs Airtable pour les candidats refusés
                testDate: transformedCandidate.testDate,
                interviewLink: transformedCandidate.interviewLink,
                testLink: transformedCandidate.testLink,
                interviewDate: transformedCandidate.interviewDate,
                airtableId: transformedCandidate.airtableId
              });
              updatedCount++;

              // Update local list
              currentCandidates = useApiStore.getState().candidates;
            } else {
              // New application (either new contact or same contact applying to different program)
              console.log(`[Sync Airtable] Nouveau: ${transformedCandidate.firstName} ${transformedCandidate.lastName} (${transformedCandidate.email})`);

              await useApiStore.getState().addCandidate(transformedCandidate);
              syncedToMongo++;

              // Update local list
              currentCandidates = useApiStore.getState().candidates;

              // If this contact has other applications, update their programs list too
              for (const app of contactApplications) {
                await useApiStore.getState().updateCandidate(app._id, {
                  programs: transformedCandidate.programs,
                  contactId: contactId
                });
              }
            }
        } catch (error) {
          console.error(`[Sync Airtable] Erreur pour ${candidate.firstName || ''} ${candidate.lastName || ''}:`, error);
        }
      }

      totalSynced += syncedToMongo;
      totalUpdated += updatedCount;
    }

    // Refresh candidates from API after all intakes synced
    await fetchCandidates();

    alert(`✅ Synchronisation réussie !\n\n${totalCandidates} candidat(s) importé(s) depuis Airtable\n${totalSynced} nouveau(x) candidat(s) ajouté(s)\n${totalUpdated} candidat(s) mis à jour`);
    } catch (error) {
      console.error('[Sync Airtable] Erreur:', error);
      alert(`❌ Erreur de synchronisation :\n\n${error.message}`);
    } finally {
      setSyncLoading(false);
    }
  };

  const handleSyncFillout = async () => {
    // Check if Fillout sources are configured
    const config = localStorage.getItem('integrations_config');
    if (!config) {
      console.log('Aucune source Fillout configurée. Allez dans Paramètres > Intégrations.');
      return;
    }

    const parsed = JSON.parse(config);
    const filloutSources = parsed.fillout?.sources || [];

    if (filloutSources.length === 0) {
      console.log('Aucune source Fillout configurée. Allez dans Paramètres > Intégrations.');
      return;
    }

    // If multiple sources, ask which one to sync
    let sourceToSync = null;
    if (filloutSources.length > 1) {
      const choice = prompt(
        `Quelle source synchroniser ?\n\n${filloutSources.map((s, i) => `${i + 1}. ${s.name}`).join('\n')}\n\nEntrez le numéro:`
      );
      const index = parseInt(choice) - 1;
      if (index >= 0 && index < filloutSources.length) {
        sourceToSync = filloutSources[index];
      } else {
        return;
      }
    } else {
      sourceToSync = filloutSources[0];
    }

    // If formId is not set in source, ask for it
    let formId = sourceToSync.formId;
    if (!formId) {
      formId = prompt('Entrez l\'ID du formulaire Fillout:');
      if (!formId) return;
    }

    setSyncLoading(true);
    try {
      // Temporarily set the API config to use this source
      const { configureIntegrations } = await import('../../../services/integrations');
      configureIntegrations({
        fillout: {
          apiKey: sourceToSync.apiKey,
        },
      });

      const count = await syncFromFormio(formId);
      console.log(`${count} nouvelles candidatures importées depuis "${sourceToSync.name}"`);
    } catch (error) {
      console.log(`Erreur: ${error.message}`);
    } finally {
      setSyncLoading(false);
    }
  };

  const handleSendTest = async (candidateId, platform, options) => {
    try {
      if (platform === 'moodle') {
        await sendMoodleTest(candidateId, options.courseId, options.quizId);
      } else if (platform === 'coderbyte') {
        await sendCoderbyteChallenge(candidateId, options.assessmentId);
      }
      console.log('Test envoyé avec succès !');
    } catch (error) {
      console.log(`Erreur: ${error.message}`);
    }
  };

  const stats = getAdmissionStats();
  const activeCampaigns = campaigns.filter(c => c.status === 'active');

  return (
    <Page className="h-[calc(100vh-120px)] flex flex-col bg-gray-50">
      {/* Header compact avec stats et filtres */}
      <Stack gap={4} className="bg-white p-4">
        <PageHeader
          title="Pipeline Admissions"
          actions={
            <Flex gap={3} align="center">
              {/* Toggle vue Kanban/Liste/Planning/Paiements */}
              <Inline gap={0} className="border border-gray-300 rounded-lg overflow-hidden">
                <Button
                  variant={displayMode === 'kanban' ? 'primary-solid' : 'secondary'}
                  icon={LayoutGrid}
                  onClick={() => setDisplayMode('kanban')}
                  className="rounded-none"
                >
                  Kanban
                </Button>
                <Button
                  variant={displayMode === 'list' ? 'primary-solid' : 'secondary'}
                  icon={List}
                  onClick={() => setDisplayMode('list')}
                  className="rounded-none border-l border-gray-200"
                >
                  Liste
                </Button>
                <Button
                  variant={displayMode === 'planning' ? 'primary-solid' : 'secondary'}
                  icon={Calendar}
                  onClick={() => setDisplayMode('planning')}
                  className="rounded-none border-l border-gray-200"
                >
                  Planning
                </Button>
                <Button
                  variant={displayMode === 'payments' ? 'primary-solid' : 'secondary'}
                  icon={DollarSign}
                  onClick={() => setDisplayMode('payments')}
                  className="rounded-none border-l border-gray-200"
                >
                  Paiements
                </Button>
              </Inline>

              {/* Column picker pour Kanban */}
              {displayMode === 'kanban' && (
                <Button variant="secondary" icon={Eye} onClick={() => setShowColumnPicker(!showColumnPicker)}>
                  Colonnes
                </Button>
              )}

              {/* Actions */}
              <Inline gap={2}>
                <IconButton icon={Send} variant="primary" onClick={() => setShowBulkSendTests(true)} disabled={filteredCandidates.length === 0} />
                <IconButton icon={Upload} variant="secondary" onClick={() => setShowCSVImport(true)} />
                <IconButton icon={RefreshCw} variant="secondary" onClick={handleSyncAirtable} />
                <IconButton icon={Plus} variant="primary" onClick={() => setShowAddModal(true)} />
                <IconButton icon={BarChart2} variant="ghost" onClick={() => setShowAnalyticsDashboard(true)} />
                <IconButton icon={Settings} variant="ghost" onClick={() => setShowPipelineSettings(true)} />
              </Inline>
            </Flex>
          }
        />

        {/* Stats inline compactes */}
        <StatsGrid columns={3} className="max-w-md">
          <StatCard label="Total" value={stats.total} color="blue" />
          <StatCard label="Conversion" value={`${stats.conversionRate}%`} color="green" />
          <StatCard label="Entretiens" value={stats.upcomingInterviews} color="orange" />
        </StatsGrid>

        {/* Filtres et recherche */}
        <FilterBar
          search={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Rechercher un candidat..."
          actions={
            <Button
              variant={showFilters ? 'primary' : 'secondary'}
              icon={Filter}
              onClick={() => setShowFilters(!showFilters)}
            >
              Filtres
              {(filterSource !== 'all' || filterDecision !== 'all' || filterGender !== 'all' || filterCountry !== 'all' || filterAge !== 'all') && (
                <Badge variant="info-solid" className="ml-1">
                  {[filterSource, filterDecision, filterGender, filterCountry, filterAge].filter(f => f !== 'all').length}
                </Badge>
              )}
            </Button>
          }
        >
          <FilterSelect
            value={viewMode}
            onChange={setViewMode}
            options={[
              { value: 'all', label: `Toutes les campagnes (${stats.total})` },
              ...campaigns.map(campaign => ({
                value: campaign.id,
                label: `${campaign.name} (${candidates.filter(c => c.campaignId === campaign.id).length})`
              }))
            ]}
          />
          <FilterSelect
            value={filterProgram}
            onChange={setFilterProgram}
            placeholder="Tous les programmes"
            options={dynamicPrograms.map(p => ({ value: p.id, label: p.label }))}
          />
        </FilterBar>

        {/* Filtres avances - ligne pliable */}
        {showFilters && (
          <Inline gap={2} wrap className="mt-2 pt-2 border-t border-gray-200">
            <FilterSelect
              value={filterSource}
              onChange={setFilterSource}
              placeholder="Toutes les sources"
              options={SOURCES.map(s => ({ value: s.id, label: `${s.icon} ${s.label}` }))}
            />
            <FilterSelect
              value={filterDecision}
              onChange={setFilterDecision}
              placeholder="Toutes les decisions"
              options={[
                { value: 'Admis', label: 'Admis' },
                { value: 'Non admis', label: 'Non admis' },
                { value: 'Perdu', label: 'Perdu' }
              ]}
            />
            <FilterSelect
              value={filterGender}
              onChange={setFilterGender}
              placeholder="Tous les genres"
              options={[
                { value: 'Homme', label: 'Homme' },
                { value: 'Femme', label: 'Femme' }
              ]}
            />
            <FilterSelect
              value={filterCountry}
              onChange={setFilterCountry}
              placeholder="Tous les pays"
              options={[...new Set(candidates.map(c => c.country).filter(Boolean))].sort().map(country => ({
                value: country,
                label: country
              }))}
            />
            <FilterSelect
              value={filterAge}
              onChange={setFilterAge}
              placeholder="Tous les ages"
              options={[
                { value: '<20', label: 'Moins de 20 ans' },
                { value: '20-25', label: '20-25 ans' },
                { value: '26-30', label: '26-30 ans' },
                { value: '>30', label: 'Plus de 30 ans' }
              ]}
            />
          </Inline>
        )}

        {/* Alerte compacte - Preinscrits sans test */}
        {(() => {
          const preregisteredWithoutTest = filteredCandidates.filter(c =>
            ['preregistered', 'lead'].includes(c.status) && !c.testsSent
          );

          if (preregisteredWithoutTest.length === 0) return null;

          return (
            <Flex justify="between" align="center" className="bg-amber-50 border-l-4 border-amber-500 px-4 py-2">
              <Inline gap={2}>
                <AlertCircle className="text-amber-600" size={18} />
                <span className="text-sm font-medium text-amber-900">
                  {preregisteredWithoutTest.length} candidat{preregisteredWithoutTest.length > 1 ? 's' : ''} sans test envoye
                </span>
              </Inline>
              <Button variant="ghost" size="sm" onClick={() => setShowBulkSendTests(true)}>
                Envoyer les tests
              </Button>
            </Flex>
          );
        })()}
      </Stack>

      {/* Zone Kanban - Plein ecran */}
      <Stack gap={0} className="flex-1 overflow-hidden p-4">
        {displayMode === 'kanban' && (
          <Kanban className="h-full">
            {pipelineStages
              .filter(stage => !hiddenColumns.includes(stage.id))
              .map(stage => {
                const stageCandidates = getCandidatesByStage(stage.id);
                const colorMap = {
                  'bg-blue-500': 'blue',
                  'bg-indigo-500': 'primary',
                  'bg-orange-500': 'orange',
                  'bg-amber-500': 'amber',
                  'bg-emerald-500': 'green',
                  'bg-red-500': 'red',
                  'bg-purple-500': 'purple',
                };
                const kanbanColor = colorMap[stage.color] || 'gray';

                return (
                  <KanbanColumn
                    key={stage.id}
                    title={stage.label}
                    count={stageCandidates.length}
                    color={kanbanColor}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const candidateId = e.dataTransfer.getData('candidateId');
                      handleDrop(candidateId, stage.id);
                    }}
                  >
                    {stageCandidates.length === 0 ? (
                      <EmptyState
                        icon={Users}
                        title="Aucun candidat"
                        description="Les candidats apparaitront ici"
                      />
                    ) : (
                      stageCandidates.map(candidate => (
                        <KanbanCard
                          key={candidate._id || candidate.id}
                          onClick={() => setSelectedCandidate(candidate)}
                          draggable
                          onDragStart={(e) => handleDragStart(e, candidate)}
                        >
                          <KanbanCardHeader
                            title={`${candidate.firstName} ${candidate.lastName}`}
                            badge={
                              candidate.testScore && (
                                <Badge variant={candidate.testScore >= 70 ? 'success' : 'warning'}>
                                  {candidate.testScore}%
                                </Badge>
                              )
                            }
                          />
                          <KanbanCardBody>
                            <KanbanCardMeta icon={Mail}>{candidate.email}</KanbanCardMeta>
                            <KanbanCardMeta icon={GraduationCap}>
                              {dynamicPrograms.find(p => p.id === candidate.program)?.label || candidate.program}
                            </KanbanCardMeta>
                          </KanbanCardBody>
                          <KanbanCardFooter>
                            <span>{new Date(candidate.appliedAt || candidate.createdAt).toLocaleDateString('fr-FR')}</span>
                          </KanbanCardFooter>
                        </KanbanCard>
                      ))
                    )}
                  </KanbanColumn>
                );
              })}
          </Kanban>
        )}

        {/* Vue Liste */}
        {displayMode === 'list' && (
          <Card bordered className="bg-white rounded-md flex flex-col h-full">
            <div className="flex-1 overflow-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
                  <tr>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-600 uppercase">Candidat</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-600 uppercase">Programme</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-600 uppercase">Statut</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-600 uppercase">Source</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-600 uppercase">Date</th>
                    <th className="px-4 py-2.5 text-left text-xs font-medium text-gray-600 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {paginatedCandidates.map(candidate => {
                    const candidateStage = candidate.stage || candidate.status;
                    const stage = pipelineStages.find(s => s.id === candidateStage);
                    const program = dynamicPrograms.find(p => p.id === candidate.program);
                    const source = SOURCES.find(s => s.id === candidate.source);

                    return (
                      <tr
                        key={candidate._id || candidate.id}
                        onClick={() => setSelectedCandidate(candidate)}
                        className="hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        <td className="px-4 py-3">
                          <Inline gap={2}>
                            <Avatar firstName={candidate.firstName} lastName={candidate.lastName} size="sm" />
                            <Stack gap={0} className="min-w-0">
                              <Text variant="value">{candidate.firstName} {candidate.lastName}</Text>
                              <Small muted className="truncate">{candidate.email}</Small>
                            </Stack>
                          </Inline>
                        </td>
                        <td className="px-4 py-3">
                          <Text variant="body">{program?.label || candidate.program}</Text>
                        </td>
                        <td className="px-4 py-3">
                          <Badge className={`${stage?.lightColor} ${stage?.textColor}`}>
                            {stage?.icon} {stage?.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Text variant="body" muted>{source?.icon} {source?.label}</Text>
                        </td>
                        <td className="px-4 py-3">
                          <Text variant="body" muted>
                            {new Date(candidate.appliedAt || candidate.createdAt).toLocaleDateString('fr-FR')}
                          </Text>
                        </td>
                        <td className="px-4 py-3">
                          <IconButton
                            icon={Eye}
                            variant="ghost"
                            size="sm"
                            onClick={(e) => { e.stopPropagation(); setSelectedCandidate(candidate); }}
                            title="Voir détails"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <Flex justify="between" align="center" className="px-4 py-3 border-t border-gray-200">
                <Inline gap={4}>
                  <Text variant="body" muted>
                    Affichage de <Strong>{startIndex + 1}</Strong> à{' '}
                    <Strong>{Math.min(endIndex, filteredCandidates.length)}</Strong> sur{' '}
                    <Strong>{filteredCandidates.length}</Strong> candidats
                  </Text>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => setItemsPerPage(Number(e.target.value))}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm"
                  >
                    <option value={25}>25 par page</option>
                    <option value={50}>50 par page</option>
                    <option value={100}>100 par page</option>
                    <option value={200}>200 par page</option>
                  </select>
                </Inline>

                <Inline gap={2}>
                  <IconButton
                    icon={ChevronLeft}
                    variant="secondary"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  />

                  {/* Page numbers */}
                  <Inline gap={1}>
                    {(() => {
                      const pages = [];
                      const maxVisible = 5;
                      let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
                      let endPage = Math.min(totalPages, startPage + maxVisible - 1);

                      if (endPage - startPage < maxVisible - 1) {
                        startPage = Math.max(1, endPage - maxVisible + 1);
                      }

                      for (let i = startPage; i <= endPage; i++) {
                        pages.push(
                          <Button
                            key={i}
                            variant={i === currentPage ? 'primary-solid' : 'secondary'}
                            size="sm"
                            onClick={() => setCurrentPage(i)}
                          >
                            {i}
                          </Button>
                        );
                      }

                      return pages;
                    })()}
                  </Inline>

                  <IconButton
                    icon={ChevronRight}
                    variant="secondary"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  />
                </Inline>
              </Flex>
            )}
          </Card>
        )}

        {/* Vue Planning */}
        {displayMode === 'planning' && (
          <PlanningView
            candidates={candidates}
            onEditSlot={(slot, candidate) => {
              // Ouvrir la fiche candidat avec l'onglet Entretiens
              setSelectedCandidate(candidate);
            }}
          />
        )}

        {/* Vue Paiements */}
        {displayMode === 'payments' && (
          <Stack className="pb-4">
              <PaymentTracker
                payments={firstPayments}
                alerts={enrollmentAlerts}
                deadlines={enrollmentDeadlines}
                userRole={user?.role || 'admissions'}
                onSendReminder={(payment, method) => {
                  sendPaymentReminder(payment.id, method);
                  alert(`Relance ${method} envoyée à ${payment.candidateName}`);
                }}
                onRecordPayment={(payment) => {
                  // TODO: Open modal to record payment details
                  const amount = prompt(`Montant payé pour ${payment.candidateName}:`, payment.amount);
                  if (amount) {
                    const reference = prompt('Référence du paiement:');
                    const method = prompt('Méthode de paiement (mobile_money, bank_transfer, cash, card):');
                    // This would normally be handled through a proper modal
                    alert('Fonctionnalité en cours de développement');
                  }
                }}
                onUpdateDeadline={(program, deadlines) => {
                  updateEnrollmentDeadlines(program, deadlines);
                  alert('Délais mis à jour avec succès');
                }}
                onUploadProof={(payment) => {
                  // TODO: Open file upload modal
                  const fileName = prompt(`Upload preuve de paiement pour ${payment.candidateName}:`);
                  if (fileName) {
                    uploadPaymentProof(payment.id, {
                      fileName: fileName,
                      fileUrl: `/uploads/payment_proofs/${payment.id}_${fileName}`,
                      fileType: fileName.endsWith('.pdf') ? 'application/pdf' : 'image/jpeg',
                    });
                    alert('Preuve de paiement uploadée avec succès');
                  }
                }}
                onValidatePayment={(payment) => {
                  if (confirm(`Valider le paiement de ${payment.candidateName} (${payment.amount} CFA)?`)) {
                    validatePaymentByAccounting(payment.id, user?.id || 'USER-001', user?.name || 'Comptabilité');
                    alert('Paiement validé avec succès');
                  }
                }}
                onRejectProof={(payment) => {
                  const reason = prompt(`Raison du rejet de la preuve de paiement pour ${payment.candidateName}:`);
                  if (reason) {
                    rejectPaymentProof(payment.id, user?.id || 'USER-001', user?.name || 'Comptabilité', reason);
                    alert('Preuve de paiement rejetée');
                  }
                }}
                onSendParentConfirmation={(payment) => {
                  if (confirm(`Envoyer confirmation de paiement aux parents de ${payment.candidateName}?`)) {
                    sendParentPaymentConfirmation(payment.id, 'email');
                    alert('Confirmation envoyée aux parents');
                  }
                }}
              />
            </Stack>
        )}
      </Stack>

      {/* Panel de stats supprimé pour layout épuré */}
      {false && (
        <Stack gap={3} className="hidden">
          {/* Stats Cards */}
          <Card bordered className="p-4">
            <Flex justify="between" align="center" className="mb-2">
              <Heading level={3}>Statistiques</Heading>
              <IconButton
                icon={X}
                variant="ghost"
                size="sm"
                onClick={() => setShowStatsPanel(false)}
              />
            </Flex>

            <Grid columns={2} gap={3}>
              <Card className="bg-blue-50 p-3">
                <Caption className="text-blue-600">Total</Caption>
                <Text variant="stat" className="text-blue-900">{stats.total}</Text>
              </Card>
              <Card className="bg-green-50 p-3">
                <Caption className="text-green-600">Conversion</Caption>
                <Text variant="stat" className="text-green-900">{stats.conversionRate}%</Text>
              </Card>
              <Card className="bg-purple-50 p-3">
                <Caption className="text-purple-600">Tests</Caption>
                <Text variant="stat" className="text-purple-900">{stats.byStatus.test_scheduled}</Text>
              </Card>
              <Card className="bg-orange-50 p-3">
                <Caption className="text-orange-600">Entretiens</Caption>
                <Text variant="stat" className="text-orange-900">{stats.upcomingInterviews}</Text>
              </Card>
            </Grid>
          </Card>

          {/* Campaign Dashboard */}
          {viewMode !== 'all' && viewMode.startsWith('CAMPAIGN-') && (
            <CampaignDashboard campaignId={viewMode} />
          )}
        </Stack>
      )}

      {/* Modals */}
      {selectedCandidate && (
        <CandidateModal
          candidate={selectedCandidate}
          onClose={() => setSelectedCandidate(null)}
          onUpdate={async (updated) => {
            const candidateId = updated._id || updated.id;
            try {
              const result = await updateCandidateApi(candidateId, updated);
              setSelectedCandidate(result);
            } catch (error) {
              console.error('[Admissions] Error updating candidate:', error);
            }
          }}
          onDelete={deleteCandidate}
          onSendTest={handleSendTest}
          onScheduleInterview={scheduleInterview}
          onSendContract={setContractCandidate}
          onSendWhatsApp={setWhatsappCandidate}
          programs={dynamicPrograms}
        />
      )}

      {showAddModal && (
        <AddCandidateModal
          onClose={() => setShowAddModal(false)}
          onAdd={addCandidate}
          programs={dynamicPrograms}
        />
      )}

      {showCSVImport && (
        <CSVCandidateImport
          onClose={() => setShowCSVImport(false)}
          onImportComplete={(result) => {
            console.log('[CSV Import] Completed:', result);
            setShowCSVImport(false);
          }}
        />
      )}

      {showCampaignModal && (
        <CampaignModal
          onClose={() => setShowCampaignModal(false)}
          onSave={(campaignData) => {
            addCampaign(campaignData);
            setShowCampaignModal(false);
          }}
        />
      )}

      {showProcessModal && (
        <ProcessTemplatesListModal
          onClose={() => setShowProcessModal(false)}
        />
      )}

      {whatsappCandidate && (
        <WhatsAppModal
          candidate={whatsappCandidate}
          onClose={() => setWhatsappCandidate(null)}
          programs={dynamicPrograms}
        />
      )}

      {testCandidate && (
        <SendTestModal
          candidate={testCandidate}
          onClose={() => setTestCandidate(null)}
          onSuccess={(result) => {
            console.log('Tests envoyés avec succès:', result);
            // Mettre à jour le candidat si nécessaire
            updateCandidate(testCandidate.id, {
              moodleUserId: result.moodleUserId,
              testsSent: true,
              testsSentAt: new Date().toISOString(),
            });
          }}
        />
      )}

      {showBulkSendTests && (
        <BulkSendTestModal
          candidates={filteredCandidates}
          onClose={() => setShowBulkSendTests(false)}
          onSuccess={(results) => {
            console.log(`${results.length} tests envoyés avec succès`);
            // Mettre à jour les candidats
            results.forEach(result => {
              updateCandidate(result.candidate.id, {
                moodleUserId: result.moodleUserId,
                testsSent: true,
                testsSentAt: new Date().toISOString(),
              });
            });
          }}
        />
      )}

      {showAnalyticsDashboard && (
        <AnalyticsDashboardModal
          onClose={() => setShowAnalyticsDashboard(false)}
          getConversionRateByStage={getConversionRateByStage}
          getAverageTimePerStage={getAverageTimePerStage}
          getStatsBySource={getStatsBySource}
          getPredictedAcceptances={getPredictedAcceptances}
          candidates={candidates}
        />
      )}

      {/* Template Selection Modal for Contracts */}
      {contractCandidate && !contractTemplate && (
        <ContractTemplateSelectModal
          isOpen={true}
          onClose={() => setContractCandidate(null)}
          onSelect={(template) => {
            setContractTemplate(template);
          }}
        />
      )}

      {/* Send Contract Modal (after template selection) */}
      {contractCandidate && contractTemplate && (
        <SendContractModal
          isOpen={true}
          template={{
            ...contractTemplate,
            id: contractTemplate.docusealId || contractTemplate.id,
          }}
          prefillData={{ candidate: contractCandidate }}
          source={{ type: 'admissions', candidateId: contractCandidate.id }}
          onClose={() => {
            setContractCandidate(null);
            setContractTemplate(null);
          }}
          onSuccess={(result) => {
            console.log('[Contract Sent] Success:', result);
            console.log('[Contract Sent] Updating candidate:', contractCandidate.id, '- contract sent');
            // Mettre à jour le candidat pour indiquer que le contrat a été envoyé
            // Le statut reste 'admitted', l'inscription (enrollment) gère la suite
            updateCandidate(contractCandidate.id, {
              contractSent: true,
              contractSentAt: new Date().toISOString(),
            });
            console.log('[Contract Sent] Candidate updated with contract info');
            setContractCandidate(null);
            setContractTemplate(null);
          }}
        />
      )}

      {emailCandidate && (
        <SendEmailModal
          candidate={emailCandidate}
          onClose={() => setEmailCandidate(null)}
          onSend={(emailData) => {
            console.log('[Email Sent] Success:', emailData);
            // Optionnellement, mettre à jour le candidat pour suivre les emails envoyés
            updateCandidate(emailCandidate.id, {
              lastEmailSent: emailData.sentAt,
              lastEmailTemplate: emailData.templateId,
            });
            setEmailCandidate(null);
          }}
        />
      )}

      {/* Session Invitation Modal */}
      {showSessionInvitation && (
        <SessionInvitationModal
          candidates={sessionInvitationCandidates}
          onClose={() => {
            setShowSessionInvitation(false);
            setSessionInvitationCandidates([]);
          }}
          onSuccess={async () => {
            await fetchCandidates();
          }}
        />
      )}
    </Page>
  );
}
