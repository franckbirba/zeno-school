import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button, Flex, Inline, Stack, Muted, Title } from '../../../components/ui';
import { useApiStore } from '../../../store/apiStore';
import { getEventLayout, getWeekDates, groupEventsByDate } from '../../../pages/pedagogy/planning/utils/eventLayout';
import CompactEventCard from '../../../pages/pedagogy/planning/components/CompactEventCard';

export default function PlanningWeekView({ config, data, onRowClick, onAction, loading, error }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const rooms = useApiStore((state) => state.rooms);

  // Calculate week dates (Mon-Fri)
  const weekDates = useMemo(() => {
    const monday = new Date(currentDate);
    const dayOfWeek = monday.getDay();
    const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Move to Monday
    monday.setDate(monday.getDate() + diff);
    return getWeekDates(monday);
  }, [currentDate]);

  // Group events by date
  const eventsByDate = useMemo(() => {
    return groupEventsByDate(data || []);
  }, [data]);

  // Navigation handlers
  const handlePrevWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const handleNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Drag and drop state
  const [draggedEvent, setDraggedEvent] = useState(null);

  const handleDragStart = (event, e) => {
    e.dataTransfer.effectAllowed = 'move';
    setDraggedEvent(event);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (date, e) => {
    e.preventDefault();
    if (draggedEvent) {
      const newDate = date.toISOString().split('T')[0];
      onAction('updateEvent', { event: draggedEvent, newDate });
      setDraggedEvent(null);
    }
  };

  // Time slots (6:00 to 23:00)
  const timeSlots = useMemo(() => {
    const slots = [];
    for (let h = 6; h <= 23; h++) {
      slots.push(`${String(h).padStart(2, '0')}:00`);
    }
    return slots;
  }, []);

  // Convert time to position
  const timeToPosition = (timeStr) => {
    const [h, m] = timeStr.split(':').map(Number);
    const totalMinutes = (h - 6) * 60 + m; // Offset by 6:00
    const totalSlots = (23 - 6 + 1) * 60; // 17 hours * 60 minutes
    return (totalMinutes / totalSlots) * 100;
  };

  // Format date for display
  const formatDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  const formatDayHeader = (date) => {
    const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
    return `${dayNames[date.getDay()]} ${date.getDate()}`;
  };

  const formatWeekRange = () => {
    const start = weekDates[0];
    const end = weekDates[4];
    return `${start.getDate()} ${start.toLocaleDateString('fr-FR', { month: 'short' })} - ${end.getDate()} ${end.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Muted>Chargement...</Muted>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <Muted className="text-[var(--accent-error)]">Erreur: {error}</Muted>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Navigation Header */}
      <Flex justify="between" align="center" className="mb-4 pb-4 border-b border-[var(--border-subtle)]">
        <Inline gap={2}>
          <Button variant="outline" size="sm" onClick={handlePrevWeek}>
            <ChevronLeft size={16} strokeWidth={1.5} />
          </Button>
          <Button variant="outline" size="sm" onClick={handleToday}>
            Aujourd&apos;hui
          </Button>
          <Button variant="outline" size="sm" onClick={handleNextWeek}>
            <ChevronRight size={16} strokeWidth={1.5} />
          </Button>
        </Inline>
        <Title>{formatWeekRange()}</Title>
      </Flex>

      {/* Week Grid */}
      <div className="flex-1 overflow-auto">
        <div className="min-w-[800px]">
          {/* Header Row - Days */}
          <div className="grid grid-cols-[60px_repeat(5,1fr)] gap-0 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] sticky top-0 z-10">
            <div className="p-2"></div>
            {weekDates.map((date, index) => {
              const dateStr = formatDate(date);
              const dayEvents = eventsByDate[dateStr] || [];
              const periodEvents = dayEvents.filter(e => e.type === 'period');
              const isToday = date.toDateString() === new Date().toDateString();

              return (
                <div
                  key={index}
                  className={`p-2 border-l border-[var(--border-subtle)] ${isToday ? 'bg-[var(--bg-elevated)]' : ''}`}
                >
                  <Title className={`text-center text-sm mb-1 ${isToday ? 'text-[var(--accent-primary)]' : ''}`}>
                    {formatDayHeader(date)}
                  </Title>
                  {/* Period events */}
                  {periodEvents.map((event, idx) => (
                    <div
                      key={idx}
                      className="text-xs text-center p-1 bg-yellow-100 text-yellow-800 rounded mb-1 cursor-pointer"
                      onClick={() => onRowClick(event)}
                    >
                      {event.title}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          {/* Time Grid */}
          <div className="relative">
            {timeSlots.map((time, index) => (
              <div key={index} className="grid grid-cols-[60px_repeat(5,1fr)] gap-0 border-b border-[var(--border-subtle)]">
                {/* Time label */}
                <div className="p-2 text-xs text-[var(--text-muted)] text-right">
                  {time}
                </div>

                {/* Day cells */}
                {weekDates.map((date, dayIndex) => {
                  const dateStr = formatDate(date);
                  const isToday = date.toDateString() === new Date().toDateString();

                  return (
                    <div
                      key={dayIndex}
                      className={`border-l border-[var(--border-subtle)] min-h-[60px] relative ${isToday ? 'bg-[var(--bg-elevated)]' : ''}`}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(date, e)}
                    />
                  );
                })}
              </div>
            ))}

            {/* Positioned Events */}
            {weekDates.map((date, dayIndex) => {
              const dateStr = formatDate(date);
              const dayEvents = (eventsByDate[dateStr] || []).filter(e => e.type !== 'period' && e.startTime && e.endTime);
              const layoutEvents = getEventLayout(dayEvents);

              return (
                <div key={dayIndex} className="absolute inset-0 pointer-events-none">
                  {layoutEvents.map((event, idx) => {
                    const top = timeToPosition(event.startTime);
                    const height = timeToPosition(event.endTime) - top;
                    const left = 60 + (dayIndex * (100 / 5)); // Grid column offset
                    const width = (100 / 5) / event.totalColumns;
                    const columnOffset = (width * event.column);

                    return (
                      <div
                        key={idx}
                        draggable
                        onDragStart={(e) => handleDragStart(event, e)}
                        className="absolute pointer-events-auto cursor-move px-1"
                        style={{
                          top: `${top}%`,
                          height: `${height}%`,
                          left: `calc(${left}% + ${columnOffset}%)`,
                          width: `${width}%`,
                        }}
                      >
                        <CompactEventCard
                          event={event}
                          rooms={rooms}
                          onClick={onRowClick}
                        />
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
