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

  // Get calendar config from dataset config
  const calendarConfig = config.calendarView || {};
  const dateField = calendarConfig.dateField || 'date';
  const titleField = calendarConfig.titleField || 'name';
  const colorField = calendarConfig.colorField || 'type';
  const colorMap = calendarConfig.colors || {};

  // Transform data items to calendar events format
  const events = useMemo(() => {
    return data.map(item => {
      let eventDate = item[dateField];
      if (!eventDate) eventDate = item.date || item.startDate || item.createdAt;

      let eventTitle = item[titleField];
      if (!eventTitle) eventTitle = item.name || item.title || 'Sans titre';

      const colorValue = item[colorField];
      const color = colorMap[colorValue] || 'gray';

      return {
        id: item._id || item.id,
        date: eventDate ? new Date(eventDate) : new Date(),
        title: eventTitle,
        color,
        type: item.type,
        data: item,
      };
    });
  }, [data, dateField, titleField, colorField, colorMap]);

  // Navigation
  const handlePrev = useCallback(() => {
    setCurrentDate(prev => {
      const d = new Date(prev);
      if (viewMode === 'month') d.setMonth(d.getMonth() - 1);
      else d.setDate(d.getDate() - 7);
      return d;
    });
  }, [viewMode]);

  const handleNext = useCallback(() => {
    setCurrentDate(prev => {
      const d = new Date(prev);
      if (viewMode === 'month') d.setMonth(d.getMonth() + 1);
      else d.setDate(d.getDate() + 7);
      return d;
    });
  }, [viewMode]);

  const handleEventClick = useCallback((event) => {
    if (onRowClick && event.data) onRowClick(event.data);
  }, [onRowClick]);

  const goToToday = useCallback(() => setCurrentDate(new Date()), []);

  const periodEvents = useMemo(() => getEventsInPeriod(events, currentDate, viewMode), [events, currentDate, viewMode]);

  if (data.length === 0 && !loading) {
    return (
      <EmptyState
        icon={CalendarIcon}
        title="Aucun événement"
        description="Aucun événement à afficher dans le calendrier"
      />
    );
  }

  return (
    <div>
      {/* Calendar controls */}
      <Flex justify="between" align="center" className="mb-5">
        <Flex gap={2} align="center">
          <button onClick={handlePrev} className="p-2 rounded-xl hover:bg-[var(--bg-elevated)] transition-colors">
            <ChevronLeft size={20} strokeWidth={1.5} className="text-[var(--text-secondary)]" />
          </button>
          <span className="text-base font-semibold text-[var(--text-primary)] min-w-[200px] text-center">
            {viewMode === 'month'
              ? currentDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
              : `Semaine du ${getWeekStart(currentDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`
            }
          </span>
          <button onClick={handleNext} className="p-2 rounded-xl hover:bg-[var(--bg-elevated)] transition-colors">
            <ChevronRight size={20} strokeWidth={1.5} className="text-[var(--text-secondary)]" />
          </button>
          <Button variant="secondary" size="md" onClick={goToToday}>
            Aujourd'hui
          </Button>
        </Flex>

        <Flex gap={1} className="bg-[var(--bg-surface-high)] rounded-full p-1">
          <button
            onClick={() => setViewMode('month')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              viewMode === 'month'
                ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)] shadow-sm'
                : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
            }`}
          >
            <Grid size={16} />
            Mois
          </button>
          <button
            onClick={() => setViewMode('week')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              viewMode === 'week'
                ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)] shadow-sm'
                : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
            }`}
          >
            <List size={16} />
            Semaine
          </button>
        </Flex>
      </Flex>

      {/* Calendar grid — no wrapping Card for month view (it IS the visual surface) */}
      {viewMode === 'month' ? (
        <Calendar
          date={currentDate}
          events={events}
          onDateClick={() => {}}
          onEventClick={handleEventClick}
          onPrevMonth={handlePrev}
          onNextMonth={handleNext}
          showHeader={false}
        />
      ) : (
        <WeekView
          date={currentDate}
          events={events}
          onEventClick={handleEventClick}
          onPrevWeek={handlePrev}
          onNextWeek={handleNext}
          showHeader={false}
        />
      )}

      {/* Events list summary */}
      {periodEvents.length > 0 && (
        <div className="mt-6">
          <Text className="font-semibold text-base mb-4">
            Événements {viewMode === 'month' ? 'du mois' : 'de la semaine'} ({periodEvents.length})
          </Text>
          <Stack gap={1}>
            {periodEvents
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
            }
            {periodEvents.length > 10 && (
              <Muted className="text-center py-3">
                +{periodEvents.length - 10} autres événements
              </Muted>
            )}
          </Stack>
        </div>
      )}
    </div>
  );
}

/**
 * Event list item — clean row with date badge, title, type badge, color dot
 */
function EventListItem({ event, onClick, colorMap }) {
  const eventDate = new Date(event.date);

  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-4 px-4 py-3.5 rounded-xl hover:bg-[var(--bg-elevated)] transition-all duration-200 text-left group"
    >
      {/* Date badge */}
      <div className="flex flex-col items-center justify-center w-12 h-12 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] group-hover:border-[var(--accent-primary)]/30 transition-colors">
        <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-wide">
          {eventDate.toLocaleDateString('fr-FR', { weekday: 'short' })}
        </span>
        <span className="text-lg font-bold font-display text-[var(--text-primary)] leading-none">
          {eventDate.getDate()}
        </span>
      </div>

      {/* Event info */}
      <Stack gap={0} className="flex-1 min-w-0">
        <Text className="truncate font-medium">{event.title}</Text>
        <Muted className="text-sm">
          {eventDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
        </Muted>
      </Stack>

      {/* Type badge */}
      {event.type && (
        <Badge variant="default">{event.type}</Badge>
      )}

      {/* Color indicator */}
      <div className={`w-1.5 h-8 rounded-full bg-[var(--accent-primary)]`} />
    </button>
  );
}

function getWeekStart(date) {
  const d = new Date(date);
  d.setDate(d.getDate() - d.getDay());
  return d;
}

function getEventsInPeriod(events, date, viewMode) {
  if (viewMode === 'month') {
    const month = date.getMonth();
    const year = date.getFullYear();
    return events.filter(e => {
      const d = e.date instanceof Date ? e.date : new Date(e.date);
      return d.getMonth() === month && d.getFullYear() === year;
    });
  }
  const weekStart = getWeekStart(date);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  return events.filter(e => {
    const d = e.date instanceof Date ? e.date : new Date(e.date);
    return d >= weekStart && d < weekEnd;
  });
}

export default CalendarView;
