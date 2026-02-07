import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Gantt - Timeline/Gantt chart component
 *
 * @param {Object} props
 * @param {Array} props.items - Array of items [{ id, label, start, end, progress, color, group }]
 * @param {Date} props.startDate - Timeline start date
 * @param {Date} props.endDate - Timeline end date
 * @param {Function} props.onItemClick - Item click handler
 * @param {string} props.className - Additional CSS classes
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
    <div className={`overflow-x-auto ${className}`}>
      <div className="min-w-[800px]">
        {/* Header */}
        <GanttHeader months={months} dates={dates} totalDays={totalDays} />

        {/* Rows */}
        <div className="divide-y divide-gray-100">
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
    <div className={`border-b border-gray-100 ${className}`}>
      {/* Months row */}
      <div className="flex">
        <div className="w-48 flex-shrink-0 px-3 py-2 border-r border-gray-100" />
        <div className="flex-1 flex">
          {months.map((month, index) => (
            <div
              key={index}
              className="text-xs font-medium text-gray-500 text-center py-1 border-r border-gray-100"
              style={{ width: `${(month.days / totalDays) * 100}%` }}
            >
              {month.name}
            </div>
          ))}
        </div>
      </div>

      {/* Days row */}
      <div className="flex">
        <div className="w-48 flex-shrink-0 px-3 py-1 border-r border-gray-100 text-xs text-gray-400">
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
                  text-xs text-center py-1 border-r border-gray-50
                  ${isWeekend ? 'bg-gray-50 text-gray-400' : 'text-gray-500'}
                  ${isToday ? 'bg-primary-50 text-primary-600 font-medium' : ''}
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
  const colorMap = {
    gray: 'bg-gray-200',
    blue: 'bg-blue-500',
    green: 'bg-emerald-500',
    orange: 'bg-orange-500',
    red: 'bg-red-500',
    purple: 'bg-purple-500',
    primary: 'bg-primary-500',
  };

  const progressColorMap = {
    gray: 'bg-gray-400',
    blue: 'bg-blue-600',
    green: 'bg-emerald-600',
    orange: 'bg-orange-600',
    red: 'bg-red-600',
    purple: 'bg-purple-600',
    primary: 'bg-primary-600',
  };

  return (
    <div className={`flex h-10 ${className}`}>
      {/* Label */}
      <div className="w-48 flex-shrink-0 px-3 flex items-center border-r border-gray-100">
        <span className="text-sm text-gray-900 truncate">{item.label}</span>
      </div>

      {/* Timeline */}
      <div className="flex-1 relative">
        {/* Bar */}
        <div
          className={`
            absolute top-2 h-6 rounded transition-all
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
    gray: 'border-gray-300 bg-gray-50',
    blue: 'border-blue-300 bg-blue-50',
    green: 'border-emerald-300 bg-emerald-50',
    orange: 'border-orange-300 bg-orange-50',
    red: 'border-red-300 bg-red-50',
    purple: 'border-purple-300 bg-purple-50',
    primary: 'border-primary-300 bg-primary-50',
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
        flex items-center gap-3 p-3 border rounded-lg
        ${colorMap[item.color] || colorMap.gray}
        ${onClick ? 'cursor-pointer hover:shadow-sm' : ''}
        ${className}
      `}
      onClick={onClick ? () => onClick(item) : undefined}
    >
      <div className="flex-1">
        <div className="text-sm font-medium text-gray-900">{item.label}</div>
        <div className="text-xs text-gray-500">
          {formatDate(item.start)} - {formatDate(item.end)}
        </div>
      </div>
      {item.progress !== undefined && (
        <div className="text-sm font-medium text-gray-600">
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
        className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
      >
        <ChevronLeft size={16} strokeWidth={1.5} />
      </button>
      <span className="text-sm text-gray-600 min-w-[180px] text-center">
        {formatRange()}
      </span>
      <button
        onClick={onNext}
        className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
      >
        <ChevronRight size={16} strokeWidth={1.5} />
      </button>
    </div>
  );
}
