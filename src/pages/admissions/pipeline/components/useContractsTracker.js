import { useState, useEffect } from 'react';
import { apiService } from '../../../../services/apiService';

export default function useContractsTracker() {
  const [contracts, setContracts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  // Expanded contract details
  const [expandedId, setExpandedId] = useState(null);

  // Action states
  const [resending, setResending] = useState(null);

  // Confirmation modal
  const [showCancelConfirm, setShowCancelConfirm] = useState(null);

  // Invitation modal
  const [invitationContract, setInvitationContract] = useState(null);

  useEffect(() => {
    loadContracts();
    loadStats();
  }, [statusFilter, searchQuery, page]);

  const loadContracts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (searchQuery) params.append('search', searchQuery);
      params.append('page', page);
      params.append('limit', 20);

      const result = await apiService.get(`/contracts?${params.toString()}`);
      if (result.success) {
        setContracts(result.contracts);
        setPagination(result.pagination);
      }
    } catch (err) {
      console.error('Error loading contracts:', err);
      setError('Erreur lors du chargement des contrats');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const result = await apiService.get('/contracts/stats');
      if (result.success) {
        setStats(result.stats);
      }
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  };

  const handleResend = async (contractId, signerEmail) => {
    setResending(`${contractId}-${signerEmail}`);
    try {
      await apiService.post(`/contracts/${contractId}/resend/${signerEmail}`);
      loadContracts();
    } catch (err) {
      console.error('Error resending:', err);
    } finally {
      setResending(null);
    }
  };

  const handleCancel = async (contractId) => {
    try {
      await apiService.post(`/contracts/${contractId}/cancel`);
      setShowCancelConfirm(null);
      loadContracts();
      loadStats();
    } catch (err) {
      console.error('Error cancelling:', err);
    }
  };

  const refresh = () => {
    loadContracts();
    loadStats();
  };

  const onSuccess = () => {
    loadContracts();
    loadStats();
  };

  return {
    // Data
    contracts,
    stats,
    loading,
    error,
    // Filters
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    page,
    setPage,
    pagination,
    // UI state
    expandedId,
    setExpandedId,
    resending,
    showCancelConfirm,
    setShowCancelConfirm,
    invitationContract,
    setInvitationContract,
    // Actions
    handleResend,
    handleCancel,
    refresh,
    onSuccess,
  };
}
