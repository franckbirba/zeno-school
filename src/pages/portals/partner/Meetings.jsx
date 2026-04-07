/**
 * Partner Portal - Meetings Page
 *
 * Full meeting management: upcoming meetings, pending invitations, past meetings.
 * Partners book from admin-created slots via invitation links.
 * History section is URL-synced via useURLState.
 */

import React, { useState, useEffect } from 'react';
import {
  Calendar, Clock, MapPin, Video, User, XCircle, Mail, ExternalLink, Building2
} from 'lucide-react';
import apiService from '../../../services/apiService';
import { useURLState } from '../../../hooks/useURLState';
import {
  Page,
  PageHeader,
  Card,
  CardContent,
  Badge,
  EmptyState,
  Stack,
  Flex,
  Text,
  Muted,
  LoadingSpinner,
  Toast,
  useToast,
  Button,
  TextLink,
} from '../../../components/ui';

const MEETING_TYPE_LABELS = {
  partnership: { label: 'Partenariat', variant: 'primary' },
  commercial: { label: 'Commercial', variant: 'success' },
  academic: { label: 'Academique', variant: 'info' },
  event: { label: 'Evenement', variant: 'warning' },
  administrative: { label: 'Administratif', variant: 'default' },
  general: { label: 'General', variant: 'default' },
};

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatTime(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function MeetingCard({ meeting, onCancel, isPast = false }) {
  const typeConfig = MEETING_TYPE_LABELS[meeting.meetingType] || MEETING_TYPE_LABELS.general;

  return (
    <Card>
      <CardContent className="p-4">
        <Flex justify="between" align="start" className="gap-4">
          <Stack gap={2} className="flex-1 min-w-0">
            {/* Date and time */}
            <Flex align="center" gap={2}>
              <Calendar className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
              <Text className="font-medium capitalize">
                {formatDate(meeting.startTime)}
              </Text>
            </Flex>
            <Flex align="center" gap={2}>
              <Clock className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
              <Text>
                {formatTime(meeting.startTime)} - {formatTime(meeting.endTime)}
              </Text>
            </Flex>

            {/* Location / Link */}
            {meeting.location && (
              <Flex align="center" gap={2}>
                <MapPin className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
                <Text>{meeting.location}</Text>
              </Flex>
            )}
            {meeting.meetingLink && (
              <Flex align="center" gap={2}>
                <Video className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
                <TextLink
                  href={meeting.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Rejoindre la reunion en ligne
                </TextLink>
              </Flex>
            )}

            {/* Host */}
            {meeting.hostName && (
              <Flex align="center" gap={2}>
                <User className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
                <Muted>{meeting.hostName}</Muted>
              </Flex>
            )}

            {/* Company name */}
            {meeting.companyName && (
              <Flex align="center" gap={2}>
                <Building2 className="w-4 h-4 text-[var(--text-tertiary)] shrink-0" />
                <Muted>{meeting.companyName}</Muted>
              </Flex>
            )}

            {/* Outcome for past meetings */}
            {isPast && meeting.outcome && (
              <Muted className="text-xs mt-1">Issue : {meeting.outcome}</Muted>
            )}
          </Stack>

          {/* Right side: badge + actions */}
          <Stack gap={2} className="items-end shrink-0">
            <Badge variant={typeConfig.variant}>{typeConfig.label}</Badge>
            {meeting.status && (
              <Badge
                variant={
                  meeting.status === 'confirmed' ? 'success' :
                  meeting.status === 'booked' ? 'info' :
                  meeting.status === 'cancelled' ? 'error' : 'default'
                }
                size="sm"
              >
                {meeting.status === 'confirmed' ? 'Confirme' :
                 meeting.status === 'booked' ? 'Reserve' :
                 meeting.status === 'cancelled' ? 'Annule' :
                 meeting.status === 'completed' ? 'Termine' : meeting.status}
              </Badge>
            )}
            {!isPast && onCancel && (meeting.status === 'booked' || meeting.status === 'confirmed') && (
              <Button
                variant="ghost"
                size="sm"
                icon={XCircle}
                onClick={() => onCancel(meeting._id)}
                className="text-red-600 hover:text-red-700"
              >
                Annuler
              </Button>
            )}
          </Stack>
        </Flex>
      </CardContent>
    </Card>
  );
}

function InvitationCard({ invitation }) {
  const typeConfig = MEETING_TYPE_LABELS[invitation.meetingType] || MEETING_TYPE_LABELS.general;

  return (
    <Card className="border-l-4 border-l-amber-400">
      <CardContent className="p-4">
        <Flex justify="between" align="start" className="gap-4">
          <Stack gap={2} className="flex-1 min-w-0">
            <Flex align="center" gap={2}>
              <Mail className="w-4 h-4 text-amber-500 shrink-0" />
              <Text className="font-medium">Invitation a un rendez-vous</Text>
            </Flex>
            <Badge variant={typeConfig.variant} size="sm">{typeConfig.label}</Badge>
            {invitation.availableSlots > 0 && (
              <Muted className="text-xs">
                {invitation.availableSlots} creneau{invitation.availableSlots > 1 ? 'x' : ''} disponible{invitation.availableSlots > 1 ? 's' : ''}
              </Muted>
            )}
            {invitation.message && (
              <Muted className="text-sm">{invitation.message}</Muted>
            )}
          </Stack>

          <Flex className="shrink-0">
            {invitation.bookingToken ? (
              <Button
                variant="primary-solid"
                size="sm"
                icon={ExternalLink}
                as="a"
                href={`/book/${invitation.bookingToken}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Choisir un creneau
              </Button>
            ) : (
              <Button variant="secondary" size="sm" disabled>
                Lien non disponible
              </Button>
            )}
          </Flex>
        </Flex>
      </CardContent>
    </Card>
  );
}

export default function PartnerMeetings() {
  const { toastProps, showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [upcomingMeetings, setUpcomingMeetings] = useState([]);
  const [pendingInvitations, setPendingInvitations] = useState([]);
  const [pastMeetings, setPastMeetings] = useState([]);

  // URL-synced history toggle
  const [showHistory, setShowHistory] = useURLState('history', false, {
    parse: v => v === 'true',
    serialize: v => v ? 'true' : '',
  });

  const fetchMeetings = React.useCallback(async () => {
    setLoading(true);
    try {
      const [meetingsData, invitationsData] = await Promise.all([
        apiService.get('/partner-portal/meetings').catch(() => []),
        apiService.get('/partner-portal/meeting-invitations').catch(() => []),
      ]);

      const meetings = Array.isArray(meetingsData) ? meetingsData : meetingsData?.meetings || [];
      const invitations = Array.isArray(invitationsData) ? invitationsData : invitationsData?.invitations || [];

      const now = new Date();
      const upcoming = meetings.filter(m =>
        new Date(m.startTime) >= now && m.status !== 'cancelled' && m.status !== 'completed'
      ).sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

      const past = meetings.filter(m =>
        new Date(m.startTime) < now || m.status === 'completed' || m.status === 'cancelled'
      ).sort((a, b) => new Date(b.startTime) - new Date(a.startTime));

      setUpcomingMeetings(upcoming);
      setPastMeetings(past);
      setPendingInvitations(invitations);
    } catch (error) {
      console.error('Error fetching meetings:', error);
      showToast('Erreur lors du chargement des rendez-vous', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchMeetings();
  }, [fetchMeetings]);

  const handleCancel = async (meetingId) => {
    try {
      await apiService.patch(`/partner-portal/meetings/${meetingId}/cancel`);
      showToast('Rendez-vous annule avec succes', 'success');
      fetchMeetings();
    } catch (error) {
      console.error('Error cancelling meeting:', error);
      showToast(error.message || 'Erreur lors de l\'annulation', 'error');
    }
  };

  if (loading) {
    return (
      <Page fillHeight>
        <Flex justify="center" align="center" className="h-full">
          <LoadingSpinner size="lg" />
        </Flex>
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title="Rendez-vous"
        subtitle="Gerez vos rendez-vous avec l'equipe Epitech"
      />

      <Stack gap={6}>
        {/* Pending Invitations */}
        {pendingInvitations.length > 0 && (
          <Stack gap={3}>
            <Flex align="center" gap={2}>
              <Mail className="w-5 h-5 text-amber-500" />
              <Text className="font-semibold text-lg">
                Invitations en attente ({pendingInvitations.length})
              </Text>
            </Flex>
            {pendingInvitations.map((invitation) => (
              <InvitationCard key={invitation._id} invitation={invitation} />
            ))}
          </Stack>
        )}

        {/* Upcoming Meetings */}
        <Stack gap={3}>
          <Flex align="center" gap={2}>
            <Calendar className="w-5 h-5 text-[var(--color-primary)]" />
            <Text className="font-semibold text-lg">
              Prochains rendez-vous ({upcomingMeetings.length})
            </Text>
          </Flex>
          {upcomingMeetings.length > 0 ? (
            upcomingMeetings.map((meeting) => (
              <MeetingCard
                key={meeting._id}
                meeting={meeting}
                onCancel={handleCancel}
              />
            ))
          ) : (
            <Card>
              <CardContent>
                <EmptyState
                  icon={Calendar}
                  title="Aucun rendez-vous a venir"
                  description="Vous n'avez pas de rendez-vous planifie. Repondez a une invitation pour reserver un creneau."
                  compact
                />
              </CardContent>
            </Card>
          )}
        </Stack>

        {/* Past Meetings (Collapsible, URL-synced) */}
        <Stack gap={3}>
          <Button
            variant="ghost"
            onClick={() => setShowHistory(!showHistory)}
          >
            Historique ({pastMeetings.length})
          </Button>
          {showHistory && (
            pastMeetings.length > 0 ? (
              pastMeetings.map((meeting) => (
                <MeetingCard
                  key={meeting._id}
                  meeting={meeting}
                  isPast
                />
              ))
            ) : (
              <Card>
                <CardContent>
                  <EmptyState
                    icon={Clock}
                    title="Aucun historique"
                    description="Vous n'avez pas encore de rendez-vous passes"
                    compact
                  />
                </CardContent>
              </Card>
            )
          )}
        </Stack>
      </Stack>

      {toastProps && <Toast {...toastProps} />}
    </Page>
  );
}
