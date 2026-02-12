import React from 'react';
import { MapPin } from 'lucide-react';
import { EVENT_TYPES } from '../../../../config/planning.constants';
import { Card, Stack, Title, Muted, Inline } from '../../../../components/ui';

export default function CompactEventCard({ event, rooms, onClick }) {
  const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;
  const room = event.roomId ? rooms.find(r => (r._id || r.id) === event.roomId) : null;

  return (
    <Card
      hover
      onClick={() => onClick && onClick(event)}
      className={`${eventType.color} rounded-lg p-2 mb-1 text-white text-xs`}
    >
      <Stack gap={1}>
        <Title className="text-white text-xs">{event.startTime}</Title>
        <Muted className="text-white/90 truncate">{event.title}</Muted>
        {room && (
          <Inline gap={1} className="opacity-75">
            <MapPin size={14} strokeWidth={1.5} />
            <Muted className="text-white truncate text-[10px]">{room.name}</Muted>
          </Inline>
        )}
      </Stack>
    </Card>
  );
}
