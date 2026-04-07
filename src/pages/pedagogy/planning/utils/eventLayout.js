/**
 * Event layout algorithm for week view
 * Computes column positions for overlapping events
 */

function timeToMinutes(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Compute layout for overlapping events in a day
 * @param {object[]} events - Events for a single day
 * @returns {object[]} Events with column, totalColumns, startMinutes, endMinutes
 */
export function getEventLayout(events) {
  if (events.length === 0) return [];

  const sortedEvents = [...events].sort((a, b) =>
    timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
  );

  const layout = sortedEvents.map(event => ({
    ...event,
    column: 0,
    totalColumns: 1,
    startMinutes: timeToMinutes(event.startTime),
    endMinutes: timeToMinutes(event.endTime),
  }));

  for (let i = 0; i < layout.length; i++) {
    const current = layout[i];
    const overlapping = [current];

    for (let j = 0; j < layout.length; j++) {
      if (i === j) continue;
      const other = layout[j];
      if (other.startMinutes < current.endMinutes && other.endMinutes > current.startMinutes) {
        overlapping.push(other);
      }
    }

    if (overlapping.length > 1) {
      overlapping.sort((a, b) => a.startMinutes - b.startMinutes);
      const usedColumns = new Set();
      overlapping.forEach((event) => {
        let column = 0;
        while (usedColumns.has(column)) column++;
        event.column = column;
        event.totalColumns = overlapping.length;
        usedColumns.add(column);
      });
    }
  }

  return layout;
}

/**
 * Get week dates (Mon-Fri) from a start date
 */
export function getWeekDates(startDate) {
  const dates = [];
  const start = new Date(startDate);
  for (let i = 0; i < 5; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    dates.push(date);
  }
  return dates;
}

/**
 * Get all days for a month grid (including prev/next month padding)
 */
export function getMonthDays(yearMonth) {
  const [year, month] = yearMonth.split('-').map(Number);
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);

  let firstDayOfWeek = firstDay.getDay();
  firstDayOfWeek = firstDayOfWeek === 0 ? 7 : firstDayOfWeek;

  const days = [];
  const prevMonthLastDay = new Date(year, month - 1, 0);
  for (let i = firstDayOfWeek - 2; i >= 0; i--) {
    const date = new Date(prevMonthLastDay);
    date.setDate(prevMonthLastDay.getDate() - i);
    days.push({ date, isCurrentMonth: false });
  }

  for (let day = 1; day <= lastDay.getDate(); day++) {
    days.push({ date: new Date(year, month - 1, day), isCurrentMonth: true });
  }

  const remainingDays = 7 - (days.length % 7);
  if (remainingDays < 7) {
    for (let day = 1; day <= remainingDays; day++) {
      days.push({ date: new Date(year, month, day), isCurrentMonth: false });
    }
  }

  return days;
}

/**
 * Group events by date
 */
export function groupEventsByDate(events) {
  const grouped = {};
  events.forEach(event => {
    if (!grouped[event.date]) {
      grouped[event.date] = [];
    }
    grouped[event.date].push(event);
  });

  Object.keys(grouped).forEach(date => {
    grouped[date].sort((a, b) => a.startTime.localeCompare(b.startTime));
  });

  return grouped;
}

/**
 * Map event type bg color to calendar color name
 */
export const EVENT_COLOR_MAP = {
  'bg-purple-500': 'purple',
  'bg-orange-500': 'orange',
  'bg-blue-500': 'blue',
  'bg-green-500': 'green',
  'bg-red-500': 'red',
  'bg-yellow-500': 'orange',
  'bg-indigo-500': 'primary',
  'bg-cyan-500': 'blue',
  'bg-teal-500': 'green',
  'bg-pink-500': 'purple',
  'bg-violet-600': 'purple',
  'bg-fuchsia-500': 'purple',
  'bg-rose-500': 'red',
  'bg-amber-500': 'orange',
  'bg-gray-500': 'gray',
};
