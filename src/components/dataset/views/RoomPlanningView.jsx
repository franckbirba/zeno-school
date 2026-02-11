import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Users,
  Check,
  RefreshCw,
} from 'lucide-react';
import {
  Stack,
  Grid,
  Flex,
  Inline,
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  Button,
  IconButton,
  EmptyState,
  LoadingSpinner,
  Title,
  Muted,
  Center,
  Strong,
  Text,
  TabList,
  TabItem,
} from '../../ui';
import apiService from '../../../services/apiService';

// Event types configuration
const EVENT_TYPES = {
  course: { label: 'Cours', color: 'bg-blue-500' },
  kickoff: { label: 'Kickoff', color: 'bg-green-500' },
  tp: { label: 'TP', color: 'bg-purple-500' },
  defense: { label: 'Soutenance', color: 'bg-orange-500' },
  exam: { label: 'Examen', color: 'bg-red-500' },
  period: { label: 'Periode', color: 'bg-yellow-500' },
  masterclass: { label: 'Masterclass', color: 'bg-violet-600' },
  intervention: { label: 'Intervention', color: 'bg-fuchsia-500' },
  meeting: { label: 'Reunion', color: 'bg-indigo-500' },
  meetup: { label: 'Meetup', color: 'bg-cyan-500' },
  hackathon: { label: 'Hackathon', color: 'bg-indigo-500' },
  demo_day: { label: 'Demo Day', color: 'bg-teal-500' },
  student_association: { label: 'Association', color: 'bg-pink-500' },
  workshop: { label: 'Workshop', color: 'bg-amber-500' },
  conference: { label: 'Conference', color: 'bg-violet-500' },
  other: { label: 'Autre', color: 'bg-gray-500' },
};

// Time slots from 8h to 22h
const TIME_SLOTS = Array.from({ length: 15 }, (_, i) => {
  const hour = 8 + i;
  return `${String(hour).padStart(2, '0')}:00`;
});

/**
 * RoomPlanningView - Room availability calendar view for Dataset
 *
 * Shows rooms availability with week/day/month views
 */
