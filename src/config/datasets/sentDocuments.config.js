/**
 * Sent Documents Dataset Configuration
 * Historique des documents envoyés
 */
export const sentDocumentsConfig = {
  // === IDENTITY ===
  id: 'sentDocuments',
  entityType: 'sentDocument',
  label: 'Document',
  labelPlural: 'Documents envoyés',
  icon: 'Send',

  // === ROUTES ===
  basePath: '/documents',
  detailPath: '/documents/sent/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'crmStore',
    dataKey: 'documents',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'templateName',
      label: 'Template',
      sortable: true,
      primary: true,
      width: '25%',
    },
    {
      key: 'contactName',
      label: 'Destinataire',
      width: '20%',
    },
    {
      key: 'status',
      label: 'Statut',
      width: '12%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        pending: { label: 'En attente', variant: 'warning' },
        sent: { label: 'Envoyé', variant: 'info' },
        viewed: { label: 'Vu', variant: 'purple' },
        signed: { label: 'Signé', variant: 'success' },
        completed: { label: 'Complété', variant: 'success' },
        expired: { label: 'Expiré', variant: 'error' },
      },
    },
    {
      key: 'sentAt',
      label: 'Envoyé le',
      width: '15%',
      render: 'datetime',
      sortable: true,
    },
    {
      key: 'signedAt',
      label: 'Signé le',
      width: '15%',
      render: 'datetime',
      sortable: true,
      responsive: 'lg',
    },
    {
      key: 'expiresAt',
      label: 'Expire le',
      width: '13%',
      render: 'date',
      muted: true,
      responsive: 'md',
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
        { value: 'sent', label: 'Envoyé' },
        { value: 'viewed', label: 'Vu' },
        { value: 'signed', label: 'Signé' },
        { value: 'completed', label: 'Complété' },
        { value: 'expired', label: 'Expiré' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher par destinataire ou template...',
    fields: ['templateName', 'contactName', 'contactEmail'],
  },

  // === ACTIONS ===
  actions: {
    row: [
      {
        id: 'view',
        label: 'Voir',
        icon: 'Eye',
        handler: 'viewDocument',
      },
      {
        id: 'download',
        label: 'Télécharger',
        icon: 'Download',
        handler: 'downloadDocument',
      },
      {
        id: 'resend',
        label: 'Renvoyer',
        icon: 'Send',
        handler: 'resendDocument',
      },
    ],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total envoyés', icon: 'Send', color: 'blue' },
    { key: 'pending', label: 'En attente', icon: 'Clock', color: 'amber' },
    { key: 'signed', label: 'Signés', icon: 'CheckCircle', color: 'green' },
  ],
};
