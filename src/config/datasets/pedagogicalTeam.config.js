/**
 * Pedagogical Team Dataset Configuration
 */
export const pedagogicalTeamConfig = {
  // === IDENTITY ===
  id: 'pedagogicalTeam',
  entityType: 'pedago',
  label: 'Membre',
  labelPlural: 'Équipe Pédagogique',
  icon: 'UserCheck',

  // === ROUTES ===
  basePath: '/pedagogical-team',
  detailPath: '/pedagogical-team/:id',
  createPath: '/pedagogical-team/new',
  editPath: '/pedagogical-team/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'appStore',
    dataKey: 'pedagogicalTeam',
    fetchAction: null, // Local store, no fetch needed
    createAction: 'addPedago',
    updateAction: 'updatePedago',
    deleteAction: 'deletePedago',
    // Dependencies for enrichment - modules are in apiStore
    dependencies: [
      { dataKey: 'modules', fetchAction: 'fetchModules', store: 'apiStore' },
    ],
    // Enrich team members with module info
    // Note: store contains merged data from all dependency stores
    enricher: (pedago, store) => {
      const modules = store.modules || [];
      const moduleIds = pedago.moduleIds || [];

      // Get assigned modules
      const assignedModules = modules.filter(m =>
        moduleIds.includes(m._id || m.id)
      );

      return {
        ...pedago,
        // Default role to 'teacher' if not set
        role: pedago.role || 'teacher',
        modulesCount: assignedModules.length,
        moduleNames: assignedModules.map(m => m.name).join(', '),
        moduleCodes: assignedModules.map(m => m.code),
      };
    },
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'grid', label: 'Grille', component: 'GridView', default: true },
    { id: 'table', label: 'Liste', component: 'TableView' },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'name',
      label: 'Membre',
      sortable: true,
      sortKey: 'lastName',
      render: 'avatarText',
      renderConfig: {
        firstNameField: 'firstName',
        lastNameField: 'lastName',
        subtitleField: 'email',
      },
    },
    {
      key: 'role',
      label: 'Rôle',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        coordinator: { label: 'Coordinateur', variant: 'purple' },
        teacher: { label: 'Enseignant', variant: 'info' },
        tutor: { label: 'Tuteur', variant: 'success' },
        supervisor: { label: 'Superviseur', variant: 'warning' },
        counselor: { label: 'Conseiller pédagogique', variant: 'error' },
      },
    },
    {
      key: 'specialization',
      label: 'Spécialisation',
      sortable: true,
    },
    {
      key: 'modulesCount',
      label: 'Modules',
      align: 'center',
      render: 'count',
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        active: { label: 'Actif', variant: 'success' },
        inactive: { label: 'Inactif', variant: 'default' },
      },
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'pedagogoCard',
  },

  // === FILTERS ===
  filters: [
    {
      id: 'role',
      label: 'Rôle',
      field: 'role',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les rôles',
      labelMap: {
        coordinator: 'Coordinateur',
        teacher: 'Enseignant',
        tutor: 'Tuteur',
        supervisor: 'Superviseur',
        counselor: 'Conseiller pédagogique',
      },
    },
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les statuts',
      labelMap: {
        active: 'Actif',
        inactive: 'Inactif',
      },
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un membre...',
    fields: ['firstName', 'lastName', 'email', 'specialization'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      {
        id: 'add',
        label: 'Nouveau membre',
        icon: 'Plus',
        variant: 'primary-solid',
        navigateTo: '/pedagogical-team/new',
      },
    ],
    row: [
      { id: 'edit', icon: 'Edit2', navigateTo: '/pedagogical-team/:id/edit' },
      { id: 'delete', icon: 'Trash2', confirm: true },
    ],
  },

  // === DETAIL PAGE CONFIG ===
  detail: {
    tabs: [
      { id: 'overview', label: 'Vue d\'ensemble', icon: 'Eye' },
      { id: 'modules', label: 'Modules', icon: 'BookOpen' },
    ],
    stats: [
      { key: 'modulesCount', label: 'Modules', color: 'blue' },
    ],
    header: {
      titleField: 'firstName',
      subtitleField: 'role',
    },
  },
};
