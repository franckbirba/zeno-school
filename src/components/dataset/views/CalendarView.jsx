import React, { useState, useMemo, useCallback } from 'react';
import { Calendar, WeekView } from '../../ui/Calendar';
import { Card, CardContent, Flex, Stack, Text, Muted, Badge, Button, EmptyState } from '../../ui';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, List, Grid } from 'lucide-react';

/**
 * CalendarView - Calendar view for Dataset component
 * Renders data items on a calendar based on date fields
 */
export function CalendarView({ config, data, onRowClick, loading, error, onAction }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('month'); // 'month' | 'week'
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Get calendar config from dataset config
  const calendarConfig = config.calendarView || {};
  const dateField = calendarConfig.dateField || 'date' || 'startDate';
  const titleField = calendarConfig.titleField || 'name' || 'title';
  const colorField = calendarConfig.colorField || 'type';
  const colorMap = calendarConfig.colors || {};

  // Transform data items to calendar events format
  const events = useMemo(() => {
    return data.map(item => {
      // Get the date from the item
      let eventDate = item[dateField];
      if (!eventDate) {
        // Try alternative date fields
        eventDate = item.date || item.startDate || item.createdAt;
      }

      // Get title
      let eventTitle = item[titleField];
      if (!eventTitle) {
        eventTitle = item.name || item.title || 'Sans titre';
      }

      // Determine color
      const colorValue = item[colorField];
      const color = colorMap[colorValue] || 'gray';

      return {
        id: item._id || item.id,
        date: eventDate ? new Date(eventDate) : new Date(),
        title: eventTitle,
        color,
        type: item.type,
        data: item, // Keep original data for click handler
      };
    });
  }, [data, dateField, titleField, colorField, colorMap]);

  // Navigation handlers
  const handlePrevMonth = useCallback(() => {
    setCurrentDate(prev => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() - 1);
      return d;
    });
  }, []);

  const handleNextMonth = useCallback(() => {
    setCurrentDate(prev => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() + 1);
      return d;
    });
  }, []);

  const handlePrevWeek = useCallback(() => {
    setCurrentDate(prev => {
      const d = new Date(prev);
      d.setDate(d.getDate() - 7);
      return d;
    });
  }, []);

  const handleNextWeek = useCallback(() => {
    setCurrentDate(prev => {
      const d = new Date(prev);
      d.setDate(d.getDate() + 7);
      return d;
    });
  }, []);

  // Event click handler
  const handleEventClick = useCallback((event) => {
    setSelectedEvent(event);
    // Also call the row click handler if provided
    if (onRowClick && event.data) {
      onRowClick(event.data);
    }
  }, [onRowClick]);

  // Date click handler
  const handleDateClick = useCallback((date) => {
    // Could navigate to create form with date pre-filled
  }, []);

  // Go to today
  const goToToday = useCallback(() => {
    setCurrentDate(new Date());
  }, []);

  if (data.length === 0 && !loading) {
    return (
      <EmptyState
        icon={CalendarIcon}
        title="Aucun evenement"
        description="Aucun evenement a afficher dans le calendrier"
      />
    );
  }

  return (
    <div className="mt-4">
      {/* Calendar controls */}
      <Flex justify="between" align="center" className="mb-4">
        <Flex gap={2} align="center">
          <Button
            variant="ghost"
            size="sm"
            onClick={viewMode === 'month' ? handlePrevMonth : handlePrevWeek}
          >
            <ChevronLeft size={16} />
          </Button>
          <span className="text-sm font-medium text-[var(--text-primary)] min-w-[180px] text-center">
            {viewMode === 'month'
              ? currentDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
              : `Semaine du ${getWeekStart(currentDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`
            }
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={viewMode === 'month' ? handleNextMonth : handleNextWeek}
          >
            <ChevronRight size={16} />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={goToToday}
          >
            Aujourd'hui
          </Button>
        </Flex>

        <Flex gap={2}>
          <Button
            variant={viewMode === 'month' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('month')}
          >
            <Grid size={14} className="mr-1" />
            Mois
          </Button>
          <Button
            variant={viewMode === 'week' ? 'primary' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('week')}
          >
            <List size={14} className="mr-1" />
            Semaine
          </Button>
        </Flex>
      </Flex>

      {/* Calendar/Week view */}
      <Card>
        <CardContent className="p-4">
          {viewMode === 'month' ? (
            <Calendar
              date={currentDate}
              events={events}
              onDateClick={handleDateClick}
              onEventClick={handleEventClick}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
              showHeader={false}
            />
          ) : (
            <WeekView
              date={currentDate}
              events={events}
              onEventClick={handleEventClick}
              onPrevWeek={handlePrevWeek}
              onNextWeek={handleNextWeek}
              showHeader={false}
            />
          )}
        </CardContent>
      </Card>

      {/* Events list for current month/week (summary) */}
      <Card className="mt-4">
        <CardContent className="p-4">
          <Text className="font-medium mb-3">
            Evenements {viewMode === 'month' ? 'du mois' : 'de la semaine'} ({getEventsInPeriod(events, currentDate, viewMode).length})
          </Text>
          <Stack gap={2}>
            {getEventsInPeriod(events, currentDate, viewMode).length === 0 ? (
              <Muted>Aucun evenement pour cette periode</Muted>
            ) : (
              getEventsInPeriod(events, currentDate, viewMode)
                .sort((a, b) => new Date(a.date) - new Date(b.date))
                .slice(0, 10)
                .map((event) => (
                  <EventListItem
                    key={event.id}
                    event={event}
                    onClick={() => handleEventClick(event)}
                    colorMap={colorMap}
                  />
                ))
            )}
            {getEventsInPeriod(events, currentDate, viewMode).length > 10 && (
              <Muted className="text-center py-2">
                +{getEventsInPeriod(events, currentDate, viewMode).length - 10} autres evenements
              </Muted>
            )}
          </Stack>
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * Event list item component
 */
function EventListItem({ event, onClick, colorMap }) {
  const colorClasses = {
    gray: 'bg-gray-100 text-gray-700',
    blue: 'bg-blue-100 text-blue-700',
    green: 'bg-green-100 text-green-700',
    orange: 'bg-orange-100 text-orange-700',
    red: 'bg-red-100 text-red-700',
    purple: 'bg-purple-100 text-purple-700',
    pink: 'bg-pink-100 text-pink-700',
  };

  const eventDate = new Date(event.date);

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-[var(--bg-elevated)] transition-colors text-left"
    >
      {/* Date badge */}
      <div className="flex flex-col items-center justify-center w-12 h-12 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
        <span className="text-xs text-[var(--text-muted)] uppercase">
          {eventDate.toLocaleDateString('fr-FR', { weekday: 'short' })}
        </span>
        <span className="text-lg font-semibold text-[var(--text-primary)]">
          {eventDate.getDate()}
        </span>
      </div>

      {/* Event info */}
      <Stack gap={0} className="flex-1 min-w-0">
        <Text className="truncate">{event.title}</Text>
        <Muted className="text-xs">
          {eventDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
        </Muted>
      </Stack>

      {/* Type badge */}
      {event.type && (
        <Badge variant="default" size="sm">
          {event.type}
        </Badge>
      )}

      {/* Color indicator */}
      <div
        className={`w-2 h-8 rounded-full ${colorClasses[event.color] || colorClasses.gray}`}
      />
    </button>
  );
}

/**
 * Helper: Get week start date
 */
function getWeekStart(date) {
  const d = new Date(date);
  d.setDate(d.getDate() - d.getDay());
  return d;
}

/**
 * Helper: Get events in current period (month or week)
 */
function getEventsInPeriod(events, date, viewMode) {
  if (viewMode === 'month') {
    const month = date.getMonth();
    const year = date.getFullYear();
    return events.filter(e => {
      const eventDate = e.date instanceof Date ? e.date : new Date(e.date);
      return eventDate.getMonth() === month && eventDate.getFullYear() === year;
    });
  } else {
    const weekStart = getWeekStart(date);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);
    return events.filter(e => {
      const eventDate = e.date instanceof Date ? e.date : new Date(e.date);
      return eventDate >= weekStart && eventDate < weekEnd;
    });
  }
}

export default CalendarView;
