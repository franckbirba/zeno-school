import { EVENT_TYPES } from '../planning.constants';
import { useAuthStore } from '../../store/authStore';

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

  // Scope to user's teams (admin sees all)
  dataFilter: (item) => {
    const user = useAuthStore.getState().user;
    if (!user) return true;
    if (user.role === 'admin' || user.role === 'director') return true;
    if (!item.teamId) return true;
    const userTeams = user.teams || [];
    return userTeams.includes(item.teamId);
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
      id: 'teamId',
      label: 'Équipe',
      field: 'teamId',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Toutes les équipes',
      labelMap: {
        admissions: 'Admissions',
        pedagogy: 'Pédagogie',
        campus: 'Campus Life',
        finances: 'Finances',
        career: 'Career',
        direction: 'Direction',
      },
    },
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
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/planning/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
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
    row: [],
  },

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/planning',
    fields: [
      { csvKey: 'Titre', modelKey: 'title', label: 'Titre de l\'evenement', required: true, example: 'TP C - Pointeurs' },
      { csvKey: 'Type', modelKey: 'type', label: 'Type : kickoff, bootcamp, course, tp, defense, exam, meeting, period, online, recruitment, masterclass, intervention, workshop, conference, other', required: true, example: 'course' },
      { csvKey: 'Date', modelKey: 'date', label: 'Date (YYYY-MM-DD)', required: true, example: '2026-02-20' },
      { csvKey: 'Heure Debut', modelKey: 'startTime', label: 'Heure de debut (HH:MM)', required: true, example: '09:00' },
      { csvKey: 'Heure Fin', modelKey: 'endTime', label: 'Heure de fin (HH:MM)', required: true, example: '12:00' },
      { csvKey: 'Mode', modelKey: 'deliveryMode', label: 'Mode : onsite, online, hybrid', example: 'onsite' },
      { csvKey: 'Salle', modelKey: 'roomName', label: 'Nom de la salle', example: 'Salle A1' },
      { csvKey: 'Module', modelKey: 'moduleCode', label: 'Code du module', example: 'B-CPE-100' },
      { csvKey: 'Promotion', modelKey: 'promotionName', label: 'Nom de la promotion', example: 'Promo 2026' },
      { csvKey: 'Intervenant', modelKey: 'instructor', label: 'Nom de l\'intervenant', example: 'M. Kouame' },
      { csvKey: 'Description', modelKey: 'description', label: 'Description', example: '' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut : draft, tentative, confirmed, cancelled, completed', example: 'confirmed' },
    ],
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'title', label: 'Titre' },
      { key: 'type', label: 'Type' },
      { key: 'date', label: 'Date', format: 'date' },
      { key: 'startTime', label: 'Heure Debut' },
      { key: 'endTime', label: 'Heure Fin' },
      { key: 'deliveryMode', label: 'Mode' },
      { key: 'roomName', label: 'Salle' },
      { key: 'moduleCode', label: 'Module' },
      { key: 'promotionName', label: 'Promotion' },
      { key: 'instructor', label: 'Intervenant' },
      { key: 'status', label: 'Statut' },
    ],
    filename: 'planning-evenements',
    sheetName: 'Planning',
  },
};
