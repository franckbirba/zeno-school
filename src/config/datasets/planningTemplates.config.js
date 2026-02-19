import apiService from '../../services/apiService';
import { useApiStore } from '../../store/apiStore';

/**
 * Planning Templates Dataset Configuration
 * Gestion des modèles de rétro-planning
 */
export const planningTemplatesConfig = {
  // === IDENTITY ===
  id: 'planningTemplates',
  entityType: 'planningTemplate',
  label: 'Modèle',
  labelPlural: 'Modèles de Planning',
  icon: 'LayoutTemplate',

  // === ROUTES ===
  basePath: '/planning-templates',
  detailPath: '/planning-templates/:id/edit',
  editPath: '/planning-templates/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'planningTemplates',
    fetchAction: 'fetchPlanningTemplates',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
    { id: 'grid', label: 'Grille', component: 'GridView' },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'name',
      label: 'Nom du modèle',
      sortable: true,
      primary: true,
      width: '30%',
    },
    {
      key: 'description',
      label: 'Description',
      width: '35%',
      muted: true,
    },
    {
      key: 'duration',
      label: 'Durée',
      width: '12%',
      align: 'center',
    },
    {
      key: 'usageCount',
      label: 'Utilisations',
      width: '10%',
      align: 'center',
      render: 'custom',
      renderFn: (item) => item.usageCount || 0,
    },
    {
      key: 'isActive',
      label: 'Statut',
      width: '13%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        true: { label: 'Actif', variant: 'success' },
        false: { label: 'Inactif', variant: 'default' },
      },
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'planningTemplateCard',
  },

  // === FILTERS ===
  filters: [
    {
      id: 'isActive',
      label: 'Statut',
      field: 'isActive',
      type: 'select',
      options: [
        { value: '', label: 'Tous les statuts' },
        { value: 'true', label: 'Actif' },
        { value: 'false', label: 'Inactif' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un modèle...',
    fields: ['name', 'description'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/planning-templates/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
      {
        id: 'create',
        label: 'Nouveau Modèle',
        icon: 'Plus',
        variant: 'primary',
        navigateTo: '/planning-templates/new',
      },
    ],
    row: [
      {
        id: 'edit',
        label: 'Modifier',
        icon: 'Edit2',
        navigateTo: '/planning-templates/:id/edit',
      },
      {
        id: 'duplicate',
        label: 'Dupliquer',
        icon: 'Copy',
        handler: 'duplicateTemplate',
      },
      {
        id: 'delete',
        label: 'Supprimer',
        icon: 'Trash2',
        handler: 'deleteTemplate',
        variant: 'danger',
      },
    ],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total', icon: 'LayoutTemplate', color: 'blue' },
    { key: 'active', label: 'Actifs', icon: 'CheckCircle', color: 'green' },
  ],

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/planning-templates',
    fields: [
      { csvKey: 'Nom', modelKey: 'name', label: 'Nom', required: true, example: 'Stage 6 mois' },
      { csvKey: 'Description', modelKey: 'description', label: 'Description', example: 'Template pour stages de 6 mois' },
      { csvKey: 'Duree', modelKey: 'duration', label: 'Duree (ex: 6 mois)', example: '6 mois' },
      { csvKey: 'Valeur Duree', modelKey: 'durationValue', label: 'Valeur numerique', example: '6' },
      { csvKey: 'Unite', modelKey: 'durationUnit', label: 'Unite (days/weeks/months)', example: 'months' },
      { csvKey: 'Icone', modelKey: 'icon', label: 'Icone (emoji)', example: '\u{1F4CB}' },
      { csvKey: 'Couleur', modelKey: 'color', label: 'Couleur (hex)', example: '#3B82F6' },
      { csvKey: 'Actif', modelKey: 'isActive', label: 'Actif (oui/non)', example: 'oui' },
    ],
    transform: (mapped) => {
      const result = { ...mapped };
      if (result.durationValue) result.durationValue = parseInt(result.durationValue) || 0;
      if (result.isActive !== undefined) {
        const val = String(result.isActive).toLowerCase();
        result.isActive = val === 'oui' || val === 'true' || val === '1';
      }
      if (!result.durationUnit) result.durationUnit = 'months';
      if (!result.icon) result.icon = '📋';
      if (!result.color) result.color = '#8B5CF6';
      return result;
    },
    // JSON template for full template with categories + tasks
    jsonTemplate: {
      name: 'Nom du modele',
      description: 'Description du modele de planning',
      duration: '6 mois',
      durationValue: 6,
      durationUnit: 'months',
      icon: '📋',
      color: '#8B5CF6',
      categories: [
        {
          id: 'cat-1',
          label: 'Categorie 1',
          color: '#EF4444',
          tasks: [
            {
              id: 'task-1',
              label: 'Tache 1',
              description: 'Description de la tache',
              offset: 0,
              duration: 7,
              lead: 'Pedago',
              status: 'not_started',
              tags: [],
            },
          ],
        },
      ],
    },
    // JSON handler: POST the full template object to the API and update the store
    jsonHandler: async (jsonData) => {
      try {
        const response = await apiService.request('/planning-templates', {
          method: 'POST',
          body: JSON.stringify(jsonData),
        });
        // Update the store so navigating back shows the new template immediately
        useApiStore.setState((state) => ({
          planningTemplates: [...state.planningTemplates, response],
        }));
        const catCount = response.categories?.length || 0;
        const taskCount = (response.categories || []).reduce((sum, c) => sum + (c.tasks?.length || 0), 0);
        return {
          success: true,
          message: `Modele "${response.name}" cree avec ${catCount} categorie(s) et ${taskCount} tache(s)`,
          imported: 1,
        };
      } catch (err) {
        return {
          success: false,
          message: `Erreur d'import: ${err.message}`,
          imported: 0,
          rejected: [{ line: 0, data: {}, errors: [err.message] }],
        };
      }
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fileName: 'modeles_planning',
    columns: [
      { key: 'name', label: 'Nom' },
      { key: 'description', label: 'Description' },
      { key: 'duration', label: 'Duree' },
      { key: 'durationValue', label: 'Valeur Duree' },
      { key: 'durationUnit', label: 'Unite' },
      { key: 'icon', label: 'Icone' },
      { key: 'color', label: 'Couleur' },
      { key: 'isActive', label: 'Actif' },
      { key: 'usageCount', label: 'Utilisations' },
    ],
  },
};
