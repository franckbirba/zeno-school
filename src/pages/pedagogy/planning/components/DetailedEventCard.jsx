import React from 'react';
import { Clock, MapPin, Users, Edit2, Trash2, Copy } from 'lucide-react';
import { EVENT_TYPES, DELIVERY_MODES } from '../../../../config/planning.constants';
import {
  Card, CardContent, Flex, Inline, Stack, Center,
  Title, Muted, Badge, Divider, InfoRow, IconButton, EntityLink,
} from '../../../../components/ui';

export default function DetailedEventCard({ event, rooms, onEdit, onDelete, onDuplicate, onClick }) {
  const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;
  const EventIcon = eventType.icon;
  const deliveryMode = DELIVERY_MODES[event.deliveryMode] || DELIVERY_MODES.onsite;
  const DeliveryIcon = deliveryMode.icon;
  const room = event.roomId ? rooms.find(r => (r._id || r.id) === event.roomId) : null;

  const startTime = event.startTime || '00:00';
  const endTime = event.endTime || '00:00';
  const duration = event.duration || 0;

  return (
    <Card
      bordered
      hover
      onClick={() => onClick && onClick(event)}
      className="group"
    >
      <CardContent>
        <Flex justify="between" align="start" className="mb-4">
          <Inline gap={3}>
            <Center className={`w-9 h-9 ${eventType.color} rounded-lg flex-shrink-0`}>
              <EventIcon size={18} strokeWidth={1.5} className="text-white" />
            </Center>
            <Stack gap={0}>
              <Title>{event.title}</Title>
              <Muted>{event.moduleCode}</Muted>
            </Stack>
          </Inline>
          {!event.isAdmission && (
            <Inline gap={1} className="opacity-0 group-hover:opacity-100 transition-opacity">
              <IconButton
                icon={Edit2}
                variant="primary"
                size="sm"
                onClick={(e) => { e.stopPropagation(); onEdit(event); }}
                title="Modifier"
              />
              <IconButton
                icon={Copy}
                variant="primary"
                size="sm"
                onClick={(e) => { e.stopPropagation(); onDuplicate(event); }}
                title="Dupliquer"
              />
              <IconButton
                icon={Trash2}
                variant="danger"
                size="sm"
                onClick={(e) => { e.stopPropagation(); onDelete(event._id || event.id); }}
                title="Supprimer"
              />
            </Inline>
          )}
          {event.isAdmission && (
            <Badge variant="default">Depuis le module Admissions</Badge>
          )}
        </Flex>

        <Stack gap={2}>
          <InfoRow icon={Clock}>{startTime} - {endTime} ({duration}h)</InfoRow>
          <InfoRow icon={DeliveryIcon} className={deliveryMode.color}>{deliveryMode.label}</InfoRow>
          {room && (
            <InfoRow icon={MapPin}>
              <EntityLink type="room" entity={room} variant="subtle" /> (Cap: {room.capacity})
            </InfoRow>
          )}
          {event.instructor && (
            <InfoRow icon={Users}>{event.instructor}</InfoRow>
          )}
        </Stack>

        {event.status && (
          <>
            <Divider className="my-4" />
            <Badge
              variant={
                event.status === 'confirmed' ? 'success' :
                event.status === 'tentative' ? 'warning' : 'default'
              }
            >
              {event.status === 'confirmed' ? 'Confirme' :
               event.status === 'tentative' ? 'Provisoire' : 'Brouillon'}
            </Badge>
          </>
        )}
      </CardContent>
    </Card>
  );
}
