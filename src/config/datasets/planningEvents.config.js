import { EVENT_TYPES } from '../planning.constants';

/**
 * Planning Events Dataset Configuration
 * Used by the Planning page — custom views (week, day, month, gantt) + table fallback
 */
export const planningEventsConfig = {
  // === IDENTITY ===
  id: 'planningEvents',
  entityType: 'planningEvent',
  label: 'Evenement',
  labelPlural: 'Evenements',
  icon: 'Calendar',

  // === ROUTES ===
  basePath: '/planning',
  detailPath: '/planning/:id',
  createPath: '/planning/new',
  editPath: '/planning/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'planningEvents',
    fetchAction: 'fetchPlanningEvents',
    createAction: 'addPlanningEvent',
    updateAction: 'updatePlanningEvent',
    deleteAction: 'deletePlanningEvent',
    dependencies: [
      { dataKey: 'rooms', fetchAction: 'fetchRooms' },
      { dataKey: 'modules', fetchAction: 'fetchModules' },
      { dataKey: 'promotions', fetchAction: 'fetchPromotions' },
      { dataKey: 'pedagogicalTeam', fetchAction: 'fetchPedagogicalTeam' },
    ],
    enricher: (event, store) => {
      const rooms = store.rooms || [];
      const modules = store.modules || [];
      const promotions = store.promotions || [];

      const room = event.roomId ? rooms.find(r => (r._id || r.id) === event.roomId) : null;
      const mod = event.moduleId ? modules.find(m => (m._id || m.id) === event.moduleId) : null;
      const promo = event.promotionId ? promotions.find(p => (p._id || p.id) === event.promotionId) : null;

      return {
        ...event,
        roomName: room?.name || event.roomName || '',
        roomCapacity: room?.capacity || 0,
        moduleName: mod?.name || event.moduleName || '',
        moduleCode: mod?.code || event.moduleCode || '',
        promotionName: promo?.name || event.promotionName || '',
      };
    },
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'week', label: 'Semaine', component: 'PlanningWeekView', default: true },
    { id: 'day', label: 'Jour', component: 'PlanningDayView' },
    { id: 'month', label: 'Mois', component: 'PlanningMonthView' },
    { id: 'gantt', label: 'Gantt', component: 'PlanningGanttView' },
  ],

  // === TABLE COLUMNS (used if table view is added) ===
  columns: [
    {
      key: 'title',
      label: 'Titre',
      width: '25%',
      sortable: true,
    },
    {
      key: 'type',
      label: 'Type',
      width: '12%',
      render: 'statusBadge',
      renderConfig: Object.fromEntries(
        Object.entries(EVENT_TYPES).map(([key, val]) => [key, { label: val.label, variant: 'info' }])
      ),
    },
    {
      key: 'date',
      label: 'Date',
      width: '12%',
      sortable: true,
      render: 'date',
    },
    {
      key: 'startTime',
      label: 'Horaires',
      width: '12%',
      render: (value, row) => `${row.startTime} - ${row.endTime}`,
    },
    {
      key: 'roomName',
      label: 'Salle',
      width: '12%',
    },
    {
      key: 'moduleCode',
      label: 'Module',
      width: '10%',
    },
    {
      key: 'promotionName',
      label: 'Promotion',
      width: '12%',
    },
  ],

  // === FILTERS ===
  filters: [
    {
      id: 'promotion',
      label: 'Promotion',
      field: 'promotionId',
      type: 'select',
      optionsSource: {
        store: 'apiStore',
        dataKey: 'promotions',
        valueField: '_id',
        labelField: 'name',
      },
    },
    {
      id: 'type',
      label: 'Type',
      field: 'type',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les types',
      labelMap: Object.fromEntries(
        Object.entries(EVENT_TYPES).map(([key, val]) => [key, val.label])
      ),
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un evenement...',
    fields: ['title', 'moduleName', 'moduleCode', 'roomName', 'promotionName', 'instructor'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      {
        id: 'shift',
        label: 'Decaler planning',
        icon: 'Move',
        variant: 'secondary',
        modal: 'BulkShiftModal',
      },
      {
        id: 'add',
        label: 'Nouvel evenement',
        icon: 'Plus',
        variant: 'primary-solid',
        navigateTo: '/planning/new',
      },
    ],
    row: [
      { id: 'edit', icon: 'Edit2', label: 'Modifier', navigateTo: '/planning/:id/edit' },
    ],
  },
};
