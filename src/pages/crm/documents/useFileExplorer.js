import { useState, useEffect } from 'react';
import { useToast } from '../../../components/ui';
import apiService from '../../../services/apiService';
import { useURLSearch, useURLFilter, useURLPage } from '../../../hooks/useURLState';
import { documentTypeConfig, statusConfig } from './fileExplorerConstants';

export default function useFileExplorer() {
  // Data state
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(null);

  // Search and filter state
  const [searchQuery, setSearchQuery] = useURLSearch();
  const [selectedType, setSelectedType] = useURLFilter('type', '');
  const [selectedPromotion, setSelectedPromotion] = useURLFilter('promotion', '');
  const [selectedStatus, setSelectedStatus] = useURLFilter('status', '');
  const [dateFrom, setDateFrom] = useURLFilter('dateFrom', '');
  const [dateTo, setDateTo] = useURLFilter('dateTo', '');
  const [selectedTags, setSelectedTags] = useState([]);

  // Pagination
  const [page, setPage] = useURLPage();
  const [pagination, setPagination] = useState(null);

  // UI state
  const [showFilters, setShowFilters] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [viewUrl, setViewUrl] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [showSyncConfirm, setShowSyncConfirm] = useState(false);

  // Toast notifications
  const { showToast, toastProps } = useToast();

  // --- Effects ---

  // Fetch filters on mount
  useEffect(() => {
    fetchFilters();
    fetchStats();
  }, []);

  // Fetch documents when filters change
  useEffect(() => {
    fetchDocuments();
  }, [searchQuery, selectedType, selectedPromotion, selectedStatus, dateFrom, dateTo, selectedTags, page]);

  // --- Async functions ---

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

  // --- Synchronous functions ---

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

  const handleRemoveFilter = (filter) => {
    switch (filter.key) {
      case 'search': setSearchQuery(''); break;
      case 'type': setSelectedType(''); break;
      case 'promotion': setSelectedPromotion(''); break;
      case 'status': setSelectedStatus(''); break;
    }
    setPage(1);
  };

  // --- Utility functions ---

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

  // --- Computed values ---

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

  return {
    // Data
    documents,
    loading,
    error,
    stats,
    filters,
    pagination,

    // Filters
    searchQuery, setSearchQuery,
    selectedType, setSelectedType,
    selectedPromotion, setSelectedPromotion,
    selectedStatus, setSelectedStatus,
    dateFrom, setDateFrom,
    dateTo, setDateTo,
    selectedTags, setSelectedTags,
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
  };
}
