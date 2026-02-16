import { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardList, RefreshCw, PlayCircle, ChevronRight,
} from 'lucide-react';
import useEnrollmentStore from '../../../store/enrollmentStore';
import { useURLSearch, useURLFilter } from '../../../hooks/useURLState';
import {
  Page, PageHeader, StatsGrid, StatCard, FilterBar, FilterSelect,
  DataTable, Stack, Flex, Inline,
  Badge, ProgressBar, Button, SubHeader, Muted,
  LoadingSpinner, EmptyState, Toast, useToast, ConfirmDialog, useConfirmDialog,
} from '../../../components/ui';
import { ENROLLMENT_STEP_ORDER, ENROLLMENT_STEP_LABELS } from '../../../constants/admissionStatus';

const STATUS_CONFIG = {
  pending: { label: 'En attente', variant: 'default' },
  in_progress: { label: 'En cours', variant: 'info' },
  completed: { label: 'Inscrit', variant: 'success' },
  abandoned: { label: 'Abandonne', variant: 'error' },
  cancelled: { label: 'Annule', variant: 'default' },
  admitted: { label: 'Admis', variant: 'warning' },
};

const STATUS_OPTIONS = [
  { value: '', label: 'Tous' },
  { value: 'admitted', label: 'Admis (a inscrire)' },
  { value: 'in_progress', label: 'En cours' },
  { value: 'completed', label: 'Inscrits' },
  { value: 'abandoned', label: 'Abandonnes' },
];

// ============================================
// Main EnrollmentsDataset Component
// ============================================
export default function EnrollmentsDataset() {
  const navigate = useNavigate();
  const {
    enrollments, admittedCandidates, stats, loading,
    fetchEnrollments, fetchStats, createEnrollment,
  } = useEnrollmentStore();

  const [search, setSearch] = useURLSearch();
  const [statusFilter, setStatusFilter] = useURLFilter('status', '');
  const [creatingFor, setCreatingFor] = useState(null);
  const { showToast, toastProps } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

  useEffect(() => {
    fetchEnrollments();
    fetchStats();
  }, []);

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
        navigate(`/enrollments/${enrollment._id}`);
      }
    } catch (err) {
      showToast(`Erreur: ${err.message}`, 'error');
    } finally {
      setCreatingFor(null);
    }
  };

  const handleRowClick = (row) => {
    if (row.type !== 'candidate') {
      navigate(`/enrollments/${row._id}`);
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
            <SubHeader>
              {snap.firstName} {snap.lastName}
            </SubHeader>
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

      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </Page>
  );
}
