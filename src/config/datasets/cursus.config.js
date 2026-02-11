import { calculateModuleHours } from '../../pages/pedagogy/modules/components/constants';
import { formatDuration } from '../../utils/format';

/**
 * Cursus Dataset Configuration
 */
export const cursusConfig = {
  // === IDENTITY ===
  id: 'cursus',
  entityType: 'cursus',
  label: 'Cursus',
  labelPlural: 'Cursus',
  icon: 'FolderTree',

  // === ROUTES ===
  basePath: '/modules',
  detailPath: '/cursus/:id',
  createPath: '/cursus/new',
  editPath: '/cursus/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'cursus',
    fetchAction: 'fetchCursus',
    createAction: 'addCursus',
    updateAction: 'updateCursus',
    deleteAction: 'deleteCursus',
    // Dependencies needed for enrichment
    dependencies: [
      { dataKey: 'modules', fetchAction: 'fetchModules' },
    ],
    // Enrich cursus with computed fields from modules
    enricher: (cursus, store) => {
      const modules = store.modules || [];
      const cursusId = cursus._id || cursus.id;
      const cursusModules = modules.filter(m =>
        String(m.cursusId) === String(cursusId)
      );
      return {
        ...cursus,
        moduleCount: cursusModules.length,
        totalCredits: cursusModules.reduce((sum, m) => sum + (Number(m.credits) || 0), 0),
        totalHours: cursusModules.reduce((sum, m) => sum + calculateModuleHours(m), 0),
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
      label: 'Cursus',
      sortable: true,
      render: 'cursusInfo',
      renderConfig: {
        nameField: 'name',
        iconField: 'icon',
        colorField: 'color',
      },
    },
    {
      key: 'level',
      label: 'Niveau',
      sortable: true,
    },
    {
      key: 'durationMonths',
      label: 'Duree',
      align: 'center',
      format: (value, row) => formatDuration(value, row.duration),
    },
    {
      key: 'moduleCount',
      label: 'Modules',
      align: 'center',
      render: 'count',
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'cursusCard',
  },

  // === FILTERS ===
  filters: [
    {
      id: 'level',
      label: 'Niveau',
      field: 'level',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous niveaux',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un cursus...',
    fields: ['name', 'description'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      {
        id: 'add',
        label: 'Nouveau cursus',
        icon: 'Plus',
        variant: 'primary-solid',
        navigateTo: '/cursus/new',
      },
    ],
    row: [
      { id: 'edit', icon: 'Edit2', navigateTo: '/cursus/:id/edit' },
      { id: 'delete', icon: 'Trash2', confirm: true },
    ],
  },

  // === DETAIL PAGE CONFIG ===
  detail: {
    tabs: [
      { id: 'overview', label: 'Vue d\'ensemble', icon: 'Eye' },
      { id: 'modules', label: 'Modules', icon: 'BookOpen' },
      { id: 'structure', label: 'Structure', icon: 'Layers' },
    ],
    stats: [
      { key: 'moduleCount', label: 'Modules', color: 'blue' },
      { key: 'totalCredits', label: 'Credits', color: 'purple' },
      { key: 'totalHours', label: 'Heures', color: 'green' },
    ],
    header: {
      titleField: 'name',
      subtitleField: 'level',
    },
  },
};
