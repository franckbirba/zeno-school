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
import { LoadingSpinner } from '../components/ui';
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-sm">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-500 flex items-center justify-center text-white text-sm font-medium">
                {candidate.firstName?.[0]}{candidate.lastName?.[0]}
              </div>
              <div>
                <h2 className="text-base font-medium text-gray-900">
                  {candidate.firstName} {candidate.lastName}
                </h2>
                <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-${stage.color?.replace('bg-', '')}/10 ${stage.textColor} mt-1`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${stage.color}`}></div>
                  {stage.label}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="p-2 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <Edit size={14} strokeWidth={1.5} className="text-gray-500" />
              </button>
              <button
                onClick={() => { onDelete(candidate.id); onClose(); }}
                className="p-2 hover:bg-red-50 rounded-lg transition-colors"
              >
                <Trash2 size={14} strokeWidth={1.5} className="text-red-500" />
              </button>
              <button onClick={onClose} className="p-2 hover:bg-gray-50 rounded-lg transition-colors">
                <X size={14} strokeWidth={1.5} className="text-gray-500" />
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-5 py-3 border-b border-gray-100">
          <div className="flex gap-1">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded transition-all text-sm ${
                    activeTab === tab.id
                      ? 'text-primary-600 bg-primary-50'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon size={14} strokeWidth={1.5} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {activeTab === 'info' && (
            <InfoTab
              candidate={editedCandidate}
              isEditing={isEditing}
              onChange={setEditedCandidate}
              onSave={handleSave}
              onCancel={() => { setIsEditing(false); setEditedCandidate(candidate); }}
              onSendWhatsApp={onSendWhatsApp}
              programs={programs}
            />
          )}
          {activeTab === 'tests' && (
            <TestsTab candidate={currentCandidate} />
          )}
          {activeTab === 'interviews' && (
            <InterviewsTab candidate={currentCandidate} onSchedule={onScheduleInterview} onRefresh={refreshCandidate} />
          )}
          {activeTab === 'contracts' && (
            <ContractsTab candidate={candidate} onSend={onSendContract} />
          )}
          {activeTab === 'interactions' && (
            <InteractionsTab candidate={candidate} />
          )}
        </div>
      </div>
    </div>
  );
}

