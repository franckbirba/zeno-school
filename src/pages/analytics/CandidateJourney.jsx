import { useState, useEffect } from 'react';
import {
  Clock, Globe, Mail, MessageCircle, FileText,
  CheckCircle, LogIn, Send, Eye, MousePointer,
} from 'lucide-react';
import apiService from '../../services/apiService';
import {
  Card, CardHeader, CardTitle, CardContent,
  Stack, Flex,
  LoadingState, EmptyState,
  Badge, Strong, Text, Muted, Caption,
} from '../../components/ui';

const ACTION_CONFIG = {
  page_view: { icon: Globe, color: 'blue', label: 'Page consultee' },
  login: { icon: LogIn, color: 'indigo', label: 'Connexion' },
  logout: { icon: LogIn, color: 'gray', label: 'Deconnexion' },
  portal_session_start: { icon: LogIn, color: 'indigo', label: 'Session demarree' },
  portal_session_end: { icon: LogIn, color: 'gray', label: 'Session terminee' },
  form_step_complete: { icon: CheckCircle, color: 'emerald', label: 'Etape completee' },
  quiz_complete: { icon: FileText, color: 'purple', label: 'Quiz complete' },
  documents_uploaded: { icon: FileText, color: 'amber', label: 'Documents uploades' },
  application_submitted: { icon: Send, color: 'emerald', label: 'Candidature soumise' },
  interview_booked: { icon: Clock, color: 'blue', label: 'Entretien reserve' },
  email_sent: { icon: Mail, color: 'gray', label: 'Email envoye' },
  email_delivered: { icon: Mail, color: 'blue', label: 'Email delivre' },
  email_opened: { icon: Eye, color: 'emerald', label: 'Email ouvert' },
  email_clicked: { icon: MousePointer, color: 'indigo', label: 'Lien clique' },
  wa_sent: { icon: MessageCircle, color: 'emerald', label: 'WhatsApp envoye' },
  wa_delivered: { icon: MessageCircle, color: 'blue', label: 'WhatsApp delivre' },
  wa_read: { icon: Eye, color: 'emerald', label: 'WhatsApp lu' },
};

function formatTime(dateStr) {
  return new Date(dateStr).toLocaleString('fr-FR', {
    day: 'numeric', month: 'short',
    hour: '2-digit', minute: '2-digit',
  });
}

function formatDuration(ms) {
  if (!ms) return null;
  if (ms < 60000) return `${Math.round(ms / 1000)}s`;
  return `${Math.round(ms / 60000)}min`;
}

const ACTOR_TYPE_LABELS = {
  candidate: 'Portail candidat',
  student: 'Portail etudiant',
  staff: 'Staff',
  anonymous: 'Anonyme',
};

function TimelineItem({ event }) {
  const config = ACTION_CONFIG[event.action] || { icon: Clock, color: 'gray', label: event.action };
  const Icon = config.icon;

  return (
    <Flex gap={3} className="relative">
      {/* Timeline line */}
      <div className="flex flex-col items-center">
        <div className={`w-8 h-8 rounded-full bg-${config.color}-50 flex items-center justify-center flex-shrink-0`}>
          <Icon size={14} className={`text-${config.color}-600`} />
        </div>
        <div className="w-px flex-1 bg-gray-200 mt-1" />
      </div>

      {/* Content */}
      <Stack gap={0} className="pb-4 flex-1">
        <Flex justify="between" align="center">
          <Flex gap={2} align="center">
            <Text className="text-sm font-medium">{config.label}</Text>
            {event.actorType && (
              <Badge variant="default" size="sm">{ACTOR_TYPE_LABELS[event.actorType] || event.actorType}</Badge>
            )}
          </Flex>
          <Caption>{formatTime(event.timestamp)}</Caption>
        </Flex>

        {/* Metadata details */}
        {event.metadata && (
          <Flex gap={2} wrap className="mt-1">
            {event.metadata.path && (
              <Badge variant="default" size="sm">{event.metadata.path}</Badge>
            )}
            {event.metadata.stepName && (
              <Badge variant="info" size="sm">{event.metadata.stepName}</Badge>
            )}
            {event.metadata.quizType && (
              <Badge variant="info" size="sm">{event.metadata.quizType}</Badge>
            )}
            {event.metadata.score !== undefined && (
              <Badge variant="success" size="sm">Score: {event.metadata.score}</Badge>
            )}
            {event.metadata.provider && (
              <Badge variant="default" size="sm">{event.metadata.provider}</Badge>
            )}
          </Flex>
        )}

        {event.duration && (
          <Muted className="text-xs mt-0.5">Duree: {formatDuration(event.duration)}</Muted>
        )}
      </Stack>
    </Flex>
  );
}

/**
 * CandidateJourney — Timeline of a candidate's interactions
 * Can be used as a standalone page or as a tab in CandidateProfile
 *
 * @param {string} candidateId - The candidate's MongoDB _id
 */
export default function CandidateJourney({ candidateId }) {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');

  useEffect(() => {
    if (!candidateId) return;
    loadEvents();
  }, [candidateId, category]);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: '200' });
      if (category) params.set('category', category);

      const result = await apiService.get(`/tracking/candidate/${candidateId}?${params}`);
      setEvents(result.events || []);
      setTotal(result.total || 0);
    } catch (error) {
      console.error('[CandidateJourney] Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!candidateId) {
    return <EmptyState icon={Clock} title="Aucun candidat selectionne" />;
  }

  if (loading) return <LoadingState message="Chargement du parcours..." />;

  return (
    <Card>
      <CardHeader>
        <Flex justify="between" align="center">
          <CardTitle icon={Clock}>Parcours candidat</CardTitle>
          <Flex gap={2}>
            {['', 'portal', 'email', 'whatsapp'].map(cat => (
              <Badge
                key={cat || 'all'}
                variant={category === cat ? 'info' : 'default'}
                className="cursor-pointer"
                onClick={() => setCategory(cat)}
              >
                {cat || 'Tout'} {cat === '' ? `(${total})` : ''}
              </Badge>
            ))}
          </Flex>
        </Flex>
      </CardHeader>
      <CardContent>
        {events.length > 0 ? (
          <Stack gap={0}>
            {events.map((event, i) => (
              <TimelineItem key={event._id || i} event={event} />
            ))}
          </Stack>
        ) : (
          <EmptyState
            icon={Clock}
            title="Aucun evenement"
            description="Le parcours du candidat apparaitra ici une fois le tracking actif."
          />
        )}
      </CardContent>
    </Card>
  );
}
