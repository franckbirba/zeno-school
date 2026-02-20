/**
 * Document Validations Dataset Configuration
 * Validation des documents administratifs (candidats & etudiants)
 */
export const documentValidationsConfig = {
  // === IDENTITY ===
  id: 'documentValidations',
  entityType: 'pendingDocument',
  label: 'Document',
  labelPlural: 'Validation des documents',
  icon: 'FileCheck',

  // === ROUTES ===
  basePath: '/document-validation',
  detailPath: '/document-validation/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'pendingDocuments',
    fetchAction: 'fetchPendingDocuments',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
    { id: 'grid', label: 'Grille', component: 'GridView' },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'documentValidationCard',
  },

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'entityName',
      label: 'Personne',
      sortable: true,
      primary: true,
      width: '20%',
    },
    {
      key: 'docTypeName',
      label: 'Type de document',
      width: '18%',
    },
    {
      key: 'entityType',
      label: 'Profil',
      width: '12%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        candidate: { label: 'Candidat', variant: 'warning' },
        student: { label: 'Etudiant', variant: 'info' },
      },
    },
    {
      key: 'status',
      label: 'Statut',
      width: '12%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        pending: { label: 'En attente', variant: 'warning' },
        approved: { label: 'Approuve', variant: 'success' },
        rejected: { label: 'Rejete', variant: 'error' },
      },
    },
    {
      key: 'entityEmail',
      label: 'Email',
      width: '20%',
      muted: true,
      responsive: 'lg',
    },
    {
      key: 'uploadedAt',
      label: 'Date',
      width: '12%',
      render: 'date',
      sortable: true,
      muted: true,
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
        { value: 'pending', label: 'En attente' },
        { value: 'approved', label: 'Approuves' },
        { value: 'rejected', label: 'Rejetes' },
      ],
    },
    {
      id: 'entityType',
      label: 'Profil',
      field: 'entityType',
      type: 'select',
      options: [
        { value: '', label: 'Tous' },
        { value: 'candidate', label: 'Candidats' },
        { value: 'student', label: 'Etudiants' },
      ],
    },
    {
      id: 'docType',
      label: 'Type doc',
      field: 'docType',
      type: 'select',
      options: [
        { value: '', label: 'Tous les types' },
        { value: 'id_card', label: 'Carte d\'identite' },
        { value: 'birth_certificate', label: 'Acte de naissance' },
        { value: 'diploma', label: 'Diplome' },
        { value: 'transcript', label: 'Releve de notes' },
        { value: 'photo', label: 'Photo d\'identite' },
        { value: 'motivation_letter', label: 'Lettre de motivation' },
        { value: 'cv', label: 'CV' },
        { value: 'medical', label: 'Certificat medical' },
        { value: 'other', label: 'Autre' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher par nom, email, matricule...',
    fields: ['entityName', 'entityEmail', 'entityMatricule', 'docTypeName'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
    ],
    row: [
      {
        id: 'viewDoc',
        label: 'Voir le document',
        icon: 'Eye',
      },
      {
        id: 'approve',
        label: 'Approuver',
        icon: 'CheckCircle',
        variant: 'primary',
        condition: (item) => item.status === 'pending',
      },
      {
        id: 'reject',
        label: 'Rejeter',
        icon: 'XCircle',
        variant: 'danger',
        condition: (item) => item.status === 'pending',
      },
    ],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total', icon: 'FileText', color: 'gray' },
    {
      key: 'custom',
      label: 'En attente',
      icon: 'Clock',
      color: 'orange',
      compute: (data) => data.filter((d) => d.status === 'pending').length,
    },
    {
      key: 'custom',
      label: 'Approuves',
      icon: 'CheckCircle',
      color: 'green',
      compute: (data) => data.filter((d) => d.status === 'approved').length,
    },
    {
      key: 'custom',
      label: 'Rejetes',
      icon: 'XCircle',
      color: 'red',
      compute: (data) => data.filter((d) => d.status === 'rejected').length,
    },
  ],

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'entityName', label: 'Personne' },
      { key: 'entityEmail', label: 'Email' },
      { key: 'entityType', label: 'Profil' },
      { key: 'docTypeName', label: 'Type de document' },
      { key: 'status', label: 'Statut' },
      { key: 'uploadedAt', label: 'Date' },
      { key: 'rejectionReason', label: 'Raison du rejet' },
    ],
  },
};