function InfoTab({ candidate, isEditing, onChange, onSave, onCancel, onSendWhatsApp, programs = PROGRAMS }) {
  const { getStatusInfo } = useTranslation();
  const allStatuses = getPipelineConfig(getStatusInfo);

  if (isEditing) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Prenom</label>
            <input
              type="text"
              value={candidate.firstName}
              onChange={(e) => onChange({ ...candidate, firstName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom</label>
            <input
              type="text"
              value={candidate.lastName}
              onChange={(e) => onChange({ ...candidate, lastName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
          <input
            type="email"
            value={candidate.email}
            onChange={(e) => onChange({ ...candidate, email: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Telephone</label>
          <input
            type="tel"
            value={candidate.phone}
            onChange={(e) => onChange({ ...candidate, phone: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Programme</label>
            <select
              value={candidate.program}
              onChange={(e) => onChange({ ...candidate, program: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
            >
              {programs.map(p => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Source</label>
            <select
              value={candidate.source}
              onChange={(e) => onChange({ ...candidate, source: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
            >
              {SOURCES.map(s => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Statut</label>
          <select
            value={candidate.stage || candidate.status}
            onChange={(e) => {
              const updatedCandidate = { ...candidate };
              // Update both fields to maintain compatibility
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
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes</label>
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
        </div>
        <div className="flex gap-3 pt-2">
          <button
            onClick={onSave}
            className="flex-1 bg-primary-500 text-white py-2.5 rounded-xl hover:bg-primary-600 transition-colors font-medium"
          >
            Enregistrer
          </button>
          <button
            onClick={onCancel}
            className="px-6 py-2.5 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors font-medium text-gray-700"
          >
            Annuler
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="py-4 border-b border-gray-100 space-y-3">
          <div>
            <label className="text-xs text-gray-500">Contact</label>
            <div className="mt-1.5 space-y-1.5">
              <a href={`mailto:${candidate.email}`} className="flex items-center gap-2 text-sm text-gray-700 hover:text-primary-600 transition-colors">
                <Mail size={14} strokeWidth={1.5} />
                <span>{candidate.email}</span>
              </a>
              <a href={`tel:${candidate.phone}`} className="flex items-center gap-2 text-sm text-gray-700 hover:text-primary-600 transition-colors">
                <Phone size={14} strokeWidth={1.5} />
                <span>{candidate.phone}</span>
              </a>
              {candidate.phone && onSendWhatsApp && (
                <button
                  onClick={() => onSendWhatsApp(candidate)}
                  className="flex items-center gap-2 text-sm text-gray-700 hover:text-emerald-600 transition-colors"
                >
                  <MessageCircle size={14} strokeWidth={1.5} />
                  <span>WhatsApp</span>
                </button>
              )}
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-500">Programme souhaite</label>
            <p className="mt-0.5 text-sm text-gray-900">
              {programs.find(p => p.id === candidate.program)?.label || candidate.program || 'Non specifie'}
            </p>
          </div>
        </div>
        <div className="py-4 border-b border-gray-100 space-y-3">
          <div>
            <label className="text-xs text-gray-500">Source</label>
            <p className="mt-0.5 text-sm text-gray-900">
              {SOURCES.find(s => s.id === candidate.source)?.label}
            </p>
          </div>
          <div>
            <label className="text-xs text-gray-500">Date de candidature</label>
            <p className="mt-0.5 text-sm text-gray-900">
              {new Date(candidate.appliedAt || candidate.createdAt).toLocaleDateString('fr-FR', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </p>
          </div>
          {candidate.testScore && (
            <div>
              <label className="text-xs text-gray-500">Score du test</label>
              <p className="mt-0.5 text-sm font-medium text-primary-600">{candidate.testScore}%</p>
            </div>
          )}
        </div>
      </div>

      {candidate.notes && (
        <div>
          <label className="text-xs text-gray-500">Notes</label>
          <div className="mt-1.5 space-y-2">
            {Array.isArray(candidate.notes) ? (
              candidate.notes.map((note, idx) => (
                <div key={note._id || idx} className="py-3 border-b border-gray-100">
                  <p className="text-sm text-gray-700">{note.content}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {note.author} - {new Date(note.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-700 py-3 border-b border-gray-100">{candidate.notes}</p>
            )}
          </div>
        </div>
      )}
    </div>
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
    <div className="space-y-6">
      {loadingTests ? (
        <div className="text-center py-8 text-gray-500">
          <LoadingSpinner className="mx-auto mb-3" />
          <p>Chargement des résultats...</p>
        </div>
      ) : testResults.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <Code size={24} strokeWidth={1.5} className="mx-auto mb-2 text-gray-300" />
          <p className="text-sm">Aucun test passe</p>
        </div>
      ) : (
        <div className="space-y-2">
          {testResults.map((result) => (
            <div key={result._id} className="py-4 border-b border-gray-100 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="px-3 py-1.5 bg-primary-500/10 text-primary-600 rounded-xl text-sm font-semibold">
                      {result.quiz?.name || 'Test'}
                    </span>
                    <span className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                      result.passed ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-600'
                    }`}>
                      {result.passed ? 'Reussi' : 'Echoue'}
                    </span>
                    {result.flagged && (
                      <span className="px-3 py-1.5 bg-amber-500/10 text-amber-600 rounded-xl text-xs font-semibold">
                        Signale
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-4 gap-4 mb-3">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Score</p>
                      <p className={`text-2xl font-bold ${getScoreColor(result.score).split(' ')[0]}`}>
                        {result.score}%
                      </p>
                      <p className="text-xs text-gray-400">Note: {getGradeLetter(result.score)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Bonnes réponses</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {result.correctAnswers || 0}/{result.totalQuestions || 0}
                      </p>
                      {result.totalQuestions === 0 && (
                        <p className="text-xs text-orange-600">Aucune réponse</p>
                      )}
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Temps passé</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {Math.floor(result.timeSpent / 60)}min {result.timeSpent % 60}s
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Date</p>
                      <p className="text-sm font-medium text-gray-900">
                        {new Date(result.completedAt).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </p>
                      <p className="text-xs text-gray-400">
                        {new Date(result.completedAt).toLocaleTimeString('fr-FR', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>

                  {result.categoryBreakdown && result.categoryBreakdown.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs text-gray-500 mb-2">Performance par catégorie</p>
                      <div className="flex flex-wrap gap-2">
                        {result.categoryBreakdown.map((cat) => (
                          <div key={cat.category} className="bg-gray-50 px-3 py-1.5 rounded-lg">
                            <p className="text-xs font-medium text-gray-700">{cat.category}</p>
                            <p className="text-sm font-semibold text-gray-900">
                              {cat.correct}/{cat.total} ({cat.percentage}%)
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {result.suspiciousActivityCount > 0 && (
                    <div className="flex items-center gap-2 text-xs text-orange-700 bg-orange-50 px-3 py-2 rounded">
                      <AlertCircle size={14} />
                      <span>{result.suspiciousActivityCount} activité(s) suspecte(s) détectée(s)</span>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => handleViewDetails(result)}
                  className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5"
                >
                  <Eye size={14} strokeWidth={1.5} />
                  Voir details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal details du test */}
      {selectedResult && detailedResult && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-gray-100 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-sm">
            <div className="sticky top-0 bg-white px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-medium text-gray-900">{detailedResult.quiz?.name}</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  {candidate.firstName} {candidate.lastName} - {new Date(detailedResult.completedAt).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <button onClick={() => { setSelectedResult(null); setDetailedResult(null); }} className="p-2 hover:bg-gray-50 rounded-lg transition-colors">
                <X size={14} strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Resume global */}
              <div className="py-4 border-b border-gray-100">
                <div className="grid grid-cols-4 gap-6">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">Score final</p>
                    <p className={`text-4xl font-bold ${getScoreColor(detailedResult.score).split(' ')[0]}`}>
                      {detailedResult.score}%
                    </p>
                    <p className="text-sm text-gray-500 mt-1">Note: {getGradeLetter(detailedResult.score)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">Reussite</p>
                    <p className={`text-2xl font-bold ${detailedResult.passed ? 'text-emerald-600' : 'text-red-600'}`}>
                      {detailedResult.passed ? 'Reussi' : 'Echoue'}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">Bonnes réponses</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {detailedResult.correctAnswers}/{detailedResult.totalQuestions}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-2">Temps</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {Math.floor(detailedResult.timeSpent / 60)}min
                    </p>
                  </div>
                </div>
              </div>

              {/* Liste des questions et réponses */}
              {detailedResult.answers && detailedResult.answers.length > 0 && (
                <div>
                  <h4 className="text-lg font-bold text-gray-900 mb-4">Réponses détaillées</h4>
                  <div className="space-y-4">
                    {detailedResult.answers.map((answer, index) => (
                      <div key={index} className={`border rounded-lg p-4 ${
                        answer.isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                      }`}>
                        <div className="flex items-start justify-between mb-2">
                          <h5 className="font-semibold text-gray-900">Question {index + 1}</h5>
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            answer.isCorrect ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'
                          }`}>
                            {answer.isCorrect ? '✓ Correct' : '✗ Incorrect'} ({answer.points} pts)
                          </span>
                        </div>
                        {answer.question?.text && (
                          <p className="text-sm text-gray-700 mb-3">{answer.question.text}</p>
                        )}
                        <div className="space-y-2">
                          {answer.question?.choices?.map((choice) => {
                            const isSelected = answer.selectedChoices?.includes(choice._id.toString());
                            const isCorrect = choice.isCorrect;
                            return (
                              <div key={choice._id} className={`px-3 py-2 rounded-lg text-sm ${
                                isSelected && isCorrect ? 'bg-green-100 border border-green-300' :
                                isSelected && !isCorrect ? 'bg-red-100 border border-red-300' :
                                !isSelected && isCorrect ? 'bg-blue-50 border border-blue-200' :
                                'bg-white border border-gray-200'
                              }`}>
                                <span className="font-medium">
                                  {isSelected && '→ '}
                                  {isCorrect && !isSelected && '✓ '}
                                  {choice.text}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-2xl shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-medium text-gray-900">Planifier un entretien</h3>
            <button onClick={onClose} className="p-2 hover:bg-gray-50 rounded-lg transition-colors">
              <X size={14} strokeWidth={1.5} />
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            {candidate.firstName} {candidate.lastName}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs text-gray-500 mb-2">Type d'entretien</label>
            <div className="grid grid-cols-3 gap-2">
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
                  <div className={`text-xs ${interviewType === type.id ? 'text-primary-600' : 'text-gray-600'}`}>{type.label}</div>
                </button>
              )})}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Date</label>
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
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1">Heure</label>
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
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-500 mb-1">Interviewer</label>
            <input
              type="text"
              required
              value={interviewer}
              onChange={(e) => setInterviewer(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              placeholder="Nom de l'interviewer"
            />
          </div>

          {interviewType === 'in_person' && (
            <div>
              <label className="block text-xs text-gray-500 mb-1">Lieu</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                placeholder="Salle, bureau, adresse..."
              />
            </div>
          )}

          <div className="flex gap-3 pt-3">
            <button
              type="submit"
              className="flex-1 bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
            >
              Planifier l'entretien
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-sm text-gray-600 hover:text-gray-700 px-4"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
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
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className={`fixed top-20 right-6 z-50 animate-slide-in-right ${
          notification.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
            : 'bg-red-50 border-red-200 text-red-800'
        } border rounded-md shadow-lg p-4 flex items-start gap-3 max-w-md`}>
          <div className="flex-shrink-0 mt-0.5">
            {notification.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            ) : (
              <XCircle className="w-5 h-5 text-red-600" />
            )}
          </div>
          <div className="flex-1">
            <p className="font-medium text-sm">{notification.message}</p>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Créneaux d'entretien réservés */}
      {loadingSlots ? (
        <div className="text-center py-8">
          <LoadingSpinner className="mx-auto" />
          <p className="text-gray-500 mt-2">Chargement...</p>
        </div>
      ) : interviewSlots.length > 0 ? (
        <div className="space-y-4">
          {interviewSlots.map(slot => {
            console.log('📝 Slot:', slot._id, 'has interviewNotes:', slot.interviewNotes);
            return (
            <div key={slot._id} className="bg-white rounded-lg p-4 border border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-gray-900">{slot.title}</h4>
                  <p className="text-sm text-gray-600">
                    {new Date(slot.date).toLocaleDateString('fr-FR')} à {slot.startTime} - {slot.endTime}
                  </p>
                  <p className="text-xs text-gray-500">{slot.location}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  slot.status === 'booked' ? 'bg-blue-100 text-blue-700' :
                  slot.status === 'completed' ? 'bg-green-100 text-green-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {slot.status === 'booked' ? 'Planifié' :
                   slot.status === 'completed' ? 'Effectué' : slot.status}
                </span>
              </div>

              {/* Formulaire de saisie des notes */}
              {editingNotes === slot._id ? (
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <h5 className="font-semibold text-gray-900">Saisie des notes d'entretien</h5>

                  {/* Motivation / 7 */}
                  <div className="border-l-4 border-indigo-500 pl-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Motivation <span className="text-indigo-600 font-semibold">/7</span></label>
                    <div className="flex gap-2 mb-2">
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
                      <span className="flex items-center text-gray-500 text-sm">/ 7</span>
                    </div>
                    <textarea
                      value={notesForm.motivation.comments}
                      onChange={(e) => setNotesForm({...notesForm, motivation: {...notesForm.motivation, comments: e.target.value}})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      rows={2}
                      placeholder="Commentaires sur la motivation du candidat..."
                    />
                  </div>

                  {/* Présentation / 3 */}
                  <div className="border-l-4 border-emerald-500 pl-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Présentation <span className="text-emerald-600 font-semibold">/3</span></label>
                    <div className="flex gap-2 mb-2">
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
                      <span className="flex items-center text-gray-500 text-sm">/ 3</span>
                    </div>
                    <textarea
                      value={notesForm.presentation.comments}
                      onChange={(e) => setNotesForm({...notesForm, presentation: {...notesForm.presentation, comments: e.target.value}})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                      rows={2}
                      placeholder="Commentaires sur la présentation..."
                    />
                  </div>

                  {/* Soft Skills / 10 */}
                  <div className="border-l-4 border-violet-500 pl-3">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Soft Skills <span className="text-violet-600 font-semibold">/10</span></label>
                    <div className="flex gap-2 mb-2">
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
                      <span className="flex items-center text-gray-500 text-sm">/ 10</span>
                    </div>
                    <textarea
                      value={notesForm.softSkills.comments}
                      onChange={(e) => setNotesForm({...notesForm, softSkills: {...notesForm.softSkills, comments: e.target.value}})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500"
                      rows={2}
                      placeholder="Communication, esprit d'équipe, adaptabilité..."
                    />
                  </div>

                  {/* Score total */}
                  <div className="bg-white rounded-lg p-3 border border-gray-300">
                    <p className="text-sm font-medium text-gray-600">Score total</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {(parseFloat(notesForm.motivation.score || 0) + parseFloat(notesForm.presentation.score || 0) + parseFloat(notesForm.softSkills.score || 0)).toFixed(1)} <span className="text-lg text-gray-500">/ 20</span>
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Décision</label>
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
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Commentaires</label>
                    <textarea
                      value={notesForm.comments}
                      onChange={(e) => setNotesForm({...notesForm, comments: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                      rows={3}
                      placeholder="Remarques supplémentaires..."
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => handleSaveNotes(slot._id)}
                      className="flex-1 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                    >
                      Enregistrer
                    </button>
                    <button
                      onClick={() => setEditingNotes(null)}
                      className="px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              ) : slot.interviewNotes ? (
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="font-semibold text-gray-900">Notes d'entretien</h5>
                    {/* Score total */}
                    {(slot.interviewNotes.motivation?.score || slot.interviewNotes.presentation?.score || slot.interviewNotes.softSkills?.score) && (
                      <div className="bg-white px-3 py-1 rounded-lg border border-gray-300">
                        <span className="text-lg font-bold text-gray-900">
                          {(parseFloat(slot.interviewNotes.motivation?.score || 0) + parseFloat(slot.interviewNotes.presentation?.score || 0) + parseFloat(slot.interviewNotes.softSkills?.score || 0)).toFixed(1)}
                        </span>
                        <span className="text-sm text-gray-500"> /20</span>
                      </div>
                    )}
                  </div>

                  {slot.interviewNotes.motivation && (slot.interviewNotes.motivation.score || slot.interviewNotes.motivation.comments) && (
                    <div className="border-l-4 border-indigo-500 pl-3">
                      <p className="text-xs font-medium text-gray-600">Motivation {slot.interviewNotes.motivation.score && <span className="text-indigo-600 font-semibold">({slot.interviewNotes.motivation.score}/7)</span>}</p>
                      {slot.interviewNotes.motivation.comments && <p className="text-sm text-gray-900 mt-1">{slot.interviewNotes.motivation.comments}</p>}
                    </div>
                  )}

                  {slot.interviewNotes.presentation && (slot.interviewNotes.presentation.score || slot.interviewNotes.presentation.comments) && (
                    <div className="border-l-4 border-emerald-500 pl-3">
                      <p className="text-xs font-medium text-gray-600">Présentation {slot.interviewNotes.presentation.score && <span className="text-emerald-600 font-semibold">({slot.interviewNotes.presentation.score}/3)</span>}</p>
                      {slot.interviewNotes.presentation.comments && <p className="text-sm text-gray-900 mt-1">{slot.interviewNotes.presentation.comments}</p>}
                    </div>
                  )}

                  {slot.interviewNotes.softSkills && (slot.interviewNotes.softSkills.score || slot.interviewNotes.softSkills.comments) && (
                    <div className="border-l-4 border-violet-500 pl-3">
                      <p className="text-xs font-medium text-gray-600">Soft Skills {slot.interviewNotes.softSkills.score && <span className="text-violet-600 font-semibold">({slot.interviewNotes.softSkills.score}/10)</span>}</p>
                      {slot.interviewNotes.softSkills.comments && <p className="text-sm text-gray-900 mt-1">{slot.interviewNotes.softSkills.comments}</p>}
                    </div>
                  )}

                  {slot.interviewNotes.decision && (
                    <div>
                      <p className="text-xs font-medium text-gray-600">Décision</p>
                      <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${
                        slot.interviewNotes.decision === 'accepted' ? 'bg-green-100 text-green-700' :
                        slot.interviewNotes.decision === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {slot.interviewNotes.decision === 'accepted' ? 'Accepté' :
                         slot.interviewNotes.decision === 'rejected' ? 'Refusé' : 'En attente'}
                      </span>
                    </div>
                  )}

                  {slot.interviewNotes.comments && (
                    <div>
                      <p className="text-xs font-medium text-gray-600">Commentaires généraux</p>
                      <p className="text-sm text-gray-900">{slot.interviewNotes.comments}</p>
                    </div>
                  )}

                  <button
                    onClick={() => startEditing(slot)}
                    className="mt-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    Modifier les notes
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => startEditing(slot)}
                  className="w-full mt-2 flex items-center justify-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors font-medium"
                >
                  <FileText className="w-4 h-4" />
                  Saisir les notes d'entretien
                </button>
              )}
            </div>
            );
          })}
        </div>
      ) : candidate.interviewInvitedAt ? (
        <div className="space-y-4">
          {/* Invitation envoyée */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-md p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-emerald-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-gray-900">Invitation envoyée</h4>
                <p className="text-sm text-gray-600">
                  Invitation envoyée le {new Date(candidate.interviewInvitedAt).toLocaleDateString('fr-FR')}
                  {candidate.interviewInvitedBy && ` par ${candidate.interviewInvitedBy}`}
                </p>
                {sessionInfo && (
                  <p className="text-sm font-medium text-indigo-700 mt-1">
                    Session : {sessionInfo.title}
                  </p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Le candidat peut maintenant réserver un créneau d'entretien
                </p>
              </div>
            </div>
          </div>

          {/* Renvoyer invitation */}
          <button
            onClick={() => setShowInviteModal(true)}
            className="w-full px-4 py-2 bg-white border border-indigo-200 text-indigo-700 rounded-lg hover:bg-indigo-50 transition-colors flex items-center justify-center gap-2"
          >
            <Calendar size={18} />
            Renvoyer l'invitation
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="text-center py-8 text-gray-500">
            <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-400" />
            <p>Aucun entretien planifié</p>
          </div>

          {/* Bouton invitation à entretien */}
          <div className="bg-indigo-50 border border-indigo-200 rounded-md p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-gray-900 mb-1">Inviter à un entretien</h4>
                <p className="text-sm text-gray-600">
                  Invitez le candidat à réserver un créneau d'entretien
                </p>
              </div>
              <button
                onClick={() => setShowInviteModal(true)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 whitespace-nowrap"
              >
                <Calendar size={18} />
                Inviter à un entretien
              </button>
            </div>
          </div>
        </div>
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
    </div>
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
    <div className="space-y-6">
      <button
        onClick={handleSend}
        className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5"
      >
        <FileSignature size={14} strokeWidth={1.5} />
        Envoyer un contrat
      </button>

      <div className="space-y-2">
        {candidateContracts.map(contract => {
          const template = contractTemplates.find(t => t.id === contract.templateId);

          return (
            <div key={contract.id} className="py-4 border-b border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                  contract.status === 'signed' || contract.status === 'completed' ? 'bg-emerald-50 text-emerald-600' :
                  contract.status === 'viewed' ? 'bg-amber-50 text-amber-600' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {contract.status}
                </span>
              </div>
              <p className="text-sm font-medium text-gray-900">{template?.name || 'Template inconnu'}</p>
              <p className="text-xs text-gray-500 mt-0.5">Envoye le {new Date(contract.sentAt).toLocaleDateString('fr-FR')}</p>
              {contract.signedAt && (
                <p className="text-xs text-emerald-600 mt-0.5">Signe le {new Date(contract.signedAt).toLocaleDateString('fr-FR')}</p>
              )}
              {contract.viewUrl && (
                <a href={contract.viewUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-primary-600 hover:text-primary-700 mt-2 inline-flex items-center gap-1">
                  <Eye size={12} strokeWidth={1.5} />
                  Voir le contrat
                </a>
              )}
            </div>
          );
        })}

        {candidateContracts.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <FileSignature size={24} strokeWidth={1.5} className="mx-auto mb-2 text-gray-300" />
            <p className="text-sm">Aucun contrat envoye</p>
          </div>
        )}
      </div>
    </div>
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
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-3">
        <History size={14} strokeWidth={1.5} className="text-gray-500" />
        <h3 className="text-sm font-medium text-gray-900">Historique des interactions</h3>
        <span className="px-1.5 py-0.5 bg-gray-100 rounded text-xs text-gray-600">{interactions.length}</span>
      </div>

      {interactions.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <History size={24} strokeWidth={1.5} className="mx-auto mb-2 text-gray-300" />
          <p className="text-sm">Aucune interaction enregistree</p>
        </div>
      )}

      <div className="space-y-2">
        {interactions.map((interaction) => (
          <div
            key={interaction.id}
            className={`rounded-lg p-3 ${getInteractionColor(interaction.type)}`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-1">
                {getInteractionIcon(interaction.type)}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium">{interaction.action}</span>
                  <span className="text-xs opacity-75">
                    {new Date(interaction.createdAt).toLocaleString('fr-FR')}
                  </span>
                </div>

                {interaction.reason && (
                  <div className="mt-2 p-2 bg-white/50 rounded text-sm">
                    <span className="font-medium">Raison: </span>
                    {interaction.reason}
                  </div>
                )}

                {interaction.notes && (
                  <div className="mt-2 p-2 bg-white/50 rounded text-sm">
                    <span className="font-medium">Notes: </span>
                    {interaction.notes}
                  </div>
                )}

                <div className="mt-2 flex items-center gap-4 text-xs opacity-75">
                  <span>Par: {interaction.userName}</span>
                  {interaction.fromStatus && interaction.toStatus && (
                    <span>
                      {interaction.fromStatus} → {interaction.toStatus}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-lg shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-medium text-gray-900">Nouveau candidat</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-50 rounded-lg transition-colors">
              <X size={14} strokeWidth={1.5} className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Prenom *</label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Nom *</label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Telephone</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              placeholder="+225 XX XX XX XX XX"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Programme *</label>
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
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Source</label>
              <select
                value={formData.source}
                onChange={(e) => setFormData({...formData, source: e.target.value})}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              >
                {SOURCES.map(s => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              rows={3}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              placeholder="Informations supplementaires..."
            />
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="submit"
              className="flex-1 bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
            >
              Ajouter le candidat
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-sm text-gray-600 hover:text-gray-700 px-4"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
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
    <div className="space-y-6">
      {/* En-tête */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg p-6 text-white">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold mb-2">{campaign.name}</h2>
            <div className="flex items-center gap-4 text-sm">
              {promotion && (
                <span className="px-3 py-1 bg-white/20 rounded-lg">{promotion.name}</span>
              )}
              <span>{new Date(campaign.startDate).toLocaleDateString('fr-FR')} - {new Date(campaign.endDate).toLocaleDateString('fr-FR')}</span>
              <span>Budget: {campaign.budget.toLocaleString()} FCFA</span>
            </div>
          </div>
        </div>

        {/* KPIs principaux */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white/10 rounded-lg p-4">
            <p className="text-sm opacity-90">Total candidats</p>
            <p className="text-3xl font-bold mt-1">{campaignCandidates.length}</p>
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <p className="text-sm opacity-90">Acceptés</p>
            <p className="text-3xl font-bold mt-1">{campaignCandidates.filter(c => isSuccessStatus(c.status)).length}</p>
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <p className="text-sm opacity-90">Taux conversion</p>
            <p className="text-3xl font-bold mt-1">{conversionRate}%</p>
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <p className="text-sm opacity-90">En cours</p>
            <p className="text-3xl font-bold mt-1">{campaignCandidates.filter(c => isActiveStatus(c.status)).length}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Funnel de conversion */}
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Funnel de conversion
          </h3>
          <div className="space-y-3">
            {funnelSteps.map((step, index) => {
              const percentage = funnelSteps[0].count > 0
                ? Math.round((step.count / funnelSteps[0].count) * 100)
                : 0;

              return (
                <div key={step.id}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">{step.label}</span>
                    <span className="text-gray-600">{step.count} ({percentage}%)</span>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  {index < funnelSteps.length - 1 && (
                    <div className="text-xs text-gray-500 mt-1">
                      Perte: {funnelSteps[index].count - step.count} ({Math.round(((funnelSteps[index].count - step.count) / funnelSteps[index].count) * 100) || 0}%)
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Performance par source */}
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Megaphone className="w-5 h-5" />
            Performance par source
          </h3>
          <div className="space-y-3">
            {sourceStats.map(source => {
              const convRate = source.count > 0 ? Math.round((source.accepted / source.count) * 100) : 0;

              return (
                <div key={source.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{source.icon}</span>
                    <div>
                      <p className="font-medium text-gray-900">{source.label}</p>
                      <p className="text-xs text-gray-500">Taux conversion: {convRate}%</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">{source.count}</p>
                    <p className="text-xs text-green-600">{source.accepted} acceptés</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Objectifs */}
      {progress && progress.goals && progress.goals.length > 0 && (
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5" />
            Progression des objectifs
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {progress.goals.map(goal => (
              <div key={goal.id}>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="font-medium text-gray-700">{goal.name}</span>
                  <span className="text-gray-600">
                    {goal.current} / {goal.target}
                  </span>
                </div>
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
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Pipeline de cette campagne */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-900 mb-4">Pipeline des candidats</h3>
        <p className="text-sm text-gray-500 mb-4">Vue détaillée du parcours des candidats de cette campagne</p>
        {/* Le pipeline sera affiché ici via la vue normale */}
      </div>
    </div>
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100 bg-emerald-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                <MessageCircle className="text-emerald-600" size={18} strokeWidth={1.5} />
              </div>
              <div>
                <h2 className="text-base font-medium text-gray-900">Envoyer un message WhatsApp</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  {candidate.firstName} {candidate.lastName} - {candidate.phone || 'Numero manquant'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={14} strokeWidth={1.5} className="text-gray-500" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {!candidate.phone && (
            <div className="bg-red-50 border border-red-100 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="text-red-600 flex-shrink-0" size={14} strokeWidth={1.5} />
              <div>
                <p className="text-sm font-medium text-red-900">Numero de telephone manquant</p>
                <p className="text-xs text-red-700 mt-0.5">
                  Veuillez ajouter un numero de telephone au candidat avant d'envoyer un message WhatsApp.
                </p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs text-gray-500 mb-1.5">
              Template de message
            </label>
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
          </div>

          <div>
            <label className="block text-xs text-gray-500 mb-1.5">
              Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={10}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-colors font-mono"
              placeholder="Ecrivez votre message..."
            />
            <p className="text-xs text-gray-400 mt-1">
              {message.length} caracteres
            </p>
          </div>

          <div className="bg-gray-50 border border-gray-100 rounded-lg p-3">
            <p className="text-xs text-gray-600">
              <span className="font-medium">Astuce :</span> Le message sera ouvert dans WhatsApp Web. Vous pourrez encore le modifier avant de l'envoyer.
            </p>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-gray-100 flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="text-sm text-gray-600 hover:text-gray-700 px-4"
          >
            Annuler
          </button>
          <button
            onClick={handleSendWhatsApp}
            disabled={!candidate.phone}
            className="bg-emerald-600 text-white py-2 px-4 rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <MessageCircle size={14} strokeWidth={1.5} />
            Ouvrir dans WhatsApp
          </button>
        </div>
      </div>
    </div>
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg shadow-sm max-w-2xl w-full max-h-[90vh] overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-medium text-gray-900">
                {appointment ? 'Modifier le rendez-vous' : 'Nouveau rendez-vous'}
              </h2>
              {candidate && (
                <p className="text-xs text-gray-500 mt-0.5">
                  {candidate.firstName} {candidate.lastName} - {candidate.email}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className="hover:bg-gray-50 p-2 rounded-lg transition-colors"
            >
              <X size={14} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          {/* Date et Heure */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Heure <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              />
            </div>
          </div>

          {/* Type et Lieu */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type de RDV <span className="text-red-500">*</span>
              </label>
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
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Lieu
              </label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Campus Epitech Africa"
              />
            </div>
          </div>

          {/* Statut */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Statut
            </label>
            <div className="grid grid-cols-3 gap-2">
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
            </div>
          </div>

          {/* Notes RDV */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes / Instructions
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              rows="3"
              placeholder="Documents à apporter, préparation, etc."
            />
          </div>

          {/* Section post-RDV (si statut = attended ou no_show) */}
          {(formData.status === 'attended' || formData.status === 'no_show') && (
            <>
              <div className="border-t pt-4">
                <h3 className="font-semibold text-gray-900 mb-3">Compte-rendu du RDV</h3>

                {formData.status === 'attended' && (
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Résultat
                    </label>
                    <div className="grid grid-cols-3 gap-2">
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
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes du RDV
                  </label>
                  <textarea
                    value={formData.attendanceNotes}
                    onChange={(e) => setFormData({ ...formData, attendanceNotes: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    rows="4"
                    placeholder="Comment s'est passé le rendez-vous ? Points discutés, prochaines étapes..."
                  />
                </div>
              </div>
            </>
          )}

          {/* Actions email/calendrier */}
          {formData.date && formData.time && candidate?.email && (
            <div className="bg-indigo-50 rounded-md p-4 space-y-2">
              <p className="text-sm font-medium text-indigo-900 mb-2">Actions rapides</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={sendEmailConfirmation}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-white border border-indigo-200 text-indigo-700 rounded-lg hover:bg-indigo-50 transition-colors text-sm font-medium"
                >
                  <Mail size={16} />
                  Envoyer confirmation email
                </button>
                <button
                  type="button"
                  onClick={generateCalendarInvite}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-white border border-indigo-200 text-indigo-700 rounded-lg hover:bg-indigo-50 transition-colors text-sm font-medium"
                >
                  <Calendar size={16} />
                  Télécharger invitation (.ics)
                </button>
              </div>
            </div>
          )}
        </form>

        {/* Footer avec boutons */}
        <div className="border-t border-gray-100 px-5 py-4 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-gray-600 hover:text-gray-700 px-4"
          >
            Annuler
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium"
          >
            {appointment ? 'Mettre à jour' : 'Créer le rendez-vous'}
          </button>
        </div>
      </div>
    </div>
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
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6 h-full flex flex-col">
      {/* Header avec navigation */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Planning des créneaux d'entretien</h2>
          <p className="text-sm text-gray-500 mt-1">
            {weekSlots.length} créneaux cette semaine
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={today}
            className="px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Aujourd'hui
          </button>
          <div className="flex items-center gap-2 border border-gray-200 rounded-lg overflow-hidden">
            <button
              onClick={previousWeek}
              className="px-3 py-2 hover:bg-gray-50 transition-colors"
              title="Semaine précédente"
            >
              ‹
            </button>
            <div className="px-4 py-2 text-sm font-medium border-x border-gray-200 min-w-[200px] text-center">
              {weekDates[0].toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} - {weekDates[6].toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
            <button
              onClick={nextWeek}
              className="px-3 py-2 hover:bg-gray-50 transition-colors"
              title="Semaine suivante"
            >
              ›
            </button>
          </div>
        </div>
      </div>

      {/* Grille de la semaine */}
      <div className="flex-1 overflow-auto">
        <div className="grid grid-cols-7 gap-3">
          {weekDates.map((date, index) => {
            const dateStr = date.toISOString().split('T')[0];
            const daySlots = weekSlots.filter(slot => new Date(slot.date).toISOString().split('T')[0] === dateStr);
            const isToday = dateStr === new Date().toISOString().split('T')[0];

            return (
              <div
                key={index}
                className={`border rounded-lg p-3 min-h-[200px] ${
                  isToday ? 'border-indigo-500 bg-indigo-50/30' : 'border-gray-200'
                }`}
              >
                <div className="text-center mb-3 pb-2 border-b border-gray-200">
                  <p className="text-xs font-medium text-gray-500 uppercase">
                    {date.toLocaleDateString('fr-FR', { weekday: 'short' })}
                  </p>
                  <p className={`text-lg font-bold ${isToday ? 'text-indigo-600' : 'text-gray-900'}`}>
                    {date.getDate()}
                  </p>
                </div>

                <div className="space-y-2">
                  {daySlots.map((slot) => {
                    const candidate = candidates.find(c => (c._id || c.id) === slot.candidateId);
                    const slotStatus = slot.status === 'booked' ? 'confirmed' : slot.status === 'completed' ? 'attended' : 'available';
                    return (
                      <div
                        key={slot._id}
                        onClick={() => {
                          setSelectedSlot(slot);
                          setShowSlotModal(true);
                        }}
                        className={`p-2 rounded-lg border text-xs cursor-pointer hover:shadow-md transition-all ${getStatusColor(slotStatus)}`}
                      >
                        <div className="font-semibold mb-1">{slot.startTime} - {slot.endTime}</div>
                        <div className="font-medium truncate">{slot.candidateName || 'Disponible'}</div>
                        <div className="text-xs opacity-75 truncate">{slot.location}</div>
                        {slot.interviewNotes?.decision && (
                          <div className="mt-1 text-xs">
                            {slot.interviewNotes.decision === 'accepted' && '✅ Accepté'}
                            {slot.interviewNotes.decision === 'rejected' && '❌ Refusé'}
                            {slot.interviewNotes.decision === 'pending' && '⏳ En attente'}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Liste des créneaux à venir */}
      <div className="mt-6 pt-6 border-t">
        <h3 className="font-semibold text-gray-900 mb-3">Créneaux réservés à venir (prochains 7 jours)</h3>
        <div className="grid grid-cols-3 gap-3">
          {weekSlots
            .filter(slot => new Date(slot.date) >= new Date() && slot.status === 'booked')
            .slice(0, 6)
            .map((slot) => {
              const candidate = candidates.find(c => (c._id || c.id) === slot.candidateId);
              return (
                <div
                  key={slot._id}
                  onClick={() => {
                    setSelectedSlot(slot);
                    setShowSlotModal(true);
                  }}
                  className="p-3 rounded-lg border border-green-200 bg-green-50 cursor-pointer hover:shadow-md transition-all"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-green-700">
                      {new Date(slot.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}
                    </span>
                    <span className="text-xs text-green-600">{slot.startTime}</span>
                  </div>
                  <div className="font-medium text-sm text-green-900 truncate">{slot.candidateName || 'Sans nom'}</div>
                  <div className="text-xs text-green-600 mt-1 truncate">{slot.location}</div>
                </div>
              );
            })}
        </div>
        {weekSlots.filter(slot => new Date(slot.date) >= new Date() && slot.status === 'booked').length === 0 && (
          <p className="text-gray-500 text-sm text-center py-4">Aucun créneau réservé</p>
        )}
      </div>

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
    </div>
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
    <div className="h-[calc(100vh-120px)] flex flex-col bg-gray-50">
      {/* Header compact avec stats et filtres */}
      <div className="bg-white p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-5">
            <h1 className="text-2xl font-semibold text-gray-900">Pipeline Admissions</h1>

            {/* Stats inline compactes */}
            <div className="flex items-center gap-4 pl-5 border-l border-gray-200">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/10 rounded-xl">
                <span className="text-sm font-semibold text-blue-600">{stats.total}</span>
                <span className="text-xs text-blue-600/70">total</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 rounded-xl">
                <span className="text-sm font-semibold text-emerald-600">{stats.conversionRate}%</span>
                <span className="text-xs text-emerald-600/70">conversion</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-500/10 rounded-xl">
                <span className="text-sm font-semibold text-amber-600">{stats.upcomingInterviews}</span>
                <span className="text-xs text-amber-600/70">entretiens</span>
              </div>
            </div>
          </div>

          {/* Actions et vue */}
          <div className="flex items-center gap-3">
            {/* Toggle vue Kanban/Liste/Planning/Paiements */}
            <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
              <button
                onClick={() => setDisplayMode('kanban')}
                className={`px-3 py-2 transition-colors text-sm flex items-center gap-2 ${
                  displayMode === 'kanban' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
                title="Vue Kanban"
              >
                <LayoutGrid size={16} />
                Kanban
              </button>
              <button
                onClick={() => setDisplayMode('list')}
                className={`px-3 py-2 transition-colors text-sm flex items-center gap-2 border-l border-gray-200 ${
                  displayMode === 'list' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
                title="Vue Liste"
              >
                <List size={16} />
                Liste
              </button>
              <button
                onClick={() => setDisplayMode('planning')}
                className={`px-3 py-2 transition-colors text-sm flex items-center gap-2 border-l border-gray-200 ${
                  displayMode === 'planning' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
                title="Planning RDV"
              >
                <Calendar size={16} />
                Planning
              </button>
              <button
                onClick={() => setDisplayMode('payments')}
                className={`px-3 py-2 transition-colors text-sm flex items-center gap-2 border-l border-gray-200 ${
                  displayMode === 'payments' ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
                title="Suivi Paiements"
              >
                <DollarSign size={16} />
                Paiements
              </button>
            </div>

            {/* Column picker pour Kanban */}
            {displayMode === 'kanban' && (
              <div className="relative">
                <button
                  onClick={() => setShowColumnPicker(!showColumnPicker)}
                  className="flex items-center gap-1.5 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                  title="Colonnes"
                >
                  <Eye size={16} className="text-gray-600" />
                  Colonnes
                </button>
                {showColumnPicker && (
                  <div className="absolute right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg p-3 w-64 z-50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-gray-900">Afficher les colonnes</span>
                      <button
                        onClick={() => setShowColumnPicker(false)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {pipelineStages.map(stage => {
                        const isHidden = hiddenColumns.includes(stage.id);
                        return (
                          <label key={stage.id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                            <input
                              type="checkbox"
                              checked={!isHidden}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setHiddenColumns(hiddenColumns.filter(id => id !== stage.id));
                                } else {
                                  setHiddenColumns([...hiddenColumns, stage.id]);
                                }
                              }}
                              className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            <span className="text-sm text-gray-700">{stage.label}</span>
                            <span className="ml-auto text-xs text-gray-500">
                              ({getCandidatesByStage(stage.id).length})
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <button
                        onClick={() => setHiddenColumns([])}
                        className="text-xs text-indigo-600 hover:text-indigo-700 font-medium"
                      >
                        Tout afficher
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowBulkSendTests(true)}
                disabled={filteredCandidates.length === 0}
                className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                title="Envoyer les tests Moodle"
              >
                <Send size={16} />
              </button>

              <button
                onClick={() => setShowCSVImport(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-gray-600 text-white text-sm rounded-lg hover:bg-gray-700 transition-colors"
                title="Import CSV"
              >
                <Upload size={16} />
              </button>

              <button
                onClick={handleSyncAirtable}
                className="flex items-center gap-1.5 px-3 py-2 bg-orange-600 text-white text-sm rounded-lg hover:bg-orange-700 transition-colors"
                title="Synchroniser depuis Airtable"
              >
                <RefreshCw size={16} />
              </button>

              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700 transition-colors"
                title="Nouveau candidat"
              >
                <Plus size={16} />
              </button>

              <button
                onClick={() => setShowAnalyticsDashboard(true)}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                title="Analytics"
              >
                <BarChart2 size={18} className="text-gray-600" />
              </button>

              <button
                onClick={() => setShowPipelineSettings(true)}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                title="Paramètres du pipeline"
              >
                <Settings size={18} className="text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Filtres et recherche */}
        <div className="border-t border-gray-200 px-4 py-2">
          <div className="flex items-center justify-between gap-3">
            {/* Recherche et filtres principaux */}
            <div className="flex items-center gap-2 flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Rechercher..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-64 pl-9 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>

              {/* Filtre campagne */}
              <select
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">📊 Toutes les campagnes ({stats.total})</option>
                {campaigns.map(campaign => (
                  <option key={campaign.id} value={campaign.id}>
                    {campaign.status === 'active' ? '🟢' : campaign.status === 'planned' ? '🔵' : '⚫'} {campaign.name} ({candidates.filter(c => c.campaignId === campaign.id).length})
                  </option>
                ))}
              </select>

              <select
                value={filterProgram}
                onChange={(e) => setFilterProgram(e.target.value)}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">Tous les programmes</option>
                {dynamicPrograms.map(p => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </div>

            {/* Bouton filtres avancés */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-sm border rounded-lg transition-colors ${
                showFilters ? 'bg-indigo-50 border-indigo-300 text-indigo-700' : 'border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Filter size={16} />
              Filtres
              {(filterSource !== 'all' || filterDecision !== 'all' || filterGender !== 'all' || filterCountry !== 'all' || filterAge !== 'all') && (
                <span className="ml-1 px-1.5 py-0.5 bg-indigo-600 text-white text-xs rounded-full">
                  {[filterSource, filterDecision, filterGender, filterCountry, filterAge].filter(f => f !== 'all').length}
                </span>
              )}
            </button>
          </div>

          {/* Filtres avancés - ligne pliable */}
          {showFilters && (
            <div className="mt-2 pt-2 border-t border-gray-200 flex flex-wrap items-center gap-2">
              <select
                value={filterSource}
                onChange={(e) => setFilterSource(e.target.value)}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">Toutes les sources</option>
                {SOURCES.map(s => (
                  <option key={s.id} value={s.id}>{s.icon} {s.label}</option>
                ))}
              </select>
              <select
                value={filterDecision}
                onChange={(e) => setFilterDecision(e.target.value)}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">Toutes les décisions</option>
                <option value="Admis">Admis</option>
                <option value="Non admis">Non admis</option>
                <option value="Perdu">Perdu</option>
              </select>
              <select
                value={filterGender}
                onChange={(e) => setFilterGender(e.target.value)}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">Tous les genres</option>
                <option value="Homme">Homme</option>
                <option value="Femme">Femme</option>
              </select>
              <select
                value={filterCountry}
                onChange={(e) => setFilterCountry(e.target.value)}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">Tous les pays</option>
                {[...new Set(candidates.map(c => c.country).filter(Boolean))].sort().map(country => (
                  <option key={country} value={country}>{country}</option>
                ))}
              </select>
              <select
                value={filterAge}
                onChange={(e) => setFilterAge(e.target.value)}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">Tous les âges</option>
                <option value="<20">Moins de 20 ans</option>
                <option value="20-25">20-25 ans</option>
                <option value="26-30">26-30 ans</option>
                <option value=">30">Plus de 30 ans</option>
              </select>
            </div>
          )}
        </div>

        {/* Alerte compacte - Préinscrits sans test */}
        {(() => {
          const preregisteredWithoutTest = filteredCandidates.filter(c =>
            ['preregistered', 'lead'].includes(c.status) && !c.testsSent
          );

          if (preregisteredWithoutTest.length === 0) return null;

          return (
            <div className="bg-amber-50 border-l-4 border-amber-500 px-4 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="text-amber-600" size={18} />
                <span className="text-sm font-medium text-amber-900">
                  {preregisteredWithoutTest.length} candidat{preregisteredWithoutTest.length > 1 ? 's' : ''} sans test envoyé
                </span>
              </div>
              <button
                onClick={() => setShowBulkSendTests(true)}
                className="text-sm text-amber-900 underline hover:text-amber-700"
              >
                Envoyer les tests
              </button>
            </div>
          );
        })()}
      </div>

      {/* Zone Kanban - Plein écran */}
      <div className="flex-1 overflow-hidden p-4">
        {displayMode === 'kanban' && (
          <div className="h-full">
            <div className="flex gap-3 h-full overflow-x-auto pb-4">
              {pipelineStages
                .filter(stage => !hiddenColumns.includes(stage.id))
                .map(stage => (
                  <PipelineColumn
                    key={stage.id}
                    stage={stage}
                    candidates={getCandidatesByStage(stage.id)}
                    onCardClick={setSelectedCandidate}
                    onDragStart={handleDragStart}
                    onDrop={handleDrop}
                    onSendTest={setTestCandidate}
                    onScheduleInterview={scheduleInterview}
                    onSendContract={setContractCandidate}
                    onSendEmail={setEmailCandidate}
                    pipelineStages={pipelineStages}
                    onBulkAction={handleBulkAction}
                  />
                ))}
            </div>
          </div>
        )}

        {/* Vue Liste */}
        {displayMode === 'list' && (
          <div className="bg-white rounded-md shadow-sm border border-gray-200 flex flex-col h-full">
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
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
                              <span className="text-indigo-600 font-semibold text-xs">
                                {candidate.firstName?.[0]}{candidate.lastName?.[0]}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-sm text-gray-900">{candidate.firstName} {candidate.lastName}</p>
                              <p className="text-xs text-gray-500 truncate">{candidate.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-gray-900">{program?.label || candidate.program}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${stage?.lightColor} ${stage?.textColor}`}>
                            {stage?.icon} {stage?.label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-gray-600">{source?.icon} {source?.label}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-sm text-gray-600">
                            {new Date(candidate.appliedAt || candidate.createdAt).toLocaleDateString('fr-FR')}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button
                              onClick={(e) => { e.stopPropagation(); setSelectedCandidate(candidate); }}
                              className="p-1.5 text-gray-600 hover:bg-gray-100 rounded transition-colors"
                              title="Voir détails"
                            >
                              <Eye size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
                <div className="flex items-center gap-4">
                  <p className="text-sm text-gray-600">
                    Affichage de <span className="font-medium">{startIndex + 1}</span> à{' '}
                    <span className="font-medium">{Math.min(endIndex, filteredCandidates.length)}</span> sur{' '}
                    <span className="font-medium">{filteredCandidates.length}</span> candidats
                  </p>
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
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  {/* Page numbers */}
                  <div className="flex items-center gap-1">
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
                          <button
                            key={i}
                            onClick={() => setCurrentPage(i)}
                            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                              i === currentPage
                                ? 'bg-indigo-600 text-white'
                                : 'border border-gray-300 hover:bg-gray-50'
                            }`}
                          >
                            {i}
                          </button>
                        );
                      }

                      return pages;
                    })()}
                  </div>

                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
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
          <div className="pb-4">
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
            </div>
        )}
      </div>

      {/* Panel de stats supprimé pour layout épuré */}
      {false && (
        <div className="hidden">
          {/* Stats Cards */}
          <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 space-y-3">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-gray-900">Statistiques</h3>
              <button
                onClick={() => setShowStatsPanel(false)}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-blue-50 rounded-md p-3">
                <p className="text-xs text-blue-600 mb-1">Total</p>
                <p className="text-xl font-bold text-blue-900">{stats.total}</p>
              </div>
              <div className="bg-green-50 rounded-md p-3">
                <p className="text-xs text-green-600 mb-1">Conversion</p>
                <p className="text-xl font-bold text-green-900">{stats.conversionRate}%</p>
              </div>
              <div className="bg-purple-50 rounded-md p-3">
                <p className="text-xs text-purple-600 mb-1">Tests</p>
                <p className="text-xl font-bold text-purple-900">{stats.byStatus.test_scheduled}</p>
              </div>
              <div className="bg-orange-50 rounded-md p-3">
                <p className="text-xs text-orange-600 mb-1">Entretiens</p>
                <p className="text-xl font-bold text-orange-900">{stats.upcomingInterviews}</p>
              </div>
            </div>
          </div>

          {/* Campaign Dashboard */}
          {viewMode !== 'all' && viewMode.startsWith('CAMPAIGN-') && (
            <CampaignDashboard campaignId={viewMode} />
          )}
        </div>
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
    </div>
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
                <Settings className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h2 className="text-base font-medium text-gray-900">Templates de processus d'admission</h2>
                <p className="text-xs text-gray-500">Gerez les differents workflows d'admission</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-50 rounded-lg transition-colors">
              <X size={14} strokeWidth={1.5} className="text-gray-500" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="flex justify-end mb-4">
            <button
              onClick={handleCreate}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5"
            >
              <Plus size={14} strokeWidth={1.5} />
              Nouveau template
            </button>
          </div>

          {admissionProcesses.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
              <Settings className="w-12 h-12 mx-auto mb-3 text-gray-400" />
              <p className="text-gray-600 mb-4">Aucun template de processus</p>
              <button
                onClick={handleCreate}
                className="text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Créer votre premier template
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {admissionProcesses.map(process => {
                const promo = promotions.find(p => p.id === process.promotionId);

                return (
                  <div key={process.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:border-indigo-200 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-gray-900">{process.name}</h3>
                          {process.isDefault && (
                            <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded">
                              Par défaut
                            </span>
                          )}
                          {promo && (
                            <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-xs font-medium rounded">
                              {promo.name}
                            </span>
                          )}
                        </div>
                        {process.description && (
                          <p className="text-sm text-gray-600 mb-3">{process.description}</p>
                        )}
                        <div className="flex flex-wrap gap-1">
                          {process.stages?.map((stage, idx) => (
                            <span key={stage.id} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                              {idx + 1}. {stage.label}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <button
                          onClick={() => handleEdit(process)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Modifier"
                        >
                          <Edit size={16} className="text-gray-600" />
                        </button>
                        <button
                          onClick={() => handleDelete(process.id)}
                          className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 size={16} className="text-red-600" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-5xl max-h-[90vh] overflow-y-auto shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
                <Settings className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h2 className="text-base font-medium text-gray-900">
                  {isEditing ? 'Modifier le template' : 'Nouveau template de processus'}
                </h2>
                <p className="text-xs text-gray-500">Definissez les etapes du parcours d'admission</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-50 rounded-lg transition-colors">
              <X size={14} strokeWidth={1.5} className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Informations générales */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Informations générales
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom du template *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Ex: Processus Tek1 Standard"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Promotion cible</label>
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
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows={2}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Décrivez ce processus d'admission..."
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isDefault"
                checked={formData.isDefault}
                onChange={(e) => setFormData({...formData, isDefault: e.target.checked})}
                className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
              />
              <label htmlFor="isDefault" className="text-sm text-gray-700">
                Définir comme template par défaut
              </label>
            </div>
          </div>

          {/* Étapes du processus */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Étapes du processus
              </h3>
              <button
                type="button"
                onClick={addStep}
                className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Ajouter une étape
              </button>
            </div>

            <div className="space-y-3">
              {formData.steps.map((step, index) => {
                const stepTypeInfo = stepTypes.find(t => t.id === step.type);

                return (
                  <div
                    key={step.id}
                    draggable
                    onDragStart={(e) => handleStepDragStart(e, index)}
                    onDragOver={(e) => handleStepDragOver(e, index)}
                    onDragLeave={handleStepDragLeave}
                    onDrop={(e) => handleStepDrop(e, index)}
                    onDragEnd={handleStepDragEnd}
                    className={`flex items-start gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200 hover:shadow-sm transition-all cursor-move ${
                      draggedStepIndex === index ? 'opacity-50 scale-95' : ''
                    }`}
                  >
                    {/* Drag Handle */}
                    <div className="flex items-center justify-center w-8 flex-shrink-0 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing pt-8">
                      <GripVertical size={20} />
                    </div>

                    {/* Numéro d'ordre */}
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm flex-shrink-0 mt-7">
                      {index + 1}
                    </div>

                    {/* Contenu de l'étape */}
                    <div className="flex-1 space-y-3">
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Nom de l'étape</label>
                          <input
                            type="text"
                            value={step.label}
                            onChange={(e) => updateStep(step.id, 'label', e.target.value)}
                            className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            placeholder="Ex: Entretien RH"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Type d'étape</label>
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
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Obligatoire</label>
                          <select
                            value={step.required ? 'yes' : 'no'}
                            onChange={(e) => updateStep(step.id, 'required', e.target.value === 'yes')}
                            className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          >
                            <option value="yes">Oui</option>
                            <option value="no">Non</option>
                          </select>
                        </div>
                      </div>

                      {/* Configuration spécifique selon le type */}
                      {stepTypeInfo?.platforms && (
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Plateforme</label>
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
                        </div>
                      )}

                      {step.type === 'interview' && stepTypeInfo?.types && (
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Type d'entretien</label>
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
                        </div>
                      )}

                      {/* NOUVELLE FONCTIONNALITÉ: Deadline configurable par étape */}
                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            <Clock className="w-3 h-3 inline mr-1" />
                            Deadline
                          </label>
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
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Unité</label>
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
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">Type</label>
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
                        </div>
                      </div>

                      {/* Automatisations */}
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-xs font-medium text-gray-700 flex items-center gap-1">
                            <Zap className="w-3.5 h-3.5 text-amber-500" />
                            Actions automatiques
                          </label>
                          <button
                            type="button"
                            onClick={() => openAutomationModal(step.id)}
                            className="text-xs px-2 py-1 bg-amber-50 text-amber-700 rounded hover:bg-amber-100 transition-colors flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" />
                            Ajouter
                          </button>
                        </div>

                        {step.automations && step.automations.length > 0 ? (
                          <div className="space-y-1.5">
                            {step.automations.map((automation, autoIdx) => {
                              const actionType = ACTION_TYPES[automation.type];
                              return (
                                <div key={autoIdx} className="flex items-center justify-between gap-2 px-2 py-1.5 bg-white border border-gray-200 rounded text-xs">
                                  <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                    <span className="text-sm">{actionType?.icon || '⚡'}</span>
                                    <span className="font-medium text-gray-700 truncate">{actionType?.label || automation.type}</span>
                                    {automation.delay > 0 && (
                                      <span className="text-gray-500">({automation.delay}min)</span>
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => removeAutomationFromStep(step.id, autoIdx)}
                                    className="p-0.5 text-red-600 hover:bg-red-50 rounded"
                                    title="Supprimer"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400 italic">Aucune action automatique</p>
                        )}
                      </div>
                    </div>

                    {/* Supprimer */}
                    <button
                      type="button"
                      onClick={() => removeStep(step.id)}
                      className="mt-6 p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                      title="Supprimer cette étape"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}

              {formData.steps.length === 0 && (
                <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                  <Settings className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm">Aucune étape définie</p>
                  <button
                    type="button"
                    onClick={addStep}
                    className="mt-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    Ajouter votre première étape
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              {isEditing ? 'Mettre à jour le template' : 'Créer le template'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>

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
    </div>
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-[60] p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-2xl max-h-[80vh] overflow-y-auto shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <Zap className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <h3 className="text-base font-medium text-gray-900">Nouvelle automatisation</h3>
                <p className="text-xs text-gray-500">Configurer une action automatique</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-50 rounded-lg transition-colors">
              <X size={14} strokeWidth={1.5} className="text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Type d'action */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type d'action *</label>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(ACTION_TYPES).map((action) => (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => {
                    setSelectedActionType(action.id);
                    setConfig({});
                  }}
                  className={`p-3 rounded-lg border transition-all text-left ${
                    selectedActionType === action.id
                      ? 'border-amber-500 bg-amber-50'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{action.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-gray-900 truncate">{action.label}</div>
                      <div className="text-xs text-gray-500 truncate">{action.description}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Configuration spécifique */}
          {actionType && (
            <>
              <div className="pt-4 border-t border-gray-200">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">Configuration</h4>
                <div className="space-y-3">
                  {/* Recipients (pour email, WhatsApp, SMS) */}
                  {(actionType.fields?.includes('recipients')) && (
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Destinataires *</label>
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
                    </div>
                  )}

                  {/* Template ID */}
                  {(actionType.fields?.includes('templateId')) && (
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Template *</label>
                      <input
                        type="text"
                        value={config.templateId || ''}
                        onChange={(e) => setConfig({...config, templateId: e.target.value})}
                        placeholder="ID du template"
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  )}

                  {/* Subject (pour email) */}
                  {(actionType.fields?.includes('subject')) && (
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Sujet</label>
                      <input
                        type="text"
                        value={config.subject || ''}
                        onChange={(e) => setConfig({...config, subject: e.target.value})}
                        placeholder="Sujet de l'email"
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Variables disponibles: {Object.values(CONTEXT_VARIABLES).slice(0, 4).map(v => v.key).join(', ')}
                      </p>
                    </div>
                  )}

                  {/* Platform (pour documents) */}
                  {(actionType.platforms) && (
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Plateforme *</label>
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
                    </div>
                  )}

                  {/* Assignee (pour tâches) */}
                  {(actionType.fields?.includes('assignee')) && (
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Assigné à *</label>
                      <input
                        type="text"
                        value={config.assignee || ''}
                        onChange={(e) => setConfig({...config, assignee: e.target.value})}
                        placeholder="Email du membre de l'équipe"
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  )}

                  {/* Title (pour tâches) */}
                  {(actionType.fields?.includes('title')) && (
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Titre *</label>
                      <input
                        type="text"
                        value={config.title || ''}
                        onChange={(e) => setConfig({...config, title: e.target.value})}
                        placeholder="Titre de la tâche"
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  )}

                  {/* New Status (pour update_status) */}
                  {(actionType.fields?.includes('newStatus')) && (
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">Nouveau statut *</label>
                      <input
                        type="text"
                        value={config.newStatus || ''}
                        onChange={(e) => setConfig({...config, newStatus: e.target.value})}
                        placeholder="Statut cible"
                        className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Délai */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Délai d'exécution</label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="0"
                    value={delay}
                    onChange={(e) => setDelay(e.target.value)}
                    className="w-32 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500"
                  />
                  <span className="text-sm text-gray-600">minutes après le déclenchement</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Laisser à 0 pour exécuter immédiatement
                </p>
              </div>
            </>
          )}
        </div>

        <div className="p-6 border-t border-gray-100 flex gap-3">
          <button
            onClick={handleSave}
            disabled={!selectedActionType}
            className="flex-1 bg-amber-600 text-white py-2.5 rounded-lg hover:bg-amber-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Ajouter l'automatisation
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
                <Megaphone className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h2 className="text-base font-medium text-gray-900">Nouvelle campagne d'admission</h2>
                <p className="text-xs text-gray-500">Definissez les objectifs et canaux de communication</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-50 rounded-lg transition-colors">
              <X size={14} strokeWidth={1.5} className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Informations générales */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Target className="w-5 h-5" />
              Informations générales
            </h3>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom de la campagne *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Ex: Rentrée Septembre 2025"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Promotion cible *</label>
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
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Template de processus</label>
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
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date de début</label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date de fin</label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Budget (FCFA)</label>
              <input
                type="number"
                value={formData.budget}
                onChange={(e) => setFormData({...formData, budget: parseInt(e.target.value) || 0})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="0"
              />
            </div>
          </div>

          {/* Objectifs */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Objectifs de la campagne
              </h3>
              <button
                type="button"
                onClick={addGoal}
                className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Ajouter un objectif
              </button>
            </div>

            <div className="space-y-3">
              {formData.goals.map((goal, index) => (
                <div key={goal.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex-1 grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Nom de l'objectif</label>
                      <input
                        type="text"
                        value={goal.name}
                        onChange={(e) => updateGoal(goal.id, 'name', e.target.value)}
                        className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        placeholder="Ex: Total candidats"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Type</label>
                      <select
                        value={goal.type}
                        onChange={(e) => updateGoal(goal.id, 'type', e.target.value)}
                        className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      >
                        <option value="number">Nombre</option>
                        <option value="percentage">Pourcentage</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        Cible {goal.type === 'percentage' && '(%)'}
                      </label>
                      <input
                        type="number"
                        value={goal.target}
                        onChange={(e) => updateGoal(goal.id, 'target', parseInt(e.target.value) || 0)}
                        min="0"
                        max={goal.type === 'percentage' ? 100 : undefined}
                        className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeGoal(goal.id)}
                    className="mt-6 p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                    title="Supprimer cet objectif"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}

              {formData.goals.length === 0 && (
                <div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                  <Target className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm">Aucun objectif défini</p>
                  <button
                    type="button"
                    onClick={addGoal}
                    className="mt-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                  >
                    Ajouter votre premier objectif
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Canaux de communication */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <Megaphone className="w-5 h-5" />
              Canaux de communication
            </h3>

            <div className="grid grid-cols-3 gap-3">
              {channels.map(channel => (
                <button
                  key={channel.id}
                  type="button"
                  onClick={() => toggleChannel(channel.id)}
                  className={`p-3 border rounded-lg transition-all ${
                    formData.channels.includes(channel.id)
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-2xl mb-1">{channel.icon}</div>
                  <div className="text-sm font-medium">{channel.label}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              Créer la campagne
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-6xl max-h-[90vh] overflow-y-auto shadow-sm">
        <div className="px-5 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
                <BarChart2 className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h2 className="text-base font-medium text-gray-900">Analytics Dashboard</h2>
                <p className="text-xs text-gray-500">Statistiques avancees et predictions</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-50 rounded-lg transition-colors">
              <X size={14} strokeWidth={1.5} className="text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Taux de conversion par étape */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-600" />
              Taux de conversion par étape
            </h3>
            <div className="grid grid-cols-3 gap-4">
              {Object.entries(conversionByStage).map(([stage, stats]) => (
                <div key={stage} className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2 capitalize">{stage.replace(/_/g, ' ')}</h4>
                  <div className="flex items-end gap-3">
                    <div className="text-3xl font-bold text-indigo-600">{stats.rate}%</div>
                    <div className="text-sm text-gray-500 pb-1">
                      {stats.converted}/{stats.count}
                    </div>
                  </div>
                  <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 transition-all"
                      style={{ width: `${stats.rate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Temps moyen par étape */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-purple-600" />
              Temps moyen par étape (en jours)
            </h3>
            <div className="grid grid-cols-4 gap-4">
              {Object.entries(averageTime).map(([stage, days]) => (
                <div key={stage} className="bg-purple-50 rounded-lg p-4 text-center">
                  <div className="text-xs text-gray-600 mb-1 capitalize">{stage.replace(/_/g, ' ')}</div>
                  <div className="text-2xl font-bold text-purple-600">{days}</div>
                  <div className="text-xs text-gray-500 mt-1">jours</div>
                </div>
              ))}
            </div>
          </div>

          {/* Stats par source */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-600" />
              Performance par source de candidature
            </h3>
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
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
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                          {stats.accepted}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-center">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                          {stats.rejected}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-center">
                        <div className="flex items-center justify-center gap-2">
                          <span className="font-semibold text-indigo-600">{stats.conversionRate}%</span>
                          <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-indigo-500"
                              style={{ width: `${stats.conversionRate}%` }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Prédictions */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-600" />
              Prédictions (30 prochains jours)
            </h3>
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4">
                <div className="text-xs text-blue-700 font-medium mb-1">Actuellement acceptés</div>
                <div className="text-3xl font-bold text-blue-600">{predictions.currentAccepted}</div>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4">
                <div className="text-xs text-purple-700 font-medium mb-1">En cours de traitement</div>
                <div className="text-3xl font-bold text-purple-600">{predictions.inProgress}</div>
              </div>
              <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-lg p-4">
                <div className="text-xs text-emerald-700 font-medium mb-1">Acceptations prévues</div>
                <div className="text-3xl font-bold text-emerald-600">+{predictions.predicted}</div>
              </div>
              <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-lg p-4">
                <div className="text-xs text-indigo-700 font-medium mb-1">Total estimé</div>
                <div className="text-3xl font-bold text-indigo-600">{predictions.estimatedTotal}</div>
              </div>
            </div>
            <div className="mt-4 bg-amber-50 border border-amber-200 rounded-lg p-4">
              <div className="flex gap-2">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-amber-800">
                  <p className="font-medium mb-1">Note sur les prédictions</p>
                  <p>Ces estimations sont basées sur l'historique des conversions et le temps moyen par étape. Les chiffres réels peuvent varier en fonction des actions marketing et de la qualité des leads.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-gray-100 bg-gray-50">
          <button
            onClick={onClose}
            className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg shadow-sm max-w-2xl w-full max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
                <FileSignature size={18} className="text-teal-600" />
              </div>
              <div>
                <h2 className="text-base font-medium text-gray-900">Selectionner un template</h2>
                <p className="text-xs text-gray-500">Choisissez le modele de contrat a envoyer</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-50 rounded-lg">
              <X size={14} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="px-5 py-3 border-b border-gray-100">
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
        </div>

        {/* Templates List */}
        <div className="p-5 overflow-y-auto max-h-[50vh]">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size="sm" />
            </div>
          ) : filteredTemplates.length === 0 ? (
            <div className="text-center py-8 text-gray-500 text-sm">
              Aucun template trouve
            </div>
          ) : (
            <div className="space-y-2">
              {filteredTemplates.map((template) => (
                <button
                  key={template.id || template.docusealId}
                  onClick={() => onSelect(template)}
                  className="w-full py-3 border-b border-gray-100 hover:bg-gray-50 transition-all text-left group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-teal-50 rounded-lg flex items-center justify-center text-teal-600">
                      <FileText size={14} strokeWidth={1.5} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-gray-900 truncate">{template.name}</h3>
                      <p className="text-xs text-gray-500">
                        {template.submitters?.length || 0} signataire(s)
                        {template.fields?.length > 0 && ` - ${template.fields.length} champs`}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-teal-600" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-gray-100">
          <button
            onClick={onClose}
            className="text-sm text-gray-600 hover:text-gray-700"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}

