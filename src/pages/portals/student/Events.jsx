/**
 * Student Portal - Events Page
 *
 * Shows upcoming campus events. Falls back to demo data
 * when no events are available from the API.
 */

import React, { useMemo } from 'react';
import { Heart, Calendar, MapPin, Clock, Users } from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import {
  Page,
  PageHeader,
  Grid,
  Card,
  CardContent,
  EmptyState,
  Badge,
  Stack,
  InfoRow,
  Text,
  Muted
} from '../../../components/ui';

// Demo events when API returns nothing or all events are past
const DEMO_EVENTS = [
  { id: 'demo-1', name: 'Hackathon Epitech Africa',     type: 'hackathon', description: '48h de coding intensif en equipe. Theme : solutions numeriques pour l\'education en Afrique.',                   startDate: '2026-04-20', startTime: '09:00', endTime: '18:00', location: 'Campus Hub',    participants: 80 },
  { id: 'demo-2', name: 'Journee Portes Ouvertes',      type: 'JPO',       description: 'Decouvrez le campus, rencontrez les etudiants et l\'equipe pedagogique.',                                       startDate: '2026-04-25', startTime: '10:00', endTime: '16:00', location: 'Tout le campus', participants: 200 },
  { id: 'demo-3', name: 'Conference : IA & Afrique',     type: 'conference', description: 'Intervenants de Google, Microsoft et startups locales sur l\'avenir de l\'IA en Afrique de l\'Ouest.',          startDate: '2026-05-05', startTime: '14:00', endTime: '17:00', location: 'Amphi A',       participants: 120 },
  { id: 'demo-4', name: 'Meetup Developpeurs Abidjan',   type: 'meetup',    description: 'Rencontre mensuelle des developpeurs. Talks techniques et networking.',                                        startDate: '2026-05-10', startTime: '18:00', endTime: '21:00', location: 'Espace Coworking', participants: 50 },
  { id: 'demo-5', name: 'Workshop : CV & Entretien',     type: 'atelier',   description: 'Preparez votre CV tech et simulez des entretiens avec des recruteurs partenaires.',                             startDate: '2026-05-15', startTime: '09:00', endTime: '12:00', location: 'Salle B2',      participants: 30 },
  { id: 'demo-6', name: 'Demo Day - Projets Tek1',       type: 'demo',      description: 'Presentations des projets de fin de semestre par les etudiants de premiere annee.',                             startDate: '2026-06-01', startTime: '14:00', endTime: '18:00', location: 'Campus Hub',    participants: 100 },
];

const TYPE_VARIANTS = {
  hackathon:  'warning',
  JPO:        'primary',
  conference: 'info',
  meetup:     'success',
  atelier:    'purple',
  demo:       'danger',
};

export default function StudentEvents() {
  const { events: apiEvents } = useApiStore();

  const { upcoming, past, displayEvents, usingDemo } = useMemo(() => {
    const now = new Date();
    const allEvents = apiEvents || [];
    const up = allEvents.filter(e => new Date(e.date || e.startDate) >= now);
    const pa = allEvents.filter(e => new Date(e.date || e.startDate) < now);

    // Use upcoming API events if available, otherwise show demo events
    if (up.length > 0) {
      return { upcoming: up, past: pa, displayEvents: up, usingDemo: false };
    }
    if (allEvents.length > 0) {
      // All events are past — show them anyway
      return { upcoming: up, past: pa, displayEvents: pa.slice(0, 6), usingDemo: false };
    }
    // No API events at all — show demo
    return { upcoming: [], past: [], displayEvents: DEMO_EVENTS, usingDemo: true };
  }, [apiEvents]);

  return (
    <Page>
      <PageHeader
        title="Evenements Campus"
        subtitle={usingDemo
          ? `${displayEvents.length} evenement(s) a venir`
          : upcoming.length > 0
            ? `${upcoming.length} evenement(s) a venir`
            : `${displayEvents.length} evenement(s) recents`
        }
      />

      {displayEvents.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Aucun evenement"
          description="Aucun evenement prevu pour le moment"
        />
      ) : (
        <Grid cols={2}>
          {displayEvents.map(event => {
            const eventDate = new Date(event.startDate || event.date);
            const isPast = eventDate < new Date();
            return (
              <Card key={event.id || event._id}>
                <CardContent>
                  <Stack gap={3}>
                    <Stack gap={1}>
                      <Text variant="value">{event.name || event.title}</Text>
                      <span className="flex items-center gap-2">
                        {event.type && (
                          <Badge variant={TYPE_VARIANTS[event.type] || 'primary'}>{event.type}</Badge>
                        )}
                        {isPast && !usingDemo && (
                          <Badge variant="default">Passe</Badge>
                        )}
                      </span>
                    </Stack>

                    {event.description && (
                      <Muted className="text-sm line-clamp-2">{event.description}</Muted>
                    )}

                    <Stack gap={1}>
                      <InfoRow icon={Calendar}>
                        {eventDate.toLocaleDateString('fr-FR', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long'
                        })}
                      </InfoRow>
                      {event.startTime && (
                        <InfoRow icon={Clock}>
                          {event.startTime} {event.endTime && `- ${event.endTime}`}
                        </InfoRow>
                      )}
                      {(event.location || event.roomName) && (
                        <InfoRow icon={MapPin}>
                          {event.roomName || event.location}
                        </InfoRow>
                      )}
                      {event.participants && (
                        <InfoRow icon={Users}>
                          {event.participants} participant(s)
                        </InfoRow>
                      )}
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            );
          })}
        </Grid>
      )}
    </Page>
  );
}
