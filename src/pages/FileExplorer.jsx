import { useState, useEffect, useCallback } from 'react';
import {
  Search, Filter, Download, Eye, FileText, File, Image, Calendar,
  User, Users, Building, Tag, ChevronDown, ChevronRight, RefreshCw,
  FolderOpen, Clock, HardDrive, AlertCircle, X, CheckCircle,
  FileSignature, GraduationCap, CreditCard, ClipboardList
} from 'lucide-react';
import { LoadingSpinner } from '../components/ui';
import apiService from '../services/apiService';

// Document type icons and colors
const documentTypeConfig = {
  contract: { icon: FileSignature, color: 'text-purple-600', bg: 'bg-purple-500/10', label: 'Contrat' },
  template: { icon: FileText, color: 'text-primary-600', bg: 'bg-primary-500/10', label: 'Template' },
  identity: { icon: User, color: 'text-green-600', bg: 'bg-green-500/10', label: 'Identité' },
  diploma: { icon: GraduationCap, color: 'text-yellow-600', bg: 'bg-yellow-500/10', label: 'Diplôme' },
  transcript: { icon: ClipboardList, color: 'text-indigo-600', bg: 'bg-indigo-500/10', label: 'Relevé' },
  invoice: { icon: CreditCard, color: 'text-red-600', bg: 'bg-red-500/10', label: 'Facture' },
  receipt: { icon: CreditCard, color: 'text-emerald-600', bg: 'bg-emerald-500/10', label: 'Reçu' },
  attendance: { icon: Calendar, color: 'text-cyan-600', bg: 'bg-cyan-500/10', label: 'Présence' },
  report: { icon: FileText, color: 'text-orange-600', bg: 'bg-orange-500/10', label: 'Rapport' },
  other: { icon: File, color: 'text-gray-600', bg: 'bg-gray-500/10', label: 'Autre' },
};

