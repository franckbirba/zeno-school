import { List, LayoutGrid, Calendar, Columns3, CalendarRange, CalendarDays, Clock, GanttChart } from 'lucide-react';

/**
 * View ID to icon mapping — shared between Dataset and Header.
 * Add new view types here when creating new dataset views.
 */
export const VIEW_ICONS = {
  table: List,
  grid: LayoutGrid,
  calendar: Calendar,
  kanban: Columns3,
  planning: CalendarRange,
  week: CalendarDays,
  day: Clock,
  month: Calendar,
  gantt: GanttChart,
};
