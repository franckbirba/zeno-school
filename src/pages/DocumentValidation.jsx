import React, { useState, useEffect } from 'react';
import {
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Eye,
  Download,
  Filter,
  Search,
  User,
  Calendar
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const STATUS_CONFIG = {
  pending: {
    label: 'En attente',
    color: 'bg-amber-100 text-amber-700 border-amber-200',
    icon: Clock,
  },
  approved: {
    label: 'Approuvé',
    color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    icon: CheckCircle,
  },
  rejected: {
    label: 'Rejeté',
    color: 'bg-red-100 text-red-700 border-red-200',
    icon: XCircle,
  },
};

const DOCUMENT_TYPES = {
  id_card: 'Carte d\'identité',
  birth_certificate: 'Acte de naissance',
  photo: 'Photo d\'identité',
  diploma: 'Diplôme',
  transcript: 'Relevé de notes',
  motivation_letter: 'Lettre de motivation',
  cv: 'CV',
  medical: 'Certificat médical',
  other: 'Autre document',
};

function DocumentCard({ document, entity, entityType, onValidate, onReject }) {
  const [showValidation, setShowValidation] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  const StatusIcon = STATUS_CONFIG[document.status].icon;

  const handleValidate = async () => {
    await onValidate(entity._id || entity.id, document._id || document.id, 'approved');
    setShowValidation(false);
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      alert('Veuillez saisir une raison de rejet');
      return;
    }
    await onReject(entity._id || entity.id, document._id || document.id, 'rejected', rejectionReason);
    setShowValidation(false);
    setRejectionReason('');
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <FileText size={20} className="text-gray-400 flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <h4 className="font-medium text-gray-900">{DOCUMENT_TYPES[document.type] || document.type}</h4>
            <p className="text-sm text-gray-500 truncate">{document.name}</p>
          </div>
        </div>
        <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${STATUS_CONFIG[document.status].color}`}>
          <StatusIcon size={12} />
          {STATUS_CONFIG[document.status].label}
        </span>
      </div>

      {/* Entity info */}
      <div className="mb-3 p-3 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-2 text-sm">
          <User size={14} className="text-gray-500" />
          <span className="font-medium text-gray-900">
            {entity.firstName} {entity.lastName}
          </span>
          <span className="text-gray-500">•</span>
          <span className="text-gray-600">{entity.email}</span>
        </div>
        {entity.matricule && (
          <div className="text-xs text-gray-500 mt-1">
            Matricule: {entity.matricule}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
        <div className="flex items-center gap-1">
          <Calendar size={12} />
          {new Date(document.uploadedAt).toLocaleDateString('fr-FR')}
        </div>
        <span className="px-2 py-0.5 bg-gray-100 rounded text-gray-700">
          {entityType === 'candidate' ? 'Candidat' : 'Étudiant'}
        </span>
      </div>

      {document.status === 'rejected' && document.rejectionReason && (
        <div className="mb-3 p-2 bg-red-50 border border-red-100 rounded-lg">
          <p className="text-xs text-red-900">
            <strong>Raison du rejet:</strong> {document.rejectionReason}
          </p>
        </div>
      )}

      {document.status === 'pending' && !showValidation && (
        <div className="flex gap-2">
          <button
            onClick={() => setShowValidation(true)}
            className="flex-1 py-2 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 transition-colors font-medium text-sm"
          >
            Examiner
          </button>
          <button
            onClick={() => window.open(document.url, '_blank')}
            className="p-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Eye size={16} />
          </button>
        </div>
      )}

      {showValidation && (
        <div className="space-y-3">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-xs text-blue-900 mb-2">
              <strong>Action requise:</strong> Validez ou rejetez ce document
            </p>
            <button
              onClick={() => window.open(document.url, '_blank')}
              className="text-xs text-blue-700 hover:text-blue-800 underline flex items-center gap-1"
            >
              <Eye size={12} /> Ouvrir le document
            </button>
          </div>

          <textarea
            placeholder="Raison du rejet (obligatoire pour rejeter)"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            rows="2"
          />

          <div className="flex gap-2">
            <button
              onClick={handleValidate}
              className="flex-1 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors font-medium text-sm flex items-center justify-center gap-1"
            >
              <CheckCircle size={16} />
              Approuver
            </button>
            <button
              onClick={handleReject}
              className="flex-1 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors font-medium text-sm flex items-center justify-center gap-1"
            >
              <XCircle size={16} />
              Rejeter
            </button>
            <button
              onClick={() => {
                setShowValidation(false);
                setRejectionReason('');
              }}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm"
            >
              Annuler
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DocumentValidation() {
  const { user } = useAuthStore();
  const [pendingDocuments, setPendingDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, approved, rejected
  const [typeFilter, setTypeFilter] = useState('all'); // all, candidate, student
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPendingDocuments();
  }, []);

  const fetchPendingDocuments = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/documents/pending');
      if (response.ok) {
        const data = await response.json();
        setPendingDocuments(data.pending || []);
      }
    } catch (error) {
      console.error('Error fetching pending documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleValidate = async (entityId, documentId, status) => {
    const entity = pendingDocuments.find(p => (p._id || p.id) === entityId);
    if (!entity) return;

    const endpoint = `http://localhost:3001/api/documents/${entity.type}/${entityId}/${documentId}/validate`;

    try {
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          validatedBy: user?.name || user?.email,
        }),
      });

      if (response.ok) {
        await fetchPendingDocuments();
      }
    } catch (error) {
      console.error('Error validating document:', error);
    }
  };

  const handleReject = async (entityId, documentId, status, rejectionReason) => {
    const entity = pendingDocuments.find(p => (p._id || p.id) === entityId);
    if (!entity) return;

    const endpoint = `http://localhost:3001/api/documents/${entity.type}/${entityId}/${documentId}/validate`;

    try {
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          rejectionReason,
          validatedBy: user?.name || user?.email,
        }),
      });

      if (response.ok) {
        await fetchPendingDocuments();
      }
    } catch (error) {
      console.error('Error rejecting document:', error);
    }
  };

  // Flatten documents with entity info
  const allDocuments = pendingDocuments.flatMap(entity =>
    entity.documents.map(doc => ({
      ...doc,
      entity: entity,
      entityType: entity.type,
    }))
  );

  // Apply filters
  const filteredDocuments = allDocuments
    .filter(doc => {
      if (filter !== 'all' && doc.status !== filter) return false;
      if (typeFilter !== 'all' && doc.entityType !== typeFilter) return false;
      if (searchTerm && !(
        doc.entity.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.entity.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.entity.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.entity.matricule?.toLowerCase().includes(searchTerm.toLowerCase())
      )) return false;
      return true;
    });

  const stats = {
    pending: allDocuments.filter(d => d.status === 'pending').length,
    approved: allDocuments.filter(d => d.status === 'approved').length,
    rejected: allDocuments.filter(d => d.status === 'rejected').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Validation des documents</h1>
          <p className="text-gray-600">
            Examinez et validez les documents administratifs soumis par les candidats et étudiants
          </p>
        </div>
        <button
          onClick={fetchPendingDocuments}
          className="px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors flex items-center gap-2"
        >
          <AlertCircle size={18} />
          Actualiser
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-amber-600 mb-1">En attente</p>
              <p className="text-3xl font-bold text-amber-700">{stats.pending}</p>
            </div>
            <Clock size={32} className="text-amber-500" />
          </div>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-emerald-600 mb-1">Approuvés</p>
              <p className="text-3xl font-bold text-emerald-700">{stats.approved}</p>
            </div>
            <CheckCircle size={32} className="text-emerald-500" />
          </div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-600 mb-1">Rejetés</p>
              <p className="text-3xl font-bold text-red-700">{stats.rejected}</p>
            </div>
            <XCircle size={32} className="text-red-500" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Search size={14} className="inline mr-1" />
              Rechercher
            </label>
            <input
              type="text"
              placeholder="Nom, email, matricule..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Filter size={14} className="inline mr-1" />
              Statut
            </label>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">Tous</option>
              <option value="pending">En attente</option>
              <option value="approved">Approuvés</option>
              <option value="rejected">Rejetés</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Filter size={14} className="inline mr-1" />
              Type
            </label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="all">Tous</option>
              <option value="candidate">Candidats</option>
              <option value="student">Étudiants</option>
            </select>
          </div>
        </div>
      </div>

      {/* Documents list */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="font-bold text-gray-900 mb-4">
          Documents ({filteredDocuments.length})
        </h3>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent mx-auto"></div>
            <p className="text-gray-500 mt-4">Chargement...</p>
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="text-center py-12">
            <FileText size={48} className="text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Aucun document à afficher</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredDocuments.map(doc => (
              <DocumentCard
                key={`${doc.entityType}-${doc.entity._id || doc.entity.id}-${doc._id || doc.id}`}
                document={doc}
                entity={doc.entity}
                entityType={doc.entityType}
                onValidate={handleValidate}
                onReject={handleReject}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
