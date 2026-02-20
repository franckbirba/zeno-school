import { useState } from 'react';
import {
  Calendar, MapPin, Video, User, CheckCircle, ArrowLeft, Clock, XCircle,
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { useEntityDetail } from '../../../hooks/useEntityDetail';
import {
  Page, PageHeader,
  Stack, Flex, Inline,
  Badge, Card, SubHeader,
  Button,
  FormField, Input, Select, Textarea,
  Text, Strong, Muted, Label,
  LoadingSpinner,
  Toast, useToast,
  ConfirmDialog, useConfirmDialog,
} from '../../../components/ui';

const STATUS_CONFIG = {
  available: { label: 'Disponible', variant: 'success' },
  booked: { label: 'Reserve', variant: 'purple' },
  completed: { label: 'Complete', variant: 'default' },
  cancelled: { label: 'Annule', variant: 'error' },
};

const TYPE_LABELS = {
  motivation: 'Motivation',
  technical: 'Technique',
  project_defense: 'Soutenance',
};

export default function InterviewSlotDetail() {
  const { entity: slot, loading, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'interviewSlots',
    fetchAction: 'fetchInterviewSlots',
  });

  const cancelInterviewBooking = useApiStore((s) => s.cancelInterviewBooking);
  const fetchInterviewSlots = useApiStore((s) => s.fetchInterviewSlots);
  const deleteInterviewSlot = useApiStore((s) => s.deleteInterviewSlot);
  const { showToast, toastProps } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

  const [notesForm, setNotesForm] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelForm, setShowCancelForm] = useState(false);
  const [saving, setSaving] = useState(false);

  // Initialize notes form from slot data when first needed
  const getNotesForm = () => {
    if (notesForm) return notesForm;
    const notes = slot?.interviewNotes || {};
    const form = {
      motivation: notes.motivation || { comments: '', score: '' },
      presentation: notes.presentation || { comments: '', score: '' },
      softSkills: notes.softSkills || { comments: '', score: '' },
      decision: notes.decision || 'pending',
      comments: notes.comments || '',
    };
    setNotesForm(form);
    return form;
  };

  const handleSaveNotes = async () => {
    const form = getNotesForm();
    setSaving(true);
    try {
      const { getApiUrl } = await import('../../../config/api.js');
      const { useAuthStore } = await import('../../../store/authStore');
      const token = useAuthStore.getState().token;
      const response = await fetch(`${getApiUrl()}/interview-slots/${slot._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ interviewNotes: form }),
      });
      const data = await response.json();
      if (data.success) {
        showToast('Notes enregistrees', 'success');
        fetchInterviewSlots();
      } else {
        showToast(`Erreur: ${data.error}`, 'error');
      }
    } catch {
      showToast('Erreur lors de la sauvegarde', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleMarkCompleted = async () => {
    const form = getNotesForm();
    setSaving(true);
    try {
      const { getApiUrl } = await import('../../../config/api.js');
      const { useAuthStore } = await import('../../../store/authStore');
      const token = useAuthStore.getState().token;
      const response = await fetch(`${getApiUrl()}/interview-slots/${slot._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: 'completed', interviewNotes: form }),
      });
      const data = await response.json();
      if (data.success) {
        showToast('Entretien marque comme complete', 'success');
        fetchInterviewSlots();
      } else {
        showToast(`Erreur: ${data.error}`, 'error');
      }
    } catch {
      showToast('Erreur lors de la mise a jour', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!cancelReason.trim()) {
      showToast('Veuillez saisir un motif d\'annulation', 'warning');
      return;
    }
    setSaving(true);
    try {
      const { getApiUrl } = await import('../../../config/api.js');
      const { useAuthStore } = await import('../../../store/authStore');
      const token = useAuthStore.getState().token;
      const response = await fetch(`${getApiUrl()}/interview-slots/${slot._id}/cancel`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          candidateEmail: slot.candidateEmail,
          reason: cancelReason,
        }),
      });
      const data = await response.json();
      if (data.success) {
        showToast('Reservation annulee', 'success');
        setShowCancelForm(false);
        setCancelReason('');
        fetchInterviewSlots();
      } else {
        showToast(`Erreur: ${data.error}`, 'error');
      }
    } catch {
      showToast('Erreur lors de l\'annulation', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    showConfirm({
      title: 'Supprimer le creneau',
      message: 'Voulez-vous vraiment supprimer ce creneau ?',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await deleteInterviewSlot(slot._id);
          showToast('Creneau supprime', 'success');
          navigate('/interview-slots');
        } catch {
          showToast('Erreur lors de la suppression', 'error');
        }
      },
    });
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

  if (!slot) {
    return (
      <Page>
        <PageHeader
          title="Creneau introuvable"
          actions={
            <Button variant="ghost" icon={ArrowLeft} onClick={() => navigate('/interview-slots')}>
              Retour
            </Button>
          }
        />
      </Page>
    );
  }

  const statusConf = STATUS_CONFIG[slot.status] || STATUS_CONFIG.available;
  const isBooked = slot.status === 'booked';
  const isCompleted = slot.status === 'completed';
  const isAvailable = slot.status === 'available';
  const showNotes = isBooked || isCompleted;

  // Lazy-init notes form for booked/completed slots
  const form = showNotes ? getNotesForm() : null;

  const totalScore = form
    ? (parseFloat(form.motivation.score || 0) + parseFloat(form.presentation.score || 0) + parseFloat(form.softSkills.score || 0)).toFixed(1)
    : '0';

  return (
    <Page>
      <PageHeader
        title={slot.title || 'Creneau d\'entretien'}
        subtitle={
          slot.date
            ? new Date(slot.date).toLocaleDateString('fr-FR', {
                weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
              }) + ` - ${slot.startTime} - ${slot.endTime}`
            : ''
        }
        actions={
          <Inline gap={2}>
            <Button variant="ghost" icon={ArrowLeft} onClick={() => navigate('/interview-slots')}>
              Retour
            </Button>
            {isAvailable && (
              <Button variant="danger" size="sm" onClick={handleDelete}>
                Supprimer
              </Button>
            )}
          </Inline>
        }
      />

      {/* Status & Info */}
      <Card className="mb-4">
        <Flex justify="between" align="center" className="mb-4">
          <Badge variant={statusConf.variant} dot size="lg">{statusConf.label}</Badge>
          {slot.type && (
            <Badge variant="info">{TYPE_LABELS[slot.type] || slot.type}</Badge>
          )}
        </Flex>

        <div className="grid grid-cols-2 gap-4">
          <FormField label="Lieu">
            <Inline gap={2}>
              {slot.meetingLink ? (
                <>
                  <Video size={16} strokeWidth={1.75} className="text-primary-500" />
                  <a
                    href={slot.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary-600 hover:underline"
                  >
                    Rejoindre la visio
                  </a>
                </>
              ) : (
                <>
                  <MapPin size={16} strokeWidth={1.75} className="text-gray-400" />
                  <Text className="text-sm">{slot.location || 'Non defini'}</Text>
                </>
              )}
            </Inline>
          </FormField>

          <FormField label="Horaire">
            <Inline gap={2}>
              <Clock size={16} strokeWidth={1.75} className="text-gray-400" />
              <Text className="text-sm">{slot.startTime} - {slot.endTime}</Text>
            </Inline>
          </FormField>
        </div>
      </Card>

      {/* Candidate */}
      {slot.candidateName && (
        <Card className="mb-4">
          <SubHeader className="mb-3">Candidat</SubHeader>
          <Inline gap={3}>
            <User size={20} strokeWidth={1.75} className="text-gray-400" />
            <Stack gap={0}>
              <Strong>{slot.candidateName}</Strong>
              <Muted>{slot.candidateEmail}</Muted>
            </Stack>
          </Inline>
        </Card>
      )}

      {/* Interviewers */}
      {slot.interviewers && slot.interviewers.length > 0 && (
        <Card className="mb-4">
          <SubHeader className="mb-3">Intervenants</SubHeader>
          <Stack gap={2}>
            {slot.interviewers.map((interviewer, idx) => (
              <Inline key={idx} gap={2}>
                <User size={16} strokeWidth={1.75} className="text-gray-400" />
                <Text className="text-sm">{interviewer.name || interviewer.email}</Text>
              </Inline>
            ))}
          </Stack>
        </Card>
      )}

      {/* Interview Notes */}
      {showNotes && form && (
        <Card className="mb-4">
          <SubHeader className="mb-4">Notes d'entretien</SubHeader>

          {/* Motivation / 7 */}
          <div className="border-l-4 border-primary-500 pl-4 mb-4">
            <Label>
              Motivation <Strong className="text-primary-600">/7</Strong>
            </Label>
            <Inline gap={2} className="mb-2">
              <Input
                type="number"
                min="0"
                max="7"
                step="0.5"
                value={form.motivation.score}
                onChange={(e) => setNotesForm({...form, motivation: {...form.motivation, score: e.target.value}})}
                className="w-24"
                placeholder="0"
              />
              <Text className="flex items-center text-gray-500 text-sm">/ 7</Text>
            </Inline>
            <Textarea
              value={form.motivation.comments}
              onChange={(e) => setNotesForm({...form, motivation: {...form.motivation, comments: e.target.value}})}
              rows={2}
              placeholder="Commentaires sur la motivation du candidat..."
            />
          </div>

          {/* Presentation / 3 */}
          <div className="border-l-4 border-emerald-500 pl-4 mb-4">
            <Label>
              Presentation <Strong className="text-emerald-600">/3</Strong>
            </Label>
            <Inline gap={2} className="mb-2">
              <Input
                type="number"
                min="0"
                max="3"
                step="0.5"
                value={form.presentation.score}
                onChange={(e) => setNotesForm({...form, presentation: {...form.presentation, score: e.target.value}})}
                className="w-24"
                placeholder="0"
              />
              <Text className="flex items-center text-gray-500 text-sm">/ 3</Text>
            </Inline>
            <Textarea
              value={form.presentation.comments}
              onChange={(e) => setNotesForm({...form, presentation: {...form.presentation, comments: e.target.value}})}
              rows={2}
              placeholder="Commentaires sur la presentation..."
            />
          </div>

          {/* Soft Skills / 10 */}
          <div className="border-l-4 border-violet-500 pl-4 mb-4">
            <Label>
              Soft Skills <Strong className="text-violet-600">/10</Strong>
            </Label>
            <Inline gap={2} className="mb-2">
              <Input
                type="number"
                min="0"
                max="10"
                step="0.5"
                value={form.softSkills.score}
                onChange={(e) => setNotesForm({...form, softSkills: {...form.softSkills, score: e.target.value}})}
                className="w-24"
                placeholder="0"
              />
              <Text className="flex items-center text-gray-500 text-sm">/ 10</Text>
            </Inline>
            <Textarea
              value={form.softSkills.comments}
              onChange={(e) => setNotesForm({...form, softSkills: {...form.softSkills, comments: e.target.value}})}
              rows={2}
              placeholder="Communication, esprit d'equipe, adaptabilite..."
            />
          </div>

          {/* Total Score */}
          <Card className="mb-4 bg-gray-50">
            <Muted className="text-sm font-medium">Score total</Muted>
            <Strong className="text-2xl">
              {totalScore} <Text className="text-lg text-gray-500">/ 20</Text>
            </Strong>
          </Card>

          <FormField label="Decision" className="mb-4">
            <Select
              value={form.decision}
              onChange={(val) => setNotesForm({...form, decision: val})}
              options={[
                { value: 'pending', label: 'En attente' },
                { value: 'accepted', label: 'Accepte' },
                { value: 'rejected', label: 'Refuse' },
              ]}
            />
          </FormField>

          <FormField label="Commentaires" className="mb-4">
            <Textarea
              value={form.comments}
              onChange={(e) => setNotesForm({...form, comments: e.target.value})}
              rows={3}
              placeholder="Remarques supplementaires..."
            />
          </FormField>

          <Button
            onClick={handleSaveNotes}
            loading={saving}
            className="w-full"
          >
            Enregistrer les notes
          </Button>
        </Card>
      )}

      {/* Cancel Booking */}
      {isBooked && (
        <Card className="mb-4">
          {!showCancelForm ? (
            <Inline gap={3}>
              <Button
                variant="danger-ghost"
                icon={XCircle}
                onClick={() => setShowCancelForm(true)}
              >
                Annuler le rendez-vous
              </Button>
              <Button
                variant="primary"
                icon={CheckCircle}
                onClick={handleMarkCompleted}
                loading={saving}
              >
                Marquer comme complete
              </Button>
            </Inline>
          ) : (
            <Stack gap={3}>
              <SubHeader>Motif d'annulation</SubHeader>
              <Textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                rows={3}
                placeholder="Veuillez indiquer le motif de l'annulation..."
              />
              <Inline gap={3}>
                <Button
                  variant="danger"
                  onClick={handleCancelBooking}
                  loading={saving}
                  disabled={!cancelReason.trim()}
                >
                  Confirmer l'annulation
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setShowCancelForm(false);
                    setCancelReason('');
                  }}
                >
                  Retour
                </Button>
              </Inline>
            </Stack>
          )}
        </Card>
      )}

      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </Page>
  );
}
