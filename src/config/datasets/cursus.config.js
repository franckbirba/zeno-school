import { calculateModuleHours } from '../../pages/pedagogy/modules/components/constants';
import { formatDuration } from '../../utils/format';
import { validateCurriculumData } from '../../utils/importCurriculum';
import { importCurriculumToAPI } from '../../utils/importCurriculumAPI';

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
    fields: ['name', 'description', 'specialties'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/cursus/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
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

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/cursus',
    fields: [
      { csvKey: 'Code', modelKey: 'code', label: 'Code', required: true, example: 'CURS-001' },
      { csvKey: 'Nom', modelKey: 'name', label: 'Nom', required: true, example: 'Bachelor Informatique' },
      { csvKey: 'Description', modelKey: 'description', label: 'Description', example: 'Formation en developpement logiciel' },
      { csvKey: 'Duree', modelKey: 'durationMonths', label: 'Duree (mois)', example: '36' },
      { csvKey: 'Niveau', modelKey: 'level', label: 'Niveau : Foundation (Preparatoire), Undergraduate (Licence), Graduate (Master), Postgraduate (Post-diplome)', example: 'Undergraduate' },
      { csvKey: 'Couleur', modelKey: 'color', label: 'Couleur', example: 'bg-blue-500' },
      { csvKey: 'Specialites', modelKey: 'specialties', label: 'Specialites', fieldType: 'chips', example: 'DATA/IA, Cloud, FullStack' },
    ],
    // Example JSON template for full curriculum import
    jsonTemplate: {
      name: 'Nom du cursus',
      code: 'CURSUS-001',
      description: 'Description du cursus',
      durationMonths: 36,
      level: 'bachelor',
      color: '#3B82F6',
      modules: [
        {
          name: 'Nom du module',
          code: 'MOD-001',
          credits: 5,
          semester: 1,
          category: 'core',
          description: 'Description du module',
          hours: { course: 20, practice: 10, project: 15 },
          phases: [
            { name: 'Phase 1', type: 'course', hours: 20, description: 'Description de la phase' },
          ],
        },
      ],
    },
    // JSON handler for full curriculum import (cursus + modules + phases + grade system)
    jsonHandler: async (jsonData) => {
      try {
        const validated = validateCurriculumData(jsonData);
        const result = await importCurriculumToAPI(validated);
        return {
          success: true,
          message: `Cursus "${result.cursus?.name || 'importé'}" cree avec ${result.modulesCount || 0} module(s)`,
          imported: (result.modulesCount || 0) + 1,
        };
      } catch (err) {
        return {
          success: false,
          message: `Erreur d'import du cursus: ${err.message}`,
          imported: 0,
          rejected: [{ line: 0, data: {}, errors: [err.message] }],
        };
      }
    },
    transform: (mapped) => {
      const result = { ...mapped };
      if (result.durationMonths) result.durationMonths = parseInt(result.durationMonths) || 0;
      if (typeof result.specialties === 'string') {
        result.specialties = result.specialties.split(',').map(s => s.trim()).filter(Boolean);
      }
      return result;
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'name', label: 'Nom' },
      { key: 'code', label: 'Code' },
      { key: 'description', label: 'Description' },
      { key: 'level', label: 'Niveau' },
      { key: 'durationMonths', label: 'Duree (mois)' },
      { key: 'moduleCount', label: 'Nombre de modules' },
      { key: 'totalCredits', label: 'Credits totaux' },
      { key: 'totalHours', label: 'Heures totales' },
      { key: 'specialties', label: 'Specialites', format: (v) => Array.isArray(v) ? v.join(', ') : '' },
    ],
    filename: 'cursus',
    sheetName: 'Cursus',
  },
};
