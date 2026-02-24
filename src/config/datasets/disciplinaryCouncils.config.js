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
  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/disciplinary-councils/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
      { id: 'add', label: 'Signaler un incident', icon: 'Plus', variant: 'primary', navigateTo: '/disciplinary-councils/new' },
    ],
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

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/disciplinary-councils',
    fields: [
      { csvKey: 'Matricule', modelKey: 'student.matricule', label: 'Matricule etudiant', required: true, example: 'john.doe@epitech' },
      { csvKey: 'Nom Etudiant', modelKey: 'student.name', label: 'Nom complet de l\'etudiant', required: true, example: 'Kouame Jean' },
      { csvKey: 'Categorie Incident', modelKey: 'incident.category', label: 'Categorie : violence, cheating, harassment, theft, insubordination, absence, misconduct, degradation, other', required: true, example: 'cheating' },
      { csvKey: 'Description', modelKey: 'incident.description', label: 'Description de l\'incident', required: true, example: 'Tricherie lors de l\'examen final' },
      { csvKey: 'Date Incident', modelKey: 'incident.date', label: 'Date de l\'incident (YYYY-MM-DD)', required: true, example: '2026-01-15' },
      { csvKey: 'Date Conseil', modelKey: 'scheduledDate', label: 'Date du conseil (YYYY-MM-DD)', example: '2026-02-01' },
      { csvKey: 'Lieu', modelKey: 'location', label: 'Lieu du conseil', example: 'Salle du conseil' },
      { csvKey: 'President', modelKey: '_presidentName', label: 'Nom du president du conseil', example: 'Dr. Kouame' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut : incident_reported, under_review, scheduled, convocations_sent, in_progress, deliberation, decided, minutes_pending, appealed, closed', example: 'incident_reported' },
    ],
    transform: (mapped) => {
      const result = {};
      for (const [key, value] of Object.entries(mapped)) {
        if (key === '_presidentName') continue; // handled below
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
      // Map president name to commission array (model uses 'commission', not 'committee')
      if (mapped._presidentName) {
        result.commission = [{ name: mapped._presidentName, role: 'president' }];
      }
      return result;
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'sessionCode', label: 'Code Dossier' },
      { key: 'student.name', label: 'Etudiant' },
      { key: 'student.matricule', label: 'Matricule' },
      { key: 'incident.category', label: 'Categorie Incident' },
      { key: 'incident.description', label: 'Description' },
      { key: 'incident.date', label: 'Date Incident', format: 'date' },
      { key: 'scheduledDate', label: 'Date Conseil', format: 'date' },
      { key: 'status', label: 'Statut' },
      { key: 'location', label: 'Lieu' },
    ],
    filename: 'conseils-discipline',
    sheetName: 'Conseils de Discipline',
  },
};
