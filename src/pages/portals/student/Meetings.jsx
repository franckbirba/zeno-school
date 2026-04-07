/**
 * Student Portal - Meetings Page
 *
 * Shows the student their booked/confirmed meetings,
 * past meetings, and available invitations to book.
 * Falls back to demo data when API is unavailable.
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  CalendarCheck, Clock, MapPin, Video, User, ChevronDown, ChevronUp,
  XCircle, AlertCircle, Calendar
} from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { apiUrl } from '../../../config/api';
import { useURLState } from '../../../hooks/useURLState';
import {
  Page,
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Grid,
  Stack,
  Flex,
  Badge,
  Text,
  Muted,
  Button,
  EmptyState,
  InfoRow,
} from '../../../components/ui';

// Demo meetings when API is unavailable
const DEMO_MEETINGS = [
  {
    id: 'demo-m1',
    title: 'Point pedagogique S2',
    meetingType: 'pedagogy',
    status: 'confirmed',
    startTime: '2026-04-10T09:00:00Z',
    endTime: '2026-04-10T09:30:00Z',
    hostName: 'M. Bamba',
    location: 'Bureau B12',
    description: 'Point trimestriel sur votre progression academique et vos objectifs.',
  },
  {
    id: 'demo-m2',
    title: 'Preparation stage',
    meetingType: 'career',
    status: 'booked',
    startTime: '2026-04-15T14:00:00Z',
    endTime: '2026-04-15T14:45:00Z',
    hostName: 'Mme Diallo',
    location: 'Salle C3',
    description: 'Revue de votre CV et preparation aux entretiens de stage.',
  },
  {
    id: 'demo-m3',
    title: 'Suivi projet Hub',
    meetingType: 'follow-up',
    status: 'booked',
    startTime: '2026-04-18T10:00:00Z',
    endTime: '2026-04-18T10:30:00Z',
    hostName: 'M. Kouassi',
    meetingLink: 'https://meet.example.com/hub-review',
    description: 'Point d\'avancement sur le projet Hub en cours.',
  },
  {
    id: 'demo-m4',
    title: 'Orientation cursus Tek2',
    meetingType: 'orientation',
    status: 'completed',
    startTime: '2026-03-15T11:00:00Z',
    endTime: '2026-03-15T11:30:00Z',
    hostName: 'M. Traore',
    location: 'Bureau Direction',
    outcome: 'Choix de specialisation : Web & Mobile',
  },
  {
    id: 'demo-m5',
    title: 'Entretien technique',
    meetingType: 'career',
    status: 'completed',
    startTime: '2026-03-01T15:00:00Z',
    endTime: '2026-03-01T16:00:00Z',
    hostName: 'Mme Kone',
    location: 'Salle B2',
    outcome: 'Simulation reussie - axes d\'amelioration identifies',
  },
];

const MEETING_TYPE_LABELS = {
  'one-on-one': 'Individuel',
  'group': 'Groupe',
  'pedagogy': 'Pedagogie',
  'career': 'Carriere',
  'disciplinary': 'Disciplinaire',
  'follow-up': 'Suivi',
  'orientation': 'Orientation',
};

const STATUS_CONFIG = {
  booked: { label: 'Reserve', variant: 'info' },
  confirmed: { label: 'Confirme', variant: 'success' },
  completed: { label: 'Termine', variant: 'default' },
  cancelled: { label: 'Annule', variant: 'danger' },
  'no-show': { label: 'Absent', variant: 'danger' },
  available: { label: 'Disponible', variant: 'primary' },
};

function getStatusBadge(status) {
  const config = STATUS_CONFIG[status] || { label: status, variant: 'default' };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}

function getMeetingTypeLabel(type) {
  return MEETING_TYPE_LABELS[type] || type || 'Rendez-vous';
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatTime(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function MeetingCard({ meeting, onCancel, cancelling }) {
  const startDate = meeting.startTime || meeting.date || meeting.start;
  const endDate = meeting.endTime || meeting.end;
  const hostName = meeting.hostName || meeting.host?.name || meeting.organizer?.name || 'Staff';
  const location = meeting.location || meeting.room || meeting.roomName;
  const meetingLink = meeting.meetingLink || meeting.videoLink || meeting.link;
  const status = meeting.status || 'booked';
  const meetingType = meeting.meetingType || meeting.type;
  const canCancel = status === 'booked';

  return (
    <Card variant="bordered">
      <CardContent>
        <Stack gap={3}>
          <Flex justify="between" align="start">
            <Stack gap={1}>
              <Flex gap={2} align="center">
                <Badge variant="primary">{getMeetingTypeLabel(meetingType)}</Badge>
                {getStatusBadge(status)}
              </Flex>
              {meeting.title && (
                <Text variant="value">{meeting.title}</Text>
              )}
            </Stack>
          </Flex>

          <Stack gap={1}>
            <InfoRow icon={Calendar}>
              {formatDate(startDate)}
            </InfoRow>
            <InfoRow icon={Clock}>
              {formatTime(startDate)}
              {endDate && ` - ${formatTime(endDate)}`}
            </InfoRow>
            <InfoRow icon={User}>
              {hostName}
            </InfoRow>
            {location && (
              <InfoRow icon={MapPin}>
                {location}
              </InfoRow>
            )}
            {meetingLink && (
              <InfoRow icon={Video}>
                <a
                  href={meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--accent-primary)] hover:underline text-sm"
                >
                  Rejoindre en visio
                </a>
              </InfoRow>
            )}
          </Stack>

          {meeting.description && (
            <Muted className="text-sm">{meeting.description}</Muted>
          )}

          {canCancel && onCancel && (
            <Flex justify="end">
              <Button
                variant="danger-ghost"
                size="sm"
                icon={XCircle}
                onClick={() => onCancel(meeting._id || meeting.id)}
                disabled={cancelling}
              >
                Annuler
              </Button>
            </Flex>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}

function PastMeetingCard({ meeting }) {
  const startDate = meeting.startTime || meeting.date || meeting.start;
  const meetingType = meeting.meetingType || meeting.type;
  const status = meeting.status || 'completed';

  return (
    <Card variant="bordered">
      <CardContent>
        <Flex justify="between" align="center">
          <Flex gap={3} align="center">
            <div className="text-[var(--text-tertiary)]">
              <Calendar size={16} />
            </div>
            <Stack gap={0}>
              <Flex gap={2} align="center">
                <Text className="text-sm font-medium">
                  {meeting.title || getMeetingTypeLabel(meetingType)}
                </Text>
                {getStatusBadge(status)}
              </Flex>
              <Muted className="text-xs">
                {formatDate(startDate)} - {formatTime(startDate)}
              </Muted>
            </Stack>
          </Flex>
          {meeting.outcome && (
            <Muted className="text-xs">{meeting.outcome}</Muted>
          )}
        </Flex>
      </CardContent>
    </Card>
  );
}

export default function StudentMeetings() {
  const { token, user } = useAuthStore();
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [showPast, setShowPast] = useURLState('history', '', {
    parse: (v) => v === '1',
    serialize: (v) => v ? '1' : '',
  });

  // Fetch meetings on mount — fallback to demo on failure
  useEffect(() => {
    fetchMeetings();
  }, [token]);

  const fetchMeetings = async () => {
    try {
      setLoading(true);

      const studentId = user?.studentId || user?.id || user?._id;
      const url = apiUrl(`meeting-slots?participantType=student&studentId=${studentId}`);

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('API error');
      }

      const data = await response.json();
      const slots = Array.isArray(data) ? data : (data.data || data.slots || []);

      if (slots.length > 0) {
        setMeetings(slots);
      } else {
        // API returned empty — use demo
        setMeetings(DEMO_MEETINGS);
      }
    } catch {
      // API unavailable — use demo data
      setMeetings(DEMO_MEETINGS);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (meetingId) => {
    // Check if this is a demo meeting
    if (String(meetingId).startsWith('demo-')) {
      setMeetings(prev =>
        prev.map(m =>
          (m._id || m.id) === meetingId ? { ...m, status: 'cancelled' } : m
        )
      );
      return;
    }

    try {
      setCancelling(true);
      const response = await fetch(apiUrl(`meeting-slots/${meetingId}/cancel`), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Cancel failed');
      }

      setMeetings(prev =>
        prev.map(m =>
          (m._id || m.id) === meetingId ? { ...m, status: 'cancelled' } : m
        )
      );
    } catch {
      console.error('[StudentMeetings] Cancel error');
    } finally {
      setCancelling(false);
    }
  };

  // Split meetings into upcoming, past, and available
  const { upcoming, past, available } = useMemo(() => {
    const now = new Date();
    const result = { upcoming: [], past: [], available: [] };

    meetings.forEach(m => {
      const status = m.status || 'booked';
      const meetingDate = new Date(m.startTime || m.date || m.start);

      if (status === 'available') {
        result.available.push(m);
      } else if (status === 'completed' || status === 'no-show' || status === 'cancelled') {
        result.past.push(m);
      } else if (meetingDate < now && status !== 'available') {
        result.past.push(m);
      } else {
        result.upcoming.push(m);
      }
    });

    result.upcoming.sort((a, b) =>
      new Date(a.startTime || a.date || a.start) - new Date(b.startTime || b.date || b.start)
    );

    result.past.sort((a, b) =>
      new Date(b.startTime || b.date || b.start) - new Date(a.startTime || a.date || a.start)
    );

    return result;
  }, [meetings]);

  if (loading) {
    return (
      <Page>
        <PageHeader
          title="Mes Rendez-vous"
          subtitle="Vos rendez-vous avec le staff pedagogique"
        />
        <EmptyState
          icon={CalendarCheck}
          title="Chargement..."
          description="Chargement des rendez-vous"
        />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title="Mes Rendez-vous"
        subtitle="Vos rendez-vous avec le staff pedagogique"
      />

      {/* Available Invitations */}
      {available.length > 0 && (
        <Card className="border-l-4 border-l-[var(--accent-primary)]">
          <CardHeader>
            <Flex justify="between" align="center">
              <CardTitle>Invitations a reserver</CardTitle>
              <Badge variant="primary">{available.length}</Badge>
            </Flex>
          </CardHeader>
          <CardContent>
            <Stack gap={3}>
              <Muted className="text-sm">
                Vous avez {available.length} creneau{available.length > 1 ? 'x' : ''} disponible{available.length > 1 ? 's' : ''} a reserver
              </Muted>
              <Grid cols={2}>
                {available.map(slot => (
                  <MeetingCard
                    key={slot._id || slot.id}
                    meeting={slot}
                  />
                ))}
              </Grid>
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* Upcoming Meetings */}
      <Card>
        <CardHeader>
          <Flex justify="between" align="center">
            <CardTitle>Rendez-vous a venir</CardTitle>
            {upcoming.length > 0 && (
              <Badge variant="info">{upcoming.length}</Badge>
            )}
          </Flex>
        </CardHeader>
        <CardContent>
          {upcoming.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title="Aucun rendez-vous prevu"
              description="Vous n'avez pas de rendez-vous a venir pour le moment"
              compact
            />
          ) : (
            <Grid cols={2}>
              {upcoming.map(meeting => (
                <MeetingCard
                  key={meeting._id || meeting.id}
                  meeting={meeting}
                  onCancel={handleCancel}
                  cancelling={cancelling}
                />
              ))}
            </Grid>
          )}
        </CardContent>
      </Card>

      {/* Past Meetings */}
      {past.length > 0 && (
        <Card>
          <CardHeader>
            <Flex justify="between" align="center">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowPast(!showPast)}
              >
                <CardTitle>Rendez-vous passes</CardTitle>
                {showPast ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </Button>
              <Badge variant="default">{past.length}</Badge>
            </Flex>
          </CardHeader>
          {showPast && (
            <CardContent>
              <Stack gap={2}>
                {past.map(meeting => (
                  <PastMeetingCard
                    key={meeting._id || meeting.id}
                    meeting={meeting}
                  />
                ))}
              </Stack>
            </CardContent>
          )}
        </Card>
      )}
    </Page>
  );
}
