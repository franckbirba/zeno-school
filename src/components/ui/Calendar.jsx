import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Calendar - Monthly calendar view
 *
 * @param {Object} props
 * @param {Date} props.date - Current month/year to display
 * @param {Array} props.events - Array of events [{ date, title, color }]
 * @param {Function} props.onDateClick - Date click handler
 * @param {Function} props.onEventClick - Event click handler
 * @param {Function} props.onPrevMonth - Previous month handler
 * @param {Function} props.onNextMonth - Next month handler
 * @param {string} props.className - Additional CSS classes
 */
export function Calendar({
  date = new Date(),
  events = [],
  onDateClick,
  onEventClick,
  onPrevMonth,
  onNextMonth,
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
    const dateStr = d.toISOString().split('T')[0];
    return events.filter((e) => {
      const eventDate = e.date instanceof Date ? e.date : new Date(e.date);
      return eventDate.toISOString().split('T')[0] === dateStr;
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
      {/* Header */}
      <CalendarHeader
        month={monthNames[date.getMonth()]}
        year={date.getFullYear()}
        onPrev={onPrevMonth}
        onNext={onNextMonth}
      />

      {/* Calendar Grid */}
      <div className="border border-gray-100 rounded-lg overflow-hidden">
        {/* Day names */}
        <div className="grid grid-cols-7 bg-gray-50">
          {dayNames.map((day) => (
            <div
              key={day}
              className="py-2 text-center text-xs font-medium text-gray-500 uppercase"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7 divide-x divide-y divide-gray-100">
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
          className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <ChevronLeft size={16} strokeWidth={1.5} />
        </button>
        <span className="text-sm font-medium text-gray-900 min-w-[140px] text-center">
          {month} {year}
        </span>
        <button
          onClick={onNext}
          className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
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
        min-h-[80px] p-1 bg-white
        ${!isCurrentMonth ? 'bg-gray-50' : ''}
        ${onClick ? 'cursor-pointer hover:bg-gray-50' : ''}
        ${className}
      `}
      onClick={onClick ? () => onClick(date) : undefined}
    >
      {/* Date number */}
      <div className={`
        text-xs font-medium mb-1
        ${isToday ? 'w-5 h-5 rounded-full bg-gray-900 text-white flex items-center justify-center' : ''}
        ${!isCurrentMonth ? 'text-gray-300' : 'text-gray-600'}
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
          <div className="text-xs text-gray-400 pl-1">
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
    gray: 'bg-gray-100 text-gray-700',
    blue: 'bg-blue-100 text-blue-700',
    green: 'bg-emerald-100 text-emerald-700',
    orange: 'bg-orange-100 text-orange-700',
    red: 'bg-red-100 text-red-700',
    purple: 'bg-purple-100 text-purple-700',
    primary: 'bg-primary-100 text-primary-700',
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
    const dateStr = d.toISOString().split('T')[0];
    return events.filter((e) => {
      const eventDate = e.date instanceof Date ? e.date : new Date(e.date);
      return eventDate.toISOString().split('T')[0] === dateStr;
    });
  };

  return (
    <div className={`${className}`}>
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onPrevWeek}
          className="p-1 text-gray-400 hover:text-gray-600"
        >
          <ChevronLeft size={16} strokeWidth={1.5} />
        </button>
        <span className="text-sm font-medium text-gray-900">
          Semaine du {weekDays[0].toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
        </span>
        <button
          onClick={onNextWeek}
          className="p-1 text-gray-400 hover:text-gray-600"
        >
          <ChevronRight size={16} strokeWidth={1.5} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {weekDays.map((day, index) => {
          const dayEvents = getEventsForDate(day);
          const isToday = day.toDateString() === new Date().toDateString();

          return (
            <div
              key={index}
              className={`
                border border-gray-100 rounded-lg p-2 min-h-[120px]
                ${isToday ? 'border-gray-300' : ''}
              `}
            >
              <div className={`text-xs font-medium mb-2 ${isToday ? 'text-gray-900' : 'text-gray-500'}`}>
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
