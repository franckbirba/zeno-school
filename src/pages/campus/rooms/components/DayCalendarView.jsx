import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Check,
} from 'lucide-react';
import {
  Stack,
  Flex,
  Inline,
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  IconButton,
  Title,
  Muted,
  Center,
  Strong,
} from '../../../../components/ui';
import { EVENT_TYPES } from './constants';

export default function DayCalendarView({ selectedDay, setSelectedDay, rooms, timeSlots, getEventsByRoomAndDate, onEventClick }) {
  return (
    <Card bordered className="bg-gray-50 overflow-hidden">
      <CardHeader className="border-b border-gray-100">
        <Flex justify="between" align="center">
          <IconButton
            icon={ChevronLeft}
            onClick={() => {
              const date = new Date(selectedDay);
              date.setDate(date.getDate() - 1);
              setSelectedDay(date.toISOString().split('T')[0]);
            }}
          />
          <Title>
            {new Date(selectedDay).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </Title>
          <IconButton
            icon={ChevronRight}
            onClick={() => {
              const date = new Date(selectedDay);
              date.setDate(date.getDate() + 1);
              setSelectedDay(date.toISOString().split('T')[0]);
            }}
          />
        </Flex>
      </CardHeader>

      <CardContent className="p-0 overflow-x-auto bg-white">
        <Stack gap={0}>
          {/* Header */}
          <Flex className="sticky top-0 bg-gray-50 z-10 border-b border-gray-100">
            <Center className="min-w-[140px] p-2">
              <Title>Salle</Title>
            </Center>
            {timeSlots.map(time => (
              <Center key={time} className="min-w-[45px] p-1">
                <Muted className="font-semibold">{time.split(':')[0]}h</Muted>
              </Center>
            ))}
          </Flex>

          {/* Rows */}
          {rooms.map(room => {
            const events = getEventsByRoomAndDate(selectedDay)[room.id] || [];

            return (
              <Flex key={room.id} className="hover:bg-gray-50 border-b border-gray-50">
                <Center className="min-w-[140px] p-2 bg-gray-50">
                  <Inline gap={2}>
                    <Center className="w-8 h-8 bg-primary-500 rounded-xl text-white font-bold text-xs flex-shrink-0">
                      {room.name.charAt(0)}
                    </Center>
                    <Stack gap={0} className="min-w-0">
                      <Title className="truncate">{room.name}</Title>
                      <Muted>{room.capacity}p</Muted>
                    </Stack>
                  </Inline>
                </Center>
                {timeSlots.map((time) => {
                  const hour = parseInt(time.split(':')[0]);

                  const occupyingEvent = events.find(event => {
                    const startHour = parseInt(event.startTime.split(':')[0]);
                    const endHour = parseInt(event.endTime.split(':')[0]);
                    const endMinutes = parseInt(event.endTime.split(':')[1]);
                    return hour >= startHour && (hour < endHour || (hour === endHour && endMinutes > 0));
                  });

                  const eventType = occupyingEvent ? EVENT_TYPES[occupyingEvent.type] || EVENT_TYPES.other : null;

                  return (
                    <Center
                      key={time}
                      className={`min-w-[45px] h-14 relative group ${occupyingEvent ? 'cursor-pointer' : ''}`}
                      onClick={() => {
                        if (occupyingEvent) {
                          onEventClick(occupyingEvent);
                        }
                      }}
                      title={occupyingEvent ? `${occupyingEvent.title}\n${occupyingEvent.startTime} - ${occupyingEvent.endTime}` : ''}
                    >
                      {occupyingEvent ? (
                        <Center className={`h-full w-full ${eventType.color} hover:opacity-90 transition-all rounded-lg m-0.5`}>
                          <Strong className="text-white text-[9px] transform -rotate-45 whitespace-nowrap">
                            {occupyingEvent.title.substring(0, 10)}
                          </Strong>
                        </Center>
                      ) : (
                        <Center className="h-full w-full bg-emerald-500/5 hover:bg-emerald-500/10 transition-colors rounded-lg m-0.5">
                          <Check size={14} strokeWidth={1.5} className="text-emerald-400 opacity-0 group-hover:opacity-100" />
                        </Center>
                      )}
                    </Center>
                  );
                })}
              </Flex>
            );
          })}
        </Stack>
      </CardContent>

      <CardFooter className="bg-gray-50 border-t border-gray-200">
        <Inline gap={4}>
          <Inline gap={2}>
            <Center className="w-4 h-4 bg-green-50 border border-green-200 rounded" />
            <Muted>Disponible</Muted>
          </Inline>
          <Inline gap={2}>
            <Center className="w-4 h-4 bg-blue-500 rounded" />
            <Muted>Occupe</Muted>
          </Inline>
        </Inline>
      </CardFooter>
    </Card>
  );
}
