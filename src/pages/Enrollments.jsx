import { useState, useEffect } from 'react';
import {
  ClipboardList, Search, Filter, ChevronRight, User, FileText,
  CreditCard, Shield, Users, CheckCircle2, XCircle, Clock,
  AlertTriangle, RefreshCw, Plus, MessageSquare, X, ChevronDown,
  PlayCircle, UserPlus,
} from 'lucide-react';
import useEnrollmentStore from '../store/enrollmentStore';
import { LoadingSpinner } from '../components/ui';
import { ENROLLMENT_STEP_ORDER, ENROLLMENT_STEP_LABELS } from '../constants/admissionStatus';

const STEP_ICONS = {
  personal_info: User,
  documents: FileText,
  legal_guardian: Shield,
  financial_guardian: Users,
  first_payment: CreditCard,
  contract: ClipboardList,
  final_validation: CheckCircle2,
};

const STATUS_CONFIG = {
  pending: { label: 'En attente', color: 'bg-gray-500/10 text-gray-600', dot: 'bg-gray-400' },
  in_progress: { label: 'En cours', color: 'bg-blue-500/10 text-blue-600', dot: 'bg-blue-500' },
  completed: { label: 'Inscrit', color: 'bg-emerald-500/10 text-emerald-600', dot: 'bg-emerald-500' },
  abandoned: { label: 'Abandonne', color: 'bg-red-500/10 text-red-600', dot: 'bg-red-500' },
  cancelled: { label: 'Annule', color: 'bg-gray-500/10 text-gray-500', dot: 'bg-gray-400' },
  admitted: { label: 'Admis', color: 'bg-amber-500/10 text-amber-600', dot: 'bg-amber-500' },
};

const STEP_STATUS_COLORS = {
  pending: 'bg-gray-500/10 text-gray-600',
  in_progress: 'bg-blue-500/10 text-blue-600',
  completed: 'bg-emerald-500/10 text-emerald-600',
  skipped: 'bg-gray-500/10 text-gray-400',
  sent: 'bg-amber-500/10 text-amber-600',
  partially_signed: 'bg-amber-500/10 text-amber-600',
};

