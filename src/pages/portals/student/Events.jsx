/**
 * Student Portal - Events Page
 */

import React from 'react';
import { Heart, Calendar, MapPin, Clock } from 'lucide-react';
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

export default function StudentEvents() {
  const { events } = useApiStore();

  const upcomingEvents = events.filter(e => new Date(e.date || e.startDate) >= new Date());

  return (
    <Page>
      <PageHeader
        title="Événements Campus"
        subtitle={`${upcomingEvents.length} événement(s) à venir`}
      />

      {upcomingEvents.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Aucun événement"
          description="Aucun événement prévu pour le moment"
        />
      ) : (
        <Grid cols={2}>
          {upcomingEvents.map(event => {
            const eventDate = new Date(event.startDate || event.date);
            return (
              <Card key={event.id || event._id}>
                <CardContent>
                  <Stack gap={3}>
                    <Stack gap={1}>
                      <Text variant="value">{event.name}</Text>
                      {event.type && (
                        <Badge variant="primary">{event.type}</Badge>
                      )}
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
