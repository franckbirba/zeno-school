import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardList, User, FileText, CreditCard, Shield, Users,
  CheckCircle2, RefreshCw, MessageSquare, PlayCircle, ChevronRight,
} from 'lucide-react';
import useEnrollmentStore from '../../../store/enrollmentStore';
import {
  Page, PageHeader, StatsGrid, StatCard, FilterBar, FilterSelect,
  DataTable, Modal, Stack, Flex, Inline, Divider,
  Badge, ProgressBar, Button, IconButton, Input, SubHeader, Muted,
  LoadingSpinner, EmptyState,
} from '../../../components/ui';
import { ENROLLMENT_STEP_ORDER, ENROLLMENT_STEP_LABELS } from '../../../constants/admissionStatus';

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
  pending: { label: 'En attente', variant: 'default' },
  in_progress: { label: 'En cours', variant: 'info' },
  completed: { label: 'Inscrit', variant: 'success' },
  abandoned: { label: 'Abandonne', variant: 'error' },
  cancelled: { label: 'Annule', variant: 'default' },
  admitted: { label: 'Admis', variant: 'warning' },
};

const STEP_STATUS_VARIANTS = {
  pending: 'default',
  in_progress: 'info',
  completed: 'success',
  skipped: 'default',
  sent: 'warning',
  partially_signed: 'warning',
};

const STATUS_OPTIONS = [
  { value: '', label: 'Tous' },
  { value: 'admitted', label: 'Admis (a inscrire)' },
  { value: 'in_progress', label: 'En cours' },
  { value: 'completed', label: 'Inscrits' },
  { value: 'abandoned', label: 'Abandonnes' },
];

// ============================================
// Enrollment Detail Modal
// ============================================
function EnrollmentDetailModal({
  enrollment,
  onClose,
  onCompleteStep,
  onFinalize,
  onAbandon,
  onAddNote,
}) {
  const [noteText, setNoteText] = useState('');

  const getProgress = (e) => {
    if (!e?.config?.steps) return 0;
    const requiredSteps = ENROLLMENT_STEP_ORDER.filter(key => {
      const sc = e.config.steps[key];
      return sc && sc.required !== false;
    });
    if (requiredSteps.length === 0) return 100;
    const done = requiredSteps.filter(key => {
      const s = e.steps?.[key]?.status;
      return s === 'completed' || s === 'skipped';
    });
    return Math.round((done.length / requiredSteps.length) * 100);
  };

  const handleAddNote = () => {
    if (!noteText.trim()) return;
    onAddNote(noteText.trim());
    setNoteText('');
  };

  if (!enrollment) return null;

  return (
    <Modal
      isOpen={!!enrollment}
      onClose={onClose}
      title={`${enrollment.candidateSnapshot?.firstName || ''} ${enrollment.candidateSnapshot?.lastName || ''}`}
      subtitle={enrollment.candidateSnapshot?.email}
      size="lg"
      footer={
        enrollment.status === 'in_progress' && (
          <Inline gap={4}>
            <Button variant="danger" size="sm" onClick={onAbandon}>
              Abandonner
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={getProgress(enrollment) < 100}
              onClick={onFinalize}
            >
              Finaliser l'inscription
            </Button>
          </Inline>
        )
      }
    >
      <Stack gap={6}>
        <Flex justify="between">
          <Badge
            variant={(STATUS_CONFIG[enrollment.status] || STATUS_CONFIG.pending).variant}
            dot
          >
            {(STATUS_CONFIG[enrollment.status] || STATUS_CONFIG.pending).label}
          </Badge>
          <Muted>{getProgress(enrollment)}% complete</Muted>
        </Flex>

        <Stack gap={0}>
          <SubHeader>Etapes d'inscription</SubHeader>
          {ENROLLMENT_STEP_ORDER.map(stepKey => {
            const stepConfig = enrollment.config?.steps?.[stepKey];
            const stepData = enrollment.steps?.[stepKey] || {};
            const StepIcon = STEP_ICONS[stepKey] || FileText;
            const isRequired = stepConfig?.required !== false;
            const statusVariant = STEP_STATUS_VARIANTS[stepData.status] || 'default';

            if (!stepConfig) return null;

            return (
              <Stack key={stepKey} gap={1} className="py-4 border-b border-gray-100 last:border-0">
                <Flex justify="between">
                  <Inline gap={3}>
                    <StepIcon
                      size={14}
                      strokeWidth={1.5}
                      className={
                        stepData.status === 'completed'
                          ? 'text-emerald-500'
                          : stepData.status === 'skipped'
                          ? 'text-gray-400'
                          : 'text-gray-600'
                      }
                    />
                    <Stack gap={0}>
                      <span className="font-medium text-gray-900 text-sm">
                        {ENROLLMENT_STEP_LABELS[stepKey] || stepKey}
                      </span>
                      {!isRequired && <Muted>Optionnel</Muted>}
                      {stepData.skipReason && <Muted className="italic">{stepData.skipReason}</Muted>}
                    </Stack>
                  </Inline>
                  <Inline gap={2}>
                    <Badge variant={statusVariant} size="sm">
                      {stepData.status === 'completed' ? 'Fait' : stepData.status === 'skipped' ? 'Ignore' : stepData.status === 'in_progress' ? 'En cours' : 'En attente'}
                    </Badge>
                    {stepData.status === 'pending' && isRequired && enrollment.status === 'in_progress' && stepKey !== 'final_validation' && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => onCompleteStep(stepKey)}
                      >
                        Valider
                      </Button>
                    )}
                  </Inline>
                </Flex>
                {stepData.completedAt && (
                  <Muted className="ml-7">
                    Complete le {new Date(stepData.completedAt).toLocaleDateString('fr-FR')}
                  </Muted>
                )}
              </Stack>
            );
          })}
        </Stack>

        <Divider />

        <Stack gap={3}>
          <SubHeader>Notes</SubHeader>
          <Inline gap={2}>
            <Input
              type="text"
              placeholder="Ajouter une note..."
              value={noteText}
              onChange={e => setNoteText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddNote()}
              className="flex-1"
            />
            <IconButton
              icon={MessageSquare}
              variant="primary"
              onClick={handleAddNote}
              disabled={!noteText.trim()}
            />
          </Inline>
          <Stack gap={0}>
            {enrollment.notes?.map((note, i) => (
              <Stack key={i} gap={1} className="py-3 border-b border-gray-100 last:border-0">
                <span className="text-sm text-gray-700">{note.content}</span>
                <Muted>{new Date(note.createdAt).toLocaleDateString('fr-FR')}</Muted>
              </Stack>
            ))}
          </Stack>
        </Stack>
      </Stack>
    </Modal>
  );
}

