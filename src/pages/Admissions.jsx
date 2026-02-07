import { useState, useEffect, useMemo } from 'react';
import { useApiStore } from '../store/apiStore';
import { useAdmissionsStore } from '../store/admissionsStore';
import { useAuthStore } from '../store/authStore';
import { useAppStore } from '../store/appStore';
import PaymentTracker from '../components/PaymentTracker';
import CSVCandidateImport from '../components/CSVCandidateImport';
import TestRemindersButton from '../components/TestRemindersButton';
import SendTestModal from '../components/SendTestModal';
import BulkSendTestModal from '../components/BulkSendTestModal';
import { SendContractModal } from '../components/contracts';
import SendEmailModal from '../components/SendEmailModal';
import SessionInvitationModal from '../components/SessionInvitationModal';
import InterviewSlotModal from '../components/InterviewSlotModal';
import PipelineColumn from '../components/PipelineColumn';
import CandidateCard from '../components/CandidateCard';
import { ACTION_TYPES, TRIGGER_TYPES, CONTEXT_VARIABLES } from '../services/automations';
import { ADMISSION_STATUS, isSuccessStatus, isActiveStatus } from '../constants/admissionStatus';
import { PROGRAMS, SOURCES } from '../constants/admissionsConstants';
import { useTranslation } from '../i18n';
import { apiUrl } from '../config/api';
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
} from '../components/ui';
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


function CandidateModal({ candidate, onClose, onUpdate, onDelete, onSendTest, onScheduleInterview, onSendContract, onSendWhatsApp, programs = PROGRAMS }) {
  const { token } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editedCandidate, setEditedCandidate] = useState(candidate);
  const [currentCandidate, setCurrentCandidate] = useState(candidate);
  const [activeTab, setActiveTab] = useState('info');

  // Fonction pour rafraîchir les données du candidat
  const refreshCandidate = async () => {
    try {
      const response = await fetch(apiUrl(`api/candidates/${candidate._id || candidate.id}`), {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setCurrentCandidate(data);
      setEditedCandidate(data);
    } catch (error) {
      console.error('Error refreshing candidate:', error);
    }
  };

  // Hook de traduction pour obtenir les infos du statut
  const { getStatusInfo } = useTranslation();
  const candidateStage = candidate.stage || candidate.status;
  const stage = getStatusInfo(candidateStage);

  const handleSave = async () => {
    await onUpdate(editedCandidate);
    setIsEditing(false);
  };

  const tabs = [
    { id: 'info', label: 'Informations', icon: Users },
    { id: 'tests', label: 'Tests', icon: Code },
    { id: 'interviews', label: 'Entretiens', icon: Calendar },
    { id: 'contracts', label: 'Contrats', icon: FileSignature },
    { id: 'interactions', label: 'Historique', icon: History },
  ];

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="xl"
      title={
        <Flex gap={3} align="center">
          <Avatar firstName={candidate.firstName} lastName={candidate.lastName} size="md" shape="square" />
          <Stack gap={1}>
            <span>{candidate.firstName} {candidate.lastName}</span>
            <Badge variant={stage.color?.includes('emerald') ? 'success' : stage.color?.includes('red') ? 'error' : 'info'} dot>
              {stage.label}
            </Badge>
          </Stack>
        </Flex>
      }
      subtitle={
        <Inline gap={2}>
          <IconButton icon={Edit} variant="ghost" size="sm" onClick={() => setIsEditing(!isEditing)} />
          <IconButton icon={Trash2} variant="danger-ghost" size="sm" onClick={() => { onDelete(candidate.id); onClose(); }} />
        </Inline>
      }
    >
      <Stack gap={4}>
        {/* Tabs */}
        <Tabs value={activeTab} onChange={setActiveTab}>
          {tabs.map(tab => (
            <Tab key={tab.id} value={tab.id} icon={tab.icon}>
              {tab.label}
            </Tab>
          ))}
        </Tabs>

        {/* Tab Panels */}
        <TabPanel value="info" activeValue={activeTab}>
          <InfoTab
            candidate={editedCandidate}
            isEditing={isEditing}
            onChange={setEditedCandidate}
            onSave={handleSave}
            onCancel={() => { setIsEditing(false); setEditedCandidate(candidate); }}
            onSendWhatsApp={onSendWhatsApp}
            programs={programs}
          />
        </TabPanel>
        <TabPanel value="tests" activeValue={activeTab}>
          <TestsTab candidate={currentCandidate} />
        </TabPanel>
        <TabPanel value="interviews" activeValue={activeTab}>
          <InterviewsTab candidate={currentCandidate} onSchedule={onScheduleInterview} onRefresh={refreshCandidate} />
        </TabPanel>
        <TabPanel value="contracts" activeValue={activeTab}>
          <ContractsTab candidate={candidate} onSend={onSendContract} />
        </TabPanel>
        <TabPanel value="interactions" activeValue={activeTab}>
          <InteractionsTab candidate={candidate} />
        </TabPanel>
      </Stack>
    </Modal>
  );
}

