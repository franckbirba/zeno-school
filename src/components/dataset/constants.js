import { List, LayoutGrid, Calendar, Columns3, CalendarRange, CalendarDays, Clock, GanttChart, CheckCircle, BarChart3, Zap, Grid3X3, BookOpen, Users } from 'lucide-react';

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
  call: CheckCircle,
  rapide: Zap,
  bulk: Grid3X3,
  individual: List,
  modules: BookOpen,
  students: Users,
  stats: BarChart3,
};