// Status configuration
const statusConfig = {
  pending: { color: 'text-yellow-600', bg: 'bg-yellow-500/10', label: 'En attente' },
  signed: { color: 'text-purple-600', bg: 'bg-purple-500/10', label: 'Signé' },
  completed: { color: 'text-green-600', bg: 'bg-green-500/10', label: 'Complété' },
  archived: { color: 'text-gray-600', bg: 'bg-gray-500/10', label: 'Archivé' },
  deleted: { color: 'text-red-600', bg: 'bg-red-500/10', label: 'Supprimé' },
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
  const [notification, setNotification] = useState(null); // { type: 'success'|'error'|'info', message, details }

  // Auto-dismiss notification after 5 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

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
        let details = `${result.syncedCount} documents synchronisés, ${result.skippedCount} déjà présents`;
        if (result.docusealPending > 0) {
          details += `. ${result.docusealPending} contrats DocuSeal en attente de signature`;
        }
        setNotification({
          type: 'success',
          message: 'Synchronisation terminée',
          details
        });
        fetchDocuments();
        fetchStats();
      }
    } catch (err) {
      console.error('Error syncing documents:', err);
      setNotification({
        type: 'error',
        message: 'Erreur lors de la synchronisation',
        details: err.message
      });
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
      setNotification({
        type: 'error',
        message: 'Erreur lors de la récupération du document',
        details: err.message
      });
    }
  };

  const handleDownloadDocument = async (doc) => {
    try {
      const result = await apiService.get(`/documents/explorer/${doc._id}/url?download=true`);
      if (result.success) {
        // Create temporary link and click it
        const link = document.createElement('a');
        link.href = result.url;
        link.download = result.filename || doc.originalFilename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (err) {
      console.error('Error downloading document:', err);
      setNotification({
        type: 'error',
        message: 'Erreur lors du téléchargement',
        details: err.message
      });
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
    return <Icon className={`h-5 w-5 ${config.color}`} />;
  };

  const hasActiveFilters = searchQuery || selectedType || selectedPromotion || selectedStatus || dateFrom || dateTo || selectedTags.length > 0;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Explorateur de Documents</h1>
          <p className="text-gray-600">Recherchez et consultez tous les documents stockés</p>
        </div>
        <button
          onClick={() => setShowSyncConfirm(true)}
          disabled={syncing}
          className="btn-primary flex items-center gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
          {syncing ? 'Synchronisation...' : 'Synchroniser'}
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gray-50 rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary-500/10 rounded-xl">
                <FolderOpen className="h-5 w-5 text-primary-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.totalDocuments}</p>
                <p className="text-sm text-gray-500">Documents</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-purple-500/10 rounded-xl">
                <FileSignature className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.typeBreakdown?.contract || 0}</p>
                <p className="text-sm text-gray-500">Contrats signes</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-green-500/10 rounded-xl">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stats.statusBreakdown?.completed || 0}</p>
                <p className="text-sm text-gray-500">Completes</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 rounded-2xl p-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-500/10 rounded-xl">
                <HardDrive className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{formatFileSize(stats.totalSize)}</p>
                <p className="text-sm text-gray-500">Stockage utilise</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-gray-50 rounded-2xl p-5">
        {/* Search Bar */}
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom, etudiant, promotion..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
              className="input w-full pl-10 pr-4"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary flex items-center gap-2 ${
              showFilters ? 'bg-primary-500/10 text-primary-600' : ''
            }`}
          >
            <Filter className="h-4 w-4" />
            Filtres
            {hasActiveFilters && (
              <span className="bg-primary-500 text-white text-xs px-1.5 py-0.5 rounded-full">!</span>
            )}
          </button>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="btn-secondary flex items-center gap-2 text-red-600 hover:bg-red-500/10"
            >
              <X className="h-4 w-4" />
              Effacer
            </button>
          )}
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="mt-5 pt-5 border-t border-gray-200/50 grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {/* Document Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type de document</label>
              <select
                value={selectedType}
                onChange={(e) => { setSelectedType(e.target.value); setPage(1); }}
                className="input w-full"
              >
                <option value="">Tous les types</option>
                {Object.entries(documentTypeConfig).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </select>
            </div>

            {/* Promotion */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Promotion</label>
              <select
                value={selectedPromotion}
                onChange={(e) => { setSelectedPromotion(e.target.value); setPage(1); }}
                className="input w-full"
              >
                <option value="">Toutes les promotions</option>
                {filters?.promotions?.map((promo) => (
                  <option key={promo._id} value={promo._id}>
                    {promo.name || `${promo.programName} ${promo.startYear}`}
                  </option>
                ))}
              </select>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Statut</label>
              <select
                value={selectedStatus}
                onChange={(e) => { setSelectedStatus(e.target.value); setPage(1); }}
                className="input w-full"
              >
                <option value="">Tous les statuts</option>
                {Object.entries(statusConfig).map(([key, config]) => (
                  <option key={key} value={key}>{config.label}</option>
                ))}
              </select>
            </div>

            {/* Date From */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date debut</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
                className="input w-full"
              />
            </div>

            {/* Date To */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date fin</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
                className="input w-full"
              />
            </div>
          </div>
        )}

        {/* Active Filters Tags */}
        {hasActiveFilters && (
          <div className="mt-4 flex flex-wrap gap-2">
            {searchQuery && (
              <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary-500/10 text-primary-600 rounded-xl text-sm font-medium">
                Recherche: "{searchQuery}"
                <button onClick={() => setSearchQuery('')} className="hover:text-primary-800"><X className="h-3 w-3" /></button>
              </span>
            )}
            {selectedType && (
              <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-purple-500/10 text-purple-600 rounded-xl text-sm font-medium">
                Type: {documentTypeConfig[selectedType]?.label}
                <button onClick={() => setSelectedType('')} className="hover:text-purple-800"><X className="h-3 w-3" /></button>
              </span>
            )}
            {selectedPromotion && (
              <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-500/10 text-green-600 rounded-xl text-sm font-medium">
                Promotion: {filters?.promotions?.find(p => p._id === selectedPromotion)?.name}
                <button onClick={() => setSelectedPromotion('')} className="hover:text-green-800"><X className="h-3 w-3" /></button>
              </span>
            )}
            {selectedStatus && (
              <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-yellow-500/10 text-yellow-600 rounded-xl text-sm font-medium">
                Statut: {statusConfig[selectedStatus]?.label}
                <button onClick={() => setSelectedStatus('')} className="hover:text-yellow-800"><X className="h-3 w-3" /></button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-500/10 rounded-2xl p-4 flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-red-600" />
          <p className="text-red-600 font-medium">{error}</p>
        </div>
      )}

      {/* Documents List */}
      <div className="bg-gray-50 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <LoadingSpinner size="md" className="mx-auto mb-2" />
            <p className="text-gray-500">Chargement des documents...</p>
          </div>
        ) : documents.length === 0 ? (
          <div className="p-8 text-center">
            <FolderOpen className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Aucun document trouve</p>
            <p className="text-gray-400 text-sm mt-1">
              {hasActiveFilters ? 'Essayez de modifier vos filtres' : 'Utilisez le bouton "Synchroniser" pour importer les documents existants'}
            </p>
          </div>
        ) : (
          <>
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-4 px-5 py-4 text-sm font-medium text-gray-500">
              <div className="col-span-4">Document</div>
              <div className="col-span-2">Type</div>
              <div className="col-span-2">Association</div>
              <div className="col-span-2">Date</div>
              <div className="col-span-1">Taille</div>
              <div className="col-span-1 text-right">Actions</div>
            </div>

            {/* Table Rows */}
            {documents.map((doc) => {
              const typeConfig = documentTypeConfig[doc.documentType] || documentTypeConfig.other;
              const status = statusConfig[doc.status] || statusConfig.completed;

              return (
                <div
                  key={doc._id}
                  className="grid grid-cols-12 gap-4 px-5 py-4 bg-white rounded-xl mx-2 mb-2 hover:shadow-sm transition-shadow items-center"
                >
                  {/* Document Name */}
                  <div className="col-span-4 flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl ${typeConfig.bg}`}>
                      {getDocumentIcon(doc)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 truncate">{doc.originalFilename || doc.filename}</p>
                      <p className="text-xs text-gray-500 truncate">{doc.minioKey}</p>
                    </div>
                  </div>

                  {/* Type */}
                  <div className="col-span-2 flex flex-wrap gap-1">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ${typeConfig.bg} ${typeConfig.color}`}>
                      {typeConfig.label}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium ${status.bg} ${status.color}`}>
                      {status.label}
                    </span>
                  </div>

                  {/* Association */}
                  <div className="col-span-2 text-sm">
                    {doc.associations?.studentName && (
                      <div className="flex items-center gap-1 text-gray-700">
                        <User className="h-3 w-3" />
                        <span className="truncate">{doc.associations.studentName}</span>
                      </div>
                    )}
                    {doc.associations?.candidateName && (
                      <div className="flex items-center gap-1 text-gray-700">
                        <User className="h-3 w-3" />
                        <span className="truncate">{doc.associations.candidateName}</span>
                      </div>
                    )}
                    {doc.associations?.promotionName && (
                      <div className="flex items-center gap-1 text-gray-500 text-xs">
                        <Users className="h-3 w-3" />
                        <span className="truncate">{doc.associations.promotionName}</span>
                      </div>
                    )}
                    {!doc.associations?.studentName && !doc.associations?.candidateName && (
                      <span className="text-gray-400">-</span>
                    )}
                  </div>

                  {/* Date */}
                  <div className="col-span-2 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDate(doc.signedAt || doc.uploadedAt || doc.createdAt)}
                    </div>
                  </div>

                  {/* Size */}
                  <div className="col-span-1 text-sm text-gray-600">
                    {formatFileSize(doc.fileSize)}
                  </div>

                  {/* Actions */}
                  <div className="col-span-1 flex items-center justify-end gap-1">
                    <button
                      onClick={() => handleViewDocument(doc)}
                      className="p-2 text-gray-500 hover:text-primary-600 hover:bg-primary-500/10 rounded-xl transition-colors"
                      title="Voir"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDownloadDocument(doc)}
                      className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-500/10 rounded-xl transition-colors"
                      title="Telecharger"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            {pagination.total} document{pagination.total > 1 ? 's' : ''} trouve{pagination.total > 1 ? 's' : ''}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="btn-secondary"
            >
              Precedent
            </button>
            <span className="text-sm text-gray-600 px-3">
              Page {page} sur {pagination.totalPages}
            </span>
            <button
              onClick={() => setPage(Math.min(pagination.totalPages, page + 1))}
              disabled={!pagination.hasMore}
              className="btn-secondary"
            >
              Suivant
            </button>
          </div>
        </div>
      )}

      {/* Document Viewer Modal */}
      {selectedDocument && viewUrl && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 bg-gray-50">
              <div className="flex items-center gap-3">
                {getDocumentIcon(selectedDocument)}
                <div>
                  <h3 className="font-semibold text-gray-900">{selectedDocument.originalFilename}</h3>
                  <p className="text-sm text-gray-500">
                    {selectedDocument.associations?.studentName || selectedDocument.associations?.candidateName || 'Document'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDownloadDocument(selectedDocument)}
                  className="btn-primary flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Telecharger
                </button>
                <button
                  onClick={() => { setSelectedDocument(null); setViewUrl(null); }}
                  className="p-2 text-gray-500 hover:bg-gray-200 rounded-xl transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* PDF Viewer */}
            <div className="flex-1 overflow-hidden">
              {selectedDocument.mimeType?.includes('pdf') ? (
                <iframe
                  src={viewUrl}
                  className="w-full h-full min-h-[600px]"
                  title={selectedDocument.originalFilename}
                />
              ) : selectedDocument.mimeType?.includes('image') ? (
                <div className="flex items-center justify-center p-4 h-full">
                  <img
                    src={viewUrl}
                    alt={selectedDocument.originalFilename}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                  <File className="h-16 w-16 text-gray-300 mb-4" />
                  <p className="text-gray-600">Previsualisation non disponible pour ce type de fichier</p>
                  <button
                    onClick={() => handleDownloadDocument(selectedDocument)}
                    className="btn-primary mt-4 flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Telecharger le fichier
                  </button>
                </div>
              )}
            </div>

            {/* Document Details Footer */}
            <div className="p-5 bg-gray-50 grid grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-gray-500 mb-1">Type</p>
                <p className="font-medium text-gray-900">{documentTypeConfig[selectedDocument.documentType]?.label || 'Autre'}</p>
              </div>
              <div>
                <p className="text-gray-500 mb-1">Statut</p>
                <p className="font-medium text-gray-900">{statusConfig[selectedDocument.status]?.label || 'Complete'}</p>
              </div>
              <div>
                <p className="text-gray-500 mb-1">Taille</p>
                <p className="font-medium text-gray-900">{formatFileSize(selectedDocument.fileSize)}</p>
              </div>
              <div>
                <p className="text-gray-500 mb-1">Date</p>
                <p className="font-medium text-gray-900">{formatDate(selectedDocument.signedAt || selectedDocument.uploadedAt)}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sync Confirmation Modal */}
      {showSyncConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 bg-primary-500/10 rounded-xl">
                <RefreshCw className="h-5 w-5 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Synchroniser les documents</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Cette operation va importer les documents existants des etudiants et candidats vers le catalogue centralise.
              Cela peut prendre quelques minutes selon le nombre de documents.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowSyncConfirm(false)}
                className="btn-secondary"
              >
                Annuler
              </button>
              <button
                onClick={handleSync}
                className="btn-primary"
              >
                Synchroniser
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notification Toast */}
      {notification && (
        <div className={`fixed bottom-4 right-4 max-w-md bg-white rounded-xl shadow-lg border-l-4 p-4 z-50 animate-in slide-in-from-right ${
          notification.type === 'success' ? 'border-green-500' :
          notification.type === 'error' ? 'border-red-500' : 'border-blue-500'
        }`}>
          <div className="flex items-start gap-3">
            <div className={`p-1 rounded-full ${
              notification.type === 'success' ? 'bg-green-100' :
              notification.type === 'error' ? 'bg-red-100' : 'bg-blue-100'
            }`}>
              {notification.type === 'success' ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : notification.type === 'error' ? (
                <AlertCircle className="h-5 w-5 text-red-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-blue-600" />
              )}
            </div>
            <div className="flex-1">
              <p className={`font-medium ${
                notification.type === 'success' ? 'text-green-800' :
                notification.type === 'error' ? 'text-red-800' : 'text-blue-800'
              }`}>
                {notification.message}
              </p>
              {notification.details && (
                <p className="text-sm text-gray-600 mt-1">{notification.details}</p>
              )}
            </div>
            <button
              onClick={() => setNotification(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
