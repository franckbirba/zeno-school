import { useState } from 'react';
import {
  Calendar, Clock, MapPin, Users, Edit2, Trash2,
  Send, RefreshCw, Mail, Target, UserPlus, ClipboardCheck,
  Globe, Tag, Hash,
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { useEntityDetail } from '../../../hooks/useEntityDetail';
import { useURLTab } from '../../../hooks/useURLState';
import { InvitationManager } from '../../shared/AudienceSelector';
import audienceService from '../../../services/audienceService';
import {
  Page, PageHeader,
  Stack, Flex, Grid,
  Badge, Card, CardContent,
  Button,
  Tabs, Tab, TabPanel,
  Text, Strong, Muted, Title,
  LoadingState, EmptyState,
  Toast, useToast,
  ConfirmDialog, useConfirmDialog,
  LabelValue,
} from '../../../components/ui';

const TYPE_CONFIG = {
  conference:  { label: 'Conférence',  variant: 'info' },
  workshop:    { label: 'Workshop',    variant: 'purple' },
  hackathon:   { label: 'Hackathon',   variant: 'warning' },
  career:      { label: 'Career Fair', variant: 'success' },
  social:      { label: 'Social',      variant: 'purple' },
  meeting:     { label: 'Réunion',     variant: 'default' },
};

const AUDIENCE_TYPE_LABELS = {
  students: 'Étudiants',
  candidates: 'Candidats',
  parents: 'Parents',
  partners: 'Partenaires',
  alumni: 'Alumni',
  staff: 'Staff',
  leads: 'Leads',
};

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

function StatBlock({ label, value, icon: Icon, color = 'blue' }) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    purple: 'bg-purple-50 text-purple-600',
    amber: 'bg-amber-50 text-amber-600',
  };
  return (
    <div className={`rounded-xl p-5 ${colorClasses[color] || colorClasses.blue}`}>
      <Flex align="center" gap={3}>
        <Icon size={20} />
        <div>
          <div className="text-3xl font-bold font-display">{value}</div>
          <Muted className="text-sm">{label}</Muted>
        </div>
      </Flex>
    </div>
  );
}

