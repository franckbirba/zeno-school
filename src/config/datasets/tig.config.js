/**
 * TIG (Travaux d'Interet General) Dataset Configuration
 */
export const tigConfig = {
  // === IDENTITY ===
  id: 'tigs',
  entityType: 'tig',
  label: 'TIG',
  labelPlural: 'Travaux d\'Interet General',
  icon: 'ClipboardCheck',

  // === ROUTES ===
  basePath: '/tig-management',
  detailPath: '/tig-management/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'tigs',
    fetchAction: 'fetchTIGs',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'studentName',
      label: 'Etudiant',
      sortable: true,
    },
    {
      key: 'reason',
      label: 'Motif',
      sortable: true,
    },
    {
      key: 'hoursRequired',
      label: 'Heures requises',
      align: 'center',
      render: 'hours',
    },
    {
      key: 'hoursCompleted',
      label: 'Heures effectuees',
      align: 'center',
      render: 'hours',
    },
    {
      key: 'progress',
      label: 'Progression',
      align: 'center',
      render: 'progressBar',
      // Computed from hoursCompleted / hoursRequired
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        assigned: { label: 'Assigne', variant: 'info' },
        in_progress: { label: 'En cours', variant: 'warning' },
        completed: { label: 'Termine', variant: 'success' },
        cancelled: { label: 'Annule', variant: 'default' },
      },
    },
    {
      key: 'deadline',
      label: 'Echeance',
      render: 'date',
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
        assigned: 'Assigne',
        in_progress: 'En cours',
        completed: 'Termine',
        cancelled: 'Annule',
      },
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher par etudiant ou motif...',
    fields: ['studentName', 'reason', 'studentMatricule'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/tig-management/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
      { id: 'config', label: 'Types de TIG', icon: 'Settings', variant: 'secondary', navigateTo: '/tig-management/types' },
      { id: 'add', label: 'Assigner un TIG', icon: 'Plus', variant: 'primary', navigateTo: '/tig-management/new' },
    ],
    row: [
      { id: 'view', icon: 'Eye', modal: 'TIGDetailModal' },
    ],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total TIG', icon: 'ClipboardCheck', color: 'primary' },
    { key: 'assigned', label: 'Assignes', icon: 'Clock', color: 'blue' },
    { key: 'in_progress', label: 'En cours', icon: 'Clock', color: 'orange' },
    { key: 'completed', label: 'Termines', icon: 'CheckCircle', color: 'green' },
  ],

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/pedagogical-records/tig',
    fields: [
      { csvKey: 'Matricule', modelKey: 'matricule', label: 'Matricule etudiant', required: true, example: 'john.doe@epitech' },
      { csvKey: 'Motif', modelKey: 'reason', label: 'Motif du TIG', required: true, example: 'Retards repetes' },
      { csvKey: 'Heures', modelKey: 'hoursRequired', label: 'Heures requises', required: true, example: '10' },
      { csvKey: 'Type', modelKey: 'tigType', label: 'Type de TIG (texte libre)', example: 'nettoyage' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut : assigned, in_progress, completed, cancelled', example: 'assigned' },
      { csvKey: 'Date Debut', modelKey: 'startDate', label: 'Date de debut (YYYY-MM-DD)', example: '2026-01-20' },
      { csvKey: 'Echeance', modelKey: 'deadline', label: 'Date echeance (YYYY-MM-DD)', example: '2026-03-20' },
      { csvKey: 'Assigne Par', modelKey: 'assignedBy', label: 'Nom de l\'assignateur', required: true, example: 'M. Kouassi' },
      { csvKey: 'Notes', modelKey: 'notes', label: 'Notes', example: '' },
    ],
    transform: (mapped) => {
      const result = { ...mapped };
      if (result.hoursRequired) result.hoursRequired = Number(result.hoursRequired) || 0;
      return result;
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'studentName', label: 'Etudiant' },
      { key: 'studentMatricule', label: 'Matricule' },
      { key: 'reason', label: 'Motif' },
      { key: 'hoursRequired', label: 'Heures requises' },
      { key: 'hoursCompleted', label: 'Heures effectuees' },
      { key: 'status', label: 'Statut' },
      { key: 'tigType', label: 'Type' },
      { key: 'deadline', label: 'Echeance', format: 'date' },
      { key: 'assignedBy', label: 'Assigne par' },
    ],
    filename: 'tig',
    sheetName: 'TIG',
  },
};
