import { useState } from 'react';
import {
  Calendar, Clock, MapPin, Video, User, Mail, Edit2, Trash2,
  CheckCircle, XCircle, UserX, ArrowLeft, FileText, Send, LinkIcon,
} from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import { useEntityDetail } from '../../hooks/useEntityDetail';
import { useURLTab } from '../../hooks/useURLState';
import { getApiUrl } from '../../config/api.js';
import { useAuthStore } from '../../store/authStore';
import {
  Page, PageHeader,
  Stack, Flex, Inline,
  Badge, Card, CardContent, SubHeader,
  Button,
  Tabs, Tab, TabPanel,
  Textarea,
  Text, Strong, Muted, Label,
  LoadingSpinner, EmptyState,
  Toast, useToast,
  ConfirmDialog, useConfirmDialog,
} from '../../components/ui';

const STATUS_CONFIG = {
  available:  { label: 'Disponible',  variant: 'success' },
  booked:     { label: 'Reserve',     variant: 'purple' },
  confirmed:  { label: 'Confirme',    variant: 'info' },
  completed:  { label: 'Termine',     variant: 'default' },
  cancelled:  { label: 'Annule',      variant: 'error' },
  'no-show':  { label: 'Absent',      variant: 'warning' },
};

const TYPE_LABELS = {
  interview:        'Entretien',
  'parent-teacher': 'Reunion parent-enseignant',
  partner:          'Partenaire',
  orientation:      'Orientation',
  staff:            'Staff',
  general:          'General',
};

function InfoItem({ icon: Icon, label, children }) {
  if (!children) return null;
  return (
    <Flex align="start" gap="sm" className="py-1.5">
      <Icon size={15} className="text-gray-400 mt-0.5 shrink-0" />
      <div>
        <Muted className="text-xs">{label}</Muted>
        <Text className="text-sm">{children}</Text>
      </div>
    </Flex>
  );
}

