/**
 * Class Councils Dataset Configuration
 */
export const classCouncilsConfig = {
  // === IDENTITY ===
  id: 'classCouncils',
  entityType: 'classCouncil',
  label: 'Conseil de Classe',
  labelPlural: 'Conseils de Classe',
  icon: 'Users',

  // === ROUTES ===
  basePath: '/class-councils',
  detailPath: '/class-councils/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'classCouncils',
    fetchAction: 'fetchClassCouncils',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'sessionCode',
      label: 'Session',
      sortable: true,
    },
    {
      key: 'promotionName',
      label: 'Promotion',
      sortable: true,
    },
    {
      key: 'academicYear',
      label: 'Annee',
      align: 'center',
    },
    {
      key: 'semester',
      label: 'Semestre',
      align: 'center',
    },
    {
      key: 'scheduledDate',
      label: 'Date',
      render: 'date',
      sortable: true,
    },
    {
      key: 'studentCases',
      label: 'Etudiants',
      align: 'center',
      render: 'count',
      renderConfig: {
        accessor: 'length',
      },
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        scheduled: { label: 'Planifie', variant: 'info' },
        in_progress: { label: 'En cours', variant: 'warning' },
        completed: { label: 'Termine', variant: 'success' },
        cancelled: { label: 'Annule', variant: 'default' },
      },
    },
  ],

  // === FILTERS ===
  filters: [
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les statuts',
      labelMap: {
        scheduled: 'Planifie',
        in_progress: 'En cours',
        completed: 'Termine',
        cancelled: 'Annule',
      },
    },
    {
      id: 'semester',
      label: 'Semestre',
      field: 'semester',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les semestres',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher par code ou promotion...',
    fields: ['sessionCode', 'promotionName', 'program'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/class-councils/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
      { id: 'add', label: 'Planifier un conseil', icon: 'Plus', variant: 'primary', navigateTo: '/class-councils/new' },
    ],
    row: [
      { id: 'view', icon: 'Eye', modal: 'CouncilDetailModal' },
    ],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total Conseils', icon: 'Users', color: 'primary' },
    { key: 'scheduled', label: 'Planifies', icon: 'Calendar', color: 'blue' },
    { key: 'in_progress', label: 'En cours', icon: 'Play', color: 'orange' },
    { key: 'completed', label: 'Termines', icon: 'CheckCircle', color: 'green' },
  ],

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/class-councils',
    fields: [
      { csvKey: 'Annee Academique', modelKey: 'academicYear', label: 'Annee academique', required: true, example: '2025-2026' },
      { csvKey: 'Semestre', modelKey: 'semester', label: 'Numero du semestre', required: true, example: '1' },
      { csvKey: 'Promotion', modelKey: 'promotionName', label: 'Nom de la promotion', example: 'Promo 2026' },
      { csvKey: 'Programme', modelKey: 'program', label: 'Programme', example: 'Bachelor' },
      { csvKey: 'Date', modelKey: 'scheduledDate', label: 'Date du conseil (YYYY-MM-DD)', required: true, example: '2026-06-15' },
      { csvKey: 'Heure Debut', modelKey: 'startTime', label: 'Heure de debut', example: '14:00' },
      { csvKey: 'Heure Fin', modelKey: 'endTime', label: 'Heure de fin', example: '17:00' },
      { csvKey: 'Lieu', modelKey: 'location', label: 'Lieu', example: 'Salle de reunion A' },
      { csvKey: 'President', modelKey: 'president.name', label: 'Nom du president', example: 'Dr. Kouame' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut : scheduled, in_progress, completed, cancelled', example: 'scheduled' },
    ],
    transform: (mapped) => {
      const result = {};
      for (const [key, value] of Object.entries(mapped)) {
        if (key.includes('.')) {
          const parts = key.split('.');
          let current = result;
          for (let i = 0; i < parts.length - 1; i++) {
            current[parts[i]] = current[parts[i]] || {};
            current = current[parts[i]];
          }
          current[parts[parts.length - 1]] = value;
        } else {
          result[key] = value;
        }
      }
      if (result.semester) result.semester = parseInt(result.semester) || 1;
      return result;
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'sessionCode', label: 'Code Session' },
      { key: 'academicYear', label: 'Annee Academique' },
      { key: 'semester', label: 'Semestre' },
      { key: 'promotionName', label: 'Promotion' },
      { key: 'program', label: 'Programme' },
      { key: 'scheduledDate', label: 'Date', format: 'date' },
      { key: 'location', label: 'Lieu' },
      { key: 'status', label: 'Statut' },
      { key: 'studentCases', label: 'Nb Etudiants', format: (v) => Array.isArray(v) ? v.length : 0 },
    ],
    filename: 'conseils-classe',
    sheetName: 'Conseils de Classe',
  },
};