export default function EventDetail() {
  const { entity: event, loading, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'events',
    fetchAction: 'fetchEvents',
  });

  const deleteEvent = useApiStore((s) => s.deleteEvent);
  const [activeTab, setActiveTab] = useURLTab('apercu');
  const { showToast, toastProps } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

  // Invitation mode
  const [invitationMode, setInvitationMode] = useState(null); // null | 'invitation' | 'reminder' | 'communication'

  const handleDelete = async () => {
    const confirmed = await showConfirm({
      title: 'Supprimer cet événement ?',
      message: 'Cette action est irréversible. L\'événement et ses inscriptions seront supprimés.',
      confirmLabel: 'Supprimer',
      variant: 'danger',
    });
    if (!confirmed) return;
    try {
      await deleteEvent(event._id || event.id);
      navigate('/events');
      showToast('Événement supprimé', 'success');
    } catch {
      showToast('Erreur lors de la suppression', 'error');
    }
  };

  const handleSendInvitations = async (sendData) => {
    try {
      await audienceService.sendEventInvitations(event._id || event.id, sendData);
      showToast('Invitations envoyées avec succès', 'success');
      setInvitationMode(null);
    } catch (error) {
      showToast(`Erreur: ${error.message}`, 'error');
      throw error;
    }
  };

  if (loading || !event) {
    return <Page><LoadingState message="Chargement de l'événement..." /></Page>;
  }

  const typeConfig = TYPE_CONFIG[event.type] || { label: event.type, variant: 'default' };
  const eventDate = new Date(event.startDate || event.date);
  const isPast = eventDate < new Date();
  const registrations = event.registrations || [];
  const audienceTypes = event.audience?.contactTypes || [];
  const isCustomAudience = event.audience?.type === 'custom';

  const tabs = [
    { id: 'apercu', label: 'Aperçu', icon: Calendar },
    { id: 'audience', label: 'Audience', icon: Target },
    { id: 'invitations', label: 'Invitations', icon: Send },
    { id: 'inscriptions', label: 'Inscriptions', icon: UserPlus },
  ];

  return (
    <Page>
      <PageHeader
        title={event.name || event.title}
        subtitle={
          <Flex gap={2} align="center">
            <Badge variant={typeConfig.variant}>{typeConfig.label}</Badge>
            <Badge variant={isPast ? 'default' : 'success'}>{isPast ? 'Terminé' : 'À venir'}</Badge>
          </Flex>
        }
        backAction={() => navigate('/events')}
        actions={
          <Flex gap={2}>
            {!isPast && (
              <Button variant="secondary" icon={ClipboardCheck} onClick={() => navigate(`/events/${event._id || event.id}/checkin`)}>
                Check-in
              </Button>
            )}
            <Button variant="secondary" icon={Edit2} onClick={() => navigate(`/events/${event._id || event.id}/edit`)}>
              Modifier
            </Button>
            <Button variant="danger-ghost" icon={Trash2} onClick={handleDelete}>
              Supprimer
            </Button>
          </Flex>
        }
      />

      <Card>
        <CardContent>
          <Stack gap={4}>
            <Tabs value={activeTab} onChange={setActiveTab}>
              {tabs.map(tab => (
                <Tab key={tab.id} value={tab.id} icon={tab.icon}>{tab.label}</Tab>
              ))}
            </Tabs>

            {/* Aperçu Tab */}
            <TabPanel value="apercu" activeValue={activeTab}>
              <Stack gap={6}>
                {/* Stats */}
                <Grid cols={3} gap={4}>
                  <StatBlock label="Capacité" value={event.capacity || '—'} icon={Users} color="blue" />
                  <StatBlock label="Inscrits" value={registrations.length} icon={UserPlus} color="emerald" />
                  <StatBlock label="Audience" value={isCustomAudience ? audienceTypes.length + ' type(s)' : 'Tous'} icon={Target} color="purple" />
                </Grid>

                {/* Event Info */}
                <Grid cols={2} gap={6}>
                  <Stack gap={4}>
                    <Title className="text-lg">Détails</Title>
                    <Stack gap={3}>
                      <LabelValue
                        label="Date"
                        value={formatDate(event.startDate || event.date)}
                        icon={Calendar}
                        horizontal
                      />
                      <LabelValue
                        label="Horaires"
                        value={`${event.startTime || '—'} — ${event.endTime || '—'}`}
                        icon={Clock}
                        horizontal
                      />
                      <LabelValue
                        label="Lieu"
                        value={event.location || event.venue || '—'}
                        icon={MapPin}
                        horizontal
                      />
                      <LabelValue
                        label="Type"
                        value={typeConfig.label}
                        icon={Tag}
                        horizontal
                      />
                      <LabelValue
                        label="Capacité"
                        value={event.capacity || '—'}
                        icon={Hash}
                        horizontal
                      />
                    </Stack>
                  </Stack>

                  <Stack gap={4}>
                    <Title className="text-lg">Description</Title>
                    <Text className="text-base leading-relaxed">
                      {event.description || 'Aucune description.'}
                    </Text>

                    {event.registrationSettings?.registrationRequired && (
                      <Stack gap={2}>
                        <Title className="text-lg">Inscriptions</Title>
                        <Stack gap={1}>
                          <Flex gap={2} align="center">
                            <Badge variant="info">Inscription requise</Badge>
                          </Flex>
                          {event.registrationSettings.maxRegistrations > 0 && (
                            <Muted className="text-sm">Limite : {event.registrationSettings.maxRegistrations} places</Muted>
                          )}
                          {event.registrationSettings.registrationDeadline && (
                            <Muted className="text-sm">Date limite : {formatDate(event.registrationSettings.registrationDeadline)}</Muted>
                          )}
                          {event.registrationSettings.requiresApproval && (
                            <Muted className="text-sm">Approbation requise</Muted>
                          )}
                          {event.registrationSettings.allowWaitlist && (
                            <Muted className="text-sm">Liste d'attente activée</Muted>
                          )}
                        </Stack>
                      </Stack>
                    )}
                  </Stack>
                </Grid>
              </Stack>
            </TabPanel>

            {/* Audience Tab */}
            <TabPanel value="audience" activeValue={activeTab}>
              <Stack gap={5}>
                <Flex justify="between" align="center">
                  <Title className="text-lg">Audience ciblée</Title>
                  <Button variant="secondary" icon={Edit2} onClick={() => navigate(`/events/${event._id || event.id}/edit`)}>
                    Modifier l'audience
                  </Button>
                </Flex>

                {isCustomAudience ? (
                  <Stack gap={4}>
                    <Text className="text-base">
                      L'événement cible les types de contacts suivants :
                    </Text>
                    <Flex gap={2} wrap>
                      {audienceTypes.map(type => (
                        <Badge key={type} variant="info" size="lg">
                          {AUDIENCE_TYPE_LABELS[type] || type}
                        </Badge>
                      ))}
                    </Flex>
                    {event.audience?.validated && (
                      <Flex gap={2} align="center" className="p-4 rounded-xl bg-emerald-50">
                        <Badge variant="success">Liste validée</Badge>
                        <Muted className="text-sm">
                          {event.audience.validatedCount || '—'} contact(s) dans la liste validée
                        </Muted>
                      </Flex>
                    )}
                    {event.audience?.manualContacts?.length > 0 && (
                      <Muted className="text-sm">
                        + {event.audience.manualContacts.length} contact(s) ajouté(s) manuellement
                      </Muted>
                    )}
                  </Stack>
                ) : (
                  <div className="p-6 rounded-xl bg-[var(--bg-base)]">
                    <Flex gap={3} align="center">
                      <Globe size={20} className="text-[var(--text-secondary)]" />
                      <Text className="text-base">Tous les contacts sont ciblés pour cet événement.</Text>
                    </Flex>
                  </div>
                )}
              </Stack>
            </TabPanel>

            {/* Invitations Tab */}
            <TabPanel value="invitations" activeValue={activeTab}>
              {invitationMode ? (
                <InvitationManager
                  event={event}
                  mode={invitationMode}
                  onClose={() => setInvitationMode(null)}
                  onSend={handleSendInvitations}
                />
              ) : (
                <Stack gap={5}>
                  <Title className="text-lg">Envoyer des communications</Title>
                  <Text className="text-base">
                    Envoyez des invitations, rappels ou communications aux contacts ciblés par cet événement.
                  </Text>
                  <Grid cols={3} gap={4}>
                    <Card
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => setInvitationMode('invitation')}
                    >
                      <CardContent>
                        <Stack gap={3} className="items-center text-center py-4">
                          <div className="w-14 h-14 rounded-xl bg-[var(--accent-container)] flex items-center justify-center">
                            <Send size={24} className="text-[var(--accent-primary)]" />
                          </div>
                          <Strong className="text-base">Invitations</Strong>
                          <Muted className="text-sm">Envoyer les premières invitations à l'audience</Muted>
                        </Stack>
                      </CardContent>
                    </Card>

                    <Card
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => setInvitationMode('reminder')}
                    >
                      <CardContent>
                        <Stack gap={3} className="items-center text-center py-4">
                          <div className="w-14 h-14 rounded-xl bg-amber-50 flex items-center justify-center">
                            <RefreshCw size={24} className="text-amber-600" />
                          </div>
                          <Strong className="text-base">Rappels</Strong>
                          <Muted className="text-sm">Rappeler les personnes déjà invitées</Muted>
                        </Stack>
                      </CardContent>
                    </Card>

                    <Card
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => setInvitationMode('communication')}
                    >
                      <CardContent>
                        <Stack gap={3} className="items-center text-center py-4">
                          <div className="w-14 h-14 rounded-xl bg-blue-50 flex items-center justify-center">
                            <Mail size={24} className="text-blue-600" />
                          </div>
                          <Strong className="text-base">Communication</Strong>
                          <Muted className="text-sm">Info, mise à jour ou annulation</Muted>
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                </Stack>
              )}
            </TabPanel>

            {/* Inscriptions Tab */}
            <TabPanel value="inscriptions" activeValue={activeTab}>
              <Stack gap={5}>
                <Flex justify="between" align="center">
                  <Title className="text-lg">Inscriptions ({registrations.length})</Title>
                  {!isPast && (
                    <Button variant="secondary" icon={ClipboardCheck} onClick={() => navigate(`/events/${event._id || event.id}/checkin`)}>
                      Ouvrir le check-in
                    </Button>
                  )}
                </Flex>

                {registrations.length > 0 ? (
                  <Stack gap={0}>
                    {registrations.map((reg, i) => (
                      <Flex
                        key={reg._id || i}
                        justify="between"
                        align="center"
                        className="px-5 py-4 border-b border-[var(--border-subtle)] last:border-b-0"
                      >
                        <Flex gap={3} align="center">
                          <div className="w-10 h-10 rounded-full bg-[var(--bg-surface-high)] flex items-center justify-center">
                            <Text className="text-sm font-semibold">
                              {(reg.firstName || reg.name || '?')[0]}
                            </Text>
                          </div>
                          <Stack gap={0}>
                            <Text className="text-base font-medium">
                              {reg.firstName && reg.lastName
                                ? `${reg.firstName} ${reg.lastName}`
                                : reg.name || reg.email || '—'}
                            </Text>
                            {reg.email && <Muted className="text-sm">{reg.email}</Muted>}
                          </Stack>
                        </Flex>
                        <Badge
                          variant={
                            reg.rsvpStatus === 'confirmed' ? 'success'
                            : reg.rsvpStatus === 'cancelled' ? 'error'
                            : reg.rsvpStatus === 'waitlisted' ? 'warning'
                            : 'info'
                          }
                        >
                          {reg.rsvpStatus === 'confirmed' ? 'Confirmé'
                           : reg.rsvpStatus === 'registered' ? 'Inscrit'
                           : reg.rsvpStatus === 'invited' ? 'Invité'
                           : reg.rsvpStatus === 'cancelled' ? 'Annulé'
                           : reg.rsvpStatus === 'waitlisted' ? 'Liste d\'attente'
                           : reg.rsvpStatus || 'Inscrit'}
                        </Badge>
                      </Flex>
                    ))}
                  </Stack>
                ) : (
                  <EmptyState
                    icon={UserPlus}
                    title="Aucune inscription"
                    description="Les inscriptions apparaîtront ici une fois que des participants se seront inscrits."
                  />
                )}
              </Stack>
            </TabPanel>
          </Stack>
        </CardContent>
      </Card>

      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </Page>
  );
}
