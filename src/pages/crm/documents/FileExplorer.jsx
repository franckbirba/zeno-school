import { useState, useEffect } from 'react';
import {
  Download, Eye, FileText, File, Calendar,
  User, Users, RefreshCw,
  FolderOpen, Clock, HardDrive, AlertCircle, CheckCircle,
  FileSignature, GraduationCap, CreditCard, ClipboardList, Filter, X
} from 'lucide-react';
import {
  Page,
  PageHeader,
  FilterBar,
  FilterSelect,
  ActiveFilters,
  DataList,
  Modal,
  Stack,
  Flex,
  Inline,
  ContentGrid,
  StatsGrid,
  StatCard,
  LabelValue,
  Button,
  IconButton,
  Toast,
  useToast,
  EmptyState,
  LoadingSpinner,
  Badge,
  Center,
  FormField,
  Input,
  Description,
  Caption,
  Small,
  Text,
  Strong
} from '../../../components/ui';
import apiService from '../../../services/apiService';

// Document type icons and colors
const documentTypeConfig = {
  contract: { icon: FileSignature, color: 'text-purple-600', bg: 'bg-purple-500/10', label: 'Contrat' },
  template: { icon: FileText, color: 'text-primary-600', bg: 'bg-primary-500/10', label: 'Template' },
  identity: { icon: User, color: 'text-green-600', bg: 'bg-green-500/10', label: 'Identite' },
  diploma: { icon: GraduationCap, color: 'text-yellow-600', bg: 'bg-yellow-500/10', label: 'Diplome' },
  transcript: { icon: ClipboardList, color: 'text-indigo-600', bg: 'bg-indigo-500/10', label: 'Releve' },
  invoice: { icon: CreditCard, color: 'text-red-600', bg: 'bg-red-500/10', label: 'Facture' },
  receipt: { icon: CreditCard, color: 'text-emerald-600', bg: 'bg-emerald-500/10', label: 'Recu' },
  attendance: { icon: Calendar, color: 'text-cyan-600', bg: 'bg-cyan-500/10', label: 'Presence' },
  report: { icon: FileText, color: 'text-orange-600', bg: 'bg-orange-500/10', label: 'Rapport' },
  other: { icon: File, color: 'text-gray-600', bg: 'bg-gray-500/10', label: 'Autre' },
};

// Status configuration
const statusConfig = {
  pending: { color: 'text-yellow-600', bg: 'bg-yellow-500/10', label: 'En attente', variant: 'warning' },
  signed: { color: 'text-purple-600', bg: 'bg-purple-500/10', label: 'Signe', variant: 'purple' },
  completed: { color: 'text-green-600', bg: 'bg-green-500/10', label: 'Complete', variant: 'success' },
  archived: { color: 'text-gray-600', bg: 'bg-gray-500/10', label: 'Archive', variant: 'default' },
  deleted: { color: 'text-red-600', bg: 'bg-red-500/10', label: 'Supprime', variant: 'error' },
};