export default function MeetingSlotDetail() {
  const { entity: slot, loading, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'meetingSlots',
    fetchAction: 'fetchMeetingSlots',
  });

  const [activeTab, setActiveTab] = useURLTab('apercu');

  const fetchMeetingSlots = useApiStore((s) => s.fetchMeetingSlots);
  const deleteMeetingSlot = useApiStore((s) => s.deleteMeetingSlot);
  const { showToast, toastProps } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

  const [saving, setSaving] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [showCancelForm, setShowCancelForm] = useState(false);

  // ---- API helpers ----

  const callAction = async (action, body = {}) => {
    setSaving(true);
    try {
      const token = useAuthStore.getState().token;
      const response = await fetch(`${getApiUrl()}/meeting-slots/${slot._id}/${action}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (data.success) {
        fetchMeetingSlots();
        return true;
      }
      showToast(`Erreur: ${data.error || 'Action echouee'}`, 'error');
      return false;
    } catch {
      showToast('Erreur lors de l\'action', 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleConfirm = async () => {
    const ok = await callAction('confirm');
    if (ok) showToast('Rendez-vous confirme', 'success');
  };

  const handleComplete = async () => {
    const ok = await callAction('complete');
    if (ok) showToast('Rendez-vous marque comme termine', 'success');
  };

  const handleNoShow = async () => {
    const ok = await callAction('no-show');
    if (ok) showToast('Participant marque absent', 'success');
  };

  const handleCancel = async () => {
    if (!cancelReason.trim()) {
      showToast('Veuillez saisir un motif d\'annulation', 'warning');
      return;
    }
    const ok = await callAction('cancel', { reason: cancelReason });
    if (ok) {
      showToast('Reservation annulee', 'success');
      setShowCancelForm(false);
      setCancelReason('');
    }
  };

  const handleDelete = () => {
    showConfirm({
      title: 'Supprimer le creneau',
      message: 'Voulez-vous vraiment supprimer ce creneau de rendez-vous ?',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await deleteMeetingSlot(slot._id);
          showToast('Creneau supprime', 'success');
          navigate('/meeting-slots');
        } catch {
          showToast('Erreur lors de la suppression', 'error');
        }
      },
    });
  };

  // ---- Loading / not found ----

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
            <Button variant="ghost" icon={ArrowLeft} onClick={() => navigate('/meeting-slots')}>
              Retour
            </Button>
          }
        />
      </Page>
    );
  }

  // ---- Derived data ----

  const statusConf = STATUS_CONFIG[slot.status] || STATUS_CONFIG.available;
  const isAvailable = slot.status === 'available';
  const isBooked = slot.status === 'booked';
  const isConfirmed = slot.status === 'confirmed';
  const isFinal = ['completed', 'no-show', 'cancelled'].includes(slot.status);

  const hostName = slot.host
    ? (typeof slot.host === 'object'
        ? `${slot.host.firstName || ''} ${slot.host.lastName || ''}`.trim() || slot.host.email
        : slot.host)
    : null;

  const hostEmail = typeof slot.host === 'object' ? slot.host.email : null;

  const formattedDate = slot.date
    ? new Date(slot.date).toLocaleDateString('fr-FR', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      })
    : null;

  // ---- Render ----

  return (
    <Page>
      <PageHeader
        icon={Calendar}
        title={slot.sessionTitle || slot.title || 'Creneau de rendez-vous'}
        subtitle={formattedDate ? `${formattedDate} - ${slot.startTime || ''} - ${slot.endTime || ''}` : undefined}
        backPath="/meeting-slots"
        backIcon={ArrowLeft}
        actions={
          <Flex gap="sm">
            {!isFinal && (
              <Button
                icon={Edit2}
                variant="secondary"
                onClick={() => navigate(`/meeting-slots/${slot._id || slot.id}/edit`)}
              >
                Modifier
              </Button>
            )}
          </Flex>
        }
      >
        <Flex gap="sm" align="center">
          <Badge variant={statusConf.variant} dot size="lg">{statusConf.label}</Badge>
          {slot.meetingType && (
            <Badge variant="info">{TYPE_LABELS[slot.meetingType] || slot.meetingType}</Badge>
          )}
        </Flex>
      </PageHeader>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tab value="apercu">Apercu</Tab>
        <Tab value="reservations">Reservations</Tab>
        <Tab value="actions">Actions</Tab>
      </Tabs>

      {/* ===================== TAB: Apercu ===================== */}
      <TabPanel value="apercu" activeTab={activeTab}>
        <Stack gap="md" className="mt-4">
          {/* Meeting info */}
          <Card>
            <CardContent>
              <SubHeader className="mb-3">Informations du rendez-vous</SubHeader>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <InfoItem icon={FileText} label="Titre">
                  {slot.sessionTitle || slot.title || '—'}
                </InfoItem>
                <InfoItem icon={Calendar} label="Date">
                  {formattedDate || '—'}
                </InfoItem>
                <InfoItem icon={Clock} label="Horaire">
                  {slot.startTime && slot.endTime ? `${slot.startTime} - ${slot.endTime}` : '—'}
                </InfoItem>
                <InfoItem icon={Clock} label="Duree">
                  {slot.duration ? `${slot.duration} min` : '—'}
                </InfoItem>
                <InfoItem icon={MapPin} label="Lieu">
                  {slot.location || '—'}
                </InfoItem>
                {slot.meetingLink && (
                  <InfoItem icon={Video} label="Lien visio">
                    <a
                      href={slot.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:underline"
                    >
                      Rejoindre la visio
                    </a>
                  </InfoItem>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Host info */}
          {hostName && (
            <Card>
              <CardContent>
                <SubHeader className="mb-3">Intervenant</SubHeader>
                <Inline gap={3}>
                  <User size={20} className="text-gray-400" />
                  <Stack gap={0}>
                    <Strong>{hostName}</Strong>
                    {hostEmail && <Muted>{hostEmail}</Muted>}
                  </Stack>
                </Inline>
              </CardContent>
            </Card>
          )}

          {/* Participant info (if booked) */}
          {slot.participant && (
            <Card>
              <CardContent>
                <SubHeader className="mb-3">Participant</SubHeader>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <InfoItem icon={User} label="Nom">
                    {slot.participant.name || slot.participant.firstName
                      ? `${slot.participant.firstName || ''} ${slot.participant.lastName || ''}`.trim() || slot.participant.name
                      : '—'}
                  </InfoItem>
                  <InfoItem icon={Mail} label="Email">
                    {slot.participant.email || '—'}
                  </InfoItem>
                  {slot.participant.contactType && (
                    <InfoItem icon={User} label="Type de contact">
                      {slot.participant.contactType}
                    </InfoItem>
                  )}
                  {slot.bookedAt && (
                    <InfoItem icon={Calendar} label="Reserve le">
                      {new Date(slot.bookedAt).toLocaleDateString('fr-FR', {
                        day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
                      })}
                    </InfoItem>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Interview notes (for interview type) */}
          {slot.meetingType === 'interview' && slot.interviewNotes && (
            <Card>
              <CardContent>
                <SubHeader className="mb-3">Notes d'entretien</SubHeader>
                {slot.interviewNotes.comments && (
                  <div className="mb-3">
                    <Label>Commentaires</Label>
                    <Text className="text-sm whitespace-pre-wrap">{slot.interviewNotes.comments}</Text>
                  </div>
                )}
                {slot.interviewNotes.decision && (
                  <div>
                    <Label>Decision</Label>
                    <Badge variant={
                      slot.interviewNotes.decision === 'accepted' ? 'success'
                        : slot.interviewNotes.decision === 'rejected' ? 'error'
                        : 'default'
                    }>
                      {slot.interviewNotes.decision === 'accepted' ? 'Accepte'
                        : slot.interviewNotes.decision === 'rejected' ? 'Refuse'
                        : 'En attente'}
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Notes */}
          {slot.notes && (
            <Card>
              <CardContent>
                <SubHeader className="mb-3">Notes</SubHeader>
                <Text className="text-sm whitespace-pre-wrap">{slot.notes}</Text>
              </CardContent>
            </Card>
          )}
        </Stack>
      </TabPanel>

      {/* ===================== TAB: Reservations ===================== */}
      <TabPanel value="reservations" activeTab={activeTab}>
        <Stack gap="md" className="mt-4">
          {isAvailable && !slot.participant && (
            <EmptyState
              icon={Calendar}
              title="Aucune reservation"
              description="Ce creneau est disponible. Aucun participant n'a encore reserve."
            />
          )}

          {slot.participant && (
            <Card>
              <CardContent>
                <SubHeader className="mb-3">Details de la reservation</SubHeader>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <InfoItem icon={User} label="Participant">
                    {slot.participant.name || slot.participant.firstName
                      ? `${slot.participant.firstName || ''} ${slot.participant.lastName || ''}`.trim() || slot.participant.name
                      : '—'}
                  </InfoItem>
                  <InfoItem icon={Mail} label="Email">
                    {slot.participant.email || '—'}
                  </InfoItem>
                  {slot.participant.contactType && (
                    <InfoItem icon={User} label="Type de contact">
                      {slot.participant.contactType}
                    </InfoItem>
                  )}
                  {slot.bookedAt && (
                    <InfoItem icon={Calendar} label="Reserve le">
                      {new Date(slot.bookedAt).toLocaleDateString('fr-FR', {
                        day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
                      })}
                    </InfoItem>
                  )}
                </div>

                {/* Status-specific actions */}
                {(isBooked || isConfirmed) && (
                  <Flex gap="sm" className="mt-4 pt-4 border-t border-gray-100">
                    {isBooked && (
                      <Button
                        variant="primary"
                        icon={CheckCircle}
                        onClick={handleConfirm}
                        loading={saving}
                        size="sm"
                      >
                        Confirmer
                      </Button>
                    )}
                    <Button
                      variant="danger-ghost"
                      icon={XCircle}
                      onClick={() => setShowCancelForm(true)}
                      size="sm"
                    >
                      Annuler la reservation
                    </Button>
                  </Flex>
                )}
              </CardContent>
            </Card>
          )}

          {/* Invitations */}
          {slot.invitations && slot.invitations.length > 0 && (
            <Card>
              <CardContent>
                <SubHeader className="mb-3">Invitations envoyees</SubHeader>
                <Stack gap={2}>
                  {slot.invitations.map((inv, idx) => (
                    <Flex key={idx} align="center" justify="between" className="py-2 border-b border-gray-50 last:border-0">
                      <Inline gap={2}>
                        <Send size={18} className="text-gray-400" />
                        <div>
                          <Text className="text-sm">{inv.email || inv.name || '—'}</Text>
                          {inv.sentAt && (
                            <Muted className="text-xs">
                              Envoyee le {new Date(inv.sentAt).toLocaleDateString('fr-FR')}
                            </Muted>
                          )}
                        </div>
                      </Inline>
                      <Badge variant={inv.status === 'accepted' ? 'success' : inv.status === 'declined' ? 'error' : 'default'}>
                        {inv.status === 'accepted' ? 'Acceptee' : inv.status === 'declined' ? 'Refusee' : 'En attente'}
                      </Badge>
                    </Flex>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          )}

          {/* Send invitation link */}
          {isAvailable && (
            <Card>
              <CardContent>
                <SubHeader className="mb-3">Partager le lien de reservation</SubHeader>
                <Muted className="text-sm mb-3">
                  Partagez le lien de reservation pour permettre a un participant de reserver ce creneau.
                </Muted>
                <Button
                  variant="secondary"
                  icon={LinkIcon}
                  onClick={() => {
                    const bookingUrl = `${window.location.origin}/book/${slot._id || slot.id}`;
                    navigator.clipboard.writeText(bookingUrl);
                    showToast('Lien copie dans le presse-papier', 'success');
                  }}
                  size="sm"
                >
                  Copier le lien de reservation
                </Button>
              </CardContent>
            </Card>
          )}
        </Stack>
      </TabPanel>

      {/* ===================== TAB: Actions ===================== */}
      <TabPanel value="actions" activeTab={activeTab}>
        <Stack gap="md" className="mt-4">

          {/* Available actions */}
          {isAvailable && (
            <Card>
              <CardContent>
                <SubHeader className="mb-3">Actions disponibles</SubHeader>
                <Inline gap={3}>
                  <Button
                    variant="secondary"
                    icon={Edit2}
                    onClick={() => navigate(`/meeting-slots/${slot._id || slot.id}/edit`)}
                  >
                    Modifier
                  </Button>
                  <Button
                    variant="danger"
                    icon={Trash2}
                    onClick={handleDelete}
                  >
                    Supprimer
                  </Button>
                </Inline>
              </CardContent>
            </Card>
          )}

          {/* Booked actions */}
          {isBooked && (
            <Card>
              <CardContent>
                <SubHeader className="mb-3">Actions disponibles</SubHeader>
                {!showCancelForm ? (
                  <Inline gap={3}>
                    <Button
                      variant="primary"
                      icon={CheckCircle}
                      onClick={handleConfirm}
                      loading={saving}
                    >
                      Confirmer
                    </Button>
                    <Button
                      variant="danger-ghost"
                      icon={XCircle}
                      onClick={() => setShowCancelForm(true)}
                    >
                      Annuler la reservation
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
                        onClick={handleCancel}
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
              </CardContent>
            </Card>
          )}

          {/* Confirmed actions */}
          {isConfirmed && (
            <Card>
              <CardContent>
                <SubHeader className="mb-3">Actions disponibles</SubHeader>
                {!showCancelForm ? (
                  <Inline gap={3}>
                    <Button
                      variant="primary"
                      icon={CheckCircle}
                      onClick={handleComplete}
                      loading={saving}
                    >
                      Marquer termine
                    </Button>
                    <Button
                      variant="warning"
                      icon={UserX}
                      onClick={handleNoShow}
                      loading={saving}
                    >
                      Marquer absent
                    </Button>
                    <Button
                      variant="danger-ghost"
                      icon={XCircle}
                      onClick={() => setShowCancelForm(true)}
                    >
                      Annuler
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
                        onClick={handleCancel}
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
              </CardContent>
            </Card>
          )}

          {/* Final states: read-only */}
          {isFinal && (
            <Card>
              <CardContent>
                <SubHeader className="mb-3">Statut final</SubHeader>
                <Flex align="center" gap="sm">
                  <Badge variant={statusConf.variant} dot size="lg">{statusConf.label}</Badge>
                  <Muted className="text-sm">
                    {slot.status === 'completed' && 'Ce rendez-vous a ete realise.'}
                    {slot.status === 'no-show' && 'Le participant ne s\'est pas presente.'}
                    {slot.status === 'cancelled' && 'Ce rendez-vous a ete annule.'}
                  </Muted>
                </Flex>
                {slot.cancelReason && (
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <Label>Motif d'annulation</Label>
                    <Text className="text-sm">{slot.cancelReason}</Text>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </Stack>
      </TabPanel>

      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </Page>
  );
}
