import { useState, useEffect } from 'react';
import {
  Clock, Globe, Mail, MessageCircle, FileText,
  CheckCircle, LogIn, Send, Eye, MousePointer,
  LogOut, Filter,
} from 'lucide-react';
import apiService from '../../services/apiService';
import {
  Card, CardHeader, CardTitle, CardContent,
  Stack, Flex,
  LoadingState, EmptyState,
  Badge, Text, Muted,
  TabList, TabItem,
} from '../../components/ui';

const ACTION_CONFIG = {
  page_view:            { icon: Globe,        bg: 'bg-blue-50',    text: 'text-blue-600',    label: 'Page consultée' },
  login:                { icon: LogIn,        bg: 'bg-indigo-50',  text: 'text-indigo-600',  label: 'Connexion' },
  logout:               { icon: LogOut,       bg: 'bg-gray-100',   text: 'text-gray-500',    label: 'Déconnexion' },
  portal_session_start: { icon: LogIn,        bg: 'bg-indigo-50',  text: 'text-indigo-600',  label: 'Session démarrée' },
  portal_session_end:   { icon: LogOut,       bg: 'bg-gray-100',   text: 'text-gray-500',    label: 'Session terminée' },
  form_step_complete:   { icon: CheckCircle,  bg: 'bg-emerald-50', text: 'text-emerald-600', label: 'Étape complétée' },
  quiz_complete:        { icon: FileText,     bg: 'bg-purple-50',  text: 'text-purple-600',  label: 'Quiz complété' },
  documents_uploaded:   { icon: FileText,     bg: 'bg-amber-50',   text: 'text-amber-600',   label: 'Documents uploadés' },
  application_submitted:{ icon: Send,         bg: 'bg-emerald-50', text: 'text-emerald-600', label: 'Candidature soumise' },
  interview_booked:     { icon: Clock,        bg: 'bg-blue-50',    text: 'text-blue-600',    label: 'Entretien réservé' },
  email_sent:           { icon: Mail,         bg: 'bg-gray-100',   text: 'text-gray-500',    label: 'Email envoyé' },
  email_delivered:      { icon: Mail,         bg: 'bg-blue-50',    text: 'text-blue-600',    label: 'Email délivré' },
  email_opened:         { icon: Eye,          bg: 'bg-emerald-50', text: 'text-emerald-600', label: 'Email ouvert' },
  email_clicked:        { icon: MousePointer, bg: 'bg-indigo-50',  text: 'text-indigo-600',  label: 'Lien cliqué' },
  wa_sent:              { icon: MessageCircle,bg: 'bg-emerald-50', text: 'text-emerald-600', label: 'WhatsApp envoyé' },
  wa_delivered:         { icon: MessageCircle,bg: 'bg-blue-50',    text: 'text-blue-600',    label: 'WhatsApp délivré' },
  wa_read:              { icon: Eye,          bg: 'bg-emerald-50', text: 'text-emerald-600', label: 'WhatsApp lu' },
};

const ACTOR_TYPE_LABELS = {
  candidate: 'Portail candidat',
  student: 'Portail étudiant',
  staff: 'Staff',
  anonymous: 'Anonyme',
};

const CATEGORY_OPTIONS = [
  { value: '', label: 'Tout' },
  { value: 'portal', label: 'Portail' },
  { value: 'email', label: 'Email' },
  { value: 'whatsapp', label: 'WhatsApp' },
];

function formatTime(dateStr) {
  return new Date(dateStr).toLocaleString('fr-FR', {
    hour: '2-digit', minute: '2-digit',
  });
}

