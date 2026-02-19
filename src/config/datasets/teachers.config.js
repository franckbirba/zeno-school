/**
 * Teachers Dataset Configuration
 */
export const teachersConfig = {
  // === IDENTITY ===
  id: 'teachers',
  entityType: 'teacher',
  label: 'Enseignant',
  labelPlural: 'Enseignants / RH',
  icon: 'UserCog',

  // === ROUTES ===
  basePath: '/teachers',
  detailPath: '/teachers/:id',
  createPath: '/teachers/new',
  editPath: '/teachers/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'teachers',
    fetchAction: 'fetchTeachers',
    createAction: 'addTeacher',
    updateAction: 'updateTeacher',
    deleteAction: 'deleteTeacher',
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
      label: 'Enseignant',
      width: '25%',
      sortable: true,
      sortKey: 'lastName',
      truncate: false,
      render: 'avatarText',
      renderConfig: {
        firstNameField: 'firstName',
        lastNameField: 'lastName',
        subtitleField: 'email',
      },
    },
    {
      key: 'specialties',
      label: 'Spécialités',
      width: '20%',
      render: 'tagsList',
      renderConfig: {
        maxTags: 2,
        variant: 'info',
      },
    },
    {
      key: 'contractType',
      label: 'Contrat',
      width: '9%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        vacation: { label: 'Vacation', variant: 'info' },
        cdi: { label: 'CDI', variant: 'purple' },
        cdd: { label: 'CDD', variant: 'info' },
        freelance: { label: 'Freelance', variant: 'purple' },
      },
      responsive: 'md',
    },
    {
      key: 'averageRating',
      label: 'Note',
      width: '7%',
      align: 'center',
      render: 'rating',
      format: 'decimal:1',
      responsive: 'lg',
    },
    {
      key: 'totalHoursCompleted',
      label: 'Heures',
      width: '7%',
      align: 'center',
      render: 'hours',
      responsive: 'lg',
    },
    {
      key: 'hourlyRate',
      label: 'Taux/h',
      width: '9%',
      align: 'center',
      format: 'currency:FCFA',
      responsive: 'xl',
    },
    {
      key: 'availability',
      label: 'Disponibilité',
      width: '11%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        available: { label: 'Disponible', variant: 'success' },
        busy: { label: 'Occupé', variant: 'warning' },
        unavailable: { label: 'Indisponible', variant: 'error' },
      },
      responsive: 'xl',
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'teacherCard',
  },

  // === FILTERS ===
  filters: [
    {
      id: 'contractType',
      label: 'Contrat',
      field: 'contractType',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les contrats',
      labelMap: {
        vacation: 'Vacation',
        cdi: 'CDI',
        cdd: 'CDD',
        freelance: 'Freelance',
      },
    },
    {
      id: 'availability',
      label: 'Disponibilité',
      field: 'availability',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Toutes disponibilités',
      labelMap: {
        available: 'Disponible',
        busy: 'Occupé',
        unavailable: 'Indisponible',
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
    {
      id: 'averageRating',
      label: 'Note moyenne',
      field: 'averageRating',
      filterType: 'range',
    },
    {
      id: 'hourlyRate',
      label: 'Taux horaire',
      field: 'hourlyRate',
      filterType: 'range',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher par nom, email, spécialité...',
    fields: ['firstName', 'lastName', 'email', 'specialties'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/teachers/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
      { id: 'add', label: 'Ajouter', icon: 'Plus', variant: 'primary', navigateTo: '/teachers/new' },
    ],
    row: [
      { id: 'edit', icon: 'Edit2', label: 'Modifier', navigateTo: '/teachers/:id/edit' },
    ],
  },

  // === DETAIL PAGE CONFIG ===
  detail: {
    tabs: [
      { id: 'info', label: 'Informations', icon: 'Users' },
      { id: 'specialties', label: 'Spécialités', icon: 'BookOpen' },
      { id: 'interventions', label: 'Interventions', icon: 'Calendar' },
      { id: 'payments', label: 'Rémunération', icon: 'DollarSign' },
      { id: 'evaluations', label: 'Évaluations', icon: 'Star' },
      { id: 'documents', label: 'Documents', icon: 'FileText' },
    ],
    stats: [
      { key: 'averageRating', label: 'Note moyenne', format: 'decimal:2', color: 'amber' },
      { key: 'totalHoursPlanned', label: 'Heures planifiées', color: 'blue' },
      { key: 'totalHoursCompleted', label: 'Heures réalisées', color: 'green' },
    ],
    header: {
      titleField: 'firstName',
      subtitleField: 'email',
    },
  },

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/teachers',
    fields: [
      { csvKey: 'Prenom', modelKey: 'firstName', label: 'Prenom', required: true, example: 'Adama' },
      { csvKey: 'Nom', modelKey: 'lastName', label: 'Nom', required: true, example: 'Traore' },
      { csvKey: 'Email', modelKey: 'email', label: 'Email', required: true, example: 'adama.traore@epitech.bj' },
      { csvKey: 'Telephone', modelKey: 'phone', label: 'Telephone', example: '+229 96 00 00 00' },
      { csvKey: 'Contrat', modelKey: 'contractType', label: 'Contrat : vacation, cdi, cdd, freelance', example: 'vacation' },
      { csvKey: 'Disponibilite', modelKey: 'availability', label: 'Disponibilite : available, busy, unavailable', example: 'available' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut : active, inactive', example: 'active' },
      { csvKey: 'Taux Horaire', modelKey: 'hourlyRate', label: 'Taux horaire', example: '15000' },
      { csvKey: 'Specialites', modelKey: 'specialties', label: 'Specialites', fieldType: 'chips', example: 'Python, DevOps' },
      { csvKey: 'Notes', modelKey: 'notes', label: 'Notes', example: '' },
    ],
    transform: (mapped) => {
      const result = { ...mapped };
      if (typeof result.specialties === 'string' && result.specialties) {
        result.specialties = result.specialties.split(',').map(s => s.trim()).filter(Boolean);
      }
      if (result.hourlyRate) result.hourlyRate = Number(result.hourlyRate) || 0;
      return result;
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'firstName', label: 'Prenom' },
      { key: 'lastName', label: 'Nom' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Telephone' },
      { key: 'contractType', label: 'Contrat' },
      { key: 'availability', label: 'Disponibilite' },
      { key: 'status', label: 'Statut' },
      { key: 'hourlyRate', label: 'Taux horaire' },
      { key: 'totalHoursPlanned', label: 'Heures planifiees' },
      { key: 'totalHoursCompleted', label: 'Heures realisees' },
      { key: 'averageRating', label: 'Note moyenne' },
    ],
    filename: 'enseignants',
    sheetName: 'Enseignants',
  },
};
