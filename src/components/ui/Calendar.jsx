import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Calendar - Monthly calendar view
 */
export function Calendar({
  date = new Date(),
  events = [],
  onDateClick,
  onEventClick,
  onPrevMonth,
  onNextMonth,
  showHeader = true,
  className = ''
}) {
  const days = useMemo(() => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDay = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const calendar = [];

    // Previous month days
    const prevMonthDays = new Date(year, month, 0).getDate();
    for (let i = startDay - 1; i >= 0; i--) {
      calendar.push({
        date: new Date(year, month - 1, prevMonthDays - i),
        isCurrentMonth: false,
      });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      calendar.push({
        date: new Date(year, month, i),
        isCurrentMonth: true,
      });
    }

    // Next month days
    const remaining = 42 - calendar.length;
    for (let i = 1; i <= remaining; i++) {
      calendar.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false,
      });
    }

    return calendar;
  }, [date]);

  const getEventsForDate = (d) => {
    // Use local date comparison to avoid timezone issues
    const year = d.getFullYear();
    const month = d.getMonth();
    const day = d.getDate();

    return events.filter((e) => {
      const eventDate = e.date instanceof Date ? e.date : new Date(e.date);
      return eventDate.getFullYear() === year &&
             eventDate.getMonth() === month &&
             eventDate.getDate() === day;
    });
  };

  const isToday = (d) => {
    const today = new Date();
    return d.toDateString() === today.toDateString();
  };

  const monthNames = [
    'Janvier', 'Fevrier', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Aout', 'Septembre', 'Octobre', 'Novembre', 'Decembre'
  ];

  const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

  return (
    <div className={`${className}`}>
      {/* Header - can be hidden when parent provides navigation */}
      {showHeader && (
        <CalendarHeader
          month={monthNames[date.getMonth()]}
          year={date.getFullYear()}
          onPrev={onPrevMonth}
          onNext={onNextMonth}
        />
      )}

      {/* Calendar Grid */}
      <div className="border border-[var(--border-subtle)] rounded overflow-hidden">
        {/* Day names */}
        <div className="grid grid-cols-7 bg-[var(--bg-surface)]">
          {dayNames.map((day) => (
            <div
              key={day}
              className="py-2 text-center text-xs font-medium text-[var(--text-muted)] uppercase"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7 divide-x divide-y divide-[var(--border-subtle)]">
          {days.map((day, index) => {
            const dayEvents = getEventsForDate(day.date);
            return (
              <CalendarDay
                key={index}
                date={day.date}
                isCurrentMonth={day.isCurrentMonth}
                isToday={isToday(day.date)}
                events={dayEvents}
                onClick={onDateClick}
                onEventClick={onEventClick}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * CalendarHeader - Calendar navigation header
 */
export function CalendarHeader({ month, year, onPrev, onNext, className = '' }) {
  return (
    <div className={`flex items-center justify-between mb-4 ${className}`}>
      <div className="flex items-center gap-2">
        <button
          onClick={onPrev}
          className="p-1 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
        >
          <ChevronLeft size={16} strokeWidth={1.5} />
        </button>
        <span className="text-sm font-medium text-[var(--text-primary)] min-w-[140px] text-center">
          {month} {year}
        </span>
        <button
          onClick={onNext}
          className="p-1 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
        >
          <ChevronRight size={16} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}

/**
 * CalendarDay - Single day cell in calendar
 */
export function CalendarDay({
  date,
  isCurrentMonth,
  isToday,
  events = [],
  onClick,
  onEventClick,
  className = ''
}) {
  return (
    <div
      className={`
        min-h-[80px] p-1 bg-[var(--bg-base)]
        ${!isCurrentMonth ? 'bg-[var(--bg-surface)]' : ''}
        ${onClick ? 'cursor-pointer hover:bg-[var(--bg-surface)]' : ''}
        ${className}
      `}
      onClick={onClick ? () => onClick(date) : undefined}
    >
      {/* Date number */}
      <div className={`
        text-xs font-medium mb-1
        ${isToday ? 'w-5 h-5 rounded-full bg-[var(--accent-primary)] text-[var(--text-on-accent)] flex items-center justify-center' : ''}
        ${!isCurrentMonth ? 'text-[var(--text-muted)]' : 'text-[var(--text-secondary)]'}
      `}>
        {date.getDate()}
      </div>

      {/* Events */}
      <div className="space-y-0.5">
        {events.slice(0, 2).map((event, index) => (
          <CalendarEvent
            key={index}
            event={event}
            onClick={onEventClick}
          />
        ))}
        {events.length > 2 && (
          <div className="text-xs text-[var(--text-muted)] pl-1">
            +{events.length - 2} autres
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * CalendarEvent - Event indicator in calendar day
 */
export function CalendarEvent({ event, onClick, className = '' }) {
  const colorMap = {
    gray: 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]',
    blue: 'bg-[rgba(59,130,246,0.1)] text-[var(--accent-info)]',
    green: 'bg-[rgba(34,197,94,0.1)] text-[var(--accent-primary)]',
    orange: 'bg-[rgba(245,158,11,0.1)] text-[var(--accent-warning)]',
    red: 'bg-[rgba(239,68,68,0.1)] text-[var(--accent-error)]',
    purple: 'bg-[rgba(139,92,246,0.1)] text-violet-500',
    primary: 'bg-[rgba(34,197,94,0.1)] text-[var(--accent-primary)]',
  };

  return (
    <div
      className={`
        text-xs px-1 py-0.5 rounded truncate
        ${colorMap[event.color] || colorMap.gray}
        ${onClick ? 'cursor-pointer hover:opacity-80' : ''}
        ${className}
      `}
      onClick={onClick ? (e) => { e.stopPropagation(); onClick(event); } : undefined}
    >
      {event.title}
    </div>
  );
}

/**
 * WeekView - Weekly calendar view
 */
export function WeekView({
  date = new Date(),
  events = [],
  onEventClick,
  onPrevWeek,
  onNextWeek,
  showHeader = true,
  className = ''
}) {
  const weekDays = useMemo(() => {
    const start = new Date(date);
    start.setDate(start.getDate() - start.getDay());

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      return d;
    });
  }, [date]);

  const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

  const getEventsForDate = (d) => {
    // Use local date comparison to avoid timezone issues
    const year = d.getFullYear();
    const month = d.getMonth();
    const day = d.getDate();

    return events.filter((e) => {
      const eventDate = e.date instanceof Date ? e.date : new Date(e.date);
      return eventDate.getFullYear() === year &&
             eventDate.getMonth() === month &&
             eventDate.getDate() === day;
    });
  };

  return (
    <div className={`${className}`}>
      {showHeader && (
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={onPrevWeek}
            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
          >
            <ChevronLeft size={16} strokeWidth={1.5} />
          </button>
          <span className="text-sm font-medium text-[var(--text-primary)]">
            Semaine du {weekDays[0].toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
          </span>
          <button
            onClick={onNextWeek}
            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
          >
            <ChevronRight size={16} strokeWidth={1.5} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-7 gap-2">
        {weekDays.map((day, index) => {
          const dayEvents = getEventsForDate(day);
          const isToday = day.toDateString() === new Date().toDateString();

          return (
            <div
              key={index}
              className={`
                border border-[var(--border-subtle)] rounded p-2 min-h-[120px]
                ${isToday ? 'border-[var(--border-strong)]' : ''}
              `}
            >
              <div className={`text-xs font-medium mb-2 ${isToday ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`}>
                {dayNames[index]} {day.getDate()}
              </div>
              <div className="space-y-1">
                {dayEvents.map((event, i) => (
                  <CalendarEvent key={i} event={event} onClick={onEventClick} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
