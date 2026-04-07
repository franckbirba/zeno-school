export const marketingPipelineConfig = {
  id: 'marketingPipeline',
  label: 'Contact Marketing',
  labelPlural: 'Pipeline Marketing',
  dataSource: {
    store: 'apiStore',
    dataKey: 'candidates',
    fetchAction: 'fetchCandidates',
    updateAction: 'updateCandidate',
    dependencies: [
      { dataKey: 'campaigns', fetchAction: 'fetchCampaigns' }
    ],
    enricher: (item, store) => {
      const campaign = (store.campaigns || []).find(c => String(c._id) === String(item.campaignId));
      return {
        ...item,
        campaignName: campaign?.name || '—',
        utmSource: item.utm?.utm_source || '—',
        utmMedium: item.utm?.utm_medium || '—',
        utmCampaign: item.utm?.utm_campaign || '—',
      };
    },
  },
  views: [
    { id: 'table', label: 'Liste', default: true },
    { id: 'kanban', label: 'Pipeline' },
  ],
  columns: [
    {
      key: 'candidate',
      label: 'Contact',
      sortKey: 'lastName',
      render: 'avatarText',
      renderConfig: {
        firstNameField: 'firstName',
        lastNameField: 'lastName',
        subtitleField: 'email',
      },
      sortable: true,
    },
    { key: 'stage', label: 'Étape', render: 'badge', renderConfig: { colorMap: { lead: 'gray', preregistered: 'blue', interview: 'orange', admitted: 'amber', enrolled: 'success', rejected: 'danger' } } },
    { key: 'source', label: 'Source', render: 'badge' },
    { key: 'utmSource', label: 'UTM Source', render: 'badge', renderConfig: { colorMap: { google: 'blue', instagram: 'pink', facebook: 'blue', linkedin: 'blue', email: 'green', qrcode: 'violet', tiktok: 'gray', salon: 'amber', '—': 'gray' } } },
    { key: 'score', label: 'Score IA', sortable: true },
    { key: 'program', label: 'Formation' },
    { key: 'campaignName', label: 'Campagne' },
    { key: 'appliedAt', label: 'Date', render: 'date' },
  ],

  // === KANBAN CONFIG ===
  // Uses config.kanban format expected by KanbanView component
  kanban: {
    groupField: 'stage',
    stages: [
      { id: 'lead', label: 'Lead', color: 'gray' },
      { id: 'preregistered', label: 'Pré-inscrit', color: 'blue' },
      { id: 'interview', label: 'Entretien', color: 'orange' },
      { id: 'admitted', label: 'Admis', color: 'amber' },
      { id: 'enrolled', label: 'Inscrit', color: 'green' },
    ],
    perColumnLimit: 20,
    draggable: true,
    cardConfig: {
      titleFields: ['firstName', 'lastName'],
      subtitleField: 'email',
      metaFields: [
        { field: 'program', icon: 'GraduationCap' },
        { field: 'source', icon: 'Globe' },
      ],
      dateField: 'appliedAt',
      badgeField: 'score',
      badgeConfig: { threshold: 70, format: 'number' },
    },
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'export', label: 'Exporter', icon: 'Download', variant: 'secondary', handler: 'exportToExcel' },
      { id: 'sync', icon: 'RefreshCw', variant: 'secondary', handler: 'refetch' },
    ],
    row: [],
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'firstName', label: 'Prenom' },
      { key: 'lastName', label: 'Nom' },
      { key: 'email', label: 'Email' },
      { key: 'stage', label: 'Etape' },
      { key: 'source', label: 'Source' },
      { key: 'score', label: 'Score' },
      { key: 'program', label: 'Formation' },
      { key: 'campaignName', label: 'Campagne' },
      { key: 'appliedAt', label: 'Date de candidature', format: 'date' },
      { key: 'utmSource', label: 'UTM Source' },
      { key: 'utmMedium', label: 'UTM Medium' },
      { key: 'utmCampaign', label: 'UTM Campaign' },
    ],
    filename: 'pipeline-marketing',
    sheetName: 'Pipeline Marketing',
  },

  filters: [
    { id: 'stage', label: 'Étape', field: 'stage', options: [
      { value: '', label: 'Toutes les étapes' },
      { value: 'lead', label: 'Lead' },
      { value: 'preregistered', label: 'Pré-inscrit' },
      { value: 'interview', label: 'Entretien' },
      { value: 'admitted', label: 'Admis' },
      { value: 'enrolled', label: 'Inscrit' },
    ]},
    { id: 'source', label: 'Source', field: 'source', options: [
      { value: '', label: 'Toutes les sources' },
      { value: 'website', label: 'Site web' },
      { value: 'referral', label: 'Recommandation' },
      { value: 'event', label: 'Événement' },
      { value: 'social', label: 'Réseaux sociaux' },
      { value: 'partner', label: 'Partenaire' },
    ]},
    { id: 'campaign', label: 'Campagne', field: 'campaignId', optionsSource: { store: 'apiStore', dataKey: 'campaigns', labelField: 'name' } },
  ],
  search: {
    placeholder: 'Rechercher un contact...',
    fields: ['firstName', 'lastName', 'email', 'program'],
  },
  detailPath: '/admissions/candidates/:id',
  stats: (data) => [
    { label: 'Total', value: data.length },
    { label: 'Leads', value: data.filter(d => d.stage === 'lead').length },
    { label: 'Admis', value: data.filter(d => d.stage === 'admitted').length },
    { label: 'Inscrits', value: data.filter(d => d.stage === 'enrolled').length },
  ],
};
