import { useState, useEffect } from 'react';
import {
  FileSignature, Clock, CheckCircle, AlertCircle, RefreshCw,
  ChevronDown, ChevronRight, User, Mail, Send, X, Eye,
  Calendar, Filter, Ban, History, Inbox
} from 'lucide-react';
import { apiService } from '../../../../services/apiService';
import SendInvitationModal from './SendInvitationModal';
import {
  StatCard,
  Card,
  Badge,
  Alert,
  EmptyState,
  LoadingState,
  Pagination,
  Toolbar,
  ToolbarLeft,
  ToolbarRight,
  SearchInput,
  Select,
  Button,
  IconButton,
  ConfirmDialog,
  Strong,
  Muted,
  Text,
} from '../../../../components/ui';

/**
 * ContractsTracker - Dashboard for tracking multi-signer contracts
 *
 * Shows:
 * - Overall stats (pending, partially signed, completed)
 * - List of contracts with signer status
 * - Actions (resend, cancel, view)
 */
export default function ContractsTracker() {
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
      // Reload contracts to show updated state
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

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'sent': return 'info';
      case 'partially_signed': return 'warning';
      case 'completed': return 'success';
      case 'expired': return 'default';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'pending': return 'En attente d\'envoi';
      case 'sent': return 'Envoye';
      case 'partially_signed': return 'Signature partielle';
      case 'completed': return 'Complete';
      case 'expired': return 'Expire';
      case 'cancelled': return 'Annule';
      default: return status;
    }
  };

  const getSignerStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle size={16} strokeWidth={1.75} className="text-emerald-600" />;
      case 'opened':
        return <Eye size={16} strokeWidth={1.75} className="text-primary-600" />;
      case 'sent':
        return <Mail size={16} strokeWidth={1.75} className="text-primary-400" />;
      case 'pending':
        return <Clock size={16} strokeWidth={1.75} className="text-amber-500" />;
      case 'declined':
        return <Ban size={16} strokeWidth={1.75} className="text-red-600" />;
      default:
        return <Clock size={16} strokeWidth={1.75} className="text-gray-400" />;
    }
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

  const getStatColor = (type) => {
    switch (type) {
      case 'total': return 'blue';
      case 'pending': return 'orange';
      case 'sent': return 'blue';
      case 'in_progress': return 'orange';
      case 'completed': return 'green';
      case 'cancelled': return 'gray';
      default: return 'gray';
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <StatCard
            label="Total"
            value={stats.total}
            icon={FileSignature}
            color="blue"
          />
          <StatCard
            label="En attente"
            value={stats.pending || 0}
            icon={Inbox}
            color="orange"
          />
          <StatCard
            label="Envoyes"
            value={stats.sent}
            icon={Send}
            color="blue"
          />
          <StatCard
            label="En cours"
            value={stats.partially_signed}
            icon={Clock}
            color="orange"
          />
          <StatCard
            label="Completes"
            value={stats.completed}
            icon={CheckCircle}
            color="green"
          />
          <StatCard
            label="Annules"
            value={stats.cancelled + stats.expired}
            icon={X}
            color="gray"
          />
        </div>
      )}

      {/* Filters Toolbar */}
      <Toolbar>
        <ToolbarLeft className="flex-1">
          <SearchInput
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
            placeholder="Rechercher par nom, email..."
            className="min-w-[200px] flex-1"
          />
        </ToolbarLeft>
        <ToolbarRight>
          <div className="flex items-center gap-2">
            <Filter size={16} strokeWidth={1.75} className="text-gray-400" />
            <Select
              value={statusFilter}
              onChange={(val) => { setStatusFilter(val); setPage(1); }}
              className="w-auto"
              options={[
                { value: 'all', label: 'Tous les statuts' },
                { value: 'pending', label: "En attente d'envoi" },
                { value: 'sent', label: 'Envoyes' },
                { value: 'partially_signed', label: 'En cours' },
                { value: 'completed', label: 'Completes' },
                { value: 'cancelled', label: 'Annules' },
              ]}
            />
          </div>
          <IconButton
            icon={RefreshCw}
            onClick={() => { loadContracts(); loadStats(); }}
            title="Actualiser"
          />
        </ToolbarRight>
      </Toolbar>

      {/* Error */}
      {error && (
        <Alert variant="error">
          {error}
        </Alert>
      )}

      {/* Contracts List */}
      <Card className="p-0 overflow-hidden">
        {loading ? (
          <LoadingState message="Chargement des contrats..." />
        ) : contracts.length === 0 ? (
          <EmptyState
            icon={FileSignature}
            title="Aucun contrat trouve"
            description="Les contrats envoyes apparaitront ici"
          />
        ) : (
          <div className="divide-y divide-gray-100">
            {contracts.map((contract) => (
              <div key={contract._id} className="hover:bg-gray-50/50 transition-colors">
                {/* Contract row */}
                <div
                  className="p-4 flex items-center gap-4 cursor-pointer"
                  onClick={() => setExpandedId(expandedId === contract._id ? null : contract._id)}
                >
                  {/* Expand icon */}
                  <div className="flex-shrink-0">
                    {expandedId === contract._id ? (
                      <ChevronDown size={20} strokeWidth={1.75} className="text-gray-400" />
                    ) : (
                      <ChevronRight size={20} strokeWidth={1.75} className="text-gray-400" />
                    )}
                  </div>

                  {/* Contract info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <FileSignature size={16} strokeWidth={1.75} className="text-primary-600 flex-shrink-0" />
                      <Strong className="truncate">{contract.name}</Strong>
                    </div>
                    <Muted className="mt-0.5">
                      {contract.docuseal?.templateName}
                    </Muted>
                  </div>

                  {/* Primary association */}
                  {contract.primaryAssociation?.name && (
                    <div className="hidden md:flex items-center gap-2 text-sm text-gray-500">
                      <User size={16} strokeWidth={1.75} />
                      <Text className="truncate max-w-[150px]">
                        {contract.primaryAssociation.name}
                      </Text>
                    </div>
                  )}

                  {/* Progress */}
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-1">
                      {contract.signers?.slice(0, 4).map((signer, idx) => (
                        <div
                          key={idx}
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                            signer.status === 'completed'
                              ? 'bg-emerald-500/10 text-emerald-600'
                              : 'bg-gray-500/10 text-gray-500'
                          }`}
                          title={`${signer.role}: ${signer.status}`}
                        >
                          {signer.role?.charAt(0)}
                        </div>
                      ))}
                    </div>
                    <Muted className="text-sm">
                      {contract.completedCount}/{contract.totalSigners}
                    </Muted>
                  </div>

                  {/* Status badge */}
                  <Badge variant={getStatusBadgeVariant(contract.status)} size="lg">
                    {getStatusLabel(contract.status)}
                  </Badge>

                  {/* Date */}
                  <div className="hidden lg:flex items-center gap-1 text-sm text-gray-500">
                    <Calendar size={16} strokeWidth={1.75} />
                    {formatDate(contract.createdAt)}
                  </div>
                </div>

                {/* Expanded details */}
                {expandedId === contract._id && (
                  <div className="px-4 pb-4 bg-gray-50/50">
                    <div className="pt-4">
                      <Strong className="text-sm block mb-3">Signataires</Strong>
                      <div className="space-y-2">
                        {contract.signers?.map((signer, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between bg-white rounded-xl p-3"
                          >
                            <div className="flex items-center gap-3">
                              {getSignerStatusIcon(signer.status)}
                              <div>
                                <Strong className="text-sm">
                                  {signer.role}
                                </Strong>
                                <Muted className="text-xs">
                                  {signer.name || signer.email}
                                </Muted>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              {/* Status info */}
                              <div className="text-right text-xs">
                                {signer.status === 'completed' && signer.completedAt && (
                                  <Text className="text-emerald-600 text-xs">
                                    Signe le {formatDate(signer.completedAt)}
                                  </Text>
                                )}
                                {signer.status === 'opened' && signer.openedAt && (
                                  <Text className="text-primary-600 text-xs">
                                    Ouvert le {formatDate(signer.openedAt)}
                                  </Text>
                                )}
                                {signer.status === 'sent' && (
                                  <Text className="text-primary-500 text-xs">Invitation envoyee</Text>
                                )}
                                {signer.status === 'pending' && (
                                  <Text className="text-amber-500 text-xs">En attente d'envoi</Text>
                                )}
                              </div>

                              {/* Actions */}
                              {signer.status !== 'completed' && contract.status !== 'cancelled' && (
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleResend(contract._id, signer.email);
                                  }}
                                  disabled={resending === `${contract._id}-${signer.email}`}
                                  loading={resending === `${contract._id}-${signer.email}`}
                                >
                                  Relancer
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Contract actions */}
                      <div className="flex justify-end gap-2 mt-4 pt-4">
                        {/* Send invitations button - show if contract is pending OR if there are pending signers */}
                        {(contract.status === 'pending' || contract.signers?.some(s => s.status === 'pending')) &&
                         contract.status !== 'completed' && contract.status !== 'cancelled' && (
                          <Button
                            icon={Send}
                            onClick={(e) => {
                              e.stopPropagation();
                              setInvitationContract(contract);
                            }}
                          >
                            Envoyer les invitations
                          </Button>
                        )}
                        {contract.status !== 'completed' && contract.status !== 'cancelled' && (
                          <Button
                            variant="danger-ghost"
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowCancelConfirm(contract._id);
                            }}
                          >
                            Annuler le contrat
                          </Button>
                        )}
                        {contract.signedDocumentUrl && (
                          <a
                            href={contract.signedDocumentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary"
                          >
                            Voir le document signe
                          </a>
                        )}
                      </div>

                      {/* Events timeline */}
                      {contract.events?.length > 0 && (
                        <div className="mt-4 pt-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={History}
                            onClick={(e) => e.stopPropagation()}
                            className="mb-2"
                          >
                            Historique ({contract.events.length} evenements)
                          </Button>
                          <div className="space-y-1 max-h-40 overflow-y-auto">
                            {contract.events.slice(-5).reverse().map((event, idx) => (
                              <div key={idx} className="text-xs text-gray-500 flex items-center gap-2">
                                <span className="w-2 h-2 bg-gray-300 rounded-full" />
                                <Text>{event.type}</Text>
                                {event.signerRole && <Text className="text-gray-400">({event.signerRole})</Text>}
                                <Text className="text-gray-400">{formatDate(event.timestamp)}</Text>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <Muted>
            {pagination.total} contrat{pagination.total > 1 ? 's' : ''}
          </Muted>
          <Pagination
            currentPage={page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
            showInfo={false}
          />
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      <ConfirmDialog
        isOpen={!!showCancelConfirm}
        onClose={() => setShowCancelConfirm(null)}
        onConfirm={() => handleCancel(showCancelConfirm)}
        title="Annuler le contrat ?"
        message="Le contrat sera annule et les signataires ne pourront plus y acceder. Cette action ne peut pas etre annulee."
        confirmLabel="Oui, annuler"
        cancelLabel="Non, garder"
        variant="danger"
        icon={AlertCircle}
      />

      {/* Send Invitation Modal */}
      <SendInvitationModal
        isOpen={!!invitationContract}
        onClose={() => setInvitationContract(null)}
        contract={invitationContract}
        onSuccess={() => {
          loadContracts();
          loadStats();
        }}
      />
    </div>
  );
}