function InfoTab({ candidate, isEditing, onChange, onSave, onCancel, onSendWhatsApp, programs = PROGRAMS }) {
  const { getStatusInfo } = useTranslation();
  const allStatuses = getPipelineConfig(getStatusInfo);

  if (isEditing) {
    return (
      <Stack gap={4}>
        <Grid columns={2} gap={4}>
          <Stack gap={1}>
            <Label className="block">Prenom</Label>
            <input
              type="text"
              value={candidate.firstName}
              onChange={(e) => onChange({ ...candidate, firstName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
            />
          </Stack>
          <Stack gap={1}>
            <Label className="block">Nom</Label>
            <input
              type="text"
              value={candidate.lastName}
              onChange={(e) => onChange({ ...candidate, lastName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
            />
          </Stack>
        </Grid>
        <Stack gap={1}>
          <Label className="block">Email</Label>
          <input
            type="email"
            value={candidate.email}
            onChange={(e) => onChange({ ...candidate, email: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
          />
        </Stack>
        <Stack gap={1}>
          <Label className="block">Telephone</Label>
          <input
            type="tel"
            value={candidate.phone}
            onChange={(e) => onChange({ ...candidate, phone: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
          />
        </Stack>
        <Grid columns={2} gap={4}>
          <Stack gap={1}>
            <Label className="block">Programme</Label>
            <select
              value={candidate.program}
              onChange={(e) => onChange({ ...candidate, program: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
            >
              {programs.map(p => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
          </Stack>
          <Stack gap={1}>
            <Label className="block">Source</Label>
            <select
              value={candidate.source}
              onChange={(e) => onChange({ ...candidate, source: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
            >
              {SOURCES.map(s => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </Stack>
        </Grid>
        <Stack gap={1}>
          <Label className="block">Statut</Label>
          <select
            value={candidate.stage || candidate.status}
            onChange={(e) => {
              const updatedCandidate = { ...candidate };
              if (candidate._id) {
                updatedCandidate.stage = e.target.value;
              } else {
                updatedCandidate.status = e.target.value;
              }
              onChange(updatedCandidate);
            }}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
          >
            {allStatuses.map(s => (
              <option key={s.id} value={s.id}>{s.label}</option>
            ))}
          </select>
        </Stack>
        <Stack gap={1}>
          <Label className="block">Notes</Label>
          <textarea
            value={
              Array.isArray(candidate.notes)
                ? candidate.notes.map(n => n.content).join('\n\n')
                : (candidate.notes || '')
            }
            onChange={(e) => onChange({ ...candidate, notes: e.target.value })}
            rows={3}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
          />
        </Stack>
        <ActionBar align="left">
          <Button variant="primary-solid" onClick={onSave}>Enregistrer</Button>
          <Button variant="secondary" onClick={onCancel}>Annuler</Button>
        </ActionBar>
      </Stack>
    );
  }

  return (
    <Stack gap={4}>
      <ContentGrid columns={2}>
        <Stack gap={3}>
          <LabelValue
            label="Contact"
            value={
              <Stack gap={1}>
                <Inline gap={2}>
                  <Mail size={14} strokeWidth={1.5} />
                  <a href={`mailto:${candidate.email}`} className="text-sm text-gray-700 hover:text-primary-600 transition-colors">
                    {candidate.email}
                  </a>
                </Inline>
                <Inline gap={2}>
                  <Phone size={14} strokeWidth={1.5} />
                  <a href={`tel:${candidate.phone}`} className="text-sm text-gray-700 hover:text-primary-600 transition-colors">
                    {candidate.phone}
                  </a>
                </Inline>
                {candidate.phone && onSendWhatsApp && (
                  <Button variant="ghost" size="sm" icon={MessageCircle} onClick={() => onSendWhatsApp(candidate)}>
                    WhatsApp
                  </Button>
                )}
              </Stack>
            }
          />
          <LabelValue
            label="Programme souhaite"
            value={programs.find(p => p.id === candidate.program)?.label || candidate.program || 'Non specifie'}
          />
        </Stack>
        <Stack gap={3}>
          <LabelValue
            label="Source"
            value={SOURCES.find(s => s.id === candidate.source)?.label}
          />
          <LabelValue
            label="Date de candidature"
            value={new Date(candidate.appliedAt || candidate.createdAt).toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            })}
          />
          {candidate.testScore && (
            <LabelValue
              label="Score du test"
              value={<span className="font-medium text-primary-600">{candidate.testScore}%</span>}
            />
          )}
        </Stack>
      </ContentGrid>

      {candidate.notes && (
        <Stack gap={2}>
          <LabelValue
            label="Notes"
            value={
              Array.isArray(candidate.notes) ? (
                <Stack gap={2}>
                  {candidate.notes.map((note, idx) => (
                    <Stack key={note._id || idx} gap={1} className="py-2 border-b border-gray-100">
                      <Text variant="body">{note.content}</Text>
                      <Caption>
                        {note.author} - {new Date(note.createdAt).toLocaleDateString()}
                      </Caption>
                    </Stack>
                  ))}
                </Stack>
              ) : (
                <Text variant="body">{candidate.notes}</Text>
              )
            }
          />
        </Stack>
      )}
    </Stack>
  );
}

function TestsTab({ candidate, onInviteToInterview }) {
  const { token } = useAuthStore();
  const [testResults, setTestResults] = useState([]);
  const [loadingTests, setLoadingTests] = useState(true);
  const [selectedResult, setSelectedResult] = useState(null);
  const [detailedResult, setDetailedResult] = useState(null);
  const [showInviteModal, setShowInviteModal] = useState(false);

  useEffect(() => {
    fetchTestResults();
  }, [candidate]);

  const fetchTestResults = async () => {
    try {
      setLoadingTests(true);
      const candidateIdParam = candidate._id || candidate.id;
      const response = await fetch(apiUrl(`api/tests/results?candidateId=${candidateIdParam}`), {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setTestResults(data);
    } catch (error) {
      console.error('Error fetching test results:', error);
    } finally {
      setLoadingTests(false);
    }
  };

  const handleViewDetails = async (result) => {
    try {
      const response = await fetch(apiUrl(`api/tests/results/${result._id}`), {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      setDetailedResult(data);
      setSelectedResult(result);
    } catch (error) {
      console.error('Error fetching detailed result:', error);
      alert('Erreur lors du chargement des détails du test');
    }
  };

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-emerald-600 bg-emerald-500/10';
    if (score >= 75) return 'text-blue-600 bg-blue-500/10';
    if (score >= 60) return 'text-amber-600 bg-amber-500/10';
    return 'text-red-600 bg-red-500/10';
  };

  const getGradeLetter = (score) => {
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  };

  return (
    <Stack gap={6}>
      {loadingTests ? (
        <Stack gap={3} className="text-center py-8 text-gray-500">
          <LoadingSpinner className="mx-auto" />
          <Text variant="body" muted>Chargement des résultats...</Text>
        </Stack>
      ) : testResults.length === 0 ? (
        <Stack gap={2} className="text-center py-8 text-gray-500">
          <Code size={24} strokeWidth={1.5} className="mx-auto text-gray-300" />
          <Small>Aucun test passe</Small>
        </Stack>
      ) : (
        <Stack gap={2}>
          {testResults.map((result) => (
            <Card key={result._id} hover className="py-4 border-b border-gray-100">
              <Flex align="start" justify="between">
                <Stack gap={3} className="flex-1">
                  <Inline gap={3}>
                    <Badge variant="primary">
                      {result.quiz?.name || 'Test'}
                    </Badge>
                    <Badge variant={result.passed ? 'success' : 'error'}>
                      {result.passed ? 'Reussi' : 'Echoue'}
                    </Badge>
                    {result.flagged && (
                      <Badge variant="warning">
                        Signale
                      </Badge>
                    )}
                  </Inline>

                  <Grid columns={4} gap={4}>
                    <Stack gap={1}>
                      <Small muted>Score</Small>
                      <Text variant="stat" className={getScoreColor(result.score).split(' ')[0]}>
                        {result.score}%
                      </Text>
                      <Caption>Note: {getGradeLetter(result.score)}</Caption>
                    </Stack>
                    <Stack gap={1}>
                      <Small muted>Bonnes reponses</Small>
                      <Strong className="text-lg">
                        {result.correctAnswers || 0}/{result.totalQuestions || 0}
                      </Strong>
                      {result.totalQuestions === 0 && (
                        <Small className="text-orange-600">Aucune reponse</Small>
                      )}
                    </Stack>
                    <Stack gap={1}>
                      <Small muted>Temps passe</Small>
                      <Strong className="text-lg">
                        {Math.floor(result.timeSpent / 60)}min {result.timeSpent % 60}s
                      </Strong>
                    </Stack>
                    <Stack gap={1}>
                      <Small muted>Date</Small>
                      <Text variant="value">
                        {new Date(result.completedAt).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </Text>
                      <Caption>
                        {new Date(result.completedAt).toLocaleTimeString('fr-FR', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </Caption>
                    </Stack>
                  </Grid>

                  {result.categoryBreakdown && result.categoryBreakdown.length > 0 && (
                    <Stack gap={2}>
                      <Small muted>Performance par categorie</Small>
                      <Inline gap={2} wrap>
                        {result.categoryBreakdown.map((cat) => (
                          <Card key={cat.category} className="bg-gray-50 px-3 py-1.5 rounded-lg">
                            <Small className="font-medium">{cat.category}</Small>
                            <Strong className="text-sm block">
                              {cat.correct}/{cat.total} ({cat.percentage}%)
                            </Strong>
                          </Card>
                        ))}
                      </Inline>
                    </Stack>
                  )}

                  {result.suspiciousActivityCount > 0 && (
                    <Inline gap={2} className="text-xs text-orange-700 bg-orange-50 px-3 py-2 rounded">
                      <AlertCircle size={14} />
                      <Text variant="small" className="text-orange-700">{result.suspiciousActivityCount} activité(s) suspecte(s) détectée(s)</Text>
                    </Inline>
                  )}
                </Stack>

                <Button
                  variant="ghost"
                  size="sm"
                  icon={Eye}
                  onClick={() => handleViewDetails(result)}
                >
                  Voir details
                </Button>
              </Flex>
            </Card>
          ))}
        </Stack>
      )}

      {/* Modal details du test */}
      {selectedResult && detailedResult && (
        <Modal
          isOpen={true}
          onClose={() => { setSelectedResult(null); setDetailedResult(null); }}
          size="xl"
          title={detailedResult.quiz?.name}
          subtitle={`${candidate.firstName} ${candidate.lastName} - ${new Date(detailedResult.completedAt).toLocaleDateString('fr-FR')}`}
        >
          <Stack gap={5}>
            {/* Resume global */}
            <Card className="py-4 border-b border-gray-100">
              <Grid columns={4} gap={6}>
                <Stack gap={2} className="text-center">
                  <Text variant="body" muted>Score final</Text>
                  <Text variant="stat" className={`text-4xl ${getScoreColor(detailedResult.score).split(' ')[0]}`}>
                    {detailedResult.score}%
                  </Text>
                  <Text variant="body" muted>Note: {getGradeLetter(detailedResult.score)}</Text>
                </Stack>
                <Stack gap={2} className="text-center">
                  <Text variant="body" muted>Reussite</Text>
                  <Text variant="stat" className={detailedResult.passed ? 'text-emerald-600' : 'text-red-600'}>
                    {detailedResult.passed ? 'Reussi' : 'Echoue'}
                  </Text>
                </Stack>
                <Stack gap={2} className="text-center">
                  <Text variant="body" muted>Bonnes reponses</Text>
                  <Text variant="stat">
                    {detailedResult.correctAnswers}/{detailedResult.totalQuestions}
                  </Text>
                </Stack>
                <Stack gap={2} className="text-center">
                  <Text variant="body" muted>Temps</Text>
                  <Text variant="stat">
                    {Math.floor(detailedResult.timeSpent / 60)}min
                  </Text>
                </Stack>
              </Grid>
            </Card>

            {/* Liste des questions et réponses */}
            {detailedResult.answers && detailedResult.answers.length > 0 && (
              <Stack gap={4}>
                <Heading level={3}>Reponses detaillees</Heading>
                <Stack gap={4}>
                  {detailedResult.answers.map((answer, index) => (
                    <Card key={index} className={`border rounded-lg p-4 ${
                      answer.isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                    }`}>
                      <Flex justify="between" align="start" className="mb-2">
                        <Strong>Question {index + 1}</Strong>
                        <Badge variant={answer.isCorrect ? 'success' : 'error'}>
                          {answer.isCorrect ? '✓ Correct' : '✗ Incorrect'} ({answer.points} pts)
                        </Badge>
                      </Flex>
                      {answer.question?.text && (
                        <Text variant="body" as="p" className="mb-3">{answer.question.text}</Text>
                      )}
                      <Stack gap={2}>
                        {answer.question?.choices?.map((choice) => {
                          const isSelected = answer.selectedChoices?.includes(choice._id.toString());
                          const isCorrect = choice.isCorrect;
                          return (
                            <Card key={choice._id} className={`px-3 py-2 rounded-lg text-sm ${
                              isSelected && isCorrect ? 'bg-green-100 border border-green-300' :
                              isSelected && !isCorrect ? 'bg-red-100 border border-red-300' :
                              !isSelected && isCorrect ? 'bg-blue-50 border border-blue-200' :
                              'bg-white border border-gray-200'
                            }`}>
                              <Strong>
                                {isSelected && '→ '}
                                {isCorrect && !isSelected && '✓ '}
                                {choice.text}
                              </Strong>
                            </Card>
                          );
                        })}
                      </Stack>
                    </Card>
                  ))}
                </Stack>
              </Stack>
            )}
          </Stack>
        </Modal>
      )}

    </Stack>
  );
}

function InterviewScheduler({ candidate, onClose, onSchedule }) {
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [interviewer, setInterviewer] = useState('');
  const [interviewType, setInterviewType] = useState('video');
  const [location, setLocation] = useState('');

  // Générer les créneaux disponibles (9h-18h, par tranches de 30min)
  const timeSlots = [];
  for (let hour = 9; hour <= 17; hour++) {
    for (let min = 0; min < 60; min += 30) {
      const time = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
      timeSlots.push(time);
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    const dateTime = `${selectedDate}T${selectedTime}:00`;
    onSchedule({
      dateTime,
      interviewer,
      interviewType,
      location,
    });
  };

  // Générer les jours disponibles (prochains 30 jours, excluant weekends)
  const getAvailableDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 1; i <= 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const dayOfWeek = date.getDay();
      // Exclure samedi (6) et dimanche (0)
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        dates.push(date);
      }
    }
    return dates;
  };

  const availableDates = getAvailableDates();

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Planifier un entretien"
      subtitle={`${candidate.firstName} ${candidate.lastName}`}
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <Stack gap={2}>
            <Small muted>Type d'entretien</Small>
            <Grid columns={3} gap={2}>
              {[
                { id: 'phone', label: 'Telephone', icon: Phone },
                { id: 'video', label: 'Visioconference', icon: Video },
                { id: 'in_person', label: 'En personne', icon: MapPin },
              ].map(type => {
                const Icon = type.icon;
                return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setInterviewType(type.id)}
                  className={`p-3 rounded-lg transition-all border ${
                    interviewType === type.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <Icon size={14} strokeWidth={1.5} className={interviewType === type.id ? 'text-primary-600 mx-auto mb-1.5' : 'text-gray-500 mx-auto mb-1.5'} />
                  <Text variant="small" className={interviewType === type.id ? 'text-primary-600' : 'text-gray-600'}>{type.label}</Text>
                </button>
              )})}
            </Grid>
          </Stack>

          <Grid columns={2} gap={4}>
            <Stack gap={1}>
              <Small muted>Date</Small>
              <select
                required
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              >
                <option value="">Selectionner une date</option>
                {availableDates.map(date => (
                  <option key={date.toISOString()} value={date.toISOString().split('T')[0]}>
                    {date.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                  </option>
                ))}
              </select>
            </Stack>

            <Stack gap={1}>
              <Small muted>Heure</Small>
              <select
                required
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              >
                <option value="">Selectionner un creneau</option>
                {timeSlots.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
            </Stack>
          </Grid>

          <Stack gap={1}>
            <Small muted>Interviewer</Small>
            <input
              type="text"
              required
              value={interviewer}
              onChange={(e) => setInterviewer(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              placeholder="Nom de l'interviewer"
            />
          </Stack>

          {interviewType === 'in_person' && (
            <Stack gap={1}>
              <Small muted>Lieu</Small>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                placeholder="Salle, bureau, adresse..."
              />
            </Stack>
          )}

          <ActionBar className="pt-3">
            <Button type="submit" variant="primary-solid" className="flex-1">
              Planifier l'entretien
            </Button>
            <Button type="button" variant="ghost" onClick={onClose}>
              Annuler
            </Button>
          </ActionBar>
        </Stack>
      </form>
    </Modal>
  );
}

function InterviewsTab({ candidate, onSchedule, onRefresh }) {
  const { token } = useAuthStore();
  const { interviews } = useAdmissionsStore();
  const candidateInterviews = interviews.filter(i => i.candidateId === candidate.id);
  const [interviewSlots, setInterviewSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [editingNotes, setEditingNotes] = useState(null); // ID du slot en cours d'édition
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [sessionInfo, setSessionInfo] = useState(null); // Info de la session d'invitation
  const [notification, setNotification] = useState(null); // { type: 'success' | 'error', message: '' }
  const [notesForm, setNotesForm] = useState({
    motivation: { comments: '', score: '' },
    presentation: { comments: '', score: '' },
    softSkills: { comments: '', score: '' },
    decision: '',
    comments: ''
  });

  // Auto-hide notification after 3 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Fetch candidate's interview slots
  useEffect(() => {
    const fetchInterviewSlots = async () => {
      if (!candidate._id && !candidate.id) return;

      try {
        setLoadingSlots(true);
        const candidateIdParam = candidate._id || candidate.id;
        const response = await fetch(apiUrl(`api/interview-slots?candidateId=${candidateIdParam}`), {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const data = await response.json();
        if (data.success) {
          setInterviewSlots(data.slots);
        }
      } catch (error) {
        console.error('Error fetching interview slots:', error);
      } finally {
        setLoadingSlots(false);
      }
    };

    if (token) {
      fetchInterviewSlots();
    }
  }, [candidate, token]);

  // Fetch session info if candidate was invited
  useEffect(() => {
    const fetchSessionInfo = async () => {
      if (!candidate.interviewSessionId || !token) return;

      try {
        const response = await fetch(apiUrl(`api/interview-sessions/${candidate.interviewSessionId}`), {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const data = await response.json();
        if (data.success) {
          setSessionInfo(data.session);
        }
      } catch (error) {
        console.error('Error fetching session info:', error);
      }
    };

    fetchSessionInfo();
  }, [candidate.interviewSessionId, token]);

  const handleSaveNotes = async (slotId) => {
    try {
      const response = await fetch(apiUrl(`api/interview-slots/${slotId}`), {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          interviewNotes: notesForm,
          status: 'completed'
        }),
      });

      const data = await response.json();
      if (data.success) {
        setNotification({ type: 'success', message: 'Notes enregistrées avec succès' });
        setEditingNotes(null);
        // Refresh slots
        const refreshResponse = await fetch(apiUrl(`api/interview-slots?candidateId=${candidate._id || candidate.id}`), {
          headers: { 'Authorization': `Bearer ${token}` },
        });
        const refreshData = await refreshResponse.json();
        console.log('🔄 Refreshed slots:', refreshData.slots);
        if (refreshData.success) {
          setInterviewSlots(refreshData.slots);
        }
        // Also trigger parent refresh if available
        if (onRefresh) {
          onRefresh();
        }
      } else {
        setNotification({ type: 'error', message: `Erreur: ${data.error}` });
      }
    } catch (error) {
      console.error('Error saving notes:', error);
      setNotification({ type: 'error', message: 'Erreur lors de l\'enregistrement des notes' });
    }
  };

  const startEditing = (slot) => {
    setEditingNotes(slot._id);
    const notes = slot.interviewNotes || {};
    setNotesForm({
      motivation: notes.motivation || { comments: '', score: '' },
      presentation: notes.presentation || { comments: '', score: '' },
      softSkills: notes.softSkills || { comments: '', score: '' },
      decision: notes.decision || '',
      comments: notes.comments || ''
    });
  };

  return (
    <Stack gap={6}>
      {/* Toast Notification */}
      {notification && (
        <Card className={`fixed top-20 right-6 z-50 animate-slide-in-right ${
          notification.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-red-50 border-red-200 text-red-800'
        } border rounded-md shadow-lg p-4 max-w-md`}>
          <Flex gap={3} align="start">
            <div className="flex-shrink-0 mt-0.5">
              {notification.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-emerald-600" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600" />
              )}
            </div>
            <Text variant="value" className="flex-1">{notification.message}</Text>
            <IconButton
              icon={X}
              variant="ghost"
              size="sm"
              onClick={() => setNotification(null)}
            />
          </Flex>
        </Card>
      )}

      {/* Créneaux d'entretien réservés */}
      {loadingSlots ? (
        <Stack gap={2} className="text-center py-8">
          <LoadingSpinner className="mx-auto" />
          <Text variant="body" muted>Chargement...</Text>
        </Stack>
      ) : interviewSlots.length > 0 ? (
        <Stack gap={4}>
          {interviewSlots.map(slot => {
            console.log('📝 Slot:', slot._id, 'has interviewNotes:', slot.interviewNotes);
            return (
            <Card key={slot._id} bordered className="bg-white rounded-lg p-4">
              <Flex justify="between" align="center" className="mb-3">
                <Stack gap={1}>
                  <Strong>{slot.title}</Strong>
                  <Text variant="body" muted as="p">
                    {new Date(slot.date).toLocaleDateString('fr-FR')} a {slot.startTime} - {slot.endTime}
                  </Text>
                  <Small muted>{slot.location}</Small>
                </Stack>
                <Badge variant={
                  slot.status === 'booked' ? 'info' :
                  slot.status === 'completed' ? 'success' :
                  'default'
                }>
                  {slot.status === 'booked' ? 'Planifié' :
                   slot.status === 'completed' ? 'Effectué' : slot.status}
                </Badge>
              </Flex>

              {/* Formulaire de saisie des notes */}
              {editingNotes === slot._id ? (
                <Card className="bg-gray-50 rounded-lg p-4">
                  <Stack gap={3}>
                    <Strong>Saisie des notes d'entretien</Strong>

                    {/* Motivation / 7 */}
                    <Stack gap={2} className="border-l-4 border-indigo-500 pl-3">
                      <Label>Motivation <Strong className="text-indigo-600">/7</Strong></Label>
                      <Inline gap={2}>
                        <input
                          type="number"
                          min="0"
                          max="7"
                          step="0.5"
                          value={notesForm.motivation.score}
                          onChange={(e) => setNotesForm({...notesForm, motivation: {...notesForm.motivation, score: e.target.value}})}
                          className="w-24 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                          placeholder="0"
                        />
                        <Text variant="small" muted className="flex items-center">/ 7</Text>
                      </Inline>
                      <textarea
                        value={notesForm.motivation.comments}
                        onChange={(e) => setNotesForm({...notesForm, motivation: {...notesForm.motivation, comments: e.target.value}})}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        rows={2}
                        placeholder="Commentaires sur la motivation du candidat..."
                      />
                    </Stack>

                    {/* Presentation / 3 */}
                    <Stack gap={2} className="border-l-4 border-emerald-500 pl-3">
                      <Label>Presentation <Strong className="text-emerald-600">/3</Strong></Label>
                      <Inline gap={2}>
                        <input
                          type="number"
                          min="0"
                          max="3"
                          step="0.5"
                          value={notesForm.presentation.score}
                          onChange={(e) => setNotesForm({...notesForm, presentation: {...notesForm.presentation, score: e.target.value}})}
                          className="w-24 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                          placeholder="0"
                        />
                        <Text variant="small" muted className="flex items-center">/ 3</Text>
                      </Inline>
                      <textarea
                        value={notesForm.presentation.comments}
                        onChange={(e) => setNotesForm({...notesForm, presentation: {...notesForm.presentation, comments: e.target.value}})}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                        rows={2}
                        placeholder="Commentaires sur la présentation..."
                      />
                    </Stack>

                    {/* Soft Skills / 10 */}
                    <Stack gap={2} className="border-l-4 border-violet-500 pl-3">
                      <Label>Soft Skills <Strong className="text-violet-600">/10</Strong></Label>
                      <Inline gap={2}>
                        <input
                          type="number"
                          min="0"
                          max="10"
                          step="0.5"
                          value={notesForm.softSkills.score}
                          onChange={(e) => setNotesForm({...notesForm, softSkills: {...notesForm.softSkills, score: e.target.value}})}
                          className="w-24 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500"
                          placeholder="0"
                        />
                        <Text variant="small" muted className="flex items-center">/ 10</Text>
                      </Inline>
                      <textarea
                        value={notesForm.softSkills.comments}
                        onChange={(e) => setNotesForm({...notesForm, softSkills: {...notesForm.softSkills, comments: e.target.value}})}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500"
                        rows={2}
                        placeholder="Communication, esprit d'équipe, adaptabilité..."
                      />
                    </Stack>

                    {/* Score total */}
                    <Card bordered className="bg-white rounded-lg p-3">
                      <Text variant="value" muted>Score total</Text>
                      <Text variant="stat">
                        {(parseFloat(notesForm.motivation.score || 0) + parseFloat(notesForm.presentation.score || 0) + parseFloat(notesForm.softSkills.score || 0)).toFixed(1)} <Text variant="body" muted as="span" className="text-lg">/ 20</Text>
                      </Text>
                    </Card>

                    <Stack gap={1}>
                      <Label>Decision</Label>
                    <select
                      value={notesForm.decision}
                      onChange={(e) => setNotesForm({...notesForm, decision: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="">Sélectionner...</option>
                      <option value="accepted">Accepté</option>
                      <option value="rejected">Refusé</option>
                      <option value="pending">En attente</option>
                    </select>
                    </Stack>

                    <Stack gap={1}>
                      <Label>Commentaires</Label>
                      <textarea
                        value={notesForm.comments}
                        onChange={(e) => setNotesForm({...notesForm, comments: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                        rows={3}
                        placeholder="Remarques supplémentaires..."
                      />
                    </Stack>

                    <ActionBar className="pt-2">
                      <Button
                        variant="primary-solid"
                        onClick={() => handleSaveNotes(slot._id)}
                        className="flex-1"
                      >
                        Enregistrer
                      </Button>
                      <Button
                        variant="secondary"
                        onClick={() => setEditingNotes(null)}
                      >
                        Annuler
                      </Button>
                    </ActionBar>
                  </Stack>
                </Card>
              ) : slot.interviewNotes ? (
                <Card className="bg-gray-50 rounded-lg p-4">
                  <Stack gap={3}>
                    <Flex justify="between" align="center">
                      <Strong>Notes d'entretien</Strong>
                      {/* Score total */}
                      {(slot.interviewNotes.motivation?.score || slot.interviewNotes.presentation?.score || slot.interviewNotes.softSkills?.score) && (
                        <Card bordered className="bg-white px-3 py-1 rounded-lg">
                          <Strong className="text-lg">
                            {(parseFloat(slot.interviewNotes.motivation?.score || 0) + parseFloat(slot.interviewNotes.presentation?.score || 0) + parseFloat(slot.interviewNotes.softSkills?.score || 0)).toFixed(1)}
                          </Strong>
                          <Small muted> /20</Small>
                        </Card>
                      )}
                    </Flex>

                    {slot.interviewNotes.motivation && (slot.interviewNotes.motivation.score || slot.interviewNotes.motivation.comments) && (
                      <Stack gap={1} className="border-l-4 border-indigo-500 pl-3">
                        <Small className="font-medium">Motivation {slot.interviewNotes.motivation.score && <Strong className="text-indigo-600">({slot.interviewNotes.motivation.score}/7)</Strong>}</Small>
                        {slot.interviewNotes.motivation.comments && <Text variant="body" as="p">{slot.interviewNotes.motivation.comments}</Text>}
                      </Stack>
                    )}

                    {slot.interviewNotes.presentation && (slot.interviewNotes.presentation.score || slot.interviewNotes.presentation.comments) && (
                      <Stack gap={1} className="border-l-4 border-emerald-500 pl-3">
                        <Small className="font-medium">Presentation {slot.interviewNotes.presentation.score && <Strong className="text-emerald-600">({slot.interviewNotes.presentation.score}/3)</Strong>}</Small>
                        {slot.interviewNotes.presentation.comments && <Text variant="body" as="p">{slot.interviewNotes.presentation.comments}</Text>}
                      </Stack>
                    )}

                    {slot.interviewNotes.softSkills && (slot.interviewNotes.softSkills.score || slot.interviewNotes.softSkills.comments) && (
                      <Stack gap={1} className="border-l-4 border-violet-500 pl-3">
                        <Small className="font-medium">Soft Skills {slot.interviewNotes.softSkills.score && <Strong className="text-violet-600">({slot.interviewNotes.softSkills.score}/10)</Strong>}</Small>
                        {slot.interviewNotes.softSkills.comments && <Text variant="body" as="p">{slot.interviewNotes.softSkills.comments}</Text>}
                      </Stack>
                    )}

                    {slot.interviewNotes.decision && (
                      <Stack gap={1}>
                        <Small className="font-medium">Decision</Small>
                        <Badge variant={
                          slot.interviewNotes.decision === 'accepted' ? 'success' :
                          slot.interviewNotes.decision === 'rejected' ? 'error' :
                          'warning'
                        }>
                          {slot.interviewNotes.decision === 'accepted' ? 'Accepté' :
                           slot.interviewNotes.decision === 'rejected' ? 'Refusé' : 'En attente'}
                        </Badge>
                      </Stack>
                    )}

                    {slot.interviewNotes.comments && (
                      <Stack gap={1}>
                        <Small className="font-medium">Commentaires generaux</Small>
                        <Text variant="body">{slot.interviewNotes.comments}</Text>
                      </Stack>
                    )}

                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => startEditing(slot)}
                      className="mt-2"
                    >
                      Modifier les notes
                    </Button>
                  </Stack>
                </Card>
              ) : (
                <Button
                  variant="secondary"
                  icon={FileText}
                  onClick={() => startEditing(slot)}
                  className="w-full mt-2"
                >
                  Saisir les notes d'entretien
                </Button>
              )}
            </Card>
            );
          })}
        </Stack>
      ) : candidate.interviewInvitedAt ? (
        <Stack gap={4}>
          {/* Invitation envoyée */}
          <Card className="bg-emerald-50 border border-emerald-200 rounded-md p-4">
            <Flex gap={3} align="center">
              <Avatar icon={Calendar} className="bg-emerald-100 text-emerald-600" />
              <Stack gap={1} className="flex-1">
                <Strong>Invitation envoyee</Strong>
                <Text variant="body" muted as="p">
                  Invitation envoyee le {new Date(candidate.interviewInvitedAt).toLocaleDateString('fr-FR')}
                  {candidate.interviewInvitedBy && ` par ${candidate.interviewInvitedBy}`}
                </Text>
                {sessionInfo && (
                  <Text variant="value" className="text-indigo-700" as="p">
                    Session : {sessionInfo.title}
                  </Text>
                )}
                <Small muted>
                  Le candidat peut maintenant reserver un creneau d'entretien
                </Small>
              </Stack>
            </Flex>
          </Card>

          {/* Renvoyer invitation */}
          <Button
            variant="secondary"
            icon={Calendar}
            onClick={() => setShowInviteModal(true)}
            className="w-full"
          >
            Renvoyer l'invitation
          </Button>
        </Stack>
      ) : (
        <Stack gap={4}>
          <EmptyState
            icon={Calendar}
            title="Aucun entretien planifié"
            description=""
          />

          {/* Bouton invitation a entretien */}
          <Card className="bg-indigo-50 border border-indigo-200 rounded-md p-4">
            <Flex justify="between" align="center">
              <Stack gap={1}>
                <Strong>Inviter a un entretien</Strong>
                <Text variant="body" muted as="p">
                  Invitez le candidat a reserver un creneau d'entretien
                </Text>
              </Stack>
              <Button
                variant="primary-solid"
                icon={Calendar}
                onClick={() => setShowInviteModal(true)}
              >
                Inviter à un entretien
              </Button>
            </Flex>
          </Card>
        </Stack>
      )}

      {/* Modal d'invitation */}
      {showInviteModal && (
        <SessionInvitationModal
          candidates={[candidate]}
          onClose={() => setShowInviteModal(false)}
          onSuccess={async () => {
            setShowInviteModal(false);
            // Refresh the candidate data to get updated interviewInvitedAt
            if (onRefresh) {
              await onRefresh();
            }
          }}
        />
      )}
    </Stack>
  );
}

function ContractsTab({ candidate, onSend }) {
  const { contracts } = useAdmissionsStore();
  const candidateContracts = contracts.filter(c => c.candidateId === candidate.id);

  const handleSend = () => {
    // Ouvrir la modal SendContractModal
    onSend(candidate);
  };

  return (
    <Stack gap={6}>
      <Button
        variant="ghost"
        size="sm"
        icon={FileSignature}
        onClick={handleSend}
      >
        Envoyer un contrat
      </Button>

      <Stack gap={2}>
        {candidateContracts.map(contract => {
          const template = contractTemplates.find(t => t.id === contract.templateId);

          return (
            <Card key={contract.id} className="py-4 border-b border-gray-100">
              <Flex justify="between" align="center" className="mb-2">
                <Badge variant={
                  contract.status === 'signed' || contract.status === 'completed' ? 'success' :
                  contract.status === 'viewed' ? 'warning' :
                  'default'
                }>
                  {contract.status}
                </Badge>
              </Flex>
              <Text variant="value">{template?.name || 'Template inconnu'}</Text>
              <Small muted className="mt-0.5">Envoye le {new Date(contract.sentAt).toLocaleDateString('fr-FR')}</Small>
              {contract.signedAt && (
                <Small className="text-emerald-600 mt-0.5">Signe le {new Date(contract.signedAt).toLocaleDateString('fr-FR')}</Small>
              )}
              {contract.viewUrl && (
                <a href={contract.viewUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary-600 hover:text-primary-700 mt-2 inline-flex items-center gap-1">
                  <Eye size={12} strokeWidth={1.5} />
                  Voir le contrat
                </a>
              )}
            </Card>
          );
        })}

        {candidateContracts.length === 0 && (
          <EmptyState
            icon={FileSignature}
            title="Aucun contrat envoye"
            description=""
          />
        )}
      </Stack>
    </Stack>
  );
}

function InteractionsTab({ candidate }) {
  const { getInteractionsByCandidate } = useAdmissionsStore();
  const interactions = getInteractionsByCandidate(candidate.id);

  const getInteractionIcon = (type) => {
    switch (type) {
      case 'status_change': return <TrendingUp className="w-4 h-4" />;
      case 'test_sent': return <Code className="w-4 h-4" />;
      case 'interview_scheduled': return <Calendar className="w-4 h-4" />;
      case 'note_added': return <MessageSquare className="w-4 h-4" />;
      case 'rejection': return <ThumbsDown className="w-4 h-4" />;
      case 'validation': return <ThumbsUp className="w-4 h-4" />;
      default: return <Flag className="w-4 h-4" />;
    }
  };

  const getInteractionColor = (type) => {
    switch (type) {
      case 'rejection': return 'bg-red-500/10 text-red-600';
      case 'validation': return 'bg-emerald-500/10 text-emerald-600';
      case 'test_sent': return 'bg-violet-500/10 text-violet-600';
      case 'interview_scheduled': return 'bg-amber-500/10 text-amber-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <Stack gap={4}>
      <Inline gap={2}>
        <History size={14} strokeWidth={1.5} className="text-gray-500" />
        <Text variant="value">Historique des interactions</Text>
        <Badge variant="default">{interactions.length}</Badge>
      </Inline>

      {interactions.length === 0 && (
        <EmptyState
          icon={History}
          title="Aucune interaction enregistree"
          description=""
        />
      )}

      <Stack gap={2}>
        {interactions.map((interaction) => (
          <Card
            key={interaction.id}
            className={`rounded-lg p-3 ${getInteractionColor(interaction.type)}`}
          >
            <Flex gap={3} align="start">
              <div className="mt-1">
                {getInteractionIcon(interaction.type)}
              </div>
              <Stack gap={2} className="flex-1">
                <Flex justify="between" align="center">
                  <Strong>{interaction.action}</Strong>
                  <Caption>
                    {new Date(interaction.createdAt).toLocaleString('fr-FR')}
                  </Caption>
                </Flex>

                {interaction.reason && (
                  <Card className="p-2 bg-white/50 rounded">
                    <Text variant="small"><Strong>Raison: </Strong>{interaction.reason}</Text>
                  </Card>
                )}

                {interaction.notes && (
                  <Card className="p-2 bg-white/50 rounded">
                    <Text variant="small"><Strong>Notes: </Strong>{interaction.notes}</Text>
                  </Card>
                )}

                <Inline gap={4} className="text-xs opacity-75">
                  <Caption>Par: {interaction.userName}</Caption>
                  {interaction.fromStatus && interaction.toStatus && (
                    <Caption>
                      {interaction.fromStatus} → {interaction.toStatus}
                    </Caption>
                  )}
                </Inline>
              </Stack>
            </Flex>
          </Card>
        ))}
      </Stack>
    </Stack>
  );
}

function AddCandidateModal({ onClose, onAdd, programs = PROGRAMS }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    program: programs[0]?.id || '',
    source: 'website',
    notes: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd(formData);
    onClose();
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Nouveau candidat"
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <Grid columns={2} gap={4}>
            <Stack gap={1}>
              <Label>Prenom *</Label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              />
            </Stack>
            <Stack gap={1}>
              <Label>Nom *</Label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              />
            </Stack>
          </Grid>

          <Stack gap={1}>
            <Label>Email *</Label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
            />
          </Stack>

          <Stack gap={1}>
            <Label>Telephone</Label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              placeholder="+225 XX XX XX XX XX"
            />
          </Stack>

          <Grid columns={2} gap={4}>
            <Stack gap={1}>
              <Label>Programme *</Label>
              <select
                required
                value={formData.program}
                onChange={(e) => setFormData({...formData, program: e.target.value})}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              >
                {programs.map(p => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </Stack>
            <Stack gap={1}>
              <Label>Source</Label>
              <select
                value={formData.source}
                onChange={(e) => setFormData({...formData, source: e.target.value})}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              >
                {SOURCES.map(s => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </Stack>
          </Grid>

          <Stack gap={1}>
            <Label>Notes</Label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              rows={3}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              placeholder="Informations supplementaires..."
            />
          </Stack>

          <ActionBar className="pt-3">
            <Button type="submit" variant="primary-solid" className="flex-1">
              Ajouter le candidat
            </Button>
            <Button type="button" variant="ghost" onClick={onClose}>
              Annuler
            </Button>
          </ActionBar>
        </Stack>
      </form>
    </Modal>
  );
}

function CampaignDashboard({ campaignId }) {
  const { candidates, getCampaignProgress, getCampaignById } = useAdmissionsStore();
  const { promotions } = useAppStore();
  const campaign = getCampaignById(campaignId);
  const progress = getCampaignProgress(campaignId);

  if (!campaign) return null;

  const campaignCandidates = candidates.filter(c => c.campaignId === campaignId);
  const promotion = promotions.find(p => p.id === campaign.promotionId);

  // Conversion funnel
  const funnelSteps = [
    { id: 'total', label: 'Total candidats', count: campaignCandidates.length },
    { id: 'contacted', label: 'Contactés', count: campaignCandidates.filter(c => c.status !== ADMISSION_STATUS.LEAD).length },
    { id: 'tested', label: 'Testés', count: campaignCandidates.filter(c => c.testScore).length },
    { id: 'interviewed', label: 'Entretiens', count: campaignCandidates.filter(c => c.status === ADMISSION_STATUS.INTERVIEW || isSuccessStatus(c.status)).length },
    { id: 'accepted', label: 'Acceptés', count: campaignCandidates.filter(c => isSuccessStatus(c.status)).length },
  ];

  // Performance par source
  const sourceStats = SOURCES.map(source => ({
    ...source,
    count: campaignCandidates.filter(c => c.source === source.id).length,
    accepted: campaignCandidates.filter(c => c.source === source.id && isSuccessStatus(c.status)).length,
  })).filter(s => s.count > 0).sort((a, b) => b.count - a.count);

  // Taux de conversion
  const conversionRate = campaignCandidates.length > 0
    ? Math.round((campaignCandidates.filter(c => isSuccessStatus(c.status)).length / campaignCandidates.length) * 100)
    : 0;

  return (
    <Stack gap={6}>
      {/* En-tête */}
      <Card className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg p-6 text-white">
        <Flex justify="between" align="start" className="mb-4">
          <Stack gap={2}>
            <Heading level={2} className="text-white">{campaign.name}</Heading>
            <Inline gap={4} className="text-sm">
              {promotion && (
                <Badge className="bg-white/20">{promotion.name}</Badge>
              )}
              <Text variant="small" className="text-white/90">{new Date(campaign.startDate).toLocaleDateString('fr-FR')} - {new Date(campaign.endDate).toLocaleDateString('fr-FR')}</Text>
              <Text variant="small" className="text-white/90">Budget: {campaign.budget.toLocaleString()} FCFA</Text>
            </Inline>
          </Stack>
        </Flex>

        {/* KPIs principaux */}
        <Grid columns={4} gap={4}>
          <Card className="bg-white/10 rounded-lg p-4">
            <Text variant="small" className="text-white/90">Total candidats</Text>
            <Text variant="stat" className="text-white mt-1">{campaignCandidates.length}</Text>
          </Card>
          <Card className="bg-white/10 rounded-lg p-4">
            <Text variant="small" className="text-white/90">Acceptés</Text>
            <Text variant="stat" className="text-white mt-1">{campaignCandidates.filter(c => isSuccessStatus(c.status)).length}</Text>
          </Card>
          <Card className="bg-white/10 rounded-lg p-4">
            <Text variant="small" className="text-white/90">Taux conversion</Text>
            <Text variant="stat" className="text-white mt-1">{conversionRate}%</Text>
          </Card>
          <Card className="bg-white/10 rounded-lg p-4">
            <Text variant="small" className="text-white/90">En cours</Text>
            <Text variant="stat" className="text-white mt-1">{campaignCandidates.filter(c => isActiveStatus(c.status)).length}</Text>
          </Card>
        </Grid>
      </Card>

      <Grid columns={2} gap={6}>
        {/* Funnel de conversion */}
        <Card bordered className="bg-white rounded-lg p-6">
          <Heading level={3} className="mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Funnel de conversion
          </Heading>
          <Stack gap={3}>
            {funnelSteps.map((step, index) => {
              const percentage = funnelSteps[0].count > 0
                ? Math.round((step.count / funnelSteps[0].count) * 100)
                : 0;

              return (
                <Stack key={step.id} gap={1}>
                  <Flex justify="between" className="text-sm">
                    <Strong className="text-gray-700">{step.label}</Strong>
                    <Text variant="small" muted>{step.count} ({percentage}%)</Text>
                  </Flex>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  {index < funnelSteps.length - 1 && (
                    <Caption>
                      Perte: {funnelSteps[index].count - step.count} ({Math.round(((funnelSteps[index].count - step.count) / funnelSteps[index].count) * 100) || 0}%)
                    </Caption>
                  )}
                </Stack>
              );
            })}
          </Stack>
        </Card>

        {/* Performance par source */}
        <Card bordered className="bg-white rounded-lg p-6">
          <Heading level={3} className="mb-4 flex items-center gap-2">
            <Megaphone className="w-5 h-5" />
            Performance par source
          </Heading>
          <Stack gap={3}>
            {sourceStats.map(source => {
              const convRate = source.count > 0 ? Math.round((source.accepted / source.count) * 100) : 0;

              return (
                <Card key={source.id} className="bg-gray-50 rounded-lg p-3">
                  <Flex justify="between" align="center">
                    <Inline gap={3}>
                      <Text variant="stat">{source.icon}</Text>
                      <Stack gap={0}>
                        <Text variant="value">{source.label}</Text>
                        <Small muted>Taux conversion: {convRate}%</Small>
                      </Stack>
                    </Inline>
                    <Stack gap={0} className="text-right">
                      <Strong className="text-lg">{source.count}</Strong>
                      <Small className="text-green-600">{source.accepted} acceptes</Small>
                    </Stack>
                  </Flex>
                </Card>
              );
            })}
          </Stack>
        </Card>
      </Grid>

      {/* Objectifs */}
      {progress && progress.goals && progress.goals.length > 0 && (
        <Card bordered className="bg-white rounded-lg p-6">
          <Heading level={3} className="mb-4 flex items-center gap-2">
            <Target className="w-5 h-5" />
            Progression des objectifs
          </Heading>
          <Grid columns={2} gap={4}>
            {progress.goals.map(goal => (
              <Stack key={goal.id} gap={2}>
                <Flex justify="between" className="text-sm">
                  <Strong className="text-gray-700">{goal.name}</Strong>
                  <Text variant="small" muted>
                    {goal.current} / {goal.target}
                  </Text>
                </Flex>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      goal.progress >= 100 ? 'bg-green-500' :
                      goal.progress >= 75 ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(goal.progress, 100)}%` }}
                  />
                </div>
              </Stack>
            ))}
          </Grid>
        </Card>
      )}

      {/* Pipeline de cette campagne */}
      <Card bordered className="bg-white rounded-lg p-6">
        <Heading level={3} className="mb-4">Pipeline des candidats</Heading>
        <Text variant="body" muted as="p" className="mb-4">Vue detaillee du parcours des candidats de cette campagne</Text>
        {/* Le pipeline sera affiché ici via la vue normale */}
      </Card>
    </Stack>
  );
}

// Modal WhatsApp avec templates
function WhatsAppModal({ candidate, onClose, programs = PROGRAMS }) {
  const [whatsappTemplates, setWhatsappTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [message, setMessage] = useState('');

  // Charger les templates WhatsApp depuis l'API
  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const response = await fetch(apiUrl('api/message-templates?type=whatsapp&active=true'));
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.templates.length > 0) {
            setWhatsappTemplates(data.templates);
            // Sélectionner le premier template par défaut
            setSelectedTemplate(data.templates[0]);
          }
        }
      } catch (error) {
        console.error('Error loading WhatsApp templates:', error);
      }
    };
    loadTemplates();
  }, []);

  // Remplacer les variables dans le message
  const fillTemplate = (templateBody) => {
    const programLabel = programs.find(p => p.id === candidate.program)?.label || candidate.program || 'votre formation';

    return templateBody
      .replace(/{firstName}/g, candidate.firstName || 'Candidat')
      .replace(/{lastName}/g, candidate.lastName || '')
      .replace(/{program}/g, programLabel);
  };

  // Initialiser le message avec le template sélectionné
  useEffect(() => {
    if (selectedTemplate && selectedTemplate.body) {
      setMessage(fillTemplate(selectedTemplate.body));
    }
  }, [selectedTemplate]);

  const handleTemplateChange = (templateId) => {
    const template = whatsappTemplates.find(t => t.id === templateId);
    if (template) {
      setSelectedTemplate(template);
      setMessage(fillTemplate(template.body));
    }
  };

  const handleSendWhatsApp = () => {
    // Nettoyer le numéro de téléphone
    let phone = candidate.phone || '';
    phone = phone.replace(/[^0-9+]/g, '');

    // Ajouter l'indicatif pays si manquant (Côte d'Ivoire par défaut)
    if (!phone.startsWith('+') && !phone.startsWith('225')) {
      phone = '+225' + phone;
    } else if (!phone.startsWith('+')) {
      phone = '+' + phone;
    }

    // Encoder le message pour l'URL
    const encodedMessage = encodeURIComponent(message);

    // Ouvrir WhatsApp Web avec le message pré-rempli
    const whatsappUrl = `https://wa.me/${phone.replace('+', '')}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');

    onClose();
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={
        <Flex gap={3} align="center">
          <Avatar icon={MessageCircle} className="bg-emerald-100 text-emerald-600" />
          <Stack gap={0}>
            <span>Envoyer un message WhatsApp</span>
            <Small muted>
              {candidate.firstName} {candidate.lastName} - {candidate.phone || 'Numero manquant'}
            </Small>
          </Stack>
        </Flex>
      }
    >
      <Stack gap={4}>
        {!candidate.phone && (
          <Card className="bg-red-50 border border-red-100 rounded-lg p-4">
            <Flex gap={3} align="start">
              <AlertCircle className="text-red-600 flex-shrink-0" size={14} strokeWidth={1.5} />
              <Stack gap={1}>
                <Text variant="value" className="text-red-900">Numero de telephone manquant</Text>
                <Small className="text-red-700">
                  Veuillez ajouter un numero de telephone au candidat avant d'envoyer un message WhatsApp.
                </Small>
              </Stack>
            </Flex>
          </Card>
        )}

        <Stack gap={1}>
          <Small muted>
            Template de message
          </Small>
          <select
            value={selectedTemplate?.id || ''}
            onChange={(e) => handleTemplateChange(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors"
            disabled={whatsappTemplates.length === 0}
          >
            {whatsappTemplates.length === 0 ? (
              <option value="">Chargement des templates...</option>
            ) : (
              whatsappTemplates.map(template => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))
            )}
          </select>
        </Stack>

        <Stack gap={1}>
          <Small muted>
            Message
          </Small>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={10}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors font-mono"
            placeholder="Ecrivez votre message..."
          />
          <Caption>
            {message.length} caracteres
          </Caption>
        </Stack>

        <Card className="bg-gray-50 border border-gray-100 rounded-lg p-3">
          <Small>
            <Strong>Astuce :</Strong> Le message sera ouvert dans WhatsApp Web. Vous pourrez encore le modifier avant de l'envoyer.
          </Small>
        </Card>

        <ActionBar align="right" className="pt-3 border-t border-gray-100">
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button
            variant="primary-solid"
            icon={MessageCircle}
            onClick={handleSendWhatsApp}
            disabled={!candidate.phone}
          >
            Ouvrir dans WhatsApp
          </Button>
        </ActionBar>
      </Stack>
    </Modal>
  );
}

// Modal de gestion des rendez-vous
function AppointmentModal({ appointment, candidate, onClose, onSave }) {
  const [formData, setFormData] = useState({
    date: appointment?.date || '',
    time: appointment?.time || '',
    type: appointment?.type || 'interview', // interview, test, visit, other
    location: appointment?.location || 'Campus Epitech Africa',
    notes: appointment?.notes || '',
    status: appointment?.status || 'scheduled', // scheduled, confirmed, attended, no_show, cancelled
    attendanceNotes: appointment?.attendanceNotes || '',
    outcome: appointment?.outcome || '', // positive, neutral, negative
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...appointment,
      ...formData,
      candidateId: candidate?.id,
      candidateName: `${candidate?.firstName || ''} ${candidate?.lastName || ''}`.trim(),
      candidateEmail: candidate?.email,
    });
    onClose();
  };

  const sendEmailConfirmation = () => {
    const subject = `Confirmation RDV - Admission Epitech Africa`;
    const body = `Bonjour ${candidate?.firstName || 'Candidat'},

Votre rendez-vous d'admission est confirmé :

📅 Date : ${formData.date ? new Date(formData.date).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : '[Date]'}
🕐 Heure : ${formData.time || '[Heure]'}
📍 Lieu : ${formData.location}
📝 Type : ${formData.type === 'interview' ? 'Entretien' : formData.type === 'test' ? 'Test' : formData.type === 'visit' ? 'Visite' : 'Autre'}

Merci de confirmer votre présence en répondant à cet email.

À bientôt !
L'équipe Epitech Africa`;

    window.location.href = `mailto:${candidate?.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const generateCalendarInvite = () => {
    // Générer un fichier .ics pour Google Calendar / Outlook
    const startDateTime = `${formData.date}T${formData.time}:00`;
    const endDateTime = new Date(new Date(startDateTime).getTime() + 60 * 60 * 1000).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const startFormatted = new Date(startDateTime).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Epitech Africa//Admissions//FR
BEGIN:VEVENT
UID:${Date.now()}@epitech.ci
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTSTART:${startFormatted}
DTEND:${endDateTime}
SUMMARY:RDV Admission Epitech - ${candidate?.firstName} ${candidate?.lastName}
DESCRIPTION:Type: ${formData.type}\\nNotes: ${formData.notes}
LOCATION:${formData.location}
STATUS:CONFIRMED
SEQUENCE:0
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `rdv-${candidate?.lastName}-${formData.date}.ics`;
    link.click();
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="lg"
      title={appointment ? 'Modifier le rendez-vous' : 'Nouveau rendez-vous'}
      subtitle={candidate ? `${candidate.firstName} ${candidate.lastName} - ${candidate.email}` : undefined}
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={6} className="overflow-y-auto max-h-[calc(90vh-180px)]">
          {/* Date et Heure */}
          <Grid columns={2} gap={4}>
            <Stack gap={2}>
              <Label>Date <span className="text-red-500">*</span></Label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </Stack>
            <Stack gap={2}>
              <Label>Heure <span className="text-red-500">*</span></Label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </Stack>
          </Grid>

          {/* Type et Lieu */}
          <Grid columns={2} gap={4}>
            <Stack gap={2}>
              <Label>Type de RDV <span className="text-red-500">*</span></Label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="interview">Entretien</option>
                <option value="test">Test technique</option>
                <option value="visit">Visite campus</option>
                <option value="other">Autre</option>
              </select>
            </Stack>
            <Stack gap={2}>
              <Label>Lieu</Label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Campus Epitech Africa"
              />
            </Stack>
          </Grid>

          {/* Statut */}
          <Stack gap={2}>
            <Label>Statut</Label>
            <Grid columns={3} gap={2}>
              {[
                { value: 'scheduled', label: 'Programmé', color: 'bg-blue-100 text-blue-700' },
                { value: 'confirmed', label: 'Confirmé', color: 'bg-green-100 text-green-700' },
                { value: 'attended', label: 'Effectué', color: 'bg-emerald-100 text-emerald-700' },
                { value: 'no_show', label: 'Absent', color: 'bg-red-100 text-red-700' },
                { value: 'cancelled', label: 'Annulé', color: 'bg-gray-100 text-gray-700' },
                { value: 'rescheduled', label: 'Reporté', color: 'bg-amber-100 text-amber-700' },
              ].map((status) => (
                <button
                  key={status.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, status: status.value })}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    formData.status === status.value
                      ? status.color + ' ring-2 ring-offset-2 ring-indigo-500'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {status.label}
                </button>
              ))}
            </Grid>
          </Stack>

          {/* Notes RDV */}
          <Stack gap={2}>
            <Label>Notes / Instructions</Label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              rows="3"
              placeholder="Documents à apporter, préparation, etc."
            />
          </Stack>

          {/* Section post-RDV (si statut = attended ou no_show) */}
          {(formData.status === 'attended' || formData.status === 'no_show') && (
            <Stack gap={4} className="border-t pt-4">
              <Strong>Compte-rendu du RDV</Strong>

              {formData.status === 'attended' && (
                <Stack gap={2}>
                  <Label>Resultat</Label>
                  <Grid columns={3} gap={2}>
                    {[
                      { value: 'positive', label: '👍 Positif', color: 'bg-green-100 text-green-700' },
                      { value: 'neutral', label: '😐 Neutre', color: 'bg-gray-100 text-gray-700' },
                      { value: 'negative', label: '👎 Négatif', color: 'bg-red-100 text-red-700' },
                    ].map((outcome) => (
                      <button
                        key={outcome.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, outcome: outcome.value })}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                          formData.outcome === outcome.value
                            ? outcome.color + ' ring-2 ring-offset-2 ring-indigo-500'
                            : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {outcome.label}
                      </button>
                    ))}
                  </Grid>
                </Stack>
              )}

              <Stack gap={2}>
                <Label>Notes du RDV</Label>
                <textarea
                  value={formData.attendanceNotes}
                  onChange={(e) => setFormData({ ...formData, attendanceNotes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  rows="4"
                  placeholder="Comment s'est passé le rendez-vous ? Points discutés, prochaines étapes..."
                />
              </Stack>
            </Stack>
          )}

          {/* Actions email/calendrier */}
          {formData.date && formData.time && candidate?.email && (
            <Card className="bg-indigo-50 p-4">
              <Stack gap={2}>
                <Text variant="value" className="text-indigo-900">Actions rapides</Text>
                <Flex gap={2}>
                  <Button
                    type="button"
                    variant="secondary"
                    icon={Mail}
                    onClick={sendEmailConfirmation}
                    className="flex-1"
                  >
                    Envoyer confirmation email
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    icon={Calendar}
                    onClick={generateCalendarInvite}
                    className="flex-1"
                  >
                    Télécharger invitation (.ics)
                  </Button>
                </Flex>
              </Stack>
            </Card>
          )}
        </Stack>

        {/* Footer avec boutons */}
        <ActionBar className="border-t border-gray-100 pt-4 mt-4" align="right">
          <Button type="button" variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          <Button type="submit" variant="primary-solid">
            {appointment ? 'Mettre à jour' : 'Créer le rendez-vous'}
          </Button>
        </ActionBar>
      </form>
    </Modal>
  );
}

// Vue Planning des rendez-vous
function PlanningView({ candidates, onEditSlot }) {
  const { token } = useAuthStore();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [interviewSlots, setInterviewSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showSlotModal, setShowSlotModal] = useState(false);

  // Fetch interview slots from API
  const fetchInterviewSlots = async () => {
    try {
      setLoadingSlots(true);
      const response = await fetch(apiUrl('api/interview-slots'), {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setInterviewSlots(data.slots);
      }
    } catch (error) {
      console.error('Error fetching interview slots:', error);
    } finally {
      setLoadingSlots(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchInterviewSlots();
    }
  }, [token]);

  // Get slots for selected week
  const getWeekSlots = () => {
    const currentDate = new Date(selectedDate);
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    return interviewSlots.filter(slot => {
      const slotDate = new Date(slot.date);
      return slotDate >= startOfWeek && slotDate <= endOfWeek;
    }).sort((a, b) => {
      const dateCompare = new Date(a.date) - new Date(b.date);
      if (dateCompare !== 0) return dateCompare;
      return a.startTime.localeCompare(b.startTime);
    });
  };

  const weekSlots = getWeekSlots();

  // Get dates for current week
  const getWeekDates = () => {
    const currentDate = new Date(selectedDate);
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());

    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const weekDates = getWeekDates();

  const getStatusColor = (status) => {
    const colors = {
      scheduled: 'bg-blue-100 text-blue-700 border-blue-300',
      confirmed: 'bg-green-100 text-green-700 border-green-300',
      attended: 'bg-emerald-100 text-emerald-700 border-emerald-300',
      no_show: 'bg-red-100 text-red-700 border-red-300',
      cancelled: 'bg-gray-100 text-gray-700 border-gray-300',
      rescheduled: 'bg-amber-100 text-amber-700 border-amber-300',
      available: 'bg-indigo-50 text-indigo-600 border-indigo-200',
    };
    return colors[status] || 'bg-gray-100 text-gray-700 border-gray-300';
  };

  const getStatusLabel = (status) => {
    const labels = {
      scheduled: 'Programmé',
      confirmed: 'Confirmé',
      attended: 'Effectué',
      no_show: 'Absent',
      cancelled: 'Annulé',
      rescheduled: 'Reporté',
      available: 'Disponible',
    };
    return labels[status] || status;
  };

  const previousWeek = () => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() - 7);
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  const nextWeek = () => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + 7);
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  const today = () => {
    setSelectedDate(new Date().toISOString().split('T')[0]);
  };

  return (
    <Card bordered className="bg-white rounded-lg p-6 h-full flex flex-col">
      {/* Header avec navigation */}
      <Flex justify="between" align="center" className="mb-6">
        <Stack gap={1}>
          <Heading level={2}>Planning des creneaux d'entretien</Heading>
          <Text variant="body" muted>
            {weekSlots.length} creneaux cette semaine
          </Text>
        </Stack>
        <Inline gap={3}>
          <Button variant="secondary" size="sm" onClick={today}>
            Aujourd'hui
          </Button>
          <Inline gap={0} className="border border-gray-200 rounded-lg overflow-hidden">
            <IconButton
              icon={ChevronLeft}
              variant="ghost"
              onClick={previousWeek}
              title="Semaine précédente"
            />
            <Text variant="value" className="px-4 py-2 border-x border-gray-200 min-w-[200px] text-center">
              {weekDates[0].toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} - {weekDates[6].toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
            </Text>
            <IconButton
              icon={ChevronRight}
              variant="ghost"
              onClick={nextWeek}
              title="Semaine suivante"
            />
          </Inline>
        </Inline>
      </Flex>

      {/* Grille de la semaine */}
      <div className="flex-1 overflow-auto">
        <Grid columns={7} gap={3}>
          {weekDates.map((date, index) => {
            const dateStr = date.toISOString().split('T')[0];
            const daySlots = weekSlots.filter(slot => new Date(slot.date).toISOString().split('T')[0] === dateStr);
            const isToday = dateStr === new Date().toISOString().split('T')[0];

            return (
              <Card
                key={index}
                className={`p-3 min-h-[200px] ${
                  isToday ? 'border-indigo-500 bg-indigo-50/30' : ''
                }`}
              >
                <Center className="mb-3 pb-2 border-b border-gray-200">
                  <Stack gap={0}>
                    <Caption className="uppercase">
                      {date.toLocaleDateString('fr-FR', { weekday: 'short' })}
                    </Caption>
                    <Strong className={isToday ? 'text-indigo-600 text-lg' : 'text-lg'}>
                      {date.getDate()}
                    </Strong>
                  </Stack>
                </Center>

                <Stack gap={2}>
                  {daySlots.map((slot) => {
                    const candidate = candidates.find(c => (c._id || c.id) === slot.candidateId);
                    const slotStatus = slot.status === 'booked' ? 'confirmed' : slot.status === 'completed' ? 'attended' : 'available';
                    return (
                      <Card
                        key={slot._id}
                        hover
                        onClick={() => {
                          setSelectedSlot(slot);
                          setShowSlotModal(true);
                        }}
                        className={`p-2 text-xs cursor-pointer ${getStatusColor(slotStatus)}`}
                      >
                        <Strong className="mb-1">{slot.startTime} - {slot.endTime}</Strong>
                        <Text variant="small" className="font-medium truncate">{slot.candidateName || 'Disponible'}</Text>
                        <Caption className="truncate">{slot.location}</Caption>
                        {slot.interviewNotes?.decision && (
                          <Caption className="mt-1">
                            {slot.interviewNotes.decision === 'accepted' && '✅ Accepté'}
                            {slot.interviewNotes.decision === 'rejected' && '❌ Refusé'}
                            {slot.interviewNotes.decision === 'pending' && '⏳ En attente'}
                          </Caption>
                        )}
                      </Card>
                    );
                  })}
                </Stack>
              </Card>
            );
          })}
        </Grid>
      </div>

      {/* Liste des creneaux a venir */}
      <Stack gap={3} className="mt-6 pt-6 border-t">
        <Strong>Creneaux reserves a venir (prochains 7 jours)</Strong>
        <Grid columns={3} gap={3}>
          {weekSlots
            .filter(slot => new Date(slot.date) >= new Date() && slot.status === 'booked')
            .slice(0, 6)
            .map((slot) => {
              const candidate = candidates.find(c => (c._id || c.id) === slot.candidateId);
              return (
                <Card
                  key={slot._id}
                  hover
                  onClick={() => {
                    setSelectedSlot(slot);
                    setShowSlotModal(true);
                  }}
                  className="p-3 rounded-lg border border-green-200 bg-green-50 cursor-pointer"
                >
                  <Flex justify="between" align="center" className="mb-2">
                    <Small className="font-semibold text-green-700">
                      {new Date(slot.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                    </Small>
                    <Caption className="text-green-600">{slot.startTime}</Caption>
                  </Flex>
                  <Text variant="value" className="text-green-900 truncate">{slot.candidateName || 'Sans nom'}</Text>
                  <Caption className="text-green-600 mt-1 truncate">{slot.location}</Caption>
                </Card>
              );
            })}
        </Grid>
        {weekSlots.filter(slot => new Date(slot.date) >= new Date() && slot.status === 'booked').length === 0 && (
          <Text variant="body" muted className="text-center py-4">Aucun creneau reserve</Text>
        )}
      </Stack>

      {/* Modal Détails du créneau */}
      {showSlotModal && selectedSlot && (
        <InterviewSlotModal
          slot={selectedSlot}
          onClose={() => {
            setShowSlotModal(false);
            setSelectedSlot(null);
          }}
          onUpdate={() => {
            fetchInterviewSlots();
            setShowSlotModal(false);
            setSelectedSlot(null);
          }}
          token={token}
        />
      )}
    </Card>
  );
}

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
    const { useIntegrationsStore } = await import('../store/integrationsStore');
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
      const { fetchCandidatesFromAirtable } = await import('../services/integrations');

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
      const { configureIntegrations } = await import('../services/integrations');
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

function ProcessTemplatesListModal({ onClose }) {
  const { admissionProcesses, addAdmissionProcess, updateAdmissionProcess, deleteAdmissionProcess } = useAdmissionsStore();
  const { promotions } = useAppStore();
  const [showEditor, setShowEditor] = useState(false);
  const [editingProcess, setEditingProcess] = useState(null);

  const handleCreate = () => {
    setEditingProcess(null);
    setShowEditor(true);
  };

  const handleEdit = (process) => {
    setEditingProcess(process);
    setShowEditor(true);
  };

  const handleSave = (processData) => {
    // Convertir 'steps' en 'stages' pour correspondre au format du store
    const dataToSave = {
      ...processData,
      stages: processData.steps || processData.stages,
    };
    delete dataToSave.steps; // Supprimer l'ancienne propriété

    if (editingProcess) {
      updateAdmissionProcess(editingProcess.id, dataToSave);
    } else {
      addAdmissionProcess(dataToSave);
    }
    setShowEditor(false);
    setEditingProcess(null);
  };

  const handleDelete = (processId) => {
    if (confirm('Voulez-vous vraiment supprimer ce template ?')) {
      deleteAdmissionProcess(processId);
    }
  };

  if (showEditor) {
    return <ProcessTemplateModal onClose={() => setShowEditor(false)} onSave={handleSave} process={editingProcess} />;
  }

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="xl"
      title={
        <Flex gap={3} align="center">
          <Avatar icon={Settings} className="bg-primary-100 text-primary-600" />
          <Stack gap={0}>
            <span>Templates de processus d'admission</span>
            <Small muted>Gerez les differents workflows d'admission</Small>
          </Stack>
        </Flex>
      }
    >
      <Stack gap={4} className="flex-1 overflow-y-auto">
        <Flex justify="end">
          <Button variant="ghost" icon={Plus} onClick={handleCreate}>
            Nouveau template
          </Button>
        </Flex>

        {admissionProcesses.length === 0 ? (
          <EmptyState
            icon={Settings}
            title="Aucun template de processus"
            description="Créez votre premier template pour commencer"
            action={
              <Button variant="primary" onClick={handleCreate}>
                Créer votre premier template
              </Button>
            }
          />
        ) : (
          <Stack gap={3}>
            {admissionProcesses.map(process => {
              const promo = promotions.find(p => p.id === process.promotionId);

              return (
                <Card key={process.id} bordered hover className="p-4">
                  <Flex justify="between" align="start">
                    <Stack gap={2} className="flex-1">
                      <Inline gap={2}>
                        <Strong>{process.name}</Strong>
                        {process.isDefault && (
                          <Badge variant="success">Par défaut</Badge>
                        )}
                        {promo && (
                          <Badge variant="primary">{promo.name}</Badge>
                        )}
                      </Inline>
                      {process.description && (
                        <Text variant="body" muted>{process.description}</Text>
                      )}
                      <Inline gap={1} wrap>
                        {process.stages?.map((stage, idx) => (
                          <Badge key={stage.id} variant="default">
                            {idx + 1}. {stage.label}
                          </Badge>
                        ))}
                      </Inline>
                    </Stack>
                    <Inline gap={2} className="ml-4">
                      <IconButton
                        icon={Edit}
                        variant="ghost"
                        onClick={() => handleEdit(process)}
                        title="Modifier"
                      />
                      <IconButton
                        icon={Trash2}
                        variant="danger-ghost"
                        onClick={() => handleDelete(process.id)}
                        title="Supprimer"
                      />
                    </Inline>
                  </Flex>
                </Card>
              );
            })}
          </Stack>
        )}
      </Stack>
    </Modal>
  );
}

function ProcessTemplateModal({ onClose, onSave, process }) {
  const { promotions } = useAppStore();
  const isEditing = !!process;

  const [formData, setFormData] = useState({
    name: process?.name || '',
    description: process?.description || '',
    promotionId: process?.promotionId || '',
    cursusId: process?.cursusId || '',
    isDefault: process?.isDefault || false,
    steps: process?.stages || process?.steps || [
      { id: Date.now(), label: 'Lead', type: 'status', required: true, order: 0, automations: [] },
    ],
  });

  const [draggedStepIndex, setDraggedStepIndex] = useState(null);
  const [editingAutomationStepId, setEditingAutomationStepId] = useState(null);
  const [showAutomationModal, setShowAutomationModal] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const stepTypes = [
    { id: 'status', label: 'Changement de statut', icon: '📊' },
    { id: 'test_technical', label: 'Test technique', icon: '💻', platforms: ['coderbyte', 'hackerrank', 'custom'] },
    { id: 'test_english', label: 'Test anglais', icon: '🇬🇧', platforms: ['moodle', 'ef_set', 'custom'] },
    { id: 'test_logic', label: 'Test logique', icon: '🧠', platforms: ['moodle', 'testgorilla', 'custom'] },
    { id: 'test_personality', label: 'Test de personnalité', icon: '🎭', platforms: ['testgorilla', 'custom'] },
    { id: 'interview', label: 'Entretien', icon: '🎤', types: ['phone', 'video', 'in_person'] },
    { id: 'document', label: 'Envoi document', icon: '📄' },
    { id: 'contract', label: 'Contrat', icon: '📝', platforms: ['docuseal'] },
    { id: 'payment', label: 'Paiement', icon: '💳' },
    { id: 'custom', label: 'Étape personnalisée', icon: '⚙️' },
  ];

  const addStep = () => {
    const newStep = {
      id: Date.now(),
      label: '',
      type: 'status',
      required: true,
      order: formData.steps.length,
      platform: null,
      config: {},
      automations: [],
    };
    setFormData(prev => ({
      ...prev,
      steps: [...prev.steps, newStep]
    }));
  };

  const removeStep = (stepId) => {
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.filter(s => s.id !== stepId).map((s, idx) => ({ ...s, order: idx }))
    }));
  };

  const updateStep = (stepId, field, value) => {
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.map(s =>
        s.id === stepId ? { ...s, [field]: value } : s
      )
    }));
  };

  // Drag and drop handlers
  const handleStepDragStart = (e, index) => {
    setDraggedStepIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleStepDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    if (draggedStepIndex !== null && draggedStepIndex !== index) {
      e.currentTarget.classList.add('border-indigo-500', 'bg-indigo-50');
    }
  };

  const handleStepDragLeave = (e) => {
    e.currentTarget.classList.remove('border-indigo-500', 'bg-indigo-50');
  };

  const handleStepDrop = (e, dropIndex) => {
    e.preventDefault();
    e.currentTarget.classList.remove('border-indigo-500', 'bg-indigo-50');

    if (draggedStepIndex === null || draggedStepIndex === dropIndex) {
      return;
    }

    const newSteps = [...formData.steps];
    const draggedStep = newSteps[draggedStepIndex];

    // Remove from old position
    newSteps.splice(draggedStepIndex, 1);
    // Insert at new position
    newSteps.splice(dropIndex, 0, draggedStep);

    // Update order for all steps
    newSteps.forEach((step, idx) => {
      step.order = idx;
    });

    setFormData(prev => ({ ...prev, steps: newSteps }));
  };

  const handleStepDragEnd = () => {
    setDraggedStepIndex(null);
  };

  // Automation handlers
  const openAutomationModal = (stepId) => {
    setEditingAutomationStepId(stepId);
    setShowAutomationModal(true);
  };

  const addAutomationToStep = (stepId, automation) => {
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.map(s =>
        s.id === stepId
          ? { ...s, automations: [...(s.automations || []), automation] }
          : s
      )
    }));
  };

  const removeAutomationFromStep = (stepId, automationIndex) => {
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.map(s =>
        s.id === stepId
          ? { ...s, automations: s.automations.filter((_, idx) => idx !== automationIndex) }
          : s
      )
    }));
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="xl"
      title={
        <Flex gap={3} align="center">
          <Avatar icon={Settings} className="bg-primary-100 text-primary-600" />
          <Stack gap={0}>
            <span>{isEditing ? 'Modifier le template' : 'Nouveau template de processus'}</span>
            <Small muted>Definissez les etapes du parcours d'admission</Small>
          </Stack>
        </Flex>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={6}>
          {/* Informations générales */}
          <Stack gap={4}>
            <Inline gap={2}>
              <FileText className="w-5 h-5" />
              <Strong>Informations generales</Strong>
            </Inline>

            <Grid columns={2} gap={4}>
              <Stack gap={1}>
                <Label>Nom du template *</Label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Ex: Processus Tek1 Standard"
                />
              </Stack>
              <Stack gap={1}>
                <Label>Promotion cible</Label>
                <select
                  value={formData.promotionId}
                  onChange={(e) => setFormData({...formData, promotionId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">Aucune (template général)</option>
                  {promotions.map(promo => (
                    <option key={promo.id} value={promo.id}>
                      {promo.name} - {promo.program} ({promo.year})
                    </option>
                  ))}
                </select>
              </Stack>
            </Grid>

            <Stack gap={1}>
              <Label>Description</Label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows={2}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Décrivez ce processus d'admission..."
              />
            </Stack>

            <Inline gap={2}>
              <input
                type="checkbox"
                id="isDefault"
                checked={formData.isDefault}
                onChange={(e) => setFormData({...formData, isDefault: e.target.checked})}
                className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
              />
              <Text variant="body" as="label" htmlFor="isDefault">
                Definir comme template par defaut
              </Text>
            </Inline>
          </Stack>

          {/* Étapes du processus */}
          <Stack gap={4}>
            <Flex justify="between" align="center">
              <Inline gap={2}>
                <TrendingUp className="w-5 h-5" />
                <Strong>Etapes du processus</Strong>
              </Inline>
              <Button
                type="button"
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={addStep}
              >
                Ajouter une étape
              </Button>
            </Flex>

            <Stack gap={3}>
              {formData.steps.map((step, index) => {
                const stepTypeInfo = stepTypes.find(t => t.id === step.type);

                return (
                  <Card
                    key={step.id}
                    draggable
                    onDragStart={(e) => handleStepDragStart(e, index)}
                    onDragOver={(e) => handleStepDragOver(e, index)}
                    onDragLeave={handleStepDragLeave}
                    onDrop={(e) => handleStepDrop(e, index)}
                    onDragEnd={handleStepDragEnd}
                    className={`p-4 bg-gray-50 cursor-move ${
                      draggedStepIndex === index ? 'opacity-50 scale-95' : ''
                    }`}
                  >
                    <Flex gap={3} align="start">
                      {/* Drag Handle */}
                      <Center className="w-8 flex-shrink-0 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing pt-8">
                        <GripVertical size={20} />
                      </Center>

                      {/* Numéro d'ordre */}
                      <Center className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm flex-shrink-0 mt-7">
                        {index + 1}
                      </Center>

                      {/* Contenu de l'étape */}
                      <Stack gap={3} className="flex-1">
                        <Grid columns={3} gap={3}>
                          <Stack gap={1}>
                            <Small className="font-medium">Nom de l'etape</Small>
                            <input
                              type="text"
                              value={step.label}
                              onChange={(e) => updateStep(step.id, 'label', e.target.value)}
                              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                              placeholder="Ex: Entretien RH"
                            />
                          </Stack>
                          <Stack gap={1}>
                            <Small className="font-medium">Type d'etape</Small>
                            <select
                              value={step.type}
                              onChange={(e) => updateStep(step.id, 'type', e.target.value)}
                              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            >
                              {stepTypes.map(type => (
                                <option key={type.id} value={type.id}>
                                  {type.icon} {type.label}
                                </option>
                              ))}
                            </select>
                          </Stack>
                          <Stack gap={1}>
                            <Small className="font-medium">Obligatoire</Small>
                            <select
                              value={step.required ? 'yes' : 'no'}
                              onChange={(e) => updateStep(step.id, 'required', e.target.value === 'yes')}
                              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            >
                              <option value="yes">Oui</option>
                              <option value="no">Non</option>
                            </select>
                          </Stack>
                        </Grid>

                        {/* Configuration spécifique selon le type */}
                        {stepTypeInfo?.platforms && (
                          <Stack gap={1}>
                            <Small className="font-medium">Plateforme</Small>
                            <select
                              value={step.platform || ''}
                              onChange={(e) => updateStep(step.id, 'platform', e.target.value)}
                              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            >
                              <option value="">Sélectionner...</option>
                              {stepTypeInfo.platforms.map(platform => (
                                <option key={platform} value={platform}>
                                  {platform.charAt(0).toUpperCase() + platform.slice(1)}
                                </option>
                              ))}
                            </select>
                          </Stack>
                        )}

                        {step.type === 'interview' && stepTypeInfo?.types && (
                          <Stack gap={1}>
                            <Small className="font-medium">Type d'entretien</Small>
                            <select
                              value={step.interviewType || ''}
                              onChange={(e) => updateStep(step.id, 'interviewType', e.target.value)}
                              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            >
                              <option value="">Sélectionner...</option>
                              {stepTypeInfo.types.map(type => (
                                <option key={type} value={type}>
                                  {type === 'phone' ? 'Téléphone' : type === 'video' ? 'Visio' : 'En personne'}
                                </option>
                              ))}
                            </select>
                          </Stack>
                        )}

                        {/* NOUVELLE FONCTIONNALITÉ: Deadline configurable par étape */}
                        <Grid columns={3} gap={3}>
                          <Stack gap={1}>
                            <Small className="font-medium">
                              <Clock className="w-3 h-3 inline mr-1" />
                              Deadline
                            </Small>
                            <input
                              type="number"
                              min="0"
                              value={step.deadline?.value || ''}
                              onChange={(e) => updateStep(step.id, 'deadline', {
                                ...(step.deadline || {}),
                                value: parseInt(e.target.value) || 0
                              })}
                              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                              placeholder="Ex: 48"
                            />
                          </Stack>
                          <Stack gap={1}>
                            <Small className="font-medium">Unite</Small>
                            <select
                              value={step.deadline?.unit || 'hours'}
                              onChange={(e) => updateStep(step.id, 'deadline', {
                                ...(step.deadline || {}),
                                unit: e.target.value
                              })}
                              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            >
                              <option value="hours">Heures</option>
                              <option value="days">Jours</option>
                              <option value="weeks">Semaines</option>
                            </select>
                          </Stack>
                          <Stack gap={1}>
                            <Small className="font-medium">Type</Small>
                            <select
                              value={step.deadline?.type || 'soft'}
                              onChange={(e) => updateStep(step.id, 'deadline', {
                                ...(step.deadline || {}),
                                type: e.target.value
                              })}
                              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                              title={step.deadline?.type === 'hard' ? 'Bloquant: empêche le passage à l\'étape suivante' : 'Non bloquant: simple alerte'}
                            >
                              <option value="soft">Soft (alerte)</option>
                              <option value="hard">Hard (bloquant)</option>
                            </select>
                          </Stack>
                        </Grid>

                        {/* Automatisations */}
                        <Stack gap={2} className="mt-3 pt-3 border-t border-gray-200">
                          <Flex justify="between" align="center">
                            <Inline gap={1}>
                              <Zap className="w-3.5 h-3.5 text-amber-500" />
                              <Small className="font-medium">Actions automatiques</Small>
                            </Inline>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              icon={Plus}
                              onClick={() => openAutomationModal(step.id)}
                              className="text-xs bg-amber-50 text-amber-700 hover:bg-amber-100"
                            >
                              Ajouter
                            </Button>
                          </Flex>

                          {step.automations && step.automations.length > 0 ? (
                            <Stack gap={1}>
                              {step.automations.map((automation, autoIdx) => {
                                const actionType = ACTION_TYPES[automation.type];
                                return (
                                  <Card key={autoIdx} className="px-2 py-1.5 bg-white text-xs">
                                    <Flex justify="between" gap={2} align="center">
                                      <Inline gap={1} className="flex-1 min-w-0">
                                        <span className="text-sm">{actionType?.icon || '⚡'}</span>
                                        <Strong className="truncate">{actionType?.label || automation.type}</Strong>
                                        {automation.delay > 0 && (
                                          <Caption>({automation.delay}min)</Caption>
                                        )}
                                      </Inline>
                                      <IconButton
                                        icon={X}
                                        variant="danger-ghost"
                                        size="sm"
                                        onClick={() => removeAutomationFromStep(step.id, autoIdx)}
                                        title="Supprimer"
                                      />
                                    </Flex>
                                  </Card>
                                );
                              })}
                            </Stack>
                          ) : (
                            <Caption className="italic">Aucune action automatique</Caption>
                          )}
                        </Stack>
                      </Stack>

                      {/* Supprimer */}
                      <IconButton
                        icon={Trash2}
                        variant="danger-ghost"
                        onClick={() => removeStep(step.id)}
                        title="Supprimer cette étape"
                        className="mt-6"
                      />
                    </Flex>
                  </Card>
                );
              })}

              {formData.steps.length === 0 && (
                <EmptyState
                  icon={Settings}
                  title="Aucune étape définie"
                  action={
                    <Button type="button" variant="ghost" onClick={addStep}>
                      Ajouter votre première étape
                    </Button>
                  }
                />
              )}
            </Stack>
          </Stack>

          <ActionBar className="pt-4">
            <Button type="submit" variant="primary-solid" className="flex-1">
              {isEditing ? 'Mettre à jour le template' : 'Créer le template'}
            </Button>
            <Button type="button" variant="secondary" onClick={onClose}>
              Annuler
            </Button>
          </ActionBar>
        </Stack>
      </form>

      {/* Automation Modal */}
      {showAutomationModal && editingAutomationStepId && (
        <AutomationConfigModal
          onClose={() => {
            setShowAutomationModal(false);
            setEditingAutomationStepId(null);
          }}
          onSave={(automation) => {
            addAutomationToStep(editingAutomationStepId, automation);
            setShowAutomationModal(false);
            setEditingAutomationStepId(null);
          }}
        />
      )}
    </Modal>
  );
}

// Modal pour configurer une automatisation
function AutomationConfigModal({ onClose, onSave }) {
  const [selectedActionType, setSelectedActionType] = useState('');
  const [delay, setDelay] = useState(0);
  const [config, setConfig] = useState({});

  const actionType = selectedActionType ? ACTION_TYPES[selectedActionType] : null;

  const handleSave = () => {
    if (!selectedActionType) return;

    const automation = {
      id: `auto_${Date.now()}`,
      type: selectedActionType,
      delay: parseInt(delay) || 0,
      config: config,
      enabled: true,
    };

    onSave(automation);
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="lg"
      className="z-[60]"
      title={
        <Flex gap={3} align="center">
          <Avatar icon={Zap} className="bg-amber-100 text-amber-600" />
          <Stack gap={0}>
            <span>Nouvelle automatisation</span>
            <Small muted>Configurer une action automatique</Small>
          </Stack>
        </Flex>
      }
    >
      <Stack gap={5}>
        {/* Type d'action */}
        <Stack gap={2}>
          <Label>Type d'action *</Label>
          <Grid columns={2} gap={2}>
            {Object.values(ACTION_TYPES).map((action) => (
              <Card
                key={action.id}
                hover
                onClick={() => {
                  setSelectedActionType(action.id);
                  setConfig({});
                }}
                className={`p-3 cursor-pointer ${
                  selectedActionType === action.id
                    ? 'border-amber-500 bg-amber-50'
                    : ''
                }`}
              >
                <Flex gap={2} align="center">
                  <span className="text-xl">{action.icon}</span>
                  <Stack gap={0} className="flex-1 min-w-0">
                    <Strong className="truncate">{action.label}</Strong>
                    <Small muted className="truncate">{action.description}</Small>
                  </Stack>
                </Flex>
              </Card>
            ))}
          </Grid>
        </Stack>

          {/* Configuration spécifique */}
          {actionType && (
            <>
              <Stack gap={3} className="pt-4 border-t border-gray-200">
                <Strong>Configuration</Strong>
                <Stack gap={3}>
                  {/* Recipients (pour email, WhatsApp, SMS) */}
                  {(actionType.fields?.includes('recipients')) && (
                    <Stack gap={1}>
                      <Small className="font-medium">Destinataires *</Small>
                      <select
                        value={config.recipients || ''}
                        onChange={(e) => setConfig({...config, recipients: e.target.value})}
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      >
                        <option value="">Sélectionner...</option>
                        <option value="candidate">Candidat</option>
                        <option value="parents">Parents</option>
                        <option value="team">Équipe admission</option>
                        <option value="custom">Email personnalisé</option>
                      </select>
                    </Stack>
                  )}

                  {/* Template ID */}
                  {(actionType.fields?.includes('templateId')) && (
                    <Stack gap={1}>
                      <Small className="font-medium">Template *</Small>
                      <input
                        type="text"
                        value={config.templateId || ''}
                        onChange={(e) => setConfig({...config, templateId: e.target.value})}
                        placeholder="ID du template"
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      />
                    </Stack>
                  )}

                  {/* Subject (pour email) */}
                  {(actionType.fields?.includes('subject')) && (
                    <Stack gap={1}>
                      <Small className="font-medium">Sujet</Small>
                      <input
                        type="text"
                        value={config.subject || ''}
                        onChange={(e) => setConfig({...config, subject: e.target.value})}
                        placeholder="Sujet de l'email"
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      />
                      <Caption>
                        Variables disponibles: {Object.values(CONTEXT_VARIABLES).slice(0, 4).map(v => v.key).join(', ')}
                      </Caption>
                    </Stack>
                  )}

                  {/* Platform (pour documents) */}
                  {(actionType.platforms) && (
                    <Stack gap={1}>
                      <Small className="font-medium">Plateforme *</Small>
                      <select
                        value={config.platform || ''}
                        onChange={(e) => setConfig({...config, platform: e.target.value})}
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      >
                        <option value="">Sélectionner...</option>
                        {actionType.platforms.map(platform => (
                          <option key={platform} value={platform}>
                            {platform.charAt(0).toUpperCase() + platform.slice(1)}
                          </option>
                        ))}
                      </select>
                    </Stack>
                  )}

                  {/* Assignee (pour tâches) */}
                  {(actionType.fields?.includes('assignee')) && (
                    <Stack gap={1}>
                      <Small className="font-medium">Assigne a *</Small>
                      <input
                        type="text"
                        value={config.assignee || ''}
                        onChange={(e) => setConfig({...config, assignee: e.target.value})}
                        placeholder="Email du membre de l'équipe"
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      />
                    </Stack>
                  )}

                  {/* Title (pour tâches) */}
                  {(actionType.fields?.includes('title')) && (
                    <Stack gap={1}>
                      <Small className="font-medium">Titre *</Small>
                      <input
                        type="text"
                        value={config.title || ''}
                        onChange={(e) => setConfig({...config, title: e.target.value})}
                        placeholder="Titre de la tâche"
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      />
                    </Stack>
                  )}

                  {/* New Status (pour update_status) */}
                  {(actionType.fields?.includes('newStatus')) && (
                    <Stack gap={1}>
                      <Small className="font-medium">Nouveau statut *</Small>
                      <input
                        type="text"
                        value={config.newStatus || ''}
                        onChange={(e) => setConfig({...config, newStatus: e.target.value})}
                        placeholder="Statut cible"
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      />
                    </Stack>
                  )}
                </Stack>
              </Stack>

              {/* Délai */}
              <Stack gap={2}>
                <Label>Delai d'execution</Label>
                <Inline gap={3} align="center">
                  <input
                    type="number"
                    min="0"
                    value={delay}
                    onChange={(e) => setDelay(e.target.value)}
                    className="w-32 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                  />
                  <Text variant="body" muted>minutes après le déclenchement</Text>
                </Inline>
                <Caption>Laisser à 0 pour exécuter immédiatement</Caption>
              </Stack>
            </>
          )}
        </Stack>

        <ActionBar className="border-t border-gray-100 pt-4">
          <Button
            onClick={handleSave}
            disabled={!selectedActionType}
            variant="primary-solid"
            className="flex-1"
          >
            Ajouter l'automatisation
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
        </ActionBar>
    </Modal>
  );
}

function CampaignModal({ onClose, onSave }) {
  const { promotions } = useAppStore();
  const { admissionProcesses } = useAdmissionsStore();
  const [formData, setFormData] = useState({
    name: '',
    promotionId: '',
    processTemplateId: '',
    startDate: '',
    endDate: '',
    goals: [
      { id: 1, name: 'Total de candidats', type: 'number', target: 100, metric: 'totalCandidates' },
      { id: 2, name: '% Femmes', type: 'percentage', target: 30, metric: 'femalePercentage' },
      { id: 3, name: '% Moins de 25 ans', type: 'percentage', target: 70, metric: 'under25Percentage' },
      { id: 4, name: 'Candidats acceptés', type: 'number', target: 30, metric: 'acceptedCandidates' },
    ],
    channels: [],
    budget: 0,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      status: 'active',
    });
  };

  const toggleChannel = (channel) => {
    setFormData(prev => ({
      ...prev,
      channels: prev.channels.includes(channel)
        ? prev.channels.filter(c => c !== channel)
        : [...prev.channels, channel]
    }));
  };

  const addGoal = () => {
    const newGoal = {
      id: Date.now(),
      name: '',
      type: 'number',
      target: 0,
      metric: 'custom',
    };
    setFormData(prev => ({
      ...prev,
      goals: [...prev.goals, newGoal]
    }));
  };

  const removeGoal = (goalId) => {
    setFormData(prev => ({
      ...prev,
      goals: prev.goals.filter(g => g.id !== goalId)
    }));
  };

  const updateGoal = (goalId, field, value) => {
    setFormData(prev => ({
      ...prev,
      goals: prev.goals.map(g =>
        g.id === goalId ? { ...g, [field]: value } : g
      )
    }));
  };

  const channels = [
    { id: 'linkedin', label: 'LinkedIn', icon: '💼' },
    { id: 'facebook', label: 'Facebook', icon: '👥' },
    { id: 'instagram', label: 'Instagram', icon: '📸' },
    { id: 'website', label: 'Site web', icon: '🌐' },
    { id: 'events', label: 'Événements', icon: '🎪' },
    { id: 'referral', label: 'Parrainage', icon: '🤝' },
  ];

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="lg"
      title={
        <Flex gap={3} align="center">
          <Avatar icon={Megaphone} className="bg-primary-100 text-primary-600" />
          <Stack gap={0}>
            <span>Nouvelle campagne d'admission</span>
            <Small muted>Definissez les objectifs et canaux de communication</Small>
          </Stack>
        </Flex>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={6}>
          {/* Informations générales */}
          <Stack gap={4}>
            <Inline gap={2}>
              <Target className="w-5 h-5" />
              <Strong>Informations generales</Strong>
            </Inline>

            <Stack gap={1}>
              <Label>Nom de la campagne *</Label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Ex: Rentrée Septembre 2025"
              />
            </Stack>

            <Grid columns={2} gap={4}>
              <Stack gap={1}>
                <Label>Promotion cible *</Label>
                <select
                  required
                  value={formData.promotionId}
                  onChange={(e) => setFormData({...formData, promotionId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">Sélectionner une promotion</option>
                  {promotions.map(promo => (
                    <option key={promo.id} value={promo.id}>
                      {promo.name} - {promo.program} ({promo.year})
                    </option>
                  ))}
                </select>
              </Stack>

              <Stack gap={1}>
                <Label>Template de processus</Label>
                <select
                  value={formData.processTemplateId}
                  onChange={(e) => setFormData({...formData, processTemplateId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">Par défaut</option>
                  {admissionProcesses.map(process => (
                    <option key={process.id} value={process.id}>
                      {process.name}
                    </option>
                  ))}
                </select>
              </Stack>
            </Grid>

            <Grid columns={2} gap={4}>
              <Stack gap={1}>
                <Label>Date de debut</Label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </Stack>
              <Stack gap={1}>
                <Label>Date de fin</Label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </Stack>
            </Grid>

            <Stack gap={1}>
              <Label>Budget (FCFA)</Label>
              <input
                type="number"
                value={formData.budget}
                onChange={(e) => setFormData({...formData, budget: parseInt(e.target.value) || 0})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="0"
              />
            </Stack>
          </Stack>

          {/* Objectifs */}
          <Stack gap={4}>
            <Flex justify="between" align="center">
              <Inline gap={2}>
                <TrendingUp className="w-5 h-5" />
                <Strong>Objectifs de la campagne</Strong>
              </Inline>
              <Button
                type="button"
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={addGoal}
              >
                Ajouter un objectif
              </Button>
            </Flex>

            <Stack gap={3}>
              {formData.goals.map((goal, index) => (
                <Card key={goal.id} className="p-3 bg-gray-50">
                  <Flex gap={3} align="start">
                    <Grid columns={3} gap={3} className="flex-1">
                      <Stack gap={1}>
                        <Small className="font-medium">Nom de l'objectif</Small>
                        <input
                          type="text"
                          value={goal.name}
                          onChange={(e) => updateGoal(goal.id, 'name', e.target.value)}
                          className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          placeholder="Ex: Total candidats"
                        />
                      </Stack>
                      <Stack gap={1}>
                        <Small className="font-medium">Type</Small>
                        <select
                          value={goal.type}
                          onChange={(e) => updateGoal(goal.id, 'type', e.target.value)}
                          className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        >
                          <option value="number">Nombre</option>
                          <option value="percentage">Pourcentage</option>
                        </select>
                      </Stack>
                      <Stack gap={1}>
                        <Small className="font-medium">
                          Cible {goal.type === 'percentage' && '(%)'}
                        </Small>
                        <input
                          type="number"
                          value={goal.target}
                          onChange={(e) => updateGoal(goal.id, 'target', parseInt(e.target.value) || 0)}
                          min="0"
                          max={goal.type === 'percentage' ? 100 : undefined}
                          className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        />
                      </Stack>
                    </Grid>
                    <IconButton
                      icon={X}
                      variant="danger-ghost"
                      size="sm"
                      onClick={() => removeGoal(goal.id)}
                      title="Supprimer cet objectif"
                      className="mt-6"
                    />
                  </Flex>
                </Card>
              ))}

              {formData.goals.length === 0 && (
                <EmptyState
                  icon={Target}
                  title="Aucun objectif défini"
                  action={
                    <Button type="button" variant="ghost" onClick={addGoal}>
                      Ajouter votre premier objectif
                    </Button>
                  }
                />
              )}
            </Stack>
          </Stack>

          {/* Canaux de communication */}
          <Stack gap={4}>
            <Inline gap={2}>
              <Megaphone className="w-5 h-5" />
              <Strong>Canaux de communication</Strong>
            </Inline>

            <Grid columns={3} gap={3}>
              {channels.map(channel => (
                <Card
                  key={channel.id}
                  hover
                  onClick={() => toggleChannel(channel.id)}
                  className={`p-3 cursor-pointer text-center ${
                    formData.channels.includes(channel.id)
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : ''
                  }`}
                >
                  <Text variant="stat" className="mb-1">{channel.icon}</Text>
                  <Strong>{channel.label}</Strong>
                </Card>
              ))}
            </Grid>
          </Stack>

          <ActionBar className="pt-4">
            <Button type="submit" variant="primary-solid" className="flex-1">
              Créer la campagne
            </Button>
            <Button type="button" variant="secondary" onClick={onClose}>
              Annuler
            </Button>
          </ActionBar>
        </Stack>
      </form>
    </Modal>
  );
}

// NOUVEAU COMPOSANT: Analytics Dashboard Modal
function AnalyticsDashboardModal({ onClose, getConversionRateByStage, getAverageTimePerStage, getStatsBySource, getPredictedAcceptances, candidates }) {
  const conversionByStage = getConversionRateByStage();
  const averageTime = getAverageTimePerStage();
  const statsBySource = getStatsBySource();

  // Prédictions pour dans 30 jours
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 30);
  const predictions = getPredictedAcceptances(futureDate.toISOString());

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="xl"
      title={
        <Flex gap={3} align="center">
          <Avatar icon={BarChart2} className="bg-primary-100 text-primary-600" />
          <Stack gap={0}>
            <span>Analytics Dashboard</span>
            <Small muted>Statistiques avancees et predictions</Small>
          </Stack>
        </Flex>
      }
    >
      <Stack gap={6}>
        {/* Taux de conversion par étape */}
        <Stack gap={4}>
          <Inline gap={2}>
            <TrendingUp className="w-5 h-5 text-indigo-600" />
            <Strong>Taux de conversion par étape</Strong>
          </Inline>
          <Grid columns={3} gap={4}>
            {Object.entries(conversionByStage).map(([stage, stats]) => (
              <Card key={stage} className="bg-gray-50 p-4">
                <Strong className="capitalize mb-2">{stage.replace(/_/g, ' ')}</Strong>
                <Flex gap={3} align="end">
                  <Text variant="stat" className="text-indigo-600">{stats.rate}%</Text>
                  <Text variant="body" muted className="pb-1">
                    {stats.converted}/{stats.count}
                  </Text>
                </Flex>
                <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all"
                    style={{ width: `${stats.rate}%` }}
                  />
                </div>
              </Card>
            ))}
          </Grid>
        </Stack>

        {/* Temps moyen par étape */}
        <Stack gap={4}>
          <Inline gap={2}>
            <Clock className="w-5 h-5 text-purple-600" />
            <Strong>Temps moyen par étape (en jours)</Strong>
          </Inline>
          <Grid columns={4} gap={4}>
            {Object.entries(averageTime).map(([stage, days]) => (
              <Card key={stage} className="bg-purple-50 p-4 text-center">
                <Caption className="capitalize">{stage.replace(/_/g, ' ')}</Caption>
                <Text variant="stat" className="text-purple-600">{days}</Text>
                <Caption>jours</Caption>
              </Card>
            ))}
          </Grid>
        </Stack>

        {/* Stats par source */}
        <Stack gap={4}>
          <Inline gap={2}>
            <Target className="w-5 h-5 text-emerald-600" />
            <Strong>Performance par source de candidature</Strong>
          </Inline>
          <Card bordered className="overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Source</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Total</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Acceptés</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Refusés</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Taux conversion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {Object.entries(statsBySource).map(([source, stats]) => (
                  <tr key={source} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 capitalize">{source}</td>
                    <td className="px-4 py-3 text-sm text-center text-gray-700">{stats.total}</td>
                    <td className="px-4 py-3 text-sm text-center">
                      <Badge variant="success">{stats.accepted}</Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-center">
                      <Badge variant="error">{stats.rejected}</Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-center">
                      <Flex gap={2} justify="center" align="center">
                        <Strong className="text-indigo-600">{stats.conversionRate}%</Strong>
                        <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-500"
                            style={{ width: `${stats.conversionRate}%` }}
                          />
                        </div>
                      </Flex>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </Stack>

        {/* Prédictions */}
        <Stack gap={4}>
          <Inline gap={2}>
            <Zap className="w-5 h-5 text-amber-600" />
            <Strong>Prédictions (30 prochains jours)</Strong>
          </Inline>
          <Grid columns={4} gap={4}>
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 p-4">
              <Caption className="text-blue-700 font-medium">Actuellement acceptés</Caption>
              <Text variant="stat" className="text-blue-600">{predictions.currentAccepted}</Text>
            </Card>
            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 p-4">
              <Caption className="text-purple-700 font-medium">En cours de traitement</Caption>
              <Text variant="stat" className="text-purple-600">{predictions.inProgress}</Text>
            </Card>
            <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-4">
              <Caption className="text-emerald-700 font-medium">Acceptations prévues</Caption>
              <Text variant="stat" className="text-emerald-600">+{predictions.predicted}</Text>
            </Card>
            <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-4">
              <Caption className="text-indigo-700 font-medium">Total estimé</Caption>
              <Text variant="stat" className="text-indigo-600">{predictions.estimatedTotal}</Text>
            </Card>
          </Grid>
          <Card className="bg-amber-50 border-amber-200 p-4">
            <Flex gap={2}>
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <Stack gap={1}>
                <Strong className="text-amber-800">Note sur les prédictions</Strong>
                <Text variant="body" className="text-amber-800">Ces estimations sont basées sur l'historique des conversions et le temps moyen par étape. Les chiffres réels peuvent varier en fonction des actions marketing et de la qualité des leads.</Text>
              </Stack>
            </Flex>
          </Card>
        </Stack>

        <ActionBar className="border-t border-gray-100 pt-4 bg-gray-50">
          <Button onClick={onClose} variant="primary-solid" className="w-full">
            Fermer
          </Button>
        </ActionBar>
      </Stack>
    </Modal>
  );
}

// Modal de sélection de template de contrat
function ContractTemplateSelectModal({ isOpen, onClose, onSelect }) {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const response = await fetch(`${apiUrl}/api/docuseal/templates`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        });
        const data = await response.json();
        if (data.templates) {
          setTemplates(data.templates);
        }
      } catch (error) {
        console.error('Error loading templates:', error);
      } finally {
        setLoading(false);
      }
    };
    loadTemplates();
  }, []);

  const filteredTemplates = templates.filter(t =>
    t.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={
        <Flex gap={3} align="center">
          <Avatar icon={FileSignature} className="bg-teal-100 text-teal-600" />
          <Stack gap={0}>
            <span>Selectionner un template</span>
            <Small muted>Choisissez le modele de contrat a envoyer</Small>
          </Stack>
        </Flex>
      }
    >
      <Stack gap={4}>
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher un template..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
          />
        </div>

        {/* Templates List */}
        <Stack gap={2} className="overflow-y-auto max-h-[50vh]">
          {loading ? (
            <Center className="py-8">
              <LoadingSpinner size="sm" />
            </Center>
          ) : filteredTemplates.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="Aucun template trouve"
            />
          ) : (
            filteredTemplates.map((template) => (
              <Card
                key={template.id || template.docusealId}
                hover
                onClick={() => onSelect(template)}
                className="py-3 cursor-pointer group"
              >
                <Flex gap={3} align="center">
                  <Avatar icon={FileText} size="sm" className="bg-teal-50 text-teal-600" />
                  <Stack gap={0} className="flex-1 min-w-0">
                    <Strong className="truncate">{template.name}</Strong>
                    <Caption>
                      {template.submitters?.length || 0} signataire(s)
                      {template.fields?.length > 0 && ` - ${template.fields.length} champs`}
                    </Caption>
                  </Stack>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-teal-600" />
                </Flex>
              </Card>
            ))
          )}
        </Stack>

        {/* Footer */}
        <ActionBar align="left" className="border-t border-gray-100 pt-4">
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
        </ActionBar>
      </Stack>
    </Modal>
  );
}

