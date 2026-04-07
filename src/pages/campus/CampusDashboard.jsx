import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, Building2, Building, ChevronRight } from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import {
  Page,
  PageHeader,
  StatsGrid,
  StatCard,
  Card,
  CardContent,
  Stack,
  Flex,
  Inline,
  Button,
  Text,
  Small,
  Caption,
  ProgressBar,
  EntityLink,
  EmptyState,
  LoadingState,
  Badge,
  Grid,
} from '../../components/ui';
import { MyTasksWidget } from '../../components/planning';

export default function CampusDashboard() {
  const navigate = useNavigate();
  const events = useApiStore(s => s.events) || [];
  const rooms = useApiStore(s => s.rooms) || [];
  const buildings = useApiStore(s => s.buildings) || [];
  const fetchEvents = useApiStore(s => s.fetchEvents);
  const fetchRooms = useApiStore(s => s.fetchRooms);
  const fetchBuildings = useApiStore(s => s.fetchBuildings);
  const loading = useApiStore(s => s.loading);

  useEffect(() => {
    fetchEvents();
    fetchRooms();
    fetchBuildings();
  }, [fetchEvents, fetchRooms, fetchBuildings]);

  const allEvents = Array.isArray(events) ? events : [];
  const allRooms = Array.isArray(rooms) ? rooms : [];
  const allBuildings = Array.isArray(buildings) ? buildings : [];

  if (loading.events || loading.rooms || loading.buildings) {
    return (
      <Page>
        <PageHeader title="Campus" />
        <LoadingState message="Chargement des donnees campus..." />
      </Page>
    );
  }

  const now = new Date();
  const upcomingEvents = allEvents
    .filter((e) => new Date(e.date) > now)
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  const stats = [
    { icon: Calendar, label: 'Evenements', value: allEvents.length, color: 'blue' },
    { icon: Clock, label: 'A venir', value: upcomingEvents.length, color: 'emerald' },
    { icon: Building2, label: 'Salles', value: allRooms.length, color: 'violet' },
    { icon: Building, label: 'Batiments', value: allBuildings.length, color: 'amber' },
  ];

  const next5Events = upcomingEvents.slice(0, 5);
  const first5Rooms = allRooms.slice(0, 5);

  return (
    <Page>
      <PageHeader title="Campus" />

      <StatsGrid columns={4}>
        {stats.map((s) => (
          <StatCard key={s.label} icon={s.icon} label={s.label} value={s.value} color={s.color} />
        ))}
      </StatsGrid>

      <MyTasksWidget teamId="campus" />

      <Grid columns={2} className="mt-6">
        <Card>
          <CardContent>
            <Text variant="heading" className="mb-4">Evenements a venir</Text>
            {next5Events.length === 0 ? (
              <EmptyState title="Aucun evenement a venir" />
            ) : (
              <Stack gap={0}>
                {next5Events.map((event, idx) => (
                  <Flex
                    key={event._id || event.id || `event-${idx}`}
                    justify="between"
                    align="center"
                    className="py-3 border-b border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] transition-all duration-200 cursor-pointer group"
                    onClick={() => navigate(`/events/${event._id || event.id}`)}
                  >
                    <Stack gap={0}>
                      <Text variant="body">{event.name || event.title}</Text>
                      <Caption>
                        {new Date(event.date).toLocaleDateString('fr-FR')}
                      </Caption>
                    </Stack>
                    <Inline gap={3}>
                      {event.status && <Badge>{event.status}</Badge>}
                      <ChevronRight
                        size={18}
                        strokeWidth={1.5}
                        className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity"
                      />
                    </Inline>
                  </Flex>
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Text variant="heading" className="mb-4">Salles disponibles</Text>
            {first5Rooms.length === 0 ? (
              <EmptyState title="Aucune salle" />
            ) : (
              <Stack gap={0}>
                {first5Rooms.map((room, idx) => {
                  const buildingObj = allBuildings.find(
                    (b) => b.id === room.buildingId || b.id === room.building_id
                  );
                  return (
                    <Flex
                      key={room._id || room.id || `room-${idx}`}
                      justify="between"
                      align="center"
                      className="py-3 border-b border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] transition-all duration-200 cursor-pointer group"
                      onClick={() => navigate(`/rooms/${room._id || room.id}`)}
                    >
                      <Stack gap={0}>
                        <Text variant="body">{room.name}</Text>
                        <Caption>
                          {buildingObj ? buildingObj.name : 'Batiment inconnu'}
                        </Caption>
                      </Stack>
                      <Inline gap={3}>
                        {room.capacity ? (
                          <Small className="text-[var(--text-secondary)]">
                            {room.capacity} places
                          </Small>
                        ) : null}
                        <ChevronRight
                          size={18}
                          strokeWidth={1.5}
                          className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity"
                        />
                      </Inline>
                    </Flex>
                  );
                })}
              </Stack>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Page>
  );
}
