/**
 * Internships Dataset Configuration
 * Career center - internship/convention tripartite tracking
 */

const STATUS_COLORS = {
  draft: 'gray',
  submitted: 'blue',
  school_review: 'violet',
  approved: 'cyan',
  convention_sent: 'amber',
  student_signed: 'amber',
  company_signed: 'amber',
  director_signed: 'emerald',
  active: 'green',
  completed: 'teal',
  evaluation_pending: 'orange',
  evaluated: 'emerald',
  cancelled: 'red',
  rejected: 'red',
};

const STATUS_LABELS = {
  draft: 'Brouillon',
  submitted: 'Soumis',
  school_review: 'Examen école',
  approved: 'Approuvé',
  convention_sent: 'Convention envoyée',
  student_signed: 'Signé étudiant',
  company_signed: 'Signé entreprise',
  director_signed: 'Signé directeur',
  active: 'En cours',
  completed: 'Terminé',
  evaluation_pending: 'Évaluation en attente',
  evaluated: 'Évalué',
  cancelled: 'Annulé',
  rejected: 'Refusé',
};

const ALERT_COLORS = { none: 'gray', green: 'green', orange: 'orange', red: 'red' };

export const internshipsConfig = {
  // === IDENTITY ===
  id: 'internships',
  entityType: 'internship',
  label: 'Stage',
  labelPlural: 'Stages & Conventions',
  icon: 'Briefcase',

  // === ROUTES ===
  basePath: '/internships',
  detailPath: '/internships/:id',
  createPath: '/internships/new',
  editPath: '/internships/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'internships',
    fetchAction: 'fetchInternships',
    createAction: 'addInternship',
    updateAction: 'updateInternship',
    deleteAction: 'deleteInternship',
  },

  // === STATS ===
  stats: [
    {
      id: 'total',
      label: 'Total stages',
      icon: 'Briefcase',
      color: 'blue',
      compute: (data) => data.length,
    },
    {
      id: 'convention_signed',
      label: 'Conventions signées',
      icon: 'FileCheck',
      color: 'green',
      compute: (data) => data.filter(d => ['director_signed', 'active', 'completed', 'evaluation_pending', 'evaluated'].includes(d.status)).length,
    },
    {
      id: 'pending_convention',
      label: 'En attente signature',
      icon: 'Clock',
      color: 'amber',
      compute: (data) => data.filter(d => ['convention_sent', 'student_signed', 'company_signed'].includes(d.status)).length,
    },
    {
      id: 'alerts',
      label: 'Alertes',
      icon: 'AlertTriangle',
      color: 'red',
      compute: (data) => data.filter(d => d.alertLevel === 'orange' || d.alertLevel === 'red').length,
    },
  ],

  // === VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
    { id: 'kanban', label: 'Kanban', component: 'KanbanView' },
  ],

  // === KANBAN CONFIG ===
  kanban: {
    groupField: 'status',
    stages: Object.entries(STATUS_LABELS).map(([id, label]) => ({
      id,
      label,
      color: STATUS_COLORS[id] || 'gray',
    })),
    draggable: true,
    perColumnLimit: 20,
    cardConfig: {
      titleFields: ['title'],
      subtitleField: 'company.name',
      metaFields: [
        {
          field: 'yearLevel',
          icon: 'GraduationCap',
          labelMap: { 1: 'An 1', 2: 'An 2', 3: 'An 3' },
        },
        {
          field: 'alertLevel',
          icon: 'AlertTriangle',
          labelMap: { none: '', green: 'OK', orange: 'J-45/60', red: 'URGENT' },
        },
      ],
      dateField: 'startDate',
      fallbackDateField: 'createdAt',
    },
  },

  // === COLUMNS ===
  columns: [
    {
      key: 'studentId',
      label: 'Étudiant',
      type: 'entity',
      entityType: 'student',
      render: (val) => val ? `${val.firstName} ${val.lastName}` : '—',
      sortable: true,
    },
    {
      key: 'company.name',
      label: 'Entreprise',
      type: 'text',
      sortable: true,
    },
    {
      key: 'title',
      label: 'Poste',
      type: 'text',
      sortable: true,
    },
    {
      key: 'status',
      label: 'Statut',
      type: 'badge',
      colors: STATUS_COLORS,
      labels: STATUS_LABELS,
      sortable: true,
    },
    {
      key: 'yearLevel',
      label: 'Année',
      type: 'text',
      render: (val) => val ? `An ${val}` : '—',
      sortable: true,
    },
    {
      key: 'startDate',
      label: 'Début',
      type: 'date',
      sortable: true,
    },
    {
      key: 'endDate',
      label: 'Fin',
      type: 'date',
      sortable: true,
    },
    {
      key: 'alertLevel',
      label: 'Alerte',
      type: 'badge',
      colors: ALERT_COLORS,
      labels: { none: '—', green: 'OK', orange: 'J-45/60', red: 'URGENT' },
    },
  ],

  // === FILTERS ===
  filters: [
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      options: [
        { value: '', label: 'Tous les statuts' },
        ...Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label })),
      ],
    },
    {
      id: 'yearLevel',
      label: 'Année',
      field: 'yearLevel',
      type: 'select',
      options: [
        { value: '', label: 'Toutes les années' },
        { value: '1', label: 'Année 1' },
        { value: '2', label: 'Année 2' },
        { value: '3', label: 'Année 3' },
      ],
    },
    {
      id: 'alertLevel',
      label: 'Alerte',
      field: 'alertLevel',
      type: 'select',
      options: [
        { value: '', label: 'Toutes les alertes' },
        { value: 'orange', label: 'Orange' },
        { value: 'red', label: 'Rouge' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un stage...',
    fields: ['title', 'company.name'],
  },

  // === HEADER ===
  headerActions: [
    {
      label: 'Nouveau stage',
      icon: 'Plus',
      variant: 'primary',
      action: 'navigate',
      path: '/internships/new',
    },
  ],
};
