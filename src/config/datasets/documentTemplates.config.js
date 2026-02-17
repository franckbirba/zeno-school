/**
 * Document Templates Dataset Configuration
 * Gestion des templates DocuSeal
 */
export const documentTemplatesConfig = {
  // === IDENTITY ===
  id: 'documentTemplates',
  entityType: 'documentTemplate',
  label: 'Template',
  labelPlural: 'Templates de documents',
  icon: 'FileSignature',

  // === ROUTES ===
  basePath: '/documents',
  detailPath: '/documents/templates/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'crmStore',
    dataKey: 'templates',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
    { id: 'grid', label: 'Grille', component: 'GridView' },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'name',
      label: 'Nom du template',
      sortable: true,
      primary: true,
      width: '30%',
    },
    {
      key: 'category',
      label: 'Catégorie',
      width: '15%',
      render: 'statusBadge',
      renderConfig: {
        contract: { label: 'Contrat', variant: 'info' },
        convention: { label: 'Convention', variant: 'purple' },
        certificate: { label: 'Certificat', variant: 'success' },
        invoice: { label: 'Facture', variant: 'warning' },
        other: { label: 'Autre', variant: 'default' },
      },
    },
    {
      key: 'automation',
      label: 'Automatisation',
      width: '15%',
      align: 'center',
      render: 'custom',
      renderFn: (item) => item.automation?.enabled ? '✓ Activée' : '—',
    },
    {
      key: 'usageCount',
      label: 'Utilisations',
      width: '12%',
      align: 'center',
      render: 'custom',
      renderFn: (item) => item.usageCount || 0,
    },
    {
      key: 'isActive',
      label: 'Statut',
      width: '12%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        true: { label: 'Actif', variant: 'success' },
        false: { label: 'Inactif', variant: 'default' },
      },
    },
    {
      key: 'createdAt',
      label: 'Créé le',
      width: '15%',
      render: 'date',
      sortable: true,
      muted: true,
      responsive: 'md',
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'documentTemplateCard',
  },

  // === FILTERS ===
  filters: [
    {
      id: 'category',
      label: 'Catégorie',
      field: 'category',
      type: 'select',
      options: [
        { value: '', label: 'Toutes les catégories' },
        { value: 'contract', label: 'Contrat' },
        { value: 'convention', label: 'Convention' },
        { value: 'certificate', label: 'Certificat' },
        { value: 'invoice', label: 'Facture' },
        { value: 'other', label: 'Autre' },
      ],
    },
    {
      id: 'isActive',
      label: 'Statut',
      field: 'isActive',
      type: 'select',
      options: [
        { value: '', label: 'Tous les statuts' },
        { value: 'true', label: 'Actif' },
        { value: 'false', label: 'Inactif' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher par nom...',
    fields: ['name'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      {
        id: 'sync',
        label: 'Sync DocuSeal',
        icon: 'RefreshCw',
        variant: 'primary',
        handler: 'syncTemplates',
      },
    ],
    row: [
      {
        id: 'edit',
        label: 'Modifier',
        icon: 'Edit2',
        navigateTo: '/template-builder/:id',
      },
      {
        id: 'send',
        label: 'Envoyer',
        icon: 'Send',
        handler: 'sendTemplate',
      },
      {
        id: 'configure',
        label: 'Configuration',
        icon: 'Settings',
        handler: 'configureTemplate',
      },
    ],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total', icon: 'FileSignature', color: 'blue' },
    { key: 'active', label: 'Actifs', icon: 'CheckCircle', color: 'green' },
    { key: 'automated', label: 'Automatisés', icon: 'Zap', color: 'purple' },
  ],
};
