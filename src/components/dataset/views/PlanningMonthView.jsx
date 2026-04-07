import React, { useState, useMemo } from 'react';
import { Calendar } from '../../../components/ui';
import { EVENT_TYPES } from '../../../config/planning.constants';
import { EVENT_COLOR_MAP } from '../../../pages/pedagogy/planning/utils/eventLayout';

export default function PlanningMonthView({ config, data, onRowClick, onAction, loading, error }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  // Convert planning events to calendar format
  const calendarEvents = useMemo(() => {
    if (!data || data.length === 0) return [];

    return data.map((event) => {
      const eventType = EVENT_TYPES[event.type] || EVENT_TYPES.other;
      const bgColor = eventType.color;
      const calendarColor = EVENT_COLOR_MAP[bgColor] || 'gray';

      return {
        ...event,
        title: event.title,
        date: new Date(event.date),
        color: calendarColor,
      };
    });
  }, [data]);

  // Navigation handlers
  const handlePrevMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    setCurrentDate(newDate);
  };

  const handleNextMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    setCurrentDate(newDate);
  };

  const handleDateClick = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    onAction('switchView', { view: 'day', date: dateStr });
  };

  const handleEventClick = (event) => {
    onRowClick(event);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <span className="text-sm text-[var(--text-muted)]">Chargement...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <span className="text-sm text-[var(--accent-error)]">Erreur: {error}</span>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <Calendar
        date={currentDate}
        events={calendarEvents}
        onDateClick={handleDateClick}
        onEventClick={handleEventClick}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        showHeader={true}
      />
    </div>
  );
}
