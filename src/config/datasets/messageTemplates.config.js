/**
 * Message Templates Dataset Configuration
 * Gestion des modeles de messages
 */
export const messageTemplatesConfig = {
  // === IDENTITY ===
  id: 'messageTemplates',
  entityType: 'messageTemplate',
  label: 'Template',
  labelPlural: 'Templates de messages',
  icon: 'FileText',

  // === ROUTES ===
  basePath: '/templates',
  detailPath: '/templates/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'messageTemplates',
    fetchAction: 'fetchMessageTemplates',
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
      label: 'Nom',
      sortable: true,
    },
    {
      key: 'type',
      label: 'Type',
      render: 'statusBadge',
      renderConfig: {
        email: { label: 'Email', variant: 'info' },
        sms: { label: 'SMS', variant: 'warning' },
        whatsapp: { label: 'WhatsApp', variant: 'success' },
        letter: { label: 'Lettre', variant: 'default' },
      },
    },
    {
      key: 'category',
      label: 'Categorie',
      render: 'badge',
    },
    {
      key: 'subject',
      label: 'Objet',
      muted: true,
    },
    {
      key: 'usageCount',
      label: 'Utilisations',
      align: 'center',
      render: 'count',
    },
    {
      key: 'updatedAt',
      label: 'Modifie le',
      render: 'date',
      muted: true,
    },
  ],

  // === FILTERS ===
  filters: [
    {
      id: 'type',
      label: 'Type',
      field: 'type',
      type: 'select',
      options: [
        { value: '', label: 'Tous les types' },
        { value: 'email', label: 'Email' },
        { value: 'sms', label: 'SMS' },
        { value: 'whatsapp', label: 'WhatsApp' },
        { value: 'letter', label: 'Lettre' },
      ],
    },
    {
      id: 'category',
      label: 'Categorie',
      field: 'category',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Toutes les categories',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un template...',
    fields: ['name', 'subject', 'category'],
  },

  // === ACTIONS ===
  actions: {
    header: [],
    row: [],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total', icon: 'FileText', color: 'primary' },
    { key: 'email', label: 'Emails', icon: 'Mail', color: 'blue' },
    { key: 'sms', label: 'SMS', icon: 'MessageSquare', color: 'orange' },
    { key: 'whatsapp', label: 'WhatsApp', icon: 'MessageCircle', color: 'green' },
  ],
};
