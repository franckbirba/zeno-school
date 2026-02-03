import { useState, useEffect } from 'react';
import {
  FileSignature, Clock, CheckCircle, AlertCircle, RefreshCw,
  ChevronDown, ChevronRight, User, Mail, Send, X, Eye,
  Calendar, Filter, Search, Ban, History, Inbox
} from 'lucide-react';
import { apiService } from '../../services/apiService';
import SendInvitationModal from './SendInvitationModal';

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

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-orange-600 bg-orange-100';
      case 'sent': return 'text-blue-600 bg-blue-100';
      case 'partially_signed': return 'text-amber-600 bg-amber-100';
      case 'completed': return 'text-green-600 bg-green-100';
      case 'expired': return 'text-gray-600 bg-gray-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'pending': return 'En attente d\'envoi';
      case 'sent': return 'Envoyé';
      case 'partially_signed': return 'Signature partielle';
      case 'completed': return 'Complété';
      case 'expired': return 'Expiré';
      case 'cancelled': return 'Annulé';
      default: return status;
    }
  };

  const getSignerStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'opened':
        return <Eye className="h-4 w-4 text-blue-600" />;
      case 'sent':
        return <Mail className="h-4 w-4 text-blue-400" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-orange-400" />;
      case 'declined':
        return <Ban className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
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

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <StatCard
            label="Total"
            value={stats.total}
            icon={FileSignature}
            color="indigo"
          />
          <StatCard
            label="En attente"
            value={stats.pending || 0}
            icon={Inbox}
            color="orange"
          />
          <StatCard
            label="Envoyés"
            value={stats.sent}
            icon={Send}
            color="blue"
          />
          <StatCard
            label="En cours"
            value={stats.partially_signed}
            icon={Clock}
            color="amber"
          />
          <StatCard
            label="Complétés"
            value={stats.completed}
            icon={CheckCircle}
            color="green"
          />
          <StatCard
            label="Annulés"
            value={stats.cancelled + stats.expired}
            icon={X}
            color="gray"
          />
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-wrap gap-4 items-center">
          {/* Search */}
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
              placeholder="Rechercher par nom, email..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>

          {/* Status filter */}
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="all">Tous les statuts</option>
              <option value="pending">En attente d'envoi</option>
              <option value="sent">Envoyés</option>
              <option value="partially_signed">En cours</option>
              <option value="completed">Complétés</option>
              <option value="cancelled">Annulés</option>
            </select>
          </div>

          {/* Refresh */}
          <button
            onClick={() => { loadContracts(); loadStats(); }}
            className="p-2 hover:bg-gray-100 rounded-lg"
            title="Actualiser"
          >
            <RefreshCw className="h-4 w-4 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-red-600" />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Contracts List */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <RefreshCw className="h-8 w-8 text-gray-400 animate-spin mx-auto mb-2" />
            <p className="text-gray-500">Chargement...</p>
          </div>
        ) : contracts.length === 0 ? (
          <div className="p-8 text-center">
            <FileSignature className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">Aucun contrat trouvé</p>
            <p className="text-gray-400 text-sm mt-1">
              Les contrats envoyés apparaîtront ici
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {contracts.map((contract) => (
              <div key={contract._id} className="hover:bg-gray-50">
                {/* Contract row */}
                <div
                  className="p-4 flex items-center gap-4 cursor-pointer"
                  onClick={() => setExpandedId(expandedId === contract._id ? null : contract._id)}
                >
                  {/* Expand icon */}
                  <div className="flex-shrink-0">
                    {expandedId === contract._id ? (
                      <ChevronDown className="h-5 w-5 text-gray-400" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-gray-400" />
                    )}
                  </div>

                  {/* Contract info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <FileSignature className="h-4 w-4 text-indigo-600 flex-shrink-0" />
                      <p className="font-medium text-gray-900 truncate">{contract.name}</p>
                    </div>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {contract.docuseal?.templateName}
                    </p>
                  </div>

                  {/* Primary association */}
                  {contract.primaryAssociation?.name && (
                    <div className="hidden md:flex items-center gap-2 text-sm text-gray-600">
                      <User className="h-4 w-4" />
                      <span className="truncate max-w-[150px]">
                        {contract.primaryAssociation.name}
                      </span>
                    </div>
                  )}

                  {/* Progress */}
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-1">
                      {contract.signers?.slice(0, 4).map((signer, idx) => (
                        <div
                          key={idx}
                          className={`w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-xs font-medium ${
                            signer.status === 'completed'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-500'
                          }`}
                          title={`${signer.role}: ${signer.status}`}
                        >
                          {signer.role?.charAt(0)}
                        </div>
                      ))}
                    </div>
                    <span className="text-sm text-gray-500">
                      {contract.completedCount}/{contract.totalSigners}
                    </span>
                  </div>

                  {/* Status badge */}
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(contract.status)}`}>
                    {getStatusLabel(contract.status)}
                  </span>

                  {/* Date */}
                  <div className="hidden lg:flex items-center gap-1 text-sm text-gray-500">
                    <Calendar className="h-4 w-4" />
                    {formatDate(contract.createdAt)}
                  </div>
                </div>

                {/* Expanded details */}
                {expandedId === contract._id && (
                  <div className="px-4 pb-4 bg-gray-50 border-t border-gray-200">
                    <div className="pt-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-3">Signataires</h4>
                      <div className="space-y-2">
                        {contract.signers?.map((signer, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between bg-white rounded-lg p-3 border border-gray-200"
                          >
                            <div className="flex items-center gap-3">
                              {getSignerStatusIcon(signer.status)}
                              <div>
                                <p className="text-sm font-medium text-gray-900">
                                  {signer.role}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {signer.name || signer.email}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              {/* Status info */}
                              <div className="text-right text-xs">
                                {signer.status === 'completed' && signer.completedAt && (
                                  <p className="text-green-600">
                                    Signé le {formatDate(signer.completedAt)}
                                  </p>
                                )}
                                {signer.status === 'opened' && signer.openedAt && (
                                  <p className="text-blue-600">
                                    Ouvert le {formatDate(signer.openedAt)}
                                  </p>
                                )}
                                {signer.status === 'sent' && (
                                  <p className="text-blue-500">Invitation envoyée</p>
                                )}
                                {signer.status === 'pending' && (
                                  <p className="text-orange-500">En attente d'envoi</p>
                                )}
                              </div>

                              {/* Actions */}
                              {signer.status !== 'completed' && contract.status !== 'cancelled' && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleResend(contract._id, signer.email);
                                  }}
                                  disabled={resending === `${contract._id}-${signer.email}`}
                                  className="px-2 py-1 text-xs bg-indigo-100 text-indigo-700 rounded hover:bg-indigo-200 disabled:opacity-50"
                                >
                                  {resending === `${contract._id}-${signer.email}` ? (
                                    <RefreshCw className="h-3 w-3 animate-spin" />
                                  ) : (
                                    'Relancer'
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Contract actions */}
                      <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-gray-200">
                        {/* Send invitations button - show if contract is pending OR if there are pending signers */}
                        {(contract.status === 'pending' || contract.signers?.some(s => s.status === 'pending')) &&
                         contract.status !== 'completed' && contract.status !== 'cancelled' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setInvitationContract(contract);
                            }}
                            className="flex items-center gap-2 px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                          >
                            <Send className="h-4 w-4" />
                            Envoyer les invitations
                          </button>
                        )}
                        {contract.status !== 'completed' && contract.status !== 'cancelled' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowCancelConfirm(contract._id);
                            }}
                            className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                          >
                            Annuler le contrat
                          </button>
                        )}
                        {contract.signedDocumentUrl && (
                          <a
                            href={contract.signedDocumentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                          >
                            Voir le document signé
                          </a>
                        )}
                      </div>

                      {/* Events timeline */}
                      {contract.events?.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <button
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center gap-2 text-sm text-gray-600 mb-2"
                          >
                            <History className="h-4 w-4" />
                            Historique ({contract.events.length} événements)
                          </button>
                          <div className="space-y-1 max-h-40 overflow-y-auto">
                            {contract.events.slice(-5).reverse().map((event, idx) => (
                              <div key={idx} className="text-xs text-gray-500 flex items-center gap-2">
                                <span className="w-2 h-2 bg-gray-300 rounded-full" />
                                <span>{event.type}</span>
                                {event.signerRole && <span className="text-gray-400">({event.signerRole})</span>}
                                <span className="text-gray-400">{formatDate(event.timestamp)}</span>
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
      </div>

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            {pagination.total} contrat{pagination.total > 1 ? 's' : ''}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50"
            >
              Précédent
            </button>
            <span className="text-sm text-gray-600">
              Page {page} sur {pagination.totalPages}
            </span>
            <button
              onClick={() => setPage(Math.min(pagination.totalPages, page + 1))}
              disabled={page >= pagination.totalPages}
              className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50"
            >
              Suivant
            </button>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {showCancelConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Annuler le contrat ?</h3>
                <p className="text-sm text-gray-500">Cette action est irréversible</p>
              </div>
            </div>
            <p className="text-gray-600 mb-6">
              Le contrat sera annulé et les signataires ne pourront plus y accéder.
              Cette action ne peut pas être annulée.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowCancelConfirm(null)}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                Non, garder
              </button>
              <button
                onClick={() => handleCancel(showCancelConfirm)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Oui, annuler
              </button>
            </div>
          </div>
        </div>
      )}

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

// Stat card component
function StatCard({ label, value, icon: Icon, color }) {
  const colors = {
    indigo: 'bg-indigo-100 text-indigo-600',
    blue: 'bg-blue-100 text-blue-600',
    amber: 'bg-amber-100 text-amber-600',
    green: 'bg-green-100 text-green-600',
    gray: 'bg-gray-100 text-gray-600',
    orange: 'bg-orange-100 text-orange-600',
  };

  return (
    <div className="bg-white rounded-xl p-4 border border-gray-200">
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-lg ${colors[color]}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-sm text-gray-500">{label}</p>
        </div>
      </div>
    </div>
  );
}
