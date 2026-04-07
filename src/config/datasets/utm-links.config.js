export const utmLinksConfig = {
  id: 'utm-links',
  entityType: 'utmLink',
  label: 'Lien UTM',
  labelPlural: 'Liens UTM',
  icon: 'Link2',

  basePath: '/marketing/utm-links',
  detailPath: '/marketing/utm-links/:id',

  dataSource: {
    store: 'apiStore',
    dataKey: 'utmLinks',
    fetchAction: 'fetchUTMLinks',
    deleteAction: 'deleteUTMLink',
  },

  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  columns: [
    {
      key: 'label',
      label: 'Label',
      width: '20%',
      sortable: true,
      render: 'entityLink',
      renderConfig: { entityType: 'utmLink', labelField: 'label', fallbackLabel: (row) => `${row.utm_source} / ${row.utm_campaign}` },
    },
    {
      key: 'utm_source',
      label: 'Source',
      width: '10%',
      sortable: true,
      render: 'badge',
      renderConfig: { variant: 'info' },
    },
    {
      key: 'utm_medium',
      label: 'Medium',
      width: '10%',
      sortable: true,
      render: 'badge',
      renderConfig: { variant: 'primary' },
    },
    {
      key: 'utm_campaign',
      label: 'Campaign',
      width: '18%',
      sortable: true,
      render: 'code',
    },
    {
      key: 'stats.candidates',
      label: 'Candidats',
      width: '10%',
      sortable: true,
      render: 'badge',
      renderConfig: { variant: 'success' },
      defaultValue: 0,
    },
    {
      key: 'stats.enrolled',
      label: 'Inscrits',
      width: '10%',
      render: 'badge',
      renderConfig: { variant: 'warning' },
      defaultValue: 0,
    },
    {
      key: 'createdAt',
      label: 'Cree le',
      width: '12%',
      sortable: true,
      format: 'date',
    },
    {
      key: 'isActive',
      label: 'Actif',
      width: '8%',
      render: 'statusBadge',
      renderConfig: {
        true: { label: 'Actif', variant: 'success' },
        false: { label: 'Inactif', variant: 'secondary' },
      },
    },
  ],

  filters: [
    {
      id: 'utm_source',
      label: 'Source',
      field: 'utm_source',
      type: 'select',
      options: [
        { value: 'google', label: 'Google' },
        { value: 'linkedin', label: 'LinkedIn' },
        { value: 'instagram', label: 'Instagram' },
        { value: 'facebook', label: 'Facebook' },
        { value: 'email', label: 'Email' },
        { value: 'qrcode', label: 'QR Code' },
        { value: 'referral', label: 'Referral' },
        { value: 'salon', label: 'Salon' },
        { value: 'newsletter', label: 'Newsletter' },
        { value: 'tiktok', label: 'TikTok' },
      ],
      allLabel: 'Toutes les sources',
    },
    {
      id: 'utm_medium',
      label: 'Medium',
      field: 'utm_medium',
      type: 'select',
      options: [
        { value: 'cpc', label: 'CPC' },
        { value: 'paid_social', label: 'Paid Social' },
        { value: 'organic', label: 'Organic' },
        { value: 'email', label: 'Email' },
        { value: 'event', label: 'Event' },
        { value: 'qr', label: 'QR' },
        { value: 'referral', label: 'Referral' },
        { value: 'sms', label: 'SMS' },
        { value: 'display', label: 'Display' },
        { value: 'video', label: 'Video' },
      ],
      allLabel: 'Tous les mediums',
    },
    {
      id: 'isActive',
      label: 'Statut',
      field: 'isActive',
      type: 'select',
      options: [
        { value: 'true', label: 'Actif' },
        { value: 'false', label: 'Inactif' },
      ],
      allLabel: 'Tous',
    },
  ],

  search: {
    placeholder: 'Rechercher un lien UTM...',
    fields: ['label', 'utm_source', 'utm_campaign', 'url'],
  },

  actions: {
    header: [
      { id: 'add', label: 'Nouveau lien', icon: 'Plus', variant: 'primary-solid', navigateTo: '/marketing/utm-links/new' },
      { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/marketing/utm-links/import' },
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
    ],
  },

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/utm-links',
    fields: [
      { csvKey: 'Label', modelKey: 'label', label: 'Label', example: 'QR Code JPO Mars 2026' },
      { csvKey: 'URL', modelKey: 'url', label: 'URL complete', required: true, example: 'https://epitech.africa?utm_source=qrcode&utm_medium=qr&utm_campaign=jpo_mars_2026' },
      { csvKey: 'URL de base', modelKey: 'baseUrl', label: 'URL de base', required: true, example: 'https://epitech.africa' },
      { csvKey: 'Source', modelKey: 'utm_source', label: 'utm_source', required: true, example: 'qrcode' },
      { csvKey: 'Medium', modelKey: 'utm_medium', label: 'utm_medium', required: true, example: 'qr' },
      { csvKey: 'Campaign', modelKey: 'utm_campaign', label: 'utm_campaign', required: true, example: 'jpo_mars_2026' },
      { csvKey: 'Content', modelKey: 'utm_content', label: 'utm_content', example: 'affiche_accueil' },
      { csvKey: 'Term', modelKey: 'utm_term', label: 'utm_term', example: 'epitech afrique' },
      { csvKey: 'Code Parrainage', modelKey: 'referralCode', label: 'Code parrainage', example: 'FRBI26A4XQ' },
      { csvKey: 'Tags', modelKey: 'tags', label: 'Tags (separes par virgule)', example: 'jpo,qrcode' },
    ],
    transform: (mapped) => {
      const result = { ...mapped };
      // Lowercase UTM params
      if (result.utm_source) result.utm_source = result.utm_source.toLowerCase().trim();
      if (result.utm_medium) result.utm_medium = result.utm_medium.toLowerCase().trim();
      if (result.utm_campaign) result.utm_campaign = result.utm_campaign.toLowerCase().trim().replace(/\s+/g, '_');
      if (result.utm_content) result.utm_content = result.utm_content.toLowerCase().trim().replace(/\s+/g, '_');
      if (result.utm_term) result.utm_term = result.utm_term.toLowerCase().trim();
      // Parse tags from comma-separated string
      if (result.tags && typeof result.tags === 'string') {
        result.tags = result.tags.split(',').map(t => t.trim()).filter(Boolean);
      }
      // Auto-generate URL if not provided but UTM params are
      if (!result.url && result.baseUrl && result.utm_source && result.utm_medium && result.utm_campaign) {
        const params = new URLSearchParams();
        params.set('utm_source', result.utm_source);
        params.set('utm_medium', result.utm_medium);
        params.set('utm_campaign', result.utm_campaign);
        if (result.utm_content) params.set('utm_content', result.utm_content);
        if (result.utm_term) params.set('utm_term', result.utm_term);
        if (result.referralCode) params.set('ref', result.referralCode);
        const sep = result.baseUrl.includes('?') ? '&' : '?';
        result.url = `${result.baseUrl}${sep}${params.toString()}`;
      }
      return result;
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'label', label: 'Label' },
      { key: 'url', label: 'URL' },
      { key: 'baseUrl', label: 'URL de base' },
      { key: 'utm_source', label: 'Source' },
      { key: 'utm_medium', label: 'Medium' },
      { key: 'utm_campaign', label: 'Campaign' },
      { key: 'utm_content', label: 'Content' },
      { key: 'utm_term', label: 'Term' },
      { key: 'referralCode', label: 'Code Parrainage' },
      { key: 'stats.candidates', label: 'Candidats' },
      { key: 'stats.enrolled', label: 'Inscrits' },
      { key: 'stats.leads', label: 'Leads' },
      { key: 'isActive', label: 'Actif' },
      { key: 'createdAt', label: 'Date creation', format: 'date' },
      { key: 'tags', label: 'Tags' },
    ],
    filename: 'utm-links',
    sheetName: 'Liens UTM',
  },
};
