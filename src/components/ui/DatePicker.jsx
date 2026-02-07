import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

/**
 * DatePicker - Terminal-style date picker with calendar dropdown
 */
export function DatePicker({
  value,
  onChange,
  label,
  placeholder = 'YYYY-MM-DD',
  disabled = false,
  className = ''
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(value ? new Date(value) : new Date());

  const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  };

  const handleSelect = (date) => {
    onChange?.(formatDate(date));
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      {label && (
        <label className="block text-xs text-[var(--text-tertiary)] font-mono mb-1.5">{label}</label>
      )}

      {/* Input */}
      <div
        onClick={() => !disabled && setIsOpen(!isOpen)}
        className={`
          flex items-center gap-2 h-9 px-3 rounded cursor-pointer
          bg-[var(--bg-elevated)] border border-[var(--border-subtle)]
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-[var(--border-default)]'}
        `}
      >
        <Calendar size={14} strokeWidth={1.5} className="text-[var(--accent-primary)] flex-shrink-0" />
        <span className={`flex-1 text-sm font-mono ${value ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`}>
          {value || placeholder}
        </span>
      </div>

      {/* Dropdown calendar */}
      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full left-0 mt-2 z-50 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded shadow-lg p-4 w-64">
            <MiniCalendar
              value={value}
              viewDate={viewDate}
              onViewDateChange={setViewDate}
              onSelect={handleSelect}
            />
          </div>
        </>
      )}
    </div>
  );
}

/**
 * MiniCalendar - Compact calendar for date picker
 */
export function MiniCalendar({
  value,
  viewDate,
  onViewDateChange,
  onSelect
}) {
  const days = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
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

    // Next month days to fill grid
    const remaining = 42 - calendar.length;
    for (let i = 1; i <= remaining; i++) {
      calendar.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false,
      });
    }

    return calendar;
  }, [viewDate]);

  const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const dayNames = ['s', 'm', 't', 'w', 't', 'f', 's'];

  const prevMonth = () => {
    onViewDateChange(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    onViewDateChange(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelected = (date) => {
    if (!value) return false;
    return new Date(value).toDateString() === date.toDateString();
  };

  return (
    <div>
      {/* Month navigation */}
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={prevMonth}
          className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ChevronLeft size={14} strokeWidth={1.5} />
        </button>
        <span className="text-sm font-mono font-medium text-[var(--text-primary)]">
          {monthNames[viewDate.getMonth()]}_{viewDate.getFullYear()}
        </span>
        <button
          onClick={nextMonth}
          className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ChevronRight size={14} strokeWidth={1.5} />
        </button>
      </div>

      {/* Day names */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {dayNames.map((day, i) => (
          <div key={i} className="text-center text-xs font-mono text-[var(--text-muted)]">
            {day}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => (
          <button
            key={index}
            onClick={() => onSelect(day.date)}
            className={`
              w-7 h-7 text-xs font-mono rounded flex items-center justify-center transition-colors
              ${!day.isCurrentMonth ? 'text-[var(--text-muted)]' : ''}
              ${isSelected(day.date)
                ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)]'
                : isToday(day.date)
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-medium'
                  : day.isCurrentMonth
                    ? 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                    : 'hover:bg-[var(--bg-elevated)]'
              }
            `}
          >
            {day.date.getDate()}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * DateRangePicker - Select a date range
 */
export function DateRangePicker({
  startDate,
  endDate,
  onChange,
  label,
  className = ''
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(startDate ? new Date(startDate) : new Date());
  const [selecting, setSelecting] = useState('start'); // 'start' or 'end'

  const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  };

  const handleSelect = (date) => {
    const dateStr = formatDate(date);
    if (selecting === 'start') {
      onChange?.({ start: dateStr, end: endDate });
      setSelecting('end');
    } else {
      onChange?.({ start: startDate, end: dateStr });
      setIsOpen(false);
      setSelecting('start');
    }
  };

  return (
    <div className={`relative ${className}`}>
      {label && (
        <label className="block text-xs text-[var(--text-tertiary)] font-mono mb-1.5">{label}</label>
      )}

      {/* Input */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 h-9 px-3 rounded cursor-pointer bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-default)]"
      >
        <Calendar size={14} strokeWidth={1.5} className="text-[var(--accent-primary)] flex-shrink-0" />
        <span className={`flex-1 text-sm font-mono ${startDate || endDate ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`}>
          {startDate || 'start'} → {endDate || 'end'}
        </span>
      </div>

      {/* Dropdown */}
      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full left-0 mt-2 z-50 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded shadow-lg p-4 w-64">
            <div className="text-xs font-mono text-[var(--text-tertiary)] mb-2">
              // select {selecting} date
            </div>
            <MiniCalendar
              value={selecting === 'start' ? startDate : endDate}
              viewDate={viewDate}
              onViewDateChange={setViewDate}
              onSelect={handleSelect}
            />
          </div>
        </>
      )}
    </div>
  );
}
