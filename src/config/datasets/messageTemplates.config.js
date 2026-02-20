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
  detailPath: '/templates/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'messageTemplates',
    fetchAction: 'fetchMessageTemplates',
    createAction: 'addMessageTemplate',
    updateAction: 'updateMessageTemplate',
    deleteAction: 'deleteMessageTemplate',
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
      primary: true,
      width: '25%',
    },
    {
      key: 'type',
      label: 'Type',
      width: '12%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        email: { label: 'Email', variant: 'info' },
        sms: { label: 'SMS', variant: 'warning' },
        whatsapp: { label: 'WhatsApp', variant: 'success' },
        letter: { label: 'Lettre', variant: 'default' },
      },
    },
    {
      key: 'categories',
      label: 'Catégories',
      width: '30%',
      render: 'badges',
      renderConfig: {
        variant: 'default',
        emptyText: '-',
      },
    },
    {
      key: 'subject',
      label: 'Objet',
      width: '25%',
      truncate: true,
      render: 'custom',
      renderFn: (item) => item.subject || '-',
      responsive: 'lg',
    },
    {
      key: 'updatedAt',
      label: 'Modifié le',
      width: '15%',
      render: 'date',
      sortable: true,
      muted: true,
      responsive: 'md',
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'messageTemplateCard',
  },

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
      ],
    },
    {
      id: 'categories',
      label: 'Catégorie',
      field: 'categories',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Toutes les catégories',
      filterType: 'arrayIncludes',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher par nom, contenu ou objet...',
    fields: ['name', 'subject', 'body', 'message'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/templates/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
      {
        id: 'create',
        label: 'Nouveau template',
        icon: 'Plus',
        variant: 'primary',
        navigateTo: '/templates/new',
      },
    ],
    row: [
      {
        id: 'edit',
        label: 'Modifier',
        icon: 'Edit2',
        navigateTo: '/templates/:id/edit',
      },
      {
        id: 'duplicate',
        label: 'Dupliquer',
        icon: 'Copy',
        handler: 'duplicate',
      },
      {
        id: 'delete',
        label: 'Supprimer',
        icon: 'Trash2',
        confirm: true,
      },
    ],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total', icon: 'FileText', color: 'primary' },
    { key: 'email', label: 'Emails', icon: 'Mail', color: 'blue' },
    { key: 'sms', label: 'SMS', icon: 'MessageSquare', color: 'orange' },
    { key: 'whatsapp', label: 'WhatsApp', icon: 'MessageCircle', color: 'green' },
  ],

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/message-templates',
    fields: [
      { csvKey: 'Nom', modelKey: 'name', label: 'Nom du template', required: true, example: 'Confirmation inscription' },
      { csvKey: 'Type', modelKey: 'type', label: 'Type : email, sms, whatsapp, letter', required: true, example: 'email' },
      { csvKey: 'Objet', modelKey: 'subject', label: 'Objet (email uniquement)', example: 'Bienvenue chez Epitech' },
      { csvKey: 'Contenu', modelKey: 'body', label: 'Contenu du message', required: true, example: 'Bonjour {{prenom}}, ...' },
      { csvKey: 'Categories', modelKey: 'categories', label: 'Categories (separees par |)', example: 'admission|bienvenue' },
    ],
    transform: (mapped) => {
      const result = { ...mapped };
      if (result.categories && typeof result.categories === 'string') {
        result.categories = result.categories.split('|').map(c => c.trim()).filter(Boolean);
      }
      return result;
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'name', label: 'Nom' },
      { key: 'type', label: 'Type' },
      { key: 'subject', label: 'Objet' },
      { key: 'categories', label: 'Categories' },
      { key: 'updatedAt', label: 'Modifie le' },
    ],
  },
};
