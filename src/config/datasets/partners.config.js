/**
 * Partners Dataset Configuration
 * Admin management of partner organizations
 */

export const partnersConfig = {
  // === IDENTITY ===
  id: 'partners',
  entityType: 'partner',
  label: 'Partenaire',
  labelPlural: 'Partenaires',
  icon: 'Building2',

  // === ROUTES ===
  basePath: '/partners',
  detailPath: '/partners/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'partners',
    fetchAction: 'fetchPartners',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView' },
    { id: 'grid', label: 'Grille', component: 'GridView', default: true },
  ],

  // === GRID CARD ===
  gridCard: {
    titleField: 'companyName',
    subtitleField: 'contactName',
    badgeField: 'partnershipType',
  },

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'companyName',
      label: 'Entreprise',
      sortable: true,
      primary: true,
      width: '20%',
    },
    {
      key: 'contactName',
      label: 'Contact',
      width: '15%',
      muted: true,
    },
    {
      key: 'contactEmail',
      label: 'Email',
      width: '18%',
      muted: true,
    },
    {
      key: 'partnershipType',
      label: 'Type',
      width: '12%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        enterprise: { label: 'Entreprise', variant: 'primary' },
        association: { label: 'Association', variant: 'info' },
        academic: { label: 'Academique', variant: 'purple' },
        government: { label: 'Gouvernement', variant: 'warning' },
        media: { label: 'Media', variant: 'default' },
        other: { label: 'Autre', variant: 'default' },
      },
    },
    {
      key: 'status',
      label: 'Statut',
      width: '10%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        prospect: { label: 'Prospect', variant: 'warning' },
        active: { label: 'Actif', variant: 'success' },
        inactive: { label: 'Inactif', variant: 'default' },
        churned: { label: 'Perdu', variant: 'error' },
      },
    },
    {
      key: 'createdAt',
      label: 'Date creation',
      width: '12%',
      muted: true,
      render: 'date',
    },
  ],

  // === FILTERS ===
  filters: [
    {
      id: 'partnershipType',
      label: 'Type de partenariat',
      field: 'partnershipType',
      type: 'select',
      options: [
        { value: '', label: 'Tous les types' },
        { value: 'enterprise', label: 'Entreprise' },
        { value: 'association', label: 'Association' },
        { value: 'academic', label: 'Academique' },
        { value: 'government', label: 'Gouvernement' },
        { value: 'media', label: 'Media' },
        { value: 'other', label: 'Autre' },
      ],
    },
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      options: [
        { value: '', label: 'Tous les statuts' },
        { value: 'prospect', label: 'Prospect' },
        { value: 'active', label: 'Actif' },
        { value: 'inactive', label: 'Inactif' },
        { value: 'churned', label: 'Perdu' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un partenaire...',
    fields: ['companyName', 'contactName', 'contactEmail'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      {
        id: 'export',
        label: 'Exporter',
        icon: 'Download',
        variant: 'secondary',
        handler: 'exportToExcel',
      },
      {
        id: 'import',
        label: 'Importer',
        icon: 'Upload',
        variant: 'secondary',
        navigateTo: '/partners/import',
      },
      {
        id: 'add',
        label: 'Ajouter un Partenaire',
        icon: 'Plus',
        variant: 'primary',
        navigateTo: '/partners/new',
      },
    ],
    row: [],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total Partenaires', icon: 'Building2', color: 'amber' },
    {
      key: 'custom',
      label: 'Actifs',
      icon: 'CheckCircle',
      color: 'green',
      compute: (data) => data.filter((p) => p.status === 'active').length,
    },
    {
      key: 'custom',
      label: 'Prospects',
      icon: 'UserPlus',
      color: 'orange',
      compute: (data) => data.filter((p) => p.status === 'prospect').length,
    },
    {
      key: 'custom',
      label: 'Entreprises',
      icon: 'Briefcase',
      color: 'blue',
      compute: (data) => data.filter((p) => p.partnershipType === 'enterprise').length,
    },
  ],

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'companyName', label: 'Entreprise' },
      { key: 'industry', label: 'Secteur' },
      { key: 'website', label: 'Site web' },
      { key: 'contactName', label: 'Contact' },
      { key: 'contactEmail', label: 'Email' },
      { key: 'contactPhone', label: 'Telephone' },
      { key: 'contactRole', label: 'Fonction' },
      { key: 'partnershipType', label: 'Type de partenariat' },
      { key: 'status', label: 'Statut' },
      { key: 'createdAt', label: 'Date creation', format: 'date' },
    ],
    filename: 'partenaires',
    sheetName: 'Partenaires',
  },

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/partners',
    fields: [
      { csvKey: 'Entreprise', modelKey: 'companyName', label: 'Nom de l\'entreprise', required: true, example: 'Google Cote d\'Ivoire' },
      { csvKey: 'Contact', modelKey: 'contactName', label: 'Nom du contact', required: true, example: 'Kouame Jean-Marc' },
      { csvKey: 'Email', modelKey: 'contactEmail', label: 'Email du contact', required: true, example: 'jean-marc@google.ci' },
      { csvKey: 'Telephone', modelKey: 'phone', label: 'Telephone', required: false, example: '+225 07 08 09 10 11' },
      { csvKey: 'Site web', modelKey: 'website', label: 'Site web', required: false, example: 'https://google.ci' },
      { csvKey: 'Secteur', modelKey: 'sector', label: 'Secteur d\'activite', required: false, example: 'Technologie' },
      { csvKey: 'Adresse', modelKey: 'address', label: 'Adresse', required: false, example: 'Plateau, Rue du Commerce' },
      { csvKey: 'Ville', modelKey: 'city', label: 'Ville', required: false, example: 'Abidjan' },
      { csvKey: 'Pays', modelKey: 'country', label: 'Pays', required: false, example: 'Cote d\'Ivoire' },
      { csvKey: 'Notes', modelKey: 'notes', label: 'Notes', required: false, example: 'Partenaire strategique depuis 2024' },
    ],
  },
};