export default function Enrollments() {
  const {
    enrollments, admittedCandidates, stats, loading, error,
    fetchEnrollments, fetchStats, fetchEnrollment, createEnrollment,
    currentEnrollment, updateStep, finalizeEnrollment,
    abandonEnrollment, addNote, clearCurrent,
  } = useEnrollmentStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [creatingFor, setCreatingFor] = useState(null);

  useEffect(() => {
    fetchEnrollments();
    fetchStats();
  }, []);

  useEffect(() => {
    if (selectedId) {
      fetchEnrollment(selectedId);
      setShowDetail(true);
    }
  }, [selectedId]);

  // Build unified list: admitted candidates (as virtual rows) + enrollments
  const buildUnifiedList = () => {
    const items = [];

    // Add admitted candidates without enrollment (shown as "admitted")
    if (!statusFilter || statusFilter === 'admitted') {
      for (const candidate of admittedCandidates) {
        const matchesSearch = !search || [
          candidate.firstName, candidate.lastName, candidate.email,
        ].some(v => (v || '').toLowerCase().includes(search.toLowerCase()));

        if (matchesSearch) {
          items.push({
            type: 'candidate',
            _id: candidate._id,
            candidateSnapshot: {
              firstName: candidate.firstName,
              lastName: candidate.lastName,
              email: candidate.email,
              phone: candidate.phone,
              program: candidate.program,
            },
            candidate,
            status: 'admitted',
            createdAt: candidate.updatedAt || candidate.createdAt,
            progress: 0,
            currentStep: 'Non demarre',
          });
        }
      }
    }

    // Add real enrollments
    for (const enrollment of enrollments) {
      if (statusFilter && statusFilter !== 'admitted' && enrollment.status !== statusFilter) continue;
      if (statusFilter === 'admitted') continue; // Only show candidates when filtering "admitted"

      const snap = enrollment.candidateSnapshot || {};
      const matchesSearch = !search || [
        snap.firstName, snap.lastName, snap.email,
      ].some(v => (v || '').toLowerCase().includes(search.toLowerCase()));

      if (matchesSearch) {
        items.push({
          type: 'enrollment',
          ...enrollment,
          progress: getProgress(enrollment),
          currentStep: getCurrentStep(enrollment),
        });
      }
    }

    // Sort: admitted first, then by date
    items.sort((a, b) => {
      if (a.status === 'admitted' && b.status !== 'admitted') return -1;
      if (a.status !== 'admitted' && b.status === 'admitted') return 1;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return items;
  };

  const unifiedList = buildUnifiedList();

  const handleStartEnrollment = async (candidate) => {
    setCreatingFor(candidate._id);
    try {
      const enrollment = await createEnrollment(candidate._id, null, null);
      // Refresh list and open the new enrollment
      await fetchEnrollments();
      fetchStats();
      if (enrollment?._id) {
        setSelectedId(enrollment._id);
      }
    } catch (err) {
      alert(`Erreur: ${err.message}`);
    } finally {
      setCreatingFor(null);
    }
  };

  const handleCompleteStep = async (step) => {
    if (!currentEnrollment) return;
    try {
      await updateStep(currentEnrollment._id, step, null, 'completed');
      fetchEnrollment(currentEnrollment._id);
    } catch (err) {
      console.error('Error completing step:', err);
    }
  };

  const handleFinalize = async () => {
    if (!currentEnrollment) return;
    if (!confirm('Finaliser l\'inscription ? Un compte etudiant et un compte utilisateur seront crees.')) return;
    try {
      await finalizeEnrollment(currentEnrollment._id);
      fetchEnrollments();
      fetchStats();
    } catch (err) {
      alert(`Erreur: ${err.message}`);
    }
  };

  const handleAbandon = async () => {
    if (!currentEnrollment) return;
    const reason = prompt('Raison de l\'abandon:');
    if (!reason) return;
    try {
      await abandonEnrollment(currentEnrollment._id, reason);
      fetchEnrollments();
      fetchStats();
    } catch (err) {
      alert(`Erreur: ${err.message}`);
    }
  };

  const handleAddNote = async () => {
    if (!currentEnrollment || !noteText.trim()) return;
    try {
      await addNote(currentEnrollment._id, noteText.trim());
      setNoteText('');
    } catch (err) {
      console.error('Error adding note:', err);
    }
  };

  // Calculate progress for an enrollment
  const getProgress = (enrollment) => {
    if (!enrollment?.config?.steps) return 0;
    const requiredSteps = ENROLLMENT_STEP_ORDER.filter(key => {
      const sc = enrollment.config.steps[key];
      return sc && sc.required !== false;
    });
    if (requiredSteps.length === 0) return 100;
    const done = requiredSteps.filter(key => {
      const s = enrollment.steps?.[key]?.status;
      return s === 'completed' || s === 'skipped';
    });
    return Math.round((done.length / requiredSteps.length) * 100);
  };

  // Get current step label
  const getCurrentStep = (enrollment) => {
    for (const key of ENROLLMENT_STEP_ORDER) {
      const sc = enrollment?.config?.steps?.[key];
      if (!sc || sc.required === false) continue;
      const s = enrollment?.steps?.[key]?.status;
      if (s !== 'completed' && s !== 'skipped') {
        return ENROLLMENT_STEP_LABELS[key] || key;
      }
    }
    return 'Termine';
  };

  const admittedCount = admittedCandidates.length;
  const inProgressCount = stats?.in_progress || 0;
  const completedCount = stats?.completed || 0;
  const totalCount = (stats?.total || 0) + admittedCount;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inscriptions</h1>
          <p className="text-gray-500 mt-1">Pipeline d'inscription post-admission</p>
        </div>
        <button
          onClick={() => { fetchEnrollments(); fetchStats(); }}
          className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2"
        >
          <RefreshCw size={14} strokeWidth={1.5} />
          Actualiser
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Total', value: totalCount, color: 'text-gray-900' },
          { label: 'Admis (a inscrire)', value: admittedCount, color: 'text-amber-600' },
          { label: 'En cours', value: inProgressCount, color: 'text-blue-600' },
          { label: 'Inscrits', value: completedCount, color: 'text-emerald-600' },
          { label: 'Abandonnes', value: stats?.abandoned || 0, color: 'text-red-600' },
        ].map((stat, idx, arr) => (
          <div key={stat.label} className={`py-4 ${idx < arr.length - 1 ? 'border-b md:border-b-0 md:border-r border-gray-100' : ''} px-2`}>
            <p className="text-sm text-gray-500">{stat.label}</p>
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value || 0}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher un candidat..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input w-full pl-10 pr-4"
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="input px-4"
        >
          <option value="">Tous</option>
          <option value="admitted">Admis (a inscrire)</option>
          <option value="in_progress">En cours</option>
          <option value="completed">Inscrits</option>
          <option value="abandoned">Abandonnes</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-gray-50 rounded-2xl overflow-hidden">
        {loading && enrollments.length === 0 && admittedCandidates.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-gray-500">
            <LoadingSpinner size="lg" className="mb-4" />
            <span>Chargement...</span>
          </div>
        ) : unifiedList.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <ClipboardList size={14} strokeWidth={1.5} className="mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium">Aucun candidat admis</p>
            <p className="text-sm mt-1">Les candidats apparaissent ici quand ils atteignent le statut "Admis" dans le pipeline d'admission.</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-100/50">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Candidat</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Programme</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Progression</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Etape</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Statut</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {unifiedList.map(item => {
                const snap = item.candidateSnapshot || {};
                const statusCfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.pending;
                const isCandidate = item.type === 'candidate';
                const isCreating = creatingFor === item._id;

                return (
                  <tr
                    key={`${item.type}-${item._id}`}
                    className={`hover:bg-gray-100/50 transition-colors ${isCandidate ? 'bg-amber-50/30' : 'cursor-pointer'}`}
                    onClick={() => !isCandidate && setSelectedId(item._id)}
                  >
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">
                        {snap.firstName} {snap.lastName}
                      </div>
                      <div className="text-sm text-gray-500">{snap.email}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-gray-700">
                        {item.cursusId?.name || snap.program || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {isCandidate ? (
                        <span className="text-xs text-gray-400 italic">-</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${item.progress === 100 ? 'bg-emerald-500' : 'bg-primary-500'}`}
                              style={{ width: `${item.progress}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-500">{item.progress}%</span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-sm text-gray-600">{item.currentStep}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusCfg.color}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`} />
                        {statusCfg.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {new Date(item.createdAt).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-4 py-3">
                      {isCandidate ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartEnrollment(item.candidate);
                          }}
                          disabled={isCreating}
                          className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5 disabled:opacity-50 whitespace-nowrap"
                        >
                          {isCreating ? (
                            <LoadingSpinner size="sm" />
                          ) : (
                            <PlayCircle size={14} strokeWidth={1.5} />
                          )}
                          Demarrer
                        </button>
                      ) : (
                        <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400" />
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail Panel (slide-over) */}
      {showDetail && currentEnrollment && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" onClick={() => { setShowDetail(false); clearCurrent(); }} />
          <div className="relative w-full max-w-lg bg-white border border-gray-100 rounded-lg shadow-xl overflow-y-auto">
            <div className="sticky top-0 bg-white px-5 py-4 border-b border-gray-100 flex justify-between items-center z-10">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {currentEnrollment.candidateSnapshot?.firstName} {currentEnrollment.candidateSnapshot?.lastName}
                </h2>
                <p className="text-sm text-gray-500">{currentEnrollment.candidateSnapshot?.email}</p>
              </div>
              <button onClick={() => { setShowDetail(false); clearCurrent(); }} className="text-sm text-primary-600 hover:text-primary-700 transition-colors">
                <X size={14} strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Status & Progress */}
              <div className="flex items-center justify-between">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${(STATUS_CONFIG[currentEnrollment.status] || STATUS_CONFIG.pending).color}`}>
                  {(STATUS_CONFIG[currentEnrollment.status] || STATUS_CONFIG.pending).label}
                </span>
                <span className="text-sm text-gray-500">
                  {getProgress(currentEnrollment)}% complete
                </span>
              </div>

              {/* Steps */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 uppercase mb-3">Etapes d'inscription</h3>
                {ENROLLMENT_STEP_ORDER.map(stepKey => {
                  const stepConfig = currentEnrollment.config?.steps?.[stepKey];
                  const stepData = currentEnrollment.steps?.[stepKey] || {};
                  const StepIcon = STEP_ICONS[stepKey] || FileText;
                  const isRequired = stepConfig?.required !== false;
                  const statusColor = STEP_STATUS_COLORS[stepData.status] || STEP_STATUS_COLORS.pending;

                  if (!stepConfig) return null;

                  return (
                    <div key={stepKey} className="py-4 border-b border-gray-100">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <StepIcon size={14} strokeWidth={1.5} className={stepData.status === 'completed' ? 'text-emerald-500' : stepData.status === 'skipped' ? 'text-gray-400' : 'text-gray-600'} />
                          <div>
                            <p className="font-medium text-gray-900 text-sm">
                              {ENROLLMENT_STEP_LABELS[stepKey] || stepKey}
                            </p>
                            {!isRequired && (
                              <p className="text-xs text-gray-400">Optionnel</p>
                            )}
                            {stepData.skipReason && (
                              <p className="text-xs text-gray-400 italic">{stepData.skipReason}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-lg text-xs font-medium ${statusColor}`}>
                            {stepData.status === 'completed' ? 'Fait' : stepData.status === 'skipped' ? 'Ignore' : stepData.status === 'in_progress' ? 'En cours' : 'En attente'}
                          </span>
                          {stepData.status === 'pending' && isRequired && currentEnrollment.status === 'in_progress' && stepKey !== 'final_validation' && (
                            <button
                              onClick={() => handleCompleteStep(stepKey)}
                              className="text-sm text-primary-600 hover:text-primary-700"
                            >
                              Valider
                            </button>
                          )}
                        </div>
                      </div>
                      {stepData.completedAt && (
                        <p className="text-xs text-gray-400 mt-2 ml-8">
                          Complete le {new Date(stepData.completedAt).toLocaleDateString('fr-FR')}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Actions */}
              {currentEnrollment.status === 'in_progress' && (
                <div className="flex gap-4 pt-2">
                  <button
                    onClick={handleFinalize}
                    className="text-sm text-emerald-600 hover:text-emerald-700 font-medium disabled:opacity-50"
                    disabled={getProgress(currentEnrollment) < 100}
                  >
                    Finaliser l'inscription
                  </button>
                  <button
                    onClick={handleAbandon}
                    className="text-sm text-red-600 hover:text-red-700 font-medium"
                  >
                    Abandonner
                  </button>
                </div>
              )}

              {/* Notes */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 uppercase mb-3">Notes</h3>
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    placeholder="Ajouter une note..."
                    value={noteText}
                    onChange={e => setNoteText(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAddNote()}
                    className="input flex-1"
                  />
                  <button
                    onClick={handleAddNote}
                    disabled={!noteText.trim()}
                    className="text-sm text-primary-600 hover:text-primary-700 disabled:opacity-50 px-2"
                  >
                    <MessageSquare size={14} strokeWidth={1.5} />
                  </button>
                </div>
                {currentEnrollment.notes?.map((note, i) => (
                  <div key={i} className="py-4 border-b border-gray-100">
                    <p className="text-sm text-gray-700">{note.content}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(note.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
