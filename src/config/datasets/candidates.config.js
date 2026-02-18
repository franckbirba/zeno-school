import { FILLOUT_INSCRIPTION_MAP, splitGuardianName } from '../../utils/csvUnifiedParser';

/**
 * Unflatten dot-notation keys into nested objects.
 * e.g. { 'bac.type': 'S' } → { bac: { type: 'S' } }
 */
function unflattenObject(flat) {
  const result = {};
  for (const [key, value] of Object.entries(flat)) {
    if (key.startsWith('_')) continue; // Skip internal keys
    const parts = key.split('.');
    let current = result;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!current[parts[i]] || typeof current[parts[i]] !== 'object') {
        current[parts[i]] = {};
      }
      current = current[parts[i]];
    }
    current[parts[parts.length - 1]] = value;
  }
  return result;
}

/**
 * Candidates Dataset Configuration
 * Pipeline admissions - Kanban, List and Planning views
 */
export const candidatesConfig = {
  // === IDENTITY ===
  id: 'candidates',
  entityType: 'candidate',
  label: 'Candidat',
  labelPlural: 'Candidats',
  icon: 'Users',

  // === ROUTES ===
  basePath: '/admissions',
  detailPath: '/admissions/candidates/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'candidates',
    fetchAction: 'fetchCandidates',
    updateAction: 'updateCandidate',
    deleteAction: 'deleteCandidate',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'kanban', label: 'Kanban', component: 'KanbanView', default: true },
    { id: 'table', label: 'Liste', component: 'TableView' },
    { id: 'planning', label: 'Planning', component: 'PlanningView' },
  ],

  // === KANBAN CONFIG ===
  kanban: {
    groupField: 'stage',
    fallbackGroupField: 'status',
    stages: [
      { id: 'lead', label: 'Leads', icon: 'UserPlus', color: 'blue' },
      { id: 'preregistered', label: 'Pre-inscrits', icon: 'ClipboardCheck', color: 'primary' },
      { id: 'tests_failed', label: 'Tests echoues', icon: 'XCircle', color: 'orange' },
      { id: 'interview', label: 'Entretien', icon: 'MessageSquare', color: 'amber' },
      { id: 'admitted', label: 'Admis', icon: 'CheckCircle', color: 'green' },
      { id: 'rejected', label: 'Refuses', icon: 'XOctagon', color: 'red' },
    ],
    perColumnLimit: 20,
    draggable: true,
    cardConfig: {
      titleFields: ['firstName', 'lastName'],
      subtitleField: 'email',
      metaFields: [
        { field: 'program', icon: 'GraduationCap' },
      ],
      dateField: 'appliedAt',
      fallbackDateField: 'createdAt',
      badgeField: 'testScore',
      badgeConfig: { threshold: 70, format: 'percent' },
    },
  },

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'candidate',
      label: 'Candidat',
      width: '25%',
      sortKey: 'lastName',
      render: 'avatarText',
      truncate: false,
      renderConfig: {
        firstNameField: 'firstName',
        lastNameField: 'lastName',
        subtitleField: 'email',
      },
    },
    {
      key: 'program',
      label: 'Programme',
      width: '15%',
      sortable: true,
    },
    {
      key: 'stage',
      label: 'Statut',
      width: '12%',
      render: 'statusBadge',
      renderConfig: {
        lead: { label: 'Lead', variant: 'info' },
        preregistered: { label: 'Pre-inscrit', variant: 'info' },
        tests_failed: { label: 'Tests echoues', variant: 'warning' },
        interview: { label: 'Entretien', variant: 'warning' },
        admitted: { label: 'Admis', variant: 'success' },
        rejected: { label: 'Refuse', variant: 'error' },
      },
    },
    {
      key: 'source',
      label: 'Source',
      width: '12%',
      sortable: true,
    },
    {
      key: 'appliedAt',
      label: 'Date',
      width: '10%',
      format: 'date',
      sortable: true,
    },
  ],

  // === FILTERS ===
  filters: [
    {
      id: 'program',
      label: 'Programme',
      field: 'program',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les programmes',
    },
    {
      id: 'source',
      label: 'Source',
      field: 'source',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Toutes les sources',
    },
    {
      id: 'stage',
      label: 'Statut',
      field: 'stage',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les statuts',
      labelMap: {
        lead: 'Lead',
        preregistered: 'Pre-inscrit',
        tests_failed: 'Tests echoues',
        interview: 'Entretien',
        admitted: 'Admis',
        rejected: 'Refuse',
      },
    },
    {
      id: 'gender',
      label: 'Genre',
      field: 'gender',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les genres',
    },
    {
      id: 'country',
      label: 'Pays',
      field: 'country',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les pays',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un candidat...',
    fields: ['firstName', 'lastName', 'email', 'phone'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'add', label: 'Ajouter', icon: 'Plus', variant: 'primary-solid', handler: 'addCandidate' },
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/admissions/candidates/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
      { id: 'sync', icon: 'RefreshCw', variant: 'secondary', handler: 'syncAirtable' },
      { id: 'analytics', icon: 'BarChart2', variant: 'ghost', handler: 'showAnalytics' },
      { id: 'settings', icon: 'Settings', variant: 'ghost', handler: 'showSettings' },
    ],
  },

  // === PAGE SIZE ===
  pageSize: 50,

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/candidates',
    fields: [
      { csvKey: 'Prenom', modelKey: 'firstName', label: 'Prenom', required: true },
      { csvKey: 'Nom', modelKey: 'lastName', label: 'Nom', required: true },
      { csvKey: 'Email', modelKey: 'email', label: 'Email', required: true },
      { csvKey: 'Telephone', modelKey: 'phone', label: 'Telephone' },
      { csvKey: 'Date Naissance', modelKey: 'birthDate', label: 'Date de naissance' },
      { csvKey: 'Lieu Naissance', modelKey: 'birthPlace', label: 'Lieu de naissance' },
      { csvKey: 'Genre', modelKey: 'gender', label: 'Genre' },
      { csvKey: 'Nationalite', modelKey: 'nationality', label: 'Nationalite' },
      { csvKey: 'Adresse', modelKey: 'address', label: 'Adresse' },
      { csvKey: 'Ville', modelKey: 'city', label: 'Ville' },
      { csvKey: 'Pays', modelKey: 'country', label: 'Pays' },
      { csvKey: 'Programme', modelKey: 'program', label: 'Programme' },
      { csvKey: 'Source', modelKey: 'source', label: 'Source' },
      { csvKey: 'Etape', modelKey: 'stage', label: 'Etape du pipeline' },
      { csvKey: 'Priorite', modelKey: 'priority', label: 'Priorite' },
      { csvKey: 'Ecole Precedente', modelKey: 'previousSchool', label: 'Ecole precedente' },
      { csvKey: 'Dernier Diplome', modelKey: 'lastDiploma', label: 'Dernier diplome' },
      { csvKey: 'Motivation', modelKey: 'motivation', label: 'Motivation' },
      { csvKey: 'Niveau Anglais', modelKey: 'englishLevel', label: 'Niveau anglais' },
      // Parent info
      { csvKey: 'Nom Parent', modelKey: 'parentName', label: 'Nom du parent' },
      { csvKey: 'Telephone Parent', modelKey: 'parentPhone', label: 'Telephone parent' },
      { csvKey: 'Email Parent', modelKey: 'parentEmail', label: 'Email parent' },
    ],
    // Fillout CSV column aliases — allows Fillout form exports to be imported directly
    aliases: FILLOUT_INSCRIPTION_MAP,
    transform: (mapped) => {
      const result = { ...mapped };
      // Normalize gender
      if (result.gender) {
        const g = result.gender.trim().toLowerCase();
        if (g === 'masculin' || g === 'homme' || g === 'male' || g === 'm') result.gender = 'M';
        else if (g === 'féminin' || g === 'feminin' || g === 'femme' || g === 'female' || g === 'f') result.gender = 'F';
      }
      // Normalize dates (DD/MM/YYYY → YYYY-MM-DD)
      if (result.birthDate) {
        const match = result.birthDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
        if (match) result.birthDate = `${match[3]}-${match[2]}-${match[1]}`;
      }
      // Lowercase email
      if (result.email) result.email = result.email.toLowerCase().trim();
      // Convert boolean strings
      if (result['higherEducation.hasStudies']) {
        const val = result['higherEducation.hasStudies'].toLowerCase();
        result['higherEducation.hasStudies'] = val === 'oui' || val === 'yes' || val === 'true';
      }
      // Process guardian combined names
      for (const prefix of ['financialGuardian', 'legalGuardian']) {
        const combinedKey = `${prefix}._combinedName`;
        if (result[combinedKey]) {
          const { firstName, lastName } = splitGuardianName(result[combinedKey]);
          result[`${prefix}.firstName`] = firstName;
          result[`${prefix}.lastName`] = lastName;
          delete result[combinedKey];
        }
      }
      // Unflatten dot-notation keys into nested objects
      const flat = {};
      const nested = {};
      for (const [key, value] of Object.entries(result)) {
        if (key.includes('.')) {
          flat[key] = value;
        } else {
          nested[key] = value;
        }
      }
      return { ...nested, ...unflattenObject(flat) };
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'firstName', label: 'Prenom' },
      { key: 'lastName', label: 'Nom' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Telephone' },
      { key: 'gender', label: 'Genre' },
      { key: 'birthDate', label: 'Date de naissance', format: 'date' },
      { key: 'nationality', label: 'Nationalite' },
      { key: 'city', label: 'Ville' },
      { key: 'country', label: 'Pays' },
      { key: 'program', label: 'Programme' },
      { key: 'stage', label: 'Etape' },
      { key: 'source', label: 'Source' },
      { key: 'priority', label: 'Priorite' },
      { key: 'previousSchool', label: 'Ecole precedente' },
      { key: 'lastDiploma', label: 'Dernier diplome' },
      { key: 'score', label: 'Score' },
      { key: 'parentName', label: 'Nom parent' },
      { key: 'parentPhone', label: 'Telephone parent' },
      { key: 'parentEmail', label: 'Email parent' },
    ],
    filename: 'candidats',
    sheetName: 'Candidats',
  },
};
