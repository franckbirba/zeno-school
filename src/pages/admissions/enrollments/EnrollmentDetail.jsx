import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ClipboardList, User, FileText, CreditCard, Shield, Users,
  CheckCircle2, MessageSquare, ArrowLeft,
} from 'lucide-react';
import useEnrollmentStore from '../../../store/enrollmentStore';
import { ENROLLMENT_STEP_ORDER, ENROLLMENT_STEP_LABELS } from '../../../constants/admissionStatus';
import {
  Page, PageHeader,
  Stack, Flex, Inline,
  Badge, ProgressBar,
  Button, IconButton, Input,
  SubHeader, Muted,
  LoadingSpinner,
  Card,
  Toast, useToast,
  ConfirmDialog, useConfirmDialog,
} from '../../../components/ui';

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

export default function EnrollmentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    currentEnrollment, fetchEnrollment, updateStep,
    finalizeEnrollment, abandonEnrollment, addNote,
    fetchEnrollments, fetchStats,
  } = useEnrollmentStore();

  const [noteText, setNoteText] = useState('');
  const [abandonReason, setAbandonReason] = useState('');
  const [showAbandonInput, setShowAbandonInput] = useState(false);
  const [loading, setLoading] = useState(true);
  const { showToast, toastProps } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

  useEffect(() => {
    if (id) {
      setLoading(true);
      fetchEnrollment(id).finally(() => setLoading(false));
    }
  }, [id]);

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

  const handleCompleteStep = async (step) => {
    if (!currentEnrollment) return;
    try {
      await updateStep(currentEnrollment._id, step, null, 'completed');
      fetchEnrollment(currentEnrollment._id);
    } catch (err) {
      showToast(`Erreur: ${err.message}`, 'error');
    }
  };

  const handleFinalize = () => {
    if (!currentEnrollment) return;
    showConfirm({
      title: 'Finaliser l\'inscription',
      message: 'Un compte etudiant et un compte utilisateur seront crees.',
      variant: 'warning',
      onConfirm: async () => {
        try {
          await finalizeEnrollment(currentEnrollment._id);
          fetchEnrollments();
          fetchStats();
          navigate('/enrollments');
        } catch (err) {
          showToast(`Erreur: ${err.message}`, 'error');
        }
      }
    });
  };

  const handleAbandon = () => {
    setAbandonReason('');
    setShowAbandonInput(true);
  };

  const handleConfirmAbandon = async () => {
    if (!abandonReason.trim()) return;
    try {
      await abandonEnrollment(currentEnrollment._id, abandonReason.trim());
      fetchEnrollments();
      fetchStats();
      navigate('/enrollments');
    } catch (err) {
      showToast(`Erreur: ${err.message}`, 'error');
    }
  };

  const handleAddNote = async () => {
    if (!noteText.trim() || !currentEnrollment) return;
    try {
      await addNote(currentEnrollment._id, noteText.trim());
      setNoteText('');
    } catch (err) {
      showToast(`Erreur: ${err.message}`, 'error');
    }
  };

  if (loading) {
    return (
      <Page>
        <Flex justify="center" className="py-24">
          <LoadingSpinner size="lg" />
        </Flex>
      </Page>
    );
  }

  if (!currentEnrollment) {
    return (
      <Page>
        <PageHeader
          title="Inscription introuvable"
          actions={
            <Button variant="ghost" icon={ArrowLeft} onClick={() => navigate('/enrollments')}>
              Retour
            </Button>
          }
        />
      </Page>
    );
  }

  const enrollment = currentEnrollment;
  const snap = enrollment.candidateSnapshot || {};
  const progress = getProgress(enrollment);

  return (
    <Page>
      <PageHeader
        title={`${snap.firstName || ''} ${snap.lastName || ''}`}
        subtitle={snap.email}
        actions={
          <Inline gap={2}>
            <Button variant="ghost" icon={ArrowLeft} onClick={() => navigate('/enrollments')}>
              Retour
            </Button>
            {enrollment.status === 'in_progress' && (
              <>
                <Button variant="danger" size="sm" onClick={handleAbandon}>
                  Abandonner
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  disabled={progress < 100}
                  onClick={handleFinalize}
                >
                  Finaliser l'inscription
                </Button>
              </>
            )}
          </Inline>
        }
      />

      {/* Abandon reason input (shown inline instead of modal) */}
      {showAbandonInput && (
        <Card className="mb-4">
          <Stack gap={3}>
            <SubHeader>Raison de l'abandon</SubHeader>
            <Inline gap={2}>
              <Input
                type="text"
                placeholder="Raison de l'abandon..."
                value={abandonReason}
                onChange={(e) => setAbandonReason(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleConfirmAbandon()}
                className="flex-1"
              />
              <Button variant="ghost" onClick={() => setShowAbandonInput(false)}>
                Annuler
              </Button>
              <Button variant="danger" disabled={!abandonReason.trim()} onClick={handleConfirmAbandon}>
                Confirmer
              </Button>
            </Inline>
          </Stack>
        </Card>
      )}

      {/* Status & Progress */}
      <Card className="mb-4">
        <Flex justify="between" align="center">
          <Badge
            variant={(STATUS_CONFIG[enrollment.status] || STATUS_CONFIG.pending).variant}
            dot
          >
            {(STATUS_CONFIG[enrollment.status] || STATUS_CONFIG.pending).label}
          </Badge>
          <Inline gap={3}>
            <ProgressBar
              value={progress}
              size="sm"
              color={progress === 100 ? 'success' : 'primary'}
              className="w-32"
            />
            <Muted>{progress}% complete</Muted>
          </Inline>
        </Flex>
      </Card>

      {/* Steps */}
      <Card className="mb-4">
        <SubHeader className="mb-4">Etapes d'inscription</SubHeader>
        <Stack gap={0}>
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
                      size={18}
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
                      <SubHeader>
                        {ENROLLMENT_STEP_LABELS[stepKey] || stepKey}
                      </SubHeader>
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
                        onClick={() => handleCompleteStep(stepKey)}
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
      </Card>

      {/* Notes */}
      <Card>
        <SubHeader className="mb-3">Notes</SubHeader>
        <Inline gap={2} className="mb-4">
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
              <Muted>{note.content}</Muted>
              <Muted>{new Date(note.createdAt).toLocaleDateString('fr-FR')}</Muted>
            </Stack>
          ))}
        </Stack>
      </Card>

      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </Page>
  );
}
