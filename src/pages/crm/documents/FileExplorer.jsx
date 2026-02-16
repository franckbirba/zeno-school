import {
  Download, Eye, File,
  User, Users, RefreshCw,
  FolderOpen, Clock, HardDrive, AlertCircle, CheckCircle,
  FileSignature, Filter, X
} from 'lucide-react';
import {
  Page,
  PageHeader,
  FilterBar,
  Select,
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
  EmptyState,
  LoadingSpinner,
  Badge,
  Center,
  FormField,
  Input,
  Description,
  Small,
  Text,
  Strong,
  Pagination
} from '../../../components/ui';
import { documentTypeConfig, statusConfig } from './fileExplorerConstants';
import useFileExplorer from './useFileExplorer';

export default function FileExplorer() {
  const {
    // Data
    documents,
    loading,
    error,
    stats,
    pagination,

    // Filters
    searchQuery, setSearchQuery,
    selectedType, setSelectedType,
    selectedPromotion, setSelectedPromotion,
    selectedStatus, setSelectedStatus,
    dateFrom, setDateFrom,
    dateTo, setDateTo,
    page, setPage,

    // UI state
    showFilters, setShowFilters,
    selectedDocument, setSelectedDocument,
    viewUrl, setViewUrl,
    syncing,
    showSyncConfirm, setShowSyncConfirm,

    // Computed
    hasActiveFilters,
    activeFiltersList,
    typeOptions,
    promotionOptions,
    statusOptions,

    // Actions
    handleSync,
    handleViewDocument,
    handleDownloadDocument,
    clearFilters,
    handleRemoveFilter,

    // Utils
    formatFileSize,
    formatDate,

    // Toast
    toastProps,
  } = useFileExplorer();

  const getDocumentIcon = (doc) => {
    const config = documentTypeConfig[doc.documentType] || documentTypeConfig.other;
    const Icon = config.icon;
    return <Icon size={14} strokeWidth={1.5} className={config.color} />;
  };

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
              <Select
                value={selectedType}
                onChange={(value) => { setSelectedType(value); setPage(1); }}
                options={typeOptions}
                placeholder="Tous les types"
                className="w-full"
              />
            </FormField>

            <FormField label="Promotion">
              <Select
                value={selectedPromotion}
                onChange={(value) => { setSelectedPromotion(value); setPage(1); }}
                options={promotionOptions}
                placeholder="Toutes les promotions"
                className="w-full"
              />
            </FormField>

            <FormField label="Statut">
              <Select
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
            <Stack gap={3}>
              <Text variant="body" muted>
                {pagination.total} document{pagination.total > 1 ? 's' : ''} trouve{pagination.total > 1 ? 's' : ''}
              </Text>
              <Pagination
                currentPage={page}
                totalPages={pagination.totalPages}
                onPageChange={setPage}
              />
            </Stack>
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
