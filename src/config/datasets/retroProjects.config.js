import { useAuthStore } from '../../store/authStore';

/**
 * Retro Projects Dataset Configuration
 * Liste des projets de retro-planning
 *
 * dataFilter scopes projects to user's teams (admin sees all).
 */
export const retroProjectsConfig = {
  // === IDENTITY ===
  id: 'retroProjects',
  entityType: 'retroProject',
  label: 'Projet',
  labelPlural: 'Projets Rétro-Planning',
  icon: 'GanttChartSquare',

  // === ROUTES ===
  basePath: '/retro-planning',
  detailPath: '/retro-planning/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'retroProjects',
    fetchAction: 'fetchRetroProjects',
  },

  // Scope to user's teams (admin sees all, others see only their teams' projects)
  dataFilter: (item) => {
    const user = useAuthStore.getState().user;
    if (!user) return true;
    if (user.role === 'admin' || user.role === 'director') return true;
    if (!item.teamId) return true; // legacy projects without teamId are visible to all
    const userTeams = user.teams || [];
    return userTeams.includes(item.teamId);
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView' },
    { id: 'grid', label: 'Grille', component: 'GridView', default: true },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'name',
      label: 'Projet',
      sortable: true,
      primary: true,
      width: '25%',
    },
    {
      key: 'status',
      label: 'Statut',
      width: '12%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        'en cours': { label: 'En cours', variant: 'info' },
        'terminé': { label: 'Terminé', variant: 'success' },
        'suspendu': { label: 'Suspendu', variant: 'warning' },
      },
    },
    {
      key: 'startDate',
      label: 'Début',
      width: '12%',
      format: 'date',
      sortable: true,
    },
    {
      key: 'endDate',
      label: 'Fin',
      width: '12%',
      format: 'date',
      sortable: true,
    },
    {
      key: 'teamId',
      label: 'Équipe',
      width: '12%',
      sortable: true,
      render: 'statusBadge',
      renderConfig: {
        admissions: { label: 'Admissions', variant: 'info' },
        pedagogy: { label: 'Pédagogie', variant: 'success' },
        campus: { label: 'Campus', variant: 'default' },
        finances: { label: 'Finances', variant: 'warning' },
        career: { label: 'Career', variant: 'info' },
        direction: { label: 'Direction', variant: 'error' },
      },
    },
    {
      key: 'manager',
      label: 'Responsable',
      width: '15%',
      sortable: true,
    },
    {
      key: 'description',
      label: 'Description',
      width: '24%',
      muted: true,
    },
  ],

  // === GRID CARD ===
  gridCard: {
    titleField: 'name',
    subtitleField: 'description',
    metaFields: [
      { field: 'status', icon: 'Activity' },
      { field: 'manager', icon: 'User' },
    ],
    dateField: 'startDate',
  },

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
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      options: [
        { value: '', label: 'Tous les statuts' },
        { value: 'en cours', label: 'En cours' },
        { value: 'terminé', label: 'Terminé' },
        { value: 'suspendu', label: 'Suspendu' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un projet...',
    fields: ['name', 'description', 'manager'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      {
        id: 'create',
        label: 'Nouveau Projet',
        icon: 'Plus',
        variant: 'primary',
        navigateTo: '/retro-planning/new',
      },
    ],
    row: [],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total', icon: 'GanttChartSquare', color: 'blue' },
    {
      key: 'custom',
      label: 'En cours',
      icon: 'PlayCircle',
      color: 'primary',
      compute: (data) => data.filter((p) => p.status === 'en cours').length,
    },
    {
      key: 'custom',
      label: 'Termines',
      icon: 'CheckCircle2',
      color: 'green',
      compute: (data) => data.filter((p) => p.status === 'terminé').length,
    },
  ],
};
