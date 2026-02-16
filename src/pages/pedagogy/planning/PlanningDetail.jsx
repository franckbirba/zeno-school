import React from 'react';
import {
  Edit2, Trash2, Copy, MapPin, Users, Clock, Calendar, Monitor,
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { useEntityDetail } from '../../../hooks';
import { EVENT_TYPES, DELIVERY_MODES } from '../../../config/planning.constants';
import apiService from '../../../services/apiService';
import {
  Page,
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Stack,
  Flex,
  Inline,
  ContentGrid,
  Badge,
  Button,
  StatCard,
  InfoRow,
  LabelValue,
  Muted,
  Center,
  DataTable,
  ConfirmDialog,
  useConfirmDialog,
  EntityLink,
} from '../../../components/ui';

const STATUS_MAP = {
  draft: { label: 'Brouillon', variant: 'default' },
  tentative: { label: 'Provisoire', variant: 'warning' },
  confirmed: { label: 'Confirme', variant: 'success' },
  cancelled: { label: 'Annule', variant: 'error' },
  completed: { label: 'Termine', variant: 'info' },
};

export default function PlanningDetail() {
  const { entity: event, loading, id, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'planningEvents',
    fetchAction: 'fetchPlanningEvents',
  });
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();
  const {
    deletePlanningEvent,
    fetchPlanningEvents,
    rooms,
  } = useApiStore();

  if (loading || !event) {
    return (
      <Page>
        <Center className="py-20">
          <Muted>{loading ? 'Chargement...' : 'Evenement introuvable'}</Muted>
        </Center>
      </Page>
    );
  }

  const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;
  const EventIcon = eventType.icon;
  const room = event.roomId ? rooms.find(r => (r._id || r.id) === event.roomId) : null;
  const deliveryMode = DELIVERY_MODES[event.deliveryMode];
  const status = STATUS_MAP[event.status] || STATUS_MAP.draft;

  const handleDelete = () => {
    showConfirm({
      title: 'Supprimer',
      message: 'Etes-vous sur de vouloir supprimer cet evenement ?',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await deletePlanningEvent(id);
          navigate('/planning');
        } catch (error) {
          console.error('Error deleting event:', error);
        }
      }
    });
  };

  const handleDuplicate = async () => {
    try {
      await apiService.duplicatePlanningEvent(id, event.date);
      fetchPlanningEvents();
      navigate('/planning');
    } catch (error) {
      console.error('Error duplicating event:', error);
    }
  };

  const formattedDate = event.date
    ? new Date(event.date).toLocaleDateString('fr-FR', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      })
    : '';

  return (
    <Page>
      <PageHeader
        title={event.title}
        subtitle={
          <Inline gap={2}>
            <Badge variant={status.variant}>{status.label}</Badge>
            <Badge className={`${eventType.color} text-white`}>{eventType.label}</Badge>
          </Inline>
        }
        icon={EventIcon}
        backAction={() => navigate('/planning')}
        actions={
          <Inline gap={2}>
            <Button variant="secondary" icon={Copy} onClick={handleDuplicate}>
              Dupliquer
            </Button>
            <Button variant="primary" icon={Edit2} onClick={() => navigate(`/planning/${id}/edit`)}>
              Modifier
            </Button>
            <Button variant="danger" icon={Trash2} onClick={handleDelete}>
              Supprimer
            </Button>
          </Inline>
        }
      />

      {/* Stats */}
      <Flex gap={4} className="mb-6" wrap>
        <StatCard
          label="Duree"
          value={`${event.duration || 0}h`}
          icon={Clock}
          color="blue"
        />
        <StatCard
          label="Capacite"
          value={event.capacity || 0}
          icon={Users}
          color="green"
        />
        {event.defenseSlots?.length > 0 && (
          <StatCard
            label="Creneaux"
            value={event.defenseSlots.length}
            icon={Calendar}
            color="amber"
          />
        )}
      </Flex>

      <ContentGrid columns={2}>
        {/* Left — Event Info */}
        <Card>
          <CardHeader>
            <CardTitle>Informations</CardTitle>
          </CardHeader>
          <CardContent>
            <Stack gap={4}>
              <ContentGrid columns={2}>
                <LabelValue label="Date" value={formattedDate} />
                <LabelValue label="Horaires" value={`${event.startTime} - ${event.endTime}`} />
              </ContentGrid>

              {event.moduleCode && (
                <LabelValue label="Module" value={
                  event.moduleId
                    ? <EntityLink type="module" id={event.moduleId} label={`${event.moduleCode}${event.moduleName ? ` - ${event.moduleName}` : ''}`} />
                    : `${event.moduleCode}${event.moduleName ? ` - ${event.moduleName}` : ''}`
                } />
              )}

              {event.promotionName && (
                <LabelValue label="Promotion" value={
                  event.promotionId
                    ? <EntityLink type="promotion" id={event.promotionId} label={event.promotionName} />
                    : event.promotionName
                } />
              )}

              {deliveryMode && (
                <LabelValue label="Mode" value={deliveryMode.label} />
              )}

              {room && (
                <Stack gap={1}>
                  <Muted>Salle</Muted>
                  <InfoRow icon={MapPin}>
                    <EntityLink type="room" id={room._id || room.id} label={room.name} /> (Capacite: {room.capacity})
                  </InfoRow>
                </Stack>
              )}

              {event.instructor && (
                <Stack gap={1}>
                  <Muted>Intervenant(s)</Muted>
                  <InfoRow icon={Users}>{event.instructor}</InfoRow>
                </Stack>
              )}

              {event.description && (
                <LabelValue label="Description" value={event.description} />
              )}
            </Stack>
          </CardContent>
        </Card>

        {/* Right — Defense Slots (if any) */}
        {event.defenseSlots?.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>Creneaux de soutenance</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={[
                  { key: 'index', label: '#', width: '10%', render: (_, __, idx) => idx + 1 },
                  { key: 'startTime', label: 'Debut', width: '20%' },
                  { key: 'endTime', label: 'Fin', width: '20%' },
                  { key: 'assignedPedago', label: 'Intervenant', width: '30%' },
                  {
                    key: 'available', label: 'Statut', width: '20%',
                    render: (val) => (
                      <Badge variant={val ? 'success' : 'warning'}>
                        {val ? 'Disponible' : 'Reserve'}
                      </Badge>
                    ),
                  },
                ]}
                data={event.defenseSlots}
                pageSize={10}
              />
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Details supplementaires</CardTitle>
            </CardHeader>
            <CardContent>
              <Stack gap={3}>
                <LabelValue label="Source" value={event.source || 'Manuel'} />
                {event.isRecurring && (
                  <LabelValue label="Recurrence" value={event.recurrencePattern || 'Oui'} />
                )}
                {event.onlineLink && (
                  <LabelValue label="Lien en ligne" value={event.onlineLink} />
                )}
                <LabelValue
                  label="Cree le"
                  value={event.createdAt ? new Date(event.createdAt).toLocaleDateString('fr-FR') : '-'}
                />
              </Stack>
            </CardContent>
          </Card>
        )}
      </ContentGrid>
      <ConfirmDialog {...dialogProps} />
    </Page>
  );
}