// ============================================
// Main EnrollmentsDataset Component
// ============================================
export default function EnrollmentsDataset() {
  const navigate = useNavigate();
  const {
    enrollments, admittedCandidates, stats, loading,
    fetchEnrollments, fetchStats, fetchEnrollment, createEnrollment,
    currentEnrollment, updateStep, finalizeEnrollment,
    abandonEnrollment, addNote, clearCurrent,
  } = useEnrollmentStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [showDetail, setShowDetail] = useState(false);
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

  // Calculate progress for an enrollment
  const getProgress = useCallback((enrollment) => {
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
  }, []);

  // Get current step label
  const getCurrentStep = useCallback((enrollment) => {
    for (const key of ENROLLMENT_STEP_ORDER) {
      const sc = enrollment?.config?.steps?.[key];
      if (!sc || sc.required === false) continue;
      const s = enrollment?.steps?.[key]?.status;
      if (s !== 'completed' && s !== 'skipped') {
        return ENROLLMENT_STEP_LABELS[key] || key;
      }
    }
    return 'Termine';
  }, []);

  // Build unified list: admitted candidates (as virtual rows) + enrollments
  const unifiedList = useMemo(() => {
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
      if (statusFilter === 'admitted') continue;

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
  }, [enrollments, admittedCandidates, search, statusFilter, getProgress, getCurrentStep]);

  const handleStartEnrollment = async (candidate) => {
    setCreatingFor(candidate._id);
    try {
      const enrollment = await createEnrollment(candidate._id, null, null);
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

  const handleAddNote = async (noteText) => {
    if (!currentEnrollment) return;
    try {
      await addNote(currentEnrollment._id, noteText);
    } catch (err) {
      console.error('Error adding note:', err);
    }
  };

  const handleCloseDetail = () => {
    setShowDetail(false);
    setSelectedId(null);
    clearCurrent();
  };

  const handleRowClick = (row) => {
    if (row.type !== 'candidate') {
      setSelectedId(row._id);
    }
  };

  const admittedCount = admittedCandidates.length;
  const inProgressCount = stats?.in_progress || 0;
  const completedCount = stats?.completed || 0;
  const totalCount = (stats?.total || 0) + admittedCount;

  // Table columns configuration
  const columns = [
    {
      key: 'candidate',
      label: 'Candidat',
      render: (_, row) => {
        const snap = row.candidateSnapshot || {};
        return (
          <Stack gap={0}>
            <span className="font-medium text-gray-900">
              {snap.firstName} {snap.lastName}
            </span>
            <Muted>{snap.email}</Muted>
          </Stack>
        );
      },
    },
    {
      key: 'program',
      label: 'Programme',
      render: (_, row) => {
        const snap = row.candidateSnapshot || {};
        return row.cursusId?.name || snap.program || '-';
      },
    },
    {
      key: 'progress',
      label: 'Progression',
      render: (_, row) => {
        if (row.type === 'candidate') {
          return <Muted>-</Muted>;
        }
        return (
          <Inline gap={2}>
            <ProgressBar
              value={row.progress}
              size="sm"
              color={row.progress === 100 ? 'success' : 'primary'}
              className="w-24"
            />
            <Muted>{row.progress}%</Muted>
          </Inline>
        );
      },
    },
    {
      key: 'currentStep',
      label: 'Etape',
      muted: true,
    },
    {
      key: 'status',
      label: 'Statut',
      render: (_, row) => {
        const cfg = STATUS_CONFIG[row.status] || STATUS_CONFIG.pending;
        return <Badge variant={cfg.variant} dot>{cfg.label}</Badge>;
      },
    },
    {
      key: 'createdAt',
      label: 'Date',
      muted: true,
      render: (val) => new Date(val).toLocaleDateString('fr-FR'),
    },
    {
      key: 'actions',
      label: '',
      render: (_, row) => {
        if (row.type === 'candidate') {
          const isCreating = creatingFor === row._id;
          return (
            <Button
              variant="primary"
              size="sm"
              icon={isCreating ? undefined : PlayCircle}
              loading={isCreating}
              onClick={(e) => {
                e.stopPropagation();
                handleStartEnrollment(row.candidate);
              }}
            >
              Demarrer
            </Button>
          );
        }
        return <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400" />;
      },
    },
  ];

  return (
    <Page>
      <PageHeader
        title="Inscriptions"
        subtitle="Pipeline d'inscription post-admission"
        actions={
          <Button
            variant="ghost"
            size="sm"
            icon={RefreshCw}
            onClick={() => { fetchEnrollments(); fetchStats(); }}
          >
            Actualiser
          </Button>
        }
      />

      <StatsGrid columns={5}>
        <StatCard label="Total" value={totalCount} color="gray" />
        <StatCard label="Admis (a inscrire)" value={admittedCount} color="amber" />
        <StatCard label="En cours" value={inProgressCount} color="blue" />
        <StatCard label="Inscrits" value={completedCount} color="green" />
        <StatCard label="Abandonnes" value={stats?.abandoned || 0} color="red" />
      </StatsGrid>

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher un candidat..."
      >
        <FilterSelect
          value={statusFilter}
          onChange={setStatusFilter}
          options={STATUS_OPTIONS.slice(1)}
          placeholder="Tous"
        />
      </FilterBar>

      {loading && enrollments.length === 0 && admittedCandidates.length === 0 ? (
        <Stack className="py-12">
          <Flex justify="center">
            <LoadingSpinner size="lg" />
          </Flex>
          <Flex justify="center">
            <Muted>Chargement...</Muted>
          </Flex>
        </Stack>
      ) : unifiedList.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="Aucun candidat admis"
          description="Les candidats apparaissent ici quand ils atteignent le statut 'Admis' dans le pipeline d'admission."
        />
      ) : (
        <DataTable
          columns={columns}
          data={unifiedList}
          onRowClick={handleRowClick}
          emptyMessage="Aucune inscription"
          emptyIcon={ClipboardList}
        />
      )}

      <EnrollmentDetailModal
        enrollment={showDetail ? currentEnrollment : null}
        onClose={handleCloseDetail}
        onCompleteStep={handleCompleteStep}
        onFinalize={handleFinalize}
        onAbandon={handleAbandon}
        onAddNote={handleAddNote}
      />
    </Page>
  );
}
