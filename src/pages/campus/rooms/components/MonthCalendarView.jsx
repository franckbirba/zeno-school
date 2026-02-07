import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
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
  Text,
} from '../../../../components/ui';

export default function MonthCalendarView({ selectedMonth, navigateMonth, rooms, allRoomEvents, eventsByDate, timeToMinutes, setSelectedDay, setViewMode, onEventClick }) {
  const [year, month] = selectedMonth.split('-').map(Number);
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  const totalDays = lastDay.getDate();

  return (
    <Card bordered className="bg-white overflow-hidden">
      <CardHeader className="border-b border-gray-100">
        <Flex justify="between" align="center">
          <IconButton icon={ChevronLeft} onClick={() => navigateMonth('prev')} />
          <Title className="text-xl">
            {new Date(selectedMonth + '-01').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
          </Title>
          <IconButton icon={ChevronRight} onClick={() => navigateMonth('next')} />
        </Flex>
      </CardHeader>

      <CardContent>
        <Stack gap={4}>
          {rooms.map(room => {
            const roomMonthEvents = allRoomEvents.filter(e => {
              if (e.roomId !== room.id) return false;
              const eventDate = new Date(e.date);
              return eventDate >= firstDay && eventDate <= lastDay;
            });

            return (
              <Card key={room.id} bordered className="border-b border-gray-100">
                <CardHeader>
                  <Flex justify="between" align="center">
                    <Inline gap={2}>
                      <Center className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-lg text-white font-bold text-xs">
                        {room.name.charAt(0)}
                      </Center>
                      <Stack gap={0}>
                        <Title>{room.name}</Title>
                        <Muted>{room.capacity} places</Muted>
                      </Stack>
                    </Inline>
                  </Flex>
                </CardHeader>

                <CardContent>
                  {/* Days availability grid */}
                  <Inline gap={1} wrap>
                    {Array.from({ length: totalDays }, (_, i) => {
                      const day = i + 1;
                      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                      const dayEvents = (eventsByDate[dateStr] || []).filter(e => e.roomId === room.id);
                      const isToday = dateStr === new Date().toISOString().split('T')[0];

                      let totalOccupiedHours = 0;
                      dayEvents.forEach(event => {
                        const startMinutes = timeToMinutes(event.startTime);
                        const endMinutes = timeToMinutes(event.endTime);
                        totalOccupiedHours += (endMinutes - startMinutes) / 60;
                      });
                      const occupancyPercent = (totalOccupiedHours / 14) * 100;

                      let bgColor = 'bg-green-100';
                      let textColor = 'text-green-700';
                      if (occupancyPercent > 75) {
                        bgColor = 'bg-red-100';
                        textColor = 'text-red-700';
                      } else if (occupancyPercent > 50) {
                        bgColor = 'bg-orange-100';
                        textColor = 'text-orange-700';
                      } else if (occupancyPercent > 25) {
                        bgColor = 'bg-yellow-100';
                        textColor = 'text-yellow-700';
                      }

                      return (
                        <Center
                          key={day}
                          className={`w-8 h-8 ${bgColor} ${isToday ? 'ring-2 ring-emerald-500' : ''} rounded text-[10px] font-semibold ${textColor} cursor-pointer hover:opacity-80 transition-opacity`}
                          title={`${day} - ${dayEvents.length} evenement(s)\n${Math.round(occupancyPercent)}% occupe`}
                          onClick={() => {
                            setSelectedDay(dateStr);
                            setViewMode('day');
                          }}
                        >
                          {day}
                        </Center>
                      );
                    })}
                  </Inline>

                  {/* Quick events list */}
                  {roomMonthEvents.slice(0, 3).length > 0 && (
                    <Stack gap={1} className="mt-2 pt-2 border-t border-gray-100">
                      {roomMonthEvents.slice(0, 3).map(event => (
                        <Flex
                          key={event.id}
                          justify="between"
                          className="text-[10px] text-gray-600 hover:bg-gray-50 p-1 rounded cursor-pointer"
                          onClick={() => onEventClick(event)}
                        >
                          <Text variant="body" className="truncate flex-1">{event.title}</Text>
                          <Muted className="ml-2">{new Date(event.date).getDate()}/{month}</Muted>
                        </Flex>
                      ))}
                    </Stack>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      </CardContent>

      <CardFooter className="border-t border-gray-100">
        <Stack gap={2}>
          <Muted className="font-semibold">Taux d'occupation :</Muted>
          <Inline gap={4} wrap>
            <Inline gap={2}>
              <Center className="w-4 h-4 bg-green-100 rounded border border-green-200" />
              <Muted>0-25%</Muted>
            </Inline>
            <Inline gap={2}>
              <Center className="w-4 h-4 bg-yellow-100 rounded border border-yellow-200" />
              <Muted>25-50%</Muted>
            </Inline>
            <Inline gap={2}>
              <Center className="w-4 h-4 bg-orange-100 rounded border border-orange-200" />
              <Muted>50-75%</Muted>
            </Inline>
            <Inline gap={2}>
              <Center className="w-4 h-4 bg-red-100 rounded border border-red-200" />
              <Muted>75-100%</Muted>
            </Inline>
          </Inline>
        </Stack>
      </CardFooter>
    </Card>
  );
}
