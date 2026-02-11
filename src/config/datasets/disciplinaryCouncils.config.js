/**
 * Disciplinary Councils Dataset Configuration
 */
export const disciplinaryCouncilsConfig = {
  // === IDENTITY ===
  id: 'disciplinaryCouncils',
  entityType: 'disciplinaryCouncil',
  label: 'Conseil de Discipline',
  labelPlural: 'Conseils de Discipline',
  icon: 'Gavel',

  // === ROUTES ===
  basePath: '/disciplinary-councils',
  detailPath: '/disciplinary-councils/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'disciplinaryCouncils',
    fetchAction: 'fetchDisciplinaryCouncils',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'sessionCode',
      label: 'Dossier',
      sortable: true,
    },
    {
      key: 'student.name',
      label: 'Etudiant',
      sortable: true,
      render: 'nested',
      renderConfig: {
        path: 'student.name',
        subtitle: 'student.matricule',
      },
    },
    {
      key: 'incident.category',
      label: 'Incident',
      render: 'statusBadge',
      renderConfig: {
        violence: { label: 'Violence', variant: 'error' },
        cheating: { label: 'Fraude', variant: 'warning' },
        harassment: { label: 'Harcelement', variant: 'error' },
        theft: { label: 'Vol', variant: 'warning' },
        insubordination: { label: 'Insubordination', variant: 'purple' },
        absence: { label: 'Absences', variant: 'info' },
        misconduct: { label: 'Mauvaise conduite', variant: 'default' },
        other: { label: 'Autre', variant: 'default' },
      },
    },
    {
      key: 'scheduledDate',
      label: 'Date conseil',
      render: 'date',
      sortable: true,
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        incident_reported: { label: 'Incident signale', variant: 'error' },
        scheduled: { label: 'Planifie', variant: 'info' },
        convocations_sent: { label: 'Convocations', variant: 'purple' },
        in_progress: { label: 'En cours', variant: 'warning' },
        deliberation: { label: 'Deliberation', variant: 'warning' },
        decided: { label: 'Decision prise', variant: 'success' },
        appealed: { label: 'En appel', variant: 'purple' },
        closed: { label: 'Cloture', variant: 'default' },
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
        incident_reported: 'Incident signale',
        scheduled: 'Planifie',
        convocations_sent: 'Convocations envoyees',
        in_progress: 'En cours',
        deliberation: 'Deliberation',
        decided: 'Decision prise',
        appealed: 'En appel',
        closed: 'Cloture',
      },
    },
    {
      id: 'category',
      label: 'Type d\'incident',
      field: 'incident.category',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les types',
      labelMap: {
        violence: 'Violence',
        cheating: 'Fraude/Tricherie',
        harassment: 'Harcelement',
        theft: 'Vol',
        insubordination: 'Insubordination',
        absence: 'Absences repetees',
        misconduct: 'Mauvaise conduite',
        other: 'Autre',
      },
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher par code ou etudiant...',
    fields: ['sessionCode', 'student.name', 'student.matricule'],
  },

  // === ACTIONS ===
  // Note: Header actions handled by wrapper page (DisciplinaryCouncilsDataset.jsx)
  actions: {
    header: [],
    row: [
      { id: 'view', icon: 'Eye', modal: 'CouncilDetailModal' },
    ],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total Dossiers', icon: 'Gavel', color: 'primary' },
    { key: 'pending', label: 'En attente', icon: 'AlertOctagon', color: 'orange' },
    { key: 'in_progress', label: 'En cours', icon: 'Play', color: 'amber' },
    { key: 'decided', label: 'Decides', icon: 'CheckCircle', color: 'green' },
  ],
};