export function RoomPlanningView({
  config,
  data: rooms,
  onRowClick,
  loading,
  error,
  onAction,
}) {
  // View mode state
  const [viewMode, setViewMode] = useState('week');
  const [selectedWeek, setSelectedWeek] = useState(() => {
    const now = new Date();
    const firstDay = new Date(now.setDate(now.getDate() - now.getDay() + 1));
    return firstDay.toISOString().split('T')[0];
  });
  const [selectedDay, setSelectedDay] = useState(new Date().toISOString().split('T')[0]);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  // Reservations state
  const [allRoomReservations, setAllRoomReservations] = useState([]);
  const [loadingReservations, setLoadingReservations] = useState(true);

  // Fetch all reservations (planning events + campus events)
  const fetchAllReservations = useCallback(async () => {
    setLoadingReservations(true);
    try {
      const [planningResponse, eventsResponse] = await Promise.all([
        apiService.getPlanningEvents(),
        apiService.getEvents(),
      ]);

      const planningEvents = (planningResponse.events || [])
        .filter(e => e.roomId)
        .map(e => ({
          id: e._id,
          _id: e._id,
          title: e.title,
          type: e.type,
          date: e.date ? new Date(e.date).toISOString().split('T')[0] : '',
          startTime: e.startTime,
          endTime: e.endTime,
          roomId: e.roomId?._id || e.roomId,
          roomName: e.roomId?.name || e.roomName,
          source: 'planning',
        }));

      const events = (eventsResponse || [])
        .filter(e => e.roomId)
        .map(e => ({
          id: e._id,
          _id: e._id,
          title: e.name || e.title,
          type: e.type,
          date: e.startDate ? new Date(e.startDate).toISOString().split('T')[0] : '',
          startTime: e.startTime || '09:00',
          endTime: e.endTime || '18:00',
          roomId: e.roomId?._id || e.roomId,
          roomName: e.roomId?.name || e.roomName || e.location,
          source: 'events',
        }));

      setAllRoomReservations([...planningEvents, ...events]);
    } catch (err) {
      console.error('Error fetching reservations:', err);
      setAllRoomReservations([]);
    } finally {
      setLoadingReservations(false);
    }
  }, []);

  useEffect(() => {
    fetchAllReservations();
  }, [fetchAllReservations]);

  // Week dates calculation
  const weekDates = useMemo(() => {
    const start = new Date(selectedWeek);
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      return date;
    });
  }, [selectedWeek]);

  // Navigation handlers
  const navigateWeek = (direction) => {
    const current = new Date(selectedWeek);
    current.setDate(current.getDate() + (direction === 'next' ? 7 : -7));
    setSelectedWeek(current.toISOString().split('T')[0]);
  };

  const navigateMonth = (direction) => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const date = new Date(year, month - 1, 1);
    date.setMonth(date.getMonth() + (direction === 'next' ? 1 : -1));
    setSelectedMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  };

  const navigateDay = (direction) => {
    const date = new Date(selectedDay);
    date.setDate(date.getDate() + (direction === 'next' ? 1 : -1));
    setSelectedDay(date.toISOString().split('T')[0]);
  };

  const goToToday = () => {
    const now = new Date();
    const firstDay = new Date(now);
    firstDay.setDate(now.getDate() - now.getDay() + 1);
    setSelectedWeek(firstDay.toISOString().split('T')[0]);
    setSelectedMonth(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
    setSelectedDay(now.toISOString().split('T')[0]);
  };

  // Event click handler
  const handleEventClick = (event) => {
    if (onAction) {
      onAction('openModal', {
        modalId: event.source === 'events' ? 'EventDetailModal' : 'EventModal',
        data: event,
      });
    }
  };

  // Helper functions
  const timeToMinutes = (timeStr) => {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  };

  const getEventsByRoomAndDate = (dateStr) => {
    const result = {};
    rooms.forEach(room => {
      const roomId = room._id || room.id;
      result[roomId] = allRoomReservations.filter(e =>
        e.roomId === roomId && e.date === dateStr
      ).sort((a, b) => a.startTime.localeCompare(b.startTime));
    });
    return result;
  };

  const eventsByDate = useMemo(() => {
    const grouped = {};
    allRoomReservations.forEach(event => {
      if (!grouped[event.date]) {
        grouped[event.date] = [];
      }
      grouped[event.date].push(event);
    });
    Object.keys(grouped).forEach(date => {
      grouped[date].sort((a, b) => a.startTime.localeCompare(b.startTime));
    });
    return grouped;
  }, [allRoomReservations]);

  // Get navigation label
  const getNavigationLabel = () => {
    if (viewMode === 'month') {
      const [year, month] = selectedMonth.split('-').map(Number);
      const date = new Date(year, month - 1, 1);
      return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    } else if (viewMode === 'day') {
      return new Date(selectedDay).toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } else {
      const start = weekDates[0];
      const end = weekDates[6];
      return `${start.getDate()} ${start.toLocaleDateString('fr-FR', { month: 'short' })} - ${end.getDate()} ${end.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}`;
    }
  };

  // Empty state
  if (!loading && rooms.length === 0) {
    return (
      <EmptyState
        icon={Building2}
        title="Aucune salle"
        description="Aucune salle disponible pour le planning"
      />
    );
  }

  return (
    <Stack gap={4} className="mt-4">
      {/* Navigation controls */}
      <Card className="bg-[var(--bg-surface)]">
        <CardContent>
          <Flex justify="between" align="center" wrap className="gap-4">
            {/* View mode tabs */}
            <TabList value={viewMode} onChange={setViewMode}>
              <TabItem value="week">Semaine</TabItem>
              <TabItem value="day">Jour</TabItem>
              <TabItem value="month">Mois</TabItem>
            </TabList>

            {/* Date navigation */}
            <Inline gap={3}>
              <IconButton
                icon={ChevronLeft}
                onClick={() => {
                  if (viewMode === 'month') navigateMonth('prev');
                  else if (viewMode === 'day') navigateDay('prev');
                  else navigateWeek('prev');
                }}
              />
              <Text className="min-w-[200px] text-center font-medium">
                {getNavigationLabel()}
              </Text>
              <IconButton
                icon={ChevronRight}
                onClick={() => {
                  if (viewMode === 'month') navigateMonth('next');
                  else if (viewMode === 'day') navigateDay('next');
                  else navigateWeek('next');
                }}
              />
            </Inline>

            {/* Actions */}
            <Inline gap={2}>
              <Button variant="secondary" onClick={goToToday}>
                Aujourd'hui
              </Button>
              <IconButton
                icon={RefreshCw}
                onClick={fetchAllReservations}
                title="Actualiser"
              />
            </Inline>
          </Flex>
        </CardContent>
      </Card>

      {/* Loading state */}
      {loadingReservations && (
        <Center className="py-8">
          <Inline gap={2}>
            <LoadingSpinner size="sm" />
            <Muted>Chargement des reservations...</Muted>
          </Inline>
        </Center>
      )}

      {/* Week View */}
      {viewMode === 'week' && !loadingReservations && (
        <WeekCalendarGrid
          weekDates={weekDates}
          rooms={rooms}
          allRoomEvents={allRoomReservations}
          timeSlots={TIME_SLOTS}
          timeToMinutes={timeToMinutes}
          onEventClick={handleEventClick}
        />
      )}

      {/* Day View */}
      {viewMode === 'day' && !loadingReservations && (
        <DayCalendarGrid
          selectedDay={selectedDay}
          rooms={rooms}
          timeSlots={TIME_SLOTS}
          getEventsByRoomAndDate={getEventsByRoomAndDate}
          onEventClick={handleEventClick}
        />
      )}

      {/* Month View */}
      {viewMode === 'month' && !loadingReservations && (
        <MonthCalendarGrid
          selectedMonth={selectedMonth}
          rooms={rooms}
          allRoomEvents={allRoomReservations}
          eventsByDate={eventsByDate}
          timeToMinutes={timeToMinutes}
          onDayClick={(day) => {
            setSelectedDay(day);
            setViewMode('day');
          }}
          onEventClick={handleEventClick}
        />
      )}
    </Stack>
  );
}

