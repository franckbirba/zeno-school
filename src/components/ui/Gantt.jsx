import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Gantt - Timeline/Gantt chart component
 */
export function Gantt({
  items = [],
  startDate,
  endDate,
  onItemClick,
  className = ''
}) {
  const { dates, totalDays } = useMemo(() => {
    const start = startDate || new Date();
    const end = endDate || new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000);
    const days = Math.ceil((end - start) / (24 * 60 * 60 * 1000)) + 1;

    const datesArray = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      datesArray.push(d);
    }

    return { dates: datesArray, totalDays: days };
  }, [startDate, endDate]);

  const getPosition = (itemStart, itemEnd) => {
    const start = startDate || dates[0];
    const startPos = Math.max(0, (new Date(itemStart) - start) / (24 * 60 * 60 * 1000));
    const endPos = Math.min(totalDays, (new Date(itemEnd) - start) / (24 * 60 * 60 * 1000) + 1);
    const width = endPos - startPos;

    return {
      left: `${(startPos / totalDays) * 100}%`,
      width: `${(width / totalDays) * 100}%`,
    };
  };

  // Group dates by month
  const months = useMemo(() => {
    const grouped = [];
    let currentMonth = null;

    dates.forEach((date, index) => {
      const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
      if (monthKey !== currentMonth) {
        grouped.push({
          name: date.toLocaleDateString('fr-FR', { month: 'short' }),
          startIndex: index,
          days: 1,
        });
        currentMonth = monthKey;
      } else {
        grouped[grouped.length - 1].days++;
      }
    });

    return grouped;
  }, [dates]);

  return (
    <div className={`overflow-x-auto border border-[var(--border-subtle)] rounded-xl ${className}`}>
      <div className="min-w-[800px]">
        {/* Header */}
        <GanttHeader months={months} dates={dates} totalDays={totalDays} />

        {/* Rows */}
        <div className="divide-y divide-[var(--border-subtle)]">
          {items.map((item) => (
            <GanttRow
              key={item.id}
              item={item}
              position={getPosition(item.start, item.end)}
              totalDays={totalDays}
              onClick={onItemClick}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * GanttHeader - Timeline header with months and days
 */
export function GanttHeader({ months, dates, totalDays, className = '' }) {
  return (
    <div className={`border-b border-[var(--border-subtle)] ${className}`}>
      {/* Months row */}
      <div className="flex">
        <div className="w-48 flex-shrink-0 px-3 py-2 border-r border-[var(--border-subtle)]" />
        <div className="flex-1 flex">
          {months.map((month, index) => (
            <div
              key={index}
              className="text-xs font-medium text-[var(--text-tertiary)] text-center py-1 border-r border-[var(--border-subtle)]"
              style={{ width: `${(month.days / totalDays) * 100}%` }}
            >
              {month.name}
            </div>
          ))}
        </div>
      </div>

      {/* Days row */}
      <div className="flex">
        <div className="w-48 flex-shrink-0 px-3 py-1 border-r border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
          Element
        </div>
        <div className="flex-1 flex">
          {dates.map((date, index) => {
            const isWeekend = date.getDay() === 0 || date.getDay() === 6;
            const isToday = date.toDateString() === new Date().toDateString();
            return (
              <div
                key={index}
                className={`
                  text-xs text-center py-1 border-r border-[var(--border-subtle)]
                  ${isWeekend ? 'bg-[var(--bg-surface)] text-[var(--text-muted)]' : 'text-[var(--text-tertiary)]'}
                  ${isToday ? 'bg-[rgba(34,197,94,0.1)] text-[var(--accent-primary)] font-medium' : ''}
                `}
                style={{ width: `${100 / totalDays}%` }}
              >
                {date.getDate()}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * GanttRow - Single row in Gantt chart
 */
export function GanttRow({
  item,
  position,
  totalDays,
  onClick,
  className = ''
}) {
  // Support both named colors and Tailwind classes (bg-blue-500 from cursus)
  const colorMap = {
    gray: 'bg-[var(--bg-elevated)]',
    blue: 'bg-[var(--accent-info)]',
    green: 'bg-[var(--accent-primary)]',
    orange: 'bg-[var(--accent-warning)]',
    red: 'bg-[var(--accent-error)]',
    purple: 'bg-violet-500',
    primary: 'bg-[var(--accent-primary)]',
    // Tailwind classes for cursus colors
    'bg-blue-500': 'bg-blue-500',
    'bg-green-500': 'bg-green-500',
    'bg-purple-500': 'bg-purple-500',
    'bg-red-500': 'bg-red-500',
    'bg-orange-500': 'bg-orange-500',
    'bg-indigo-500': 'bg-indigo-500',
    'bg-pink-500': 'bg-pink-500',
    'bg-teal-500': 'bg-teal-500',
  };

  const progressColorMap = {
    gray: 'bg-[var(--text-muted)]',
    blue: 'bg-blue-600',
    green: 'bg-green-600',
    orange: 'bg-orange-600',
    red: 'bg-red-600',
    purple: 'bg-purple-600',
    primary: 'bg-green-600',
    // Tailwind classes for cursus colors
    'bg-blue-500': 'bg-blue-700',
    'bg-green-500': 'bg-green-700',
    'bg-purple-500': 'bg-purple-700',
    'bg-red-500': 'bg-red-700',
    'bg-orange-500': 'bg-orange-700',
    'bg-indigo-500': 'bg-indigo-700',
    'bg-pink-500': 'bg-pink-700',
    'bg-teal-500': 'bg-teal-700',
  };

  return (
    <div className={`flex h-10 ${className}`}>
      {/* Label */}
      <div className="w-48 flex-shrink-0 px-3 flex items-center border-r border-[var(--border-subtle)]">
        <span className="text-sm text-[var(--text-primary)] truncate">{item.label}</span>
      </div>

      {/* Timeline */}
      <div className="flex-1 relative">
        {/* Bar */}
        <div
          className={`
            absolute top-2 h-6 rounded-lg transition-all duration-200
            ${colorMap[item.color] || colorMap.gray}
            ${onClick ? 'cursor-pointer hover:opacity-80' : ''}
          `}
          style={position}
          onClick={onClick ? () => onClick(item) : undefined}
        >
          {/* Progress */}
          {item.progress !== undefined && item.progress > 0 && (
            <div
              className={`h-full rounded-l ${progressColorMap[item.color] || progressColorMap.gray}`}
              style={{ width: `${Math.min(100, item.progress)}%` }}
            />
          )}

          {/* Label inside bar */}
          <div className="absolute inset-0 flex items-center px-2 overflow-hidden">
            <span className="text-xs text-white font-medium truncate">
              {item.progress !== undefined ? `${item.progress}%` : ''}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * SimpleTimeline - Simplified timeline for smaller displays
 */
export function SimpleTimeline({
  items = [],
  onItemClick,
  className = ''
}) {
  return (
    <div className={`space-y-2 ${className}`}>
      {items.map((item) => (
        <TimelineItem key={item.id} item={item} onClick={onItemClick} />
      ))}
    </div>
  );
}

/**
 * TimelineItem - Single item in simple timeline
 */
export function TimelineItem({ item, onClick, className = '' }) {
  const colorMap = {
    gray: 'border-[var(--border-default)] bg-[var(--bg-surface)]',
    blue: 'border-[var(--accent-info)] bg-[rgba(59,130,246,0.05)]',
    green: 'border-[var(--accent-primary)] bg-[rgba(34,197,94,0.05)]',
    orange: 'border-[var(--accent-warning)] bg-[rgba(245,158,11,0.05)]',
    red: 'border-[var(--accent-error)] bg-[rgba(239,68,68,0.05)]',
    purple: 'border-violet-400 bg-[rgba(139,92,246,0.05)]',
    primary: 'border-[var(--accent-primary)] bg-[rgba(34,197,94,0.05)]',
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
    });
  };

  return (
    <div
      className={`
        flex items-center gap-3 p-3 border rounded-lg transition-all duration-200
        ${colorMap[item.color] || colorMap.gray}
        ${onClick ? 'cursor-pointer hover:shadow-sm' : ''}
        ${className}
      `}
      onClick={onClick ? () => onClick(item) : undefined}
    >
      <div className="flex-1">
        <div className="text-sm font-medium text-[var(--text-primary)]">{item.label}</div>
        <div className="text-xs text-[var(--text-muted)]">
          {formatDate(item.start)} - {formatDate(item.end)}
        </div>
      </div>
      {item.progress !== undefined && (
        <div className="text-sm font-medium text-[var(--text-secondary)]">
          {item.progress}%
        </div>
      )}
    </div>
  );
}

/**
 * GanttNavigator - Navigation controls for Gantt chart
 */
export function GanttNavigator({
  startDate,
  endDate,
  onPrev,
  onNext,
  className = ''
}) {
  const formatRange = () => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const startStr = start.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    const endStr = end.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
    return `${startStr} - ${endStr}`;
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button
        onClick={onPrev}
        className="p-1 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
      >
        <ChevronLeft size={16} strokeWidth={1.5} />
      </button>
      <span className="text-sm text-[var(--text-secondary)] min-w-[180px] text-center">
        {formatRange()}
      </span>
      <button
        onClick={onNext}
        className="p-1 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
      >
        <ChevronRight size={16} strokeWidth={1.5} />
      </button>
    </div>
  );
}
