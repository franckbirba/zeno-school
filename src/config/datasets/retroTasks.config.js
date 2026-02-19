/**
 * Retro Tasks Dataset Configuration
 * Taches de retro-planning - utilise en mode embedded/parent-scoped dans le detail projet
 */
export const retroTasksConfig = {
  // === IDENTITY ===
  id: 'retroTasks',
  entityType: 'retroTask',
  label: 'Tâche',
  labelPlural: 'Tâches',
  icon: 'ListTodo',

  // === ROUTES ===
  basePath: '/retro-planning',
  detailPath: '/retro-planning/tasks/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'retroTasks',
    fetchAction: 'fetchRetroTasks',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
    { id: 'kanban', label: 'Kanban', component: 'KanbanView' },
    { id: 'gantt', label: 'Gantt', component: 'RetroGanttView' },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'title',
      label: 'Tâche',
      sortable: true,
      primary: true,
      width: '25%',
    },
    {
      key: 'categoryName',
      label: 'Catégorie',
      width: '14%',
      sortable: true,
      render: 'custom',
      renderFn: (item) => item.categoryName || 'Sans catégorie',
    },
    {
      key: 'status',
      label: 'Statut',
      width: '12%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        'non démarré': { label: 'Non démarré', variant: 'default' },
        'en cours': { label: 'En cours', variant: 'info' },
        'terminé': { label: 'Terminé', variant: 'success' },
        'bloqué': { label: 'Bloqué', variant: 'warning' },
        'en retard': { label: 'En retard', variant: 'error' },
      },
    },
    {
      key: 'priority',
      label: 'Priorité',
      width: '10%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        low: { label: 'Basse', variant: 'default' },
        medium: { label: 'Moyenne', variant: 'warning' },
        high: { label: 'Haute', variant: 'error' },
        critical: { label: 'Critique', variant: 'error' },
      },
    },
    {
      key: 'lead',
      label: 'Responsable',
      width: '12%',
    },
    {
      key: 'startDate',
      label: 'Début',
      width: '10%',
      format: 'date',
      sortable: true,
    },
    {
      key: 'endDate',
      label: 'Fin',
      width: '10%',
      format: 'date',
      sortable: true,
    },
    {
      key: 'progress',
      label: 'Avancement',
      width: '7%',
      align: 'center',
      render: 'custom',
      renderFn: (item) => `${item.progress || 0}%`,
    },
  ],

  // === KANBAN CONFIG ===
  kanban: {
    groupField: 'status',
    stages: [
      { id: 'non démarré', label: 'Non démarré', icon: 'Clock', color: 'gray' },
      { id: 'en cours', label: 'En cours', icon: 'PlayCircle', color: 'blue' },
      { id: 'terminé', label: 'Terminé', icon: 'CheckCircle2', color: 'green' },
      { id: 'bloqué', label: 'Bloqué', icon: 'XCircle', color: 'orange' },
      { id: 'en retard', label: 'En retard', icon: 'AlertCircle', color: 'red' },
    ],
    draggable: true,
    perColumnLimit: 20,
    cardConfig: {
      titleFields: ['title'],
      subtitleField: 'description',
      metaFields: [
        { field: 'categoryName', icon: 'Tag' },
        { field: 'lead', icon: 'User' },
      ],
      dateField: 'endDate',
      badgeField: 'progress',
      badgeConfig: { threshold: 70, format: 'percent' },
    },
  },

  // === FILTERS ===
  filters: [
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      options: [
        { value: '', label: 'Tous les statuts' },
        { value: 'non démarré', label: 'Non démarré' },
        { value: 'en cours', label: 'En cours' },
        { value: 'terminé', label: 'Terminé' },
        { value: 'bloqué', label: 'Bloqué' },
        { value: 'en retard', label: 'En retard' },
      ],
    },
    {
      id: 'priority',
      label: 'Priorité',
      field: 'priority',
      type: 'select',
      options: [
        { value: '', label: 'Toutes les priorités' },
        { value: 'low', label: 'Basse' },
        { value: 'medium', label: 'Moyenne' },
        { value: 'high', label: 'Haute' },
        { value: 'critical', label: 'Critique' },
      ],
    },
    {
      id: 'categoryName',
      label: 'Catégorie',
      field: 'categoryName',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Toutes les catégories',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher une tâche...',
    fields: ['title', 'description', 'categoryName', 'lead'],
  },

  // === ACTIONS ===
  actions: {
    row: [
      {
        id: 'edit',
        label: 'Modifier',
        icon: 'Edit2',
        navigateTo: '/retro-planning/tasks/:id/edit',
      },
      {
        id: 'delete',
        label: 'Supprimer',
        icon: 'Trash2',
        handler: 'deleteRetroTask',
        variant: 'danger',
      },
    ],
  },

  // === PAGE SIZE ===
  pageSize: 25,
};