/**
 * WeekCalendarGrid - Week view component
 */
function WeekCalendarGrid({ weekDates, rooms, allRoomEvents, timeSlots, timeToMinutes, onEventClick }) {
  return (
    <Card className="bg-[var(--bg-surface)] overflow-hidden">
      <CardContent className="p-0">
        {/* Header with days */}
        <Grid columns={1} className="sticky top-0 z-20 bg-[var(--bg-base)]">
          <Flex className="border-b border-[var(--border-subtle)]">
            <Center className="w-[60px] p-2" />
            {weekDates.map((date, idx) => {
              const isToday = date.toISOString().split('T')[0] === new Date().toISOString().split('T')[0];
              const dayName = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'][idx];

              return (
                <Center
                  key={idx}
                  className={`flex-1 p-2 ${isToday ? 'bg-[var(--accent-primary)]/5' : ''}`}
                >
                  <Stack gap={0} className="items-center">
                    <Muted className={`font-semibold ${isToday ? 'text-[var(--accent-primary)]' : ''}`}>
                      {dayName}
                    </Muted>
                    <Text className={`text-xl font-bold ${isToday ? 'text-[var(--accent-primary)]' : ''}`}>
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
        <Flex className="bg-[var(--bg-base)]">
          {/* Time labels column */}
          <Stack gap={0} className="w-[60px] bg-[var(--bg-surface)]">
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
            const dayEvents = allRoomEvents.filter(e => e.date === dateStr);

            // Calculate layout for overlapping events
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

            // Update totalColumns for all overlapping events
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
                className={`flex-1 relative ${isToday ? 'bg-[var(--accent-primary)]/5' : ''}`}
              >
                {timeSlots.map((time) => (
                  <Center key={time} className="h-14 border-b border-[var(--border-subtle)]" />
                ))}

                {eventsWithLayout.map(event => {
                  const startMinutes = timeToMinutes(event.startTime);
                  const endMinutes = timeToMinutes(event.endTime);
                  const topOffset = ((startMinutes - 480) / 60) * 56;
                  const height = ((endMinutes - startMinutes) / 60) * 56;

                  const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;
                  const room = rooms.find(r => (r._id || r.id) === event.roomId);

                  const width = 100 / event.totalColumns;
                  const left = (event.column * width);

                  return (
                    <button
                      key={event.id}
                      type="button"
                      className={`absolute ${eventType.color} rounded-xl p-1.5 cursor-pointer hover:opacity-90 transition-all overflow-hidden z-10 text-left`}
                      style={{
                        top: `${topOffset}px`,
                        height: `${Math.max(height, 28)}px`,
                        left: `${left}%`,
                        width: `${width - 1}%`,
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEventClick(event);
                      }}
                      title={`${room?.name || 'Salle'}\n${event.title}\n${event.startTime} - ${event.endTime}`}
                    >
                      <Stack gap={0} className="text-white w-full">
                        <Strong className="text-[10px] leading-tight truncate">{room?.name}</Strong>
                        <Strong className="text-[11px] leading-tight truncate">{event.title}</Strong>
                        <Muted className="text-white/90 text-[9px]">{event.startTime}</Muted>
                      </Stack>
                    </button>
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

/**
 * DayCalendarGrid - Day view component with rooms as rows
 */
function DayCalendarGrid({ selectedDay, rooms, timeSlots, getEventsByRoomAndDate, onEventClick }) {
  return (
    <Card className="bg-[var(--bg-surface)] overflow-hidden">
      <CardContent className="p-0 overflow-x-auto bg-[var(--bg-base)]">
        <Stack gap={0}>
          {/* Header */}
          <Flex className="sticky top-0 bg-[var(--bg-surface)] z-10 border-b border-[var(--border-subtle)]">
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
            const roomId = room._id || room.id;
            const events = getEventsByRoomAndDate(selectedDay)[roomId] || [];

            return (
              <Flex key={roomId} className="hover:bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)]">
                <Center className="min-w-[140px] p-2 bg-[var(--bg-surface)]">
                  <Inline gap={2}>
                    <Center
                      className="w-8 h-8 rounded-xl text-white font-bold text-xs flex-shrink-0"
                      style={{ backgroundColor: room.color || 'var(--accent-primary)' }}
                    >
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
                    <div
                      key={time}
                      className="min-w-[45px] h-14 relative group flex items-center justify-center"
                    >
                      {occupyingEvent ? (
                        <button
                          type="button"
                          className={`h-full w-full ${eventType.color} hover:opacity-90 transition-all rounded-lg m-0.5 cursor-pointer flex items-center justify-center`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onEventClick(occupyingEvent);
                          }}
                          title={`${occupyingEvent.title}\n${occupyingEvent.startTime} - ${occupyingEvent.endTime}`}
                        >
                          <Strong className="text-white text-[9px] transform -rotate-45 whitespace-nowrap">
                            {occupyingEvent.title.substring(0, 10)}
                          </Strong>
                        </button>
                      ) : (
                        <Center className="h-full w-full bg-[var(--accent-primary)]/5 hover:bg-[var(--accent-primary)]/10 transition-colors rounded-lg m-0.5">
                          <Check size={14} strokeWidth={1.5} className="text-[var(--accent-primary)] opacity-0 group-hover:opacity-100" />
                        </Center>
                      )}
                    </div>
                  );
                })}
              </Flex>
            );
          })}
        </Stack>
      </CardContent>

      <CardFooter className="bg-[var(--bg-surface)] border-t border-[var(--border-subtle)]">
        <Inline gap={4}>
          <Inline gap={2}>
            <Center className="w-4 h-4 bg-[var(--accent-primary)]/10 border border-[var(--accent-primary)]/20 rounded" />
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

/**
 * MonthCalendarGrid - Month view with room-by-room occupancy display (V1 style)
 */
function MonthCalendarGrid({ selectedMonth, rooms, allRoomEvents, eventsByDate, timeToMinutes, onDayClick, onEventClick }) {
  const [year, month] = selectedMonth.split('-').map(Number);
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  const totalDays = lastDay.getDate();
  const todayStr = new Date().toISOString().split('T')[0];

  // Calculate occupancy color
  const getOccupancyStyle = (occupancyPercent) => {
    if (occupancyPercent > 75) {
      return { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200' };
    } else if (occupancyPercent > 50) {
      return { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200' };
    } else if (occupancyPercent > 25) {
      return { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200' };
    }
    return { bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200' };
  };

  return (
    <Stack gap={4}>
      {/* Rooms with occupancy grid */}
      {rooms.map(room => {
        const roomId = room._id || room.id;
        const roomMonthEvents = allRoomEvents.filter(e => {
          if (e.roomId !== roomId) return false;
          const eventDate = new Date(e.date);
          return eventDate >= firstDay && eventDate <= lastDay;
        });

        return (
          <Card key={roomId} bordered className="bg-[var(--bg-surface)]">
            <CardHeader className="border-b border-[var(--border-subtle)]">
              <Flex justify="between" align="center">
                <Inline gap={3}>
                  <Center
                    className="w-10 h-10 rounded-xl text-white font-bold text-sm"
                    style={{ backgroundColor: room.color || 'var(--accent-primary)' }}
                  >
                    {room.name.charAt(0)}
                  </Center>
                  <Stack gap={0}>
                    <Title>{room.name}</Title>
                    <Muted>{room.capacity} places</Muted>
                  </Stack>
                </Inline>
                <Muted>{roomMonthEvents.length} evenement(s) ce mois</Muted>
              </Flex>
            </CardHeader>

            <CardContent>
              {/* Days availability grid */}
              <Inline gap={1} wrap className="mb-3">
                {Array.from({ length: totalDays }, (_, i) => {
                  const day = i + 1;
                  const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const dayEvents = (eventsByDate[dateStr] || []).filter(e => e.roomId === roomId);
                  const isToday = dateStr === todayStr;

                  // Calculate occupancy (assuming 14h working day: 8h-22h)
                  let totalOccupiedHours = 0;
                  dayEvents.forEach(event => {
                    const startMinutes = timeToMinutes(event.startTime);
                    const endMinutes = timeToMinutes(event.endTime);
                    totalOccupiedHours += (endMinutes - startMinutes) / 60;
                  });
                  const occupancyPercent = (totalOccupiedHours / 14) * 100;
                  const style = getOccupancyStyle(occupancyPercent);

                  return (
                    <Center
                      key={day}
                      className={`w-8 h-8 ${style.bg} ${isToday ? 'ring-2 ring-[var(--accent-primary)]' : ''} rounded text-[10px] font-semibold ${style.text} cursor-pointer hover:opacity-80 transition-opacity`}
                      title={`${day} - ${dayEvents.length} evenement(s)\n${Math.round(occupancyPercent)}% occupe`}
                      onClick={() => onDayClick(dateStr)}
                    >
                      {day}
                    </Center>
                  );
                })}
              </Inline>

              {/* Quick events list */}
              {roomMonthEvents.length > 0 && (
                <Stack gap={1} className="pt-3 border-t border-[var(--border-subtle)]">
                  <Muted className="text-xs font-medium mb-1">Evenements:</Muted>
                  {roomMonthEvents.slice(0, 4).map(event => {
                    const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;
                    return (
                      <Flex
                        key={event.id}
                        justify="between"
                        align="center"
                        className="text-xs hover:bg-[var(--bg-elevated)] p-2 rounded-lg cursor-pointer transition-colors"
                        onClick={() => onEventClick(event)}
                      >
                        <Inline gap={2}>
                          <div className={`w-2 h-2 rounded-full ${eventType.color}`} />
                          <Text className="truncate">{event.title}</Text>
                        </Inline>
                        <Muted>{new Date(event.date).getDate()}/{month} - {event.startTime}</Muted>
                      </Flex>
                    );
                  })}
                  {roomMonthEvents.length > 4 && (
                    <Muted className="text-xs text-center py-1">+{roomMonthEvents.length - 4} autres evenements</Muted>
                  )}
                </Stack>
              )}
            </CardContent>
          </Card>
        );
      })}

      {/* Occupancy legend */}
      <Card className="bg-[var(--bg-surface)]">
        <CardContent>
          <Flex justify="between" align="center" wrap className="gap-4">
            <Muted className="font-semibold">Taux d'occupation:</Muted>
            <Inline gap={4} wrap>
              <Inline gap={2}>
                <Center className="w-4 h-4 bg-emerald-100 rounded border border-emerald-200" />
                <Muted>0-25%</Muted>
              </Inline>
              <Inline gap={2}>
                <Center className="w-4 h-4 bg-amber-100 rounded border border-amber-200" />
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
          </Flex>
        </CardContent>
      </Card>
    </Stack>
  );
}

export default RoomPlanningView;
