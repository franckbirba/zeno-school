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
      <div className="bg-[var(--bg-card)] rounded-2xl shadow-ambient overflow-hidden">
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
        <div className="grid grid-cols-7">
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
        min-h-[80px] p-1.5
        ${!isCurrentMonth ? 'bg-[var(--bg-surface)]' : 'bg-[var(--bg-card)]'}
        ${onClick ? 'cursor-pointer hover:bg-[var(--bg-surface)]' : ''}
        transition-colors duration-200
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
    gray: 'bg-[var(--bg-surface-high)] text-[var(--text-secondary)]',
    blue: 'bg-[var(--bg-surface-high)] text-[var(--accent-info)]',
    green: 'bg-[var(--accent-container)] text-[var(--accent-primary)]',
    orange: 'bg-[#FFDBC7] text-[var(--accent-warning)]',
    red: 'bg-[#FFDAD6] text-[var(--accent-error)]',
    purple: 'bg-violet-50 text-violet-500',
    primary: 'bg-[var(--accent-container)] text-[var(--accent-primary)]',
  };

  return (
    <div
      className={`
        text-xs px-1 py-0.5 rounded-md truncate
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

      <div className="bg-[var(--bg-card)] rounded-2xl shadow-ambient overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-7">
          {weekDays.map((day, index) => {
            const isToday = day.toDateString() === new Date().toDateString();
            return (
              <div key={`h-${index}`} className={`py-3 px-2 text-center border-b border-[var(--border-subtle)] ${isToday ? 'bg-[var(--accent-container)]/30' : 'bg-[var(--bg-surface)]'}`}>
                <div className="text-xs font-medium text-[var(--text-muted)] uppercase">{dayNames[index]}</div>
                <div className={`text-lg font-bold font-display mt-0.5 ${isToday ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'}`}>
                  {day.getDate()}
                </div>
              </div>
            );
          })}
        </div>

        {/* Day content columns */}
        <div className="grid grid-cols-7 min-h-[200px]">
          {weekDays.map((day, index) => {
            const dayEvents = getEventsForDate(day);
            const isToday = day.toDateString() === new Date().toDateString();

            return (
              <div
                key={index}
                className={`p-2 border-r border-[var(--border-subtle)] last:border-r-0 ${isToday ? 'bg-[var(--accent-container)]/10' : ''}`}
              >
                <div className="space-y-1.5">
                  {dayEvents.map((event, i) => (
                    <CalendarEvent key={i} event={event} onClick={onEventClick} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