export default function FileExplorer() {
  // State
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(null);

  // Search and filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedPromotion, setSelectedPromotion] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);

  // Pagination
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  // UI state
  const [showFilters, setShowFilters] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [viewUrl, setViewUrl] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [showSyncConfirm, setShowSyncConfirm] = useState(false);

  // Toast notifications
  const { toast, showToast, hideToast, toastProps } = useToast();

  // Fetch filters on mount
  useEffect(() => {
    fetchFilters();
    fetchStats();
  }, []);

  // Fetch documents when filters change
  useEffect(() => {
    fetchDocuments();
  }, [searchQuery, selectedType, selectedPromotion, selectedStatus, dateFrom, dateTo, selectedTags, page]);

  const fetchFilters = async () => {
    try {
      const result = await apiService.get('/documents/explorer/filters');
      if (result.success) {
        setFilters(result.filters);
      }
    } catch (err) {
      console.error('Error fetching filters:', err);
    }
  };

  const fetchStats = async () => {
    try {
      const result = await apiService.get('/documents/explorer/stats');
      if (result.success) {
        setStats(result.stats);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (searchQuery) params.append('query', searchQuery);
      if (selectedType) params.append('documentType', selectedType);
      if (selectedPromotion) params.append('promotionId', selectedPromotion);
      if (selectedStatus) params.append('status', selectedStatus);
      if (dateFrom) params.append('dateFrom', dateFrom);
      if (dateTo) params.append('dateTo', dateTo);
      if (selectedTags.length > 0) params.append('tags', selectedTags.join(','));
      params.append('page', page);
      params.append('limit', 50);

      const result = await apiService.get(`/documents/explorer?${params.toString()}`);

      if (result.success) {
        setDocuments(result.documents);
        setPagination(result.pagination);
      }
    } catch (err) {
      console.error('Error fetching documents:', err);
      setError('Erreur lors du chargement des documents');
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    setShowSyncConfirm(false);
    try {
      setSyncing(true);
      const result = await apiService.post('/documents/explorer/sync');

      if (result.success) {
        let details = `${result.syncedCount} documents synchronises, ${result.skippedCount} deja presents`;
        if (result.docusealPending > 0) {
          details += `. ${result.docusealPending} contrats DocuSeal en attente de signature`;
        }
        showToast(`Synchronisation terminee - ${details}`, 'success');
        fetchDocuments();
        fetchStats();
      }
    } catch (err) {
      console.error('Error syncing documents:', err);
      showToast(`Erreur lors de la synchronisation: ${err.message}`, 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleViewDocument = async (doc) => {
    try {
      const result = await apiService.get(`/documents/explorer/${doc._id}/url`);
      if (result.success) {
        setViewUrl(result.url);
        setSelectedDocument(doc);
      }
    } catch (err) {
      console.error('Error getting view URL:', err);
      showToast(`Erreur lors de la recuperation du document: ${err.message}`, 'error');
    }
  };

  const handleDownloadDocument = async (doc) => {
    try {
      const result = await apiService.get(`/documents/explorer/${doc._id}/url?download=true`);
      if (result.success) {
        const link = document.createElement('a');
        link.href = result.url;
        link.download = result.filename || doc.originalFilename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (err) {
      console.error('Error downloading document:', err);
      showToast(`Erreur lors du telechargement: ${err.message}`, 'error');
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedType('');
    setSelectedPromotion('');
    setSelectedStatus('');
    setDateFrom('');
    setDateTo('');
    setSelectedTags([]);
    setPage(1);
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '-';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDocumentIcon = (doc) => {
    const config = documentTypeConfig[doc.documentType] || documentTypeConfig.other;
    const Icon = config.icon;
    return <Icon size={14} strokeWidth={1.5} className={config.color} />;
  };

  const hasActiveFilters = searchQuery || selectedType || selectedPromotion || selectedStatus || dateFrom || dateTo || selectedTags.length > 0;

  // Build active filters array for ActiveFilters component
  const activeFiltersList = [];
  if (searchQuery) {
    activeFiltersList.push({ key: 'search', label: 'Recherche', value: `"${searchQuery}"` });
  }
  if (selectedType) {
    activeFiltersList.push({ key: 'type', label: 'Type', value: documentTypeConfig[selectedType]?.label });
  }
  if (selectedPromotion) {
    const promo = filters?.promotions?.find(p => p._id === selectedPromotion);
    activeFiltersList.push({ key: 'promotion', label: 'Promotion', value: promo?.name });
  }
  if (selectedStatus) {
    activeFiltersList.push({ key: 'status', label: 'Statut', value: statusConfig[selectedStatus]?.label });
  }

  const handleRemoveFilter = (filter) => {
    switch (filter.key) {
      case 'search': setSearchQuery(''); break;
      case 'type': setSelectedType(''); break;
      case 'promotion': setSelectedPromotion(''); break;
      case 'status': setSelectedStatus(''); break;
    }
    setPage(1);
  };

  // Build document type options
  const typeOptions = Object.entries(documentTypeConfig).map(([key, config]) => ({
    value: key,
    label: config.label
  }));

  // Build promotion options
  const promotionOptions = (filters?.promotions || []).map((promo) => ({
    value: promo._id,
    label: promo.name || `${promo.programName} ${promo.startYear}`
  }));

  // Build status options
  const statusOptions = Object.entries(statusConfig).map(([key, config]) => ({
    value: key,
    label: config.label
  }));

  // Render document item for DataList
  const renderDocumentItem = (doc) => {
    const typeConfig = documentTypeConfig[doc.documentType] || documentTypeConfig.other;
    const status = statusConfig[doc.status] || statusConfig.completed;

    return (
      <Flex key={doc._id} justify="between" align="center" className="px-4 py-3 hover:bg-gray-50 transition-colors">
        <Flex gap={4} className="flex-1 min-w-0">
          {/* Document Info */}
          <Inline gap={3} className="flex-1 min-w-0">
            {getDocumentIcon(doc)}
            <Stack gap={0} className="min-w-0">
              <Text variant="value" className="truncate">{doc.originalFilename || doc.filename}</Text>
              <Small muted className="truncate">{doc.minioKey}</Small>
            </Stack>
          </Inline>

          {/* Type & Status */}
          <Inline gap={2} className="hidden md:flex">
            <Badge variant={typeConfig.color.includes('purple') ? 'purple' : typeConfig.color.includes('green') ? 'success' : typeConfig.color.includes('red') ? 'error' : 'default'}>
              {typeConfig.label}
            </Badge>
            <Badge variant={status.variant}>
              {status.label}
            </Badge>
          </Inline>

          {/* Association */}
          <Stack gap={0} className="hidden lg:flex w-32">
            {doc.associations?.studentName && (
              <Inline gap={1}>
                <User size={12} strokeWidth={1.5} className="text-gray-400" />
                <Text variant="body" className="truncate">{doc.associations.studentName}</Text>
              </Inline>
            )}
            {doc.associations?.candidateName && (
              <Inline gap={1}>
                <User size={12} strokeWidth={1.5} className="text-gray-400" />
                <Text variant="body" className="truncate">{doc.associations.candidateName}</Text>
              </Inline>
            )}
            {doc.associations?.promotionName && (
              <Inline gap={1}>
                <Users size={12} strokeWidth={1.5} className="text-gray-400" />
                <Small muted className="truncate">{doc.associations.promotionName}</Small>
              </Inline>
            )}
            {!doc.associations?.studentName && !doc.associations?.candidateName && (
              <Text variant="body" muted>-</Text>
            )}
          </Stack>

          {/* Date */}
          <Inline gap={1} className="hidden md:flex w-36">
            <Clock size={12} strokeWidth={1.5} className="text-gray-400" />
            <Text variant="body" muted>{formatDate(doc.signedAt || doc.uploadedAt || doc.createdAt)}</Text>
          </Inline>

          {/* Size */}
          <Text variant="body" muted className="hidden sm:block w-20 text-right">
            {formatFileSize(doc.fileSize)}
          </Text>
        </Flex>

        {/* Actions */}
        <Inline gap={1}>
          <IconButton
            icon={Eye}
            variant="primary"
            onClick={() => handleViewDocument(doc)}
            title="Voir"
          />
          <IconButton
            icon={Download}
            variant="primary"
            onClick={() => handleDownloadDocument(doc)}
            title="Telecharger"
          />
        </Inline>
      </Flex>
    );
  };

  return (
    <Page>
      {/* Header */}
      <PageHeader
        title="Explorateur de Documents"
        subtitle="Recherchez et consultez tous les documents stockes"
        actions={
          <Button
            variant="ghost"
            icon={RefreshCw}
            loading={syncing}
            onClick={() => setShowSyncConfirm(true)}
          >
            {syncing ? 'Synchronisation...' : 'Synchroniser'}
          </Button>
        }
      />

      {/* Stats Cards */}
      {stats && (
        <StatsGrid columns={4}>
          <StatCard
            icon={FolderOpen}
            label="Documents"
            value={stats.totalDocuments}
            color="primary"
          />
          <StatCard
            icon={FileSignature}
            label="Contrats signes"
            value={stats.typeBreakdown?.contract || 0}
            color="purple"
          />
          <StatCard
            icon={CheckCircle}
            label="Completes"
            value={stats.statusBreakdown?.completed || 0}
            color="green"
          />
          <StatCard
            icon={HardDrive}
            label="Stockage utilise"
            value={formatFileSize(stats.totalSize)}
            color="primary"
          />
        </StatsGrid>
      )}

      {/* Search and Filters */}
      <Stack gap={3}>
        <FilterBar
          search={searchQuery}
          onSearchChange={(value) => { setSearchQuery(value); setPage(1); }}
          searchPlaceholder="Rechercher par nom, etudiant, promotion..."
          actions={
            <Inline gap={2}>
              <Button
                variant={showFilters ? 'primary' : 'ghost'}
                icon={Filter}
                onClick={() => setShowFilters(!showFilters)}
              >
                Filtres
                {hasActiveFilters && (
                  <span className="ml-1 bg-primary-500 text-white text-xs px-1.5 py-0.5 rounded-full">!</span>
                )}
              </Button>
              {hasActiveFilters && (
                <Button
                  variant="danger-ghost"
                  icon={X}
                  onClick={clearFilters}
                >
                  Effacer
                </Button>
              )}
            </Inline>
          }
        >
          {/* Inline filters can go here */}
        </FilterBar>

        {/* Extended Filter Panel */}
        {showFilters && (
          <ContentGrid columns={4} className="pt-3 border-t border-gray-100">
            <FormField label="Type de document">
              <FilterSelect
                value={selectedType}
                onChange={(value) => { setSelectedType(value); setPage(1); }}
                options={typeOptions}
                placeholder="Tous les types"
                className="w-full"
              />
            </FormField>

            <FormField label="Promotion">
              <FilterSelect
                value={selectedPromotion}
                onChange={(value) => { setSelectedPromotion(value); setPage(1); }}
                options={promotionOptions}
                placeholder="Toutes les promotions"
                className="w-full"
              />
            </FormField>

            <FormField label="Statut">
              <FilterSelect
                value={selectedStatus}
                onChange={(value) => { setSelectedStatus(value); setPage(1); }}
                options={statusOptions}
                placeholder="Tous les statuts"
                className="w-full"
              />
            </FormField>

            <Flex gap={2}>
              <FormField label="Date debut" className="flex-1">
                <Input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
                />
              </FormField>
              <FormField label="Date fin" className="flex-1">
                <Input
                  type="date"
                  value={dateTo}
                  onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
                />
              </FormField>
            </Flex>
          </ContentGrid>
        )}

        {/* Active Filters */}
        {hasActiveFilters && (
          <ActiveFilters
            filters={activeFiltersList}
            onRemove={handleRemoveFilter}
            onClearAll={clearFilters}
          />
        )}
      </Stack>

      {/* Error Alert */}
      {error && (
        <Inline gap={2} className="py-3 text-red-600">
          <AlertCircle size={14} strokeWidth={1.5} />
          <Strong>{error}</Strong>
        </Inline>
      )}

      {/* Documents List */}
      {loading ? (
        <Center className="py-12">
          <Stack gap={2} className="items-center">
            <LoadingSpinner size="md" />
            <Text variant="body" muted>Chargement des documents...</Text>
          </Stack>
        </Center>
      ) : documents.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="Aucun document trouve"
          description={hasActiveFilters ? 'Essayez de modifier vos filtres' : 'Utilisez le bouton "Synchroniser" pour importer les documents existants'}
          action={hasActiveFilters ? clearFilters : undefined}
          actionLabel={hasActiveFilters ? 'Effacer les filtres' : undefined}
        />
      ) : (
        <Stack gap={3}>
          <DataList
            data={documents}
            renderItem={renderDocumentItem}
            pageSize={50}
            emptyMessage="Aucun document"
            emptyIcon={FolderOpen}
          />

          {/* Custom Pagination for server-side pagination */}
          {pagination && pagination.totalPages > 1 && (
            <Flex justify="between" align="center">
              <Text variant="body" muted>
                {pagination.total} document{pagination.total > 1 ? 's' : ''} trouve{pagination.total > 1 ? 's' : ''}
              </Text>
              <Inline gap={2}>
                <Button
                  variant="secondary"
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                >
                  Precedent
                </Button>
                <Text variant="body" muted className="px-3">
                  Page {page} sur {pagination.totalPages}
                </Text>
                <Button
                  variant="secondary"
                  onClick={() => setPage(Math.min(pagination.totalPages, page + 1))}
                  disabled={!pagination.hasMore}
                >
                  Suivant
                </Button>
              </Inline>
            </Flex>
          )}
        </Stack>
      )}

      {/* Document Viewer Modal */}
      <Modal
        isOpen={!!(selectedDocument && viewUrl)}
        onClose={() => { setSelectedDocument(null); setViewUrl(null); }}
        title={selectedDocument?.originalFilename}
        subtitle={selectedDocument?.associations?.studentName || selectedDocument?.associations?.candidateName || 'Document'}
        size="xl"
        footer={
          <Inline gap={2}>
            <Button
              variant="primary"
              icon={Download}
              onClick={() => handleDownloadDocument(selectedDocument)}
            >
              Telecharger
            </Button>
            <Button
              variant="secondary"
              onClick={() => { setSelectedDocument(null); setViewUrl(null); }}
            >
              Fermer
            </Button>
          </Inline>
        }
      >
        <Stack gap={4}>
          {/* Document Preview */}
          {selectedDocument?.mimeType?.includes('pdf') ? (
            <iframe
              src={viewUrl}
              className="w-full min-h-[500px] rounded-lg border border-gray-100"
              title={selectedDocument?.originalFilename}
            />
          ) : selectedDocument?.mimeType?.includes('image') ? (
            <Center className="p-4">
              <img
                src={viewUrl}
                alt={selectedDocument?.originalFilename}
                className="max-w-full max-h-[500px] object-contain rounded-lg"
              />
            </Center>
          ) : (
            <EmptyState
              icon={File}
              title="Previsualisation non disponible"
              description="Ce type de fichier ne peut pas etre previsualise"
              action={() => handleDownloadDocument(selectedDocument)}
              actionLabel="Telecharger le fichier"
              actionIcon={Download}
            />
          )}

          {/* Document Details */}
          <ContentGrid columns={4} className="pt-4 border-t border-gray-100">
            <LabelValue
              label="Type"
              value={documentTypeConfig[selectedDocument?.documentType]?.label || 'Autre'}
            />
            <LabelValue
              label="Statut"
              value={statusConfig[selectedDocument?.status]?.label || 'Complete'}
            />
            <LabelValue
              label="Taille"
              value={formatFileSize(selectedDocument?.fileSize)}
            />
            <LabelValue
              label="Date"
              value={formatDate(selectedDocument?.signedAt || selectedDocument?.uploadedAt)}
            />
          </ContentGrid>
        </Stack>
      </Modal>

      {/* Sync Confirmation Modal */}
      <Modal
        isOpen={showSyncConfirm}
        onClose={() => setShowSyncConfirm(false)}
        title="Synchroniser les documents"
        size="sm"
        footer={
          <Inline gap={2}>
            <Button variant="secondary" onClick={() => setShowSyncConfirm(false)}>
              Annuler
            </Button>
            <Button variant="primary" onClick={handleSync}>
              Synchroniser
            </Button>
          </Inline>
        }
      >
        <Stack gap={3}>
          <Inline gap={2}>
            <RefreshCw size={16} strokeWidth={1.5} className="text-primary-600" />
            <Strong>Importer les documents</Strong>
          </Inline>
          <Description>
            Cette operation va importer les documents existants des etudiants et candidats vers le catalogue centralise.
            Cela peut prendre quelques minutes selon le nombre de documents.
          </Description>
        </Stack>
      </Modal>

      {/* Toast Notification */}
      <Toast {...toastProps} duration={5000} />
    </Page>
  );
}
