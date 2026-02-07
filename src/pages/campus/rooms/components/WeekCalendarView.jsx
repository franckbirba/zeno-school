import React from 'react';
import {
  Grid,
  Flex,
  Stack,
  Card,
  CardContent,
  Center,
  Text,
  Muted,
  Strong,
} from '../../../../components/ui';
import { EVENT_TYPES } from './constants';

export default function WeekCalendarView({ weekDates, allRoomEvents, rooms, timeSlots, timeToMinutes, onEventClick }) {
  return (
    <Card bordered className="bg-gray-50 overflow-hidden">
      <CardContent className="p-0">
        {/* Header with days */}
        <Grid columns={1} className="sticky top-0 z-20 bg-white">
          <Flex className="border-b border-gray-100">
            <Center className="w-[60px] p-2" />
            {weekDates.map((date, idx) => {
              const isToday = date.toISOString().split('T')[0] === new Date().toISOString().split('T')[0];
              const dayName = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'][idx];

              return (
                <Center
                  key={idx}
                  className={`flex-1 p-2 ${isToday ? 'bg-primary-500/5' : ''}`}
                >
                  <Stack gap={0} className="items-center">
                    <Muted className={`font-semibold ${isToday ? 'text-primary-500' : ''}`}>
                      {dayName}
                    </Muted>
                    <Text variant="stat" className={isToday ? 'text-primary-500' : ''}>
                      {date.getDate()}
                    </Text>
                    <Muted>{date.toLocaleDateString('fr-FR', { month: 'short' })}</Muted>
                  </Stack>
                </Center>
              );
            })}
          </Flex>
        </Grid>

        {/* Timeline */}
        <Flex className="bg-white">
          {/* Time labels column */}
          <Stack gap={0} className="w-[60px] bg-gray-50">
            {timeSlots.map(time => (
              <Center key={time} className="h-14 pr-2">
                <Muted>{time}</Muted>
              </Center>
            ))}
          </Stack>

          {/* Day columns */}
          {weekDates.map((date, dayIdx) => {
            const dateStr = date.toISOString().split('T')[0];
            const isToday = dateStr === new Date().toISOString().split('T')[0];

            let dayEvents = allRoomEvents.filter(e => e.date === dateStr);

            const eventsWithLayout = [];
            dayEvents.forEach(event => {
              const startMinutes = timeToMinutes(event.startTime);
              const endMinutes = timeToMinutes(event.endTime);

              let column = 0;
              let maxColumn = 0;

              eventsWithLayout.forEach(existing => {
                const existingStart = timeToMinutes(existing.startTime);
                const existingEnd = timeToMinutes(existing.endTime);

                if (startMinutes < existingEnd && endMinutes > existingStart) {
                  maxColumn = Math.max(maxColumn, existing.column + 1);
                  if (existing.column === column) {
                    column = maxColumn;
                  }
                }
              });

              eventsWithLayout.push({
                ...event,
                column,
                totalColumns: Math.max(maxColumn + 1, column + 1),
              });
            });

            eventsWithLayout.forEach(event => {
              const startMinutes = timeToMinutes(event.startTime);
              const endMinutes = timeToMinutes(event.endTime);

              let maxCols = event.totalColumns;
              eventsWithLayout.forEach(other => {
                const otherStart = timeToMinutes(other.startTime);
                const otherEnd = timeToMinutes(other.endTime);

                if (startMinutes < otherEnd && endMinutes > otherStart) {
                  maxCols = Math.max(maxCols, other.totalColumns);
                }
              });
              event.totalColumns = maxCols;
            });

            return (
              <Stack
                key={dayIdx}
                gap={0}
                className={`flex-1 relative ${isToday ? 'bg-primary-500/5' : ''}`}
              >
                {timeSlots.map((time) => (
                  <Center key={time} className="h-14 border-b border-gray-50" />
                ))}

                {eventsWithLayout.map(event => {
                  const startMinutes = timeToMinutes(event.startTime);
                  const endMinutes = timeToMinutes(event.endTime);
                  const topOffset = ((startMinutes - 480) / 60) * 56;
                  const height = ((endMinutes - startMinutes) / 60) * 56;

                  const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;
                  const room = rooms.find(r => r.id === event.roomId);

                  const width = 100 / event.totalColumns;
                  const left = (event.column * width);

                  return (
                    <Center
                      key={event.id}
                      className={`absolute ${eventType.color} rounded-xl p-1.5 cursor-pointer hover:opacity-90 transition-all overflow-hidden z-10`}
                      style={{
                        top: `${topOffset}px`,
                        height: `${Math.max(height, 28)}px`,
                        left: `${left}%`,
                        width: `${width - 1}%`,
                      }}
                      onClick={() => onEventClick(event)}
                      title={`${room?.name}\n${event.title}\n${event.startTime} - ${event.endTime}`}
                    >
                      <Stack gap={0} className="text-white w-full">
                        <Strong className="text-[10px] leading-tight truncate">{room?.name}</Strong>
                        <Strong className="text-[11px] leading-tight truncate">{event.title}</Strong>
                        <Muted className="text-white/90 text-[9px]">{event.startTime}</Muted>
                      </Stack>
                    </Center>
                  );
                })}
              </Stack>
            );
          })}
        </Flex>
      </CardContent>
    </Card>
  );
}
