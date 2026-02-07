import React from 'react';
import { ExternalLink, Info } from 'lucide-react';
import {
  Stack,
  Inline,
  Card,
  CardContent,
  Modal,
  Button,
  LabelValue,
  Title,
  Muted,
  Text,
} from '../../../../components/ui';
import { EVENT_TYPES } from './constants';

export default function EventDetailReadOnlyModal({ event, rooms, onClose, onOpenInModule }) {
  const room = rooms.find(r => r.id === event.roomId || r._id === event.roomId);
  const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={event.title}
      subtitle={eventType.label}
      size="md"
      footer={
        <Button variant="primary" icon={ExternalLink} onClick={onOpenInModule}>
          Ouvrir dans le module Evenements
        </Button>
      }
    >
      <Stack gap={4}>
        {/* Info banner */}
        <Card bordered className="bg-blue-50">
          <CardContent>
            <Inline gap={3}>
              <Info size={14} strokeWidth={1.5} className="text-blue-600 flex-shrink-0" />
              <Stack gap={1}>
                <Title className="text-blue-700">Evenement du module Evenements</Title>
                <Muted className="text-blue-600">Pour modifier cet evenement, accedez au module Evenements.</Muted>
              </Stack>
            </Inline>
          </CardContent>
        </Card>

        {/* Event details */}
        <Stack gap={0}>
          <LabelValue
            label="Date"
            value={new Date(event.date).toLocaleDateString('fr-FR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
              year: 'numeric'
            })}
            horizontal
          />
          <LabelValue
            label="Horaires"
            value={`${event.startTime} - ${event.endTime}`}
            horizontal
          />
          {room && (
            <LabelValue
              label="Salle"
              value={
                <Stack gap={0}>
                  <Text variant="value">{room.name || event.roomName}</Text>
                  {room.building && <Muted>{room.building}</Muted>}
                </Stack>
              }
              horizontal
            />
          )}
        </Stack>
      </Stack>
    </Modal>
  );
}
