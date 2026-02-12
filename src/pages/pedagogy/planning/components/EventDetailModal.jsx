import React from 'react';
import { MapPin, Users, Copy, Trash2 } from 'lucide-react';
import { EVENT_TYPES, DELIVERY_MODES } from '../../../../config/planning.constants';
import {
  Modal, ModalFooter, Stack, Inline, ContentGrid, Center,
  LabelValue, InfoRow, Badge, Button, Muted,
} from '../../../../components/ui';

export default function EventDetailModal({ event, rooms, onClose, onEdit, onDuplicate, onDelete }) {
  if (!event) return null;

  const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;
  const EventIcon = eventType.icon;
  const room = event.roomId ? rooms.find(r => (r._id || r.id) === event.roomId) : null;

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={event.title}
      size="lg"
      footer={
        <ModalFooter className="justify-between">
          <Button variant="primary" icon={Copy} onClick={() => onDuplicate(event)}>Dupliquer</Button>
          <Button
            variant="danger"
            icon={Trash2}
            onClick={() => {
              if (confirm('Etes-vous sur de vouloir supprimer cet evenement ?')) {
                onDelete(event._id || event.id);
                onClose();
              }
            }}
          >
            Supprimer
          </Button>
        </ModalFooter>
      }
    >
      <Stack gap={4}>
        <Inline gap={3}>
          <Center className={`w-10 h-10 ${eventType.color} rounded-lg`}>
            <EventIcon size={14} strokeWidth={1.5} className="text-white" />
          </Center>
          <LabelValue label="Type" value={eventType.label} />
        </Inline>

        <ContentGrid columns={2}>
          <LabelValue
            label="Date"
            value={new Date(event.date).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          />
          <LabelValue
            label="Horaires"
            value={`${event.startTime} - ${event.endTime} (${event.duration}h)`}
          />
        </ContentGrid>

        {room && (
          <Stack gap={1}>
            <Muted>Salle</Muted>
            <InfoRow icon={MapPin}>{room.name} (Capacite: {room.capacity})</InfoRow>
          </Stack>
        )}

        {event.instructor && (
          <Stack gap={1}>
            <Muted>Intervenant(s)</Muted>
            <InfoRow icon={Users}>{event.instructor}</InfoRow>
          </Stack>
        )}

        {event.moduleCode && (
          <LabelValue label="Module" value={event.moduleCode} />
        )}

        {event.deliveryMode && (
          <LabelValue
            label="Mode de livraison"
            value={DELIVERY_MODES[event.deliveryMode]?.label || event.deliveryMode}
          />
        )}

        {event.description && (
          <LabelValue label="Description" value={event.description} />
        )}

        {event.status && (
          <Stack gap={1}>
            <Muted>Statut</Muted>
            <Badge
              variant={
                event.status === 'confirmed' ? 'success' :
                event.status === 'tentative' ? 'warning' : 'default'
              }
            >
              {event.status === 'confirmed' ? 'Confirme' :
               event.status === 'tentative' ? 'Provisoire' : 'Brouillon'}
            </Badge>
          </Stack>
        )}
      </Stack>
    </Modal>
  );
}
