export { TableView } from './TableView';
export { GridView } from './GridView';
export { CalendarView } from './CalendarView';
export { RoomPlanningView } from './RoomPlanningView';

// View component registry
export const VIEW_COMPONENTS = {
  TableView: () => import('./TableView').then(m => m.TableView),
  GridView: () => import('./GridView').then(m => m.GridView),
  CalendarView: () => import('./CalendarView').then(m => m.CalendarView),
  RoomPlanningView: () => import('./RoomPlanningView').then(m => m.RoomPlanningView),
};

// Synchronous view component map for direct use
import { TableView } from './TableView';
import { GridView } from './GridView';
import { CalendarView } from './CalendarView';
import { RoomPlanningView } from './RoomPlanningView';

export const VIEWS = {
  TableView,
  GridView,
  CalendarView,
  RoomPlanningView,
  table: TableView,
  grid: GridView,
  calendar: CalendarView,
  planning: RoomPlanningView,
};