function formatDateLabel(dateStr) {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Aujourd'hui";
  if (date.toDateString() === yesterday.toDateString()) return 'Hier';

  return date.toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

function formatDuration(ms) {
  if (!ms) return null;
  if (ms < 60000) return `${Math.round(ms / 1000)}s`;
  return `${Math.round(ms / 60000)} min`;
}

function groupByDate(events) {
  const groups = {};
  for (const event of events) {
    const dateKey = new Date(event.timestamp).toDateString();
    if (!groups[dateKey]) groups[dateKey] = { date: event.timestamp, events: [] };
    groups[dateKey].events.push(event);
  }
  return Object.values(groups);
}

function TimelineItem({ event, isLast }) {
  const config = ACTION_CONFIG[event.action] || { icon: Clock, bg: 'bg-gray-100', text: 'text-gray-500', label: event.action };
  const Icon = config.icon;

  const metadataParts = [];
  if (event.metadata?.path) metadataParts.push({ label: event.metadata.path, variant: 'default' });
  if (event.metadata?.stepName) metadataParts.push({ label: event.metadata.stepName, variant: 'info' });
  if (event.metadata?.quizType) metadataParts.push({ label: event.metadata.quizType, variant: 'info' });
  if (event.metadata?.score !== undefined) metadataParts.push({ label: `Score: ${event.metadata.score}`, variant: 'success' });
  if (event.metadata?.provider) metadataParts.push({ label: event.metadata.provider, variant: 'default' });
  if (event.duration) metadataParts.push({ label: `Durée: ${formatDuration(event.duration)}`, variant: 'default' });

  return (
    <div className="flex gap-4 relative">
      {/* Timeline connector */}
      <div className="flex flex-col items-center flex-shrink-0">
        <div className={`w-10 h-10 rounded-xl ${config.bg} flex items-center justify-center`}>
          <Icon size={20} className={config.text} />
        </div>
        {!isLast && (
          <div className="w-0.5 flex-1 bg-[var(--border-default)] mt-1.5 rounded-full" />
        )}
      </div>

      {/* Content */}
      <div className={`flex-1 ${isLast ? '' : 'pb-5'}`}>
        <Flex justify="between" align="start" className="mb-0.5">
          <div>
            <Text className="text-base font-semibold leading-tight">{config.label}</Text>
            {event.actorType && (
              <Muted className="text-sm mt-0.5">{ACTOR_TYPE_LABELS[event.actorType] || event.actorType}</Muted>
            )}
          </div>
          <Muted className="text-sm flex-shrink-0 ml-4">{formatTime(event.timestamp)}</Muted>
        </Flex>

        {metadataParts.length > 0 && (
          <Flex gap={2} wrap className="mt-2">
            {metadataParts.map((part, i) => (
              <Badge key={i} variant={part.variant}>{part.label}</Badge>
            ))}
          </Flex>
        )}
      </div>
    </div>
  );
}

function DateGroup({ group }) {
  return (
    <div>
      {/* Date header */}
      <div className="flex items-center gap-3 mb-4">
        <Text className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider whitespace-nowrap">
          {formatDateLabel(group.date)}
        </Text>
        <div className="h-px flex-1 bg-[var(--border-default)]" />
      </div>

      {/* Events */}
      <div className="ml-1">
        {group.events.map((event, i) => (
          <TimelineItem
            key={event._id || i}
            event={event}
            isLast={i === group.events.length - 1}
          />
        ))}
      </div>
    </div>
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
    return <EmptyState icon={Clock} title="Aucun candidat sélectionné" />;
  }

  if (loading) return <LoadingState message="Chargement du parcours..." />;

  const dateGroups = groupByDate(events);

  return (
    <Stack gap={5}>
      {/* Header with filters */}
      <Flex justify="between" align="center">
        <Flex gap={2} align="center">
          <Filter size={18} className="text-[var(--text-secondary)]" />
          <Text className="text-base font-semibold">Parcours candidat</Text>
          <Badge variant="default">{total}</Badge>
        </Flex>
        <TabList value={category} onChange={setCategory}>
          {CATEGORY_OPTIONS.map(opt => (
            <TabItem key={opt.value} value={opt.value}>{opt.label}</TabItem>
          ))}
        </TabList>
      </Flex>

      {/* Timeline */}
      {events.length > 0 ? (
        <Stack gap={6}>
          {dateGroups.map((group, i) => (
            <DateGroup key={i} group={group} />
          ))}
        </Stack>
      ) : (
        <EmptyState
          icon={Clock}
          title="Aucun événement"
          description="Le parcours du candidat apparaîtra ici une fois le tracking actif."
        />
      )}
    </Stack>
  );
}
