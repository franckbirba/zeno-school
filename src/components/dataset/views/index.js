export { TableView } from './TableView';
export { GridView } from './GridView';
export { CalendarView } from './CalendarView';
export { RoomPlanningView } from './RoomPlanningView';
export { KanbanView } from './KanbanView';
export { default as PlanningWeekView } from './PlanningWeekView';
export { default as PlanningDayView } from './PlanningDayView';
export { default as PlanningMonthView } from './PlanningMonthView';
export { default as PlanningGanttView } from './PlanningGanttView';

// View component registry
export const VIEW_COMPONENTS = {
  TableView: () => import('./TableView').then(m => m.TableView),
  GridView: () => import('./GridView').then(m => m.GridView),
  CalendarView: () => import('./CalendarView').then(m => m.CalendarView),
  RoomPlanningView: () => import('./RoomPlanningView').then(m => m.RoomPlanningView),
  KanbanView: () => import('./KanbanView').then(m => m.KanbanView),
  PlanningWeekView: () => import('./PlanningWeekView').then(m => m.default),
  PlanningDayView: () => import('./PlanningDayView').then(m => m.default),
  PlanningMonthView: () => import('./PlanningMonthView').then(m => m.default),
  PlanningGanttView: () => import('./PlanningGanttView').then(m => m.default),
};

// Synchronous view component map for direct use
import { TableView } from './TableView';
import { GridView } from './GridView';
import { CalendarView } from './CalendarView';
import { RoomPlanningView } from './RoomPlanningView';
import { KanbanView } from './KanbanView';
import PlanningWeekView from './PlanningWeekView';
import PlanningDayView from './PlanningDayView';
import PlanningMonthView from './PlanningMonthView';
import PlanningGanttView from './PlanningGanttView';

export const VIEWS = {
  TableView,
  GridView,
  CalendarView,
  RoomPlanningView,
  KanbanView,
  PlanningWeekView,
  PlanningDayView,
  PlanningMonthView,
  PlanningGanttView,
  table: TableView,
  grid: GridView,
  calendar: CalendarView,
  planning: RoomPlanningView,
  kanban: KanbanView,
  planningWeek: PlanningWeekView,
  planningDay: PlanningDayView,
  planningMonth: PlanningMonthView,
  planningGantt: PlanningGanttView,
};
