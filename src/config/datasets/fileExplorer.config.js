/**
 * File Explorer Dataset Configuration
 * Full file system management with folders
 */
export const fileExplorerConfig = {
  // === IDENTITY ===
  id: 'fileExplorer',
  entityType: 'explorerDocument',
  label: 'Document',
  labelPlural: 'Explorateur de Fichiers',
  icon: 'FolderTree',

  // === ROUTES ===
  basePath: '/file-explorer',
  // No detailPath — row clicks are handled by onAction('openDetail')
  // so FileExplorer can distinguish folders (navigate into) from files (open detail)

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'explorerDocuments',
    fetchAction: 'fetchExplorerDocuments',
    dependencies: [
      { dataKey: 'folders', fetchAction: 'fetchFolders' },
    ],
    enricher: (item, store) => {
      const folder = store.folders.find(f => f._id === item.folderId);
      return {
        ...item,
        folderName: folder?.name || 'Racine',
        folderPath: folder?.path || '/',
        folderColor: folder?.color,
      };
    },
  },

  // === VIEWS (standard list/grid) ===
  views: [
    { id: 'table', label: 'Liste', default: true },
    { id: 'grid', label: 'Grille' },
  ],

  // === TABLE COLUMNS (for list view) ===
  columns: [
    {
      key: 'filename',
      label: 'Nom',
      sortable: true,
      primary: true,
      width: '25%',
    },
    {
      key: 'documentType',
      label: 'Type',
      width: '12%',
      render: 'statusBadge',
      renderConfig: {
        folder: { label: 'Dossier', variant: 'warning' },
        contract: { label: 'Contrat', variant: 'purple' },
        identity: { label: 'Identité', variant: 'success' },
        diploma: { label: 'Diplôme', variant: 'warning' },
        transcript: { label: 'Relevé', variant: 'info' },
        invoice: { label: 'Facture', variant: 'error' },
        receipt: { label: 'Reçu', variant: 'success' },
        other: { label: 'Autre', variant: 'default' },
      },
    },
    {
      key: 'folderName',
      label: 'Dossier',
      width: '15%',
      muted: true,
      responsive: 'md',
    },
    {
      key: 'tags',
      label: 'Tags',
      width: '15%',
      render: 'badges',
      renderConfig: { variant: 'info' },
      responsive: 'lg',
    },
    {
      key: 'associations.studentName',
      label: 'Étudiant',
      width: '15%',
      muted: true,
      responsive: 'md',
    },
    {
      key: 'uploadedAt',
      label: 'Date',
      width: '12%',
      render: 'date',
      sortable: true,
      muted: true,
      responsive: 'lg',
    },
  ],

  // === GRID CARD ===
  gridCard: {
    icon: 'File',
    titleField: 'originalFilename',
    subtitleField: 'folderName',
    badgeField: 'documentType',
    badgeConfig: {
      folder: { label: 'Dossier', variant: 'warning' },
      contract: { label: 'Contrat', variant: 'purple' },
      identity: { label: 'Identité', variant: 'success' },
      diploma: { label: 'Diplôme', variant: 'warning' },
      transcript: { label: 'Relevé', variant: 'info' },
      invoice: { label: 'Facture', variant: 'error' },
      receipt: { label: 'Reçu', variant: 'success' },
      other: { label: 'Autre', variant: 'default' },
    },
    fields: [
      { key: 'associations.studentName', icon: 'User' },
      { key: 'uploadedAt', icon: 'Calendar', format: 'date' },
    ],
  },

  // === FILTERS ===
  filters: [
    {
      id: 'folder',
      label: 'Dossier',
      field: 'folderId',
      type: 'select',
      optionsSource: { store: 'apiStore', dataKey: 'folders', valueField: '_id', labelField: 'name' },
    },
    {
      id: 'documentType',
      label: 'Type',
      field: 'documentType',
      type: 'select',
      options: [
        { value: '', label: 'Tous les types' },
        { value: 'contract', label: 'Contrats' },
        { value: 'identity', label: 'Identité' },
        { value: 'diploma', label: 'Diplômes' },
        { value: 'transcript', label: 'Relevés' },
        { value: 'invoice', label: 'Factures' },
        { value: 'receipt', label: 'Reçus' },
        { value: 'other', label: 'Autres' },
      ],
    },
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      options: [
        { value: '', label: 'Tous' },
        { value: 'pending', label: 'En attente' },
        { value: 'signed', label: 'Signé' },
        { value: 'completed', label: 'Complété' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher fichiers, tags...',
    fields: ['filename', 'originalFilename', 'associations.studentName', 'associations.candidateName', 'tags'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      { id: 'createFolder', label: 'Nouveau Dossier', icon: 'FolderPlus', variant: 'secondary', navigateTo: '/file-explorer/folders/new' },
      { id: 'upload', label: 'Upload', icon: 'Upload', variant: 'primary', navigateTo: '/file-explorer/upload' },
    ],
    row: [
      { id: 'view', label: 'Voir', icon: 'Eye', variant: 'primary' },
      { id: 'download', label: 'Télécharger', icon: 'Download', variant: 'primary' },
      { id: 'move', label: 'Déplacer', icon: 'FolderInput', variant: 'secondary' },
      { id: 'delete', label: 'Supprimer', icon: 'Trash2', variant: 'danger' },
    ],
  },

  // === SORT ===
  defaultSort: {
    field: 'filename',
    order: 'asc',
  },
};
