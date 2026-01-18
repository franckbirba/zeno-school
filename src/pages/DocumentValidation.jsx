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
  Calendar,
  X,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Briefcase
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { apiUrl } from '../config/api';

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

function CandidateDetailsModal({ candidate, document, token, onClose }) {
  const [documentUrl, setDocumentUrl] = useState(null);
  const [loadingUrl, setLoadingUrl] = useState(false);

  useEffect(() => {
    if (document && token) {
      loadDocumentUrl();
    }
  }, [document, token]);

  const loadDocumentUrl = async () => {
    setLoadingUrl(true);
    try {
      const response = await fetch(
        apiUrl(`api/documents/candidate/${candidate._id || candidate.id}/${document._id || document.id}/view`),
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setDocumentUrl(data.url);
      }
    } catch (error) {
      console.error('Error loading document URL:', error);
    } finally {
      setLoadingUrl(false);
    }
  };

  if (!candidate) return null;

  // Déterminer les champs pertinents selon le type de document
  const getRelevantFields = () => {
    if (!document) {
      return null;
    }

    switch (document.type) {
      case 'id_card':
        return {
          title: 'Vérification Pièce d\'identité',
          fields: [
            { label: 'Nom de famille', value: candidate.lastName },
            { label: 'Prénom(s)', value: candidate.firstName },
            { label: 'Prénom préféré', value: candidate.preferredName },
            { label: 'Date de naissance', value: candidate.dateOfBirth ? new Date(candidate.dateOfBirth).toLocaleDateString('fr-FR') : null },
            { label: 'Lieu de naissance', value: candidate.birthPlace },
            { label: 'Nationalité', value: candidate.nationality },
            { label: 'Genre', value: candidate.gender },
            { label: 'Adresse complète', value: candidate.address },
            { label: 'Code postal', value: candidate.postalCode },
            { label: 'Ville', value: candidate.city },
            { label: 'Pays de résidence', value: candidate.country },
            { label: 'Âge', value: candidate.age },
          ]
        };

      case 'diploma':
        return {
          title: 'Vérification Diplôme',
          fields: [
            { label: 'Nom du titulaire', value: `${candidate.firstName} ${candidate.lastName}` },
            { label: 'Date de naissance', value: candidate.dateOfBirth ? new Date(candidate.dateOfBirth).toLocaleDateString('fr-FR') : null },
            { label: 'Type de diplôme', value: candidate.bac?.bacType },
            { label: 'Série', value: candidate.bac?.series },
            { label: 'Spécialité', value: candidate.bac?.specialty },
            { label: 'Numéro du diplôme', value: candidate.bac?.number },
            { label: 'Année d\'obtention', value: candidate.bac?.year },
            { label: 'Nationalité du diplôme', value: candidate.bac?.nationality },
            { label: 'Établissement', value: candidate.bac?.highSchool?.name },
            { label: 'Ville de l\'établissement', value: candidate.bac?.highSchool?.city },
            { label: 'Pays de l\'établissement', value: candidate.bac?.highSchool?.country },
            { label: 'Études supérieures antérieures', value: candidate.higherEducation?.hasStudies ? 'Oui' : 'Non' },
            { label: 'Programme supérieur', value: candidate.higherEducation?.program },
            { label: 'Diplôme supérieur obtenu', value: candidate.higherEducation?.diploma },
            { label: 'Université', value: candidate.higherEducation?.university?.name },
          ]
        };

      default:
        return {
          title: 'Informations complètes du candidat',
          sections: [
            {
              title: 'Identité',
              fields: [
                { label: 'Nom de famille', value: candidate.lastName },
                { label: 'Prénom(s)', value: candidate.firstName },
                { label: 'Prénom préféré', value: candidate.preferredName },
                { label: 'Genre', value: candidate.gender },
                { label: 'Date de naissance', value: candidate.dateOfBirth ? new Date(candidate.dateOfBirth).toLocaleDateString('fr-FR') : null },
                { label: 'Lieu de naissance', value: candidate.birthPlace },
                { label: 'Nationalité', value: candidate.nationality },
                { label: 'Âge', value: candidate.age },
              ]
            },
            {
              title: 'Contact et Adresse',
              fields: [
                { label: 'Email', value: candidate.email },
                { label: 'Téléphone', value: candidate.phone },
                { label: 'Adresse', value: candidate.address },
                { label: 'Code postal', value: candidate.postalCode },
                { label: 'Ville', value: candidate.city },
                { label: 'Pays', value: candidate.country },
              ]
            },
            {
              title: 'Parcours scolaire',
              fields: [
                { label: 'Type de diplôme', value: candidate.bac?.bacType },
                { label: 'Série', value: candidate.bac?.series },
                { label: 'Année d\'obtention', value: candidate.bac?.year },
                { label: 'Lycée', value: candidate.bac?.highSchool?.name },
              ]
            },
            {
              title: 'Référent légal',
              fields: [
                { label: 'Nom complet', value: candidate.legalGuardian?.name || `${candidate.legalGuardian?.firstName} ${candidate.legalGuardian?.lastName}` },
                { label: 'Lien de parenté', value: candidate.legalGuardian?.relation || candidate.legalGuardian?.relationship },
                { label: 'Profession', value: candidate.legalGuardian?.occupation || candidate.legalGuardian?.job },
                { label: 'Email', value: candidate.legalGuardian?.email },
                { label: 'Téléphone', value: candidate.legalGuardian?.phone },
              ]
            },
            {
              title: 'Référent financier',
              fields: [
                { label: 'Nom complet', value: candidate.financialGuardian?.name || `${candidate.financialGuardian?.firstName} ${candidate.financialGuardian?.lastName}` },
                { label: 'Lien de parenté', value: candidate.financialGuardian?.relation || candidate.financialGuardian?.relationship },
                { label: 'Profession', value: candidate.financialGuardian?.occupation || candidate.financialGuardian?.job },
                { label: 'Email', value: candidate.financialGuardian?.email },
                { label: 'Téléphone', value: candidate.financialGuardian?.phone },
              ]
            }
          ]
        };
    }
  };

  const relevantFields = getRelevantFields();

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-7xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {candidate.firstName} {candidate.lastName}
            </h2>
            <p className="text-sm text-gray-500">
              {document ? DOCUMENT_TYPES[document.type] || document.type : 'Fiche candidat'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content - Two columns */}
        <div className="flex-1 overflow-hidden grid grid-cols-2 gap-6 p-6">
          {/* Left column - Candidate info */}
          <div className="overflow-y-auto pr-4">
            {relevantFields && (
              <div className="space-y-4">
                <h3 className="font-semibold text-lg text-gray-900 mb-4 sticky top-0 bg-white pb-2">
                  {relevantFields.title}
                </h3>

                {/* Affichage selon structure (fields simple ou sections) */}
                {relevantFields.fields ? (
                  // Structure simple avec liste de champs
                  <div className="space-y-3">
                    {relevantFields.fields.map((field, index) => (
                      field.value && (
                        <div key={index} className="bg-gray-50 rounded-lg p-3">
                          <span className="text-xs text-gray-500 block mb-1">{field.label}</span>
                          <p className="font-medium text-gray-900">{field.value}</p>
                        </div>
                      )
                    ))}
                  </div>
                ) : relevantFields.sections ? (
                  // Structure avec sections
                  <div className="space-y-6">
                    {relevantFields.sections.map((section, sectionIndex) => {
                      const hasValues = section.fields.some(f => f.value);
                      if (!hasValues) return null;

                      return (
                        <div key={sectionIndex} className="border-l-4 border-primary-500 pl-4">
                          <h4 className="font-semibold text-gray-900 mb-3">{section.title}</h4>
                          <div className="space-y-3">
                            {section.fields.map((field, fieldIndex) => (
                              field.value && (
                                <div key={fieldIndex} className="bg-gray-50 rounded-lg p-3">
                                  <span className="text-xs text-gray-500 block mb-1">{field.label}</span>
                                  <p className="font-medium text-gray-900">{field.value}</p>
                                </div>
                              )
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : null}

                {/* Informations complémentaires pour id_card et diploma */}
                {(document.type === 'id_card' || document.type === 'diploma') && (
                  <>
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <h4 className="font-semibold text-gray-900 mb-3">Contact</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Mail size={14} className="text-gray-400" />
                          <span className="text-gray-900">{candidate.email}</span>
                        </div>
                        {candidate.phone && (
                          <div className="flex items-center gap-2">
                            <Phone size={14} className="text-gray-400" />
                            <span className="text-gray-900">{candidate.phone}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {candidate.program && (
                      <div className="mt-4">
                        <h4 className="font-semibold text-gray-900 mb-2">Programme</h4>
                        <p className="text-gray-900">{candidate.program}</p>
                        {candidate.intake && (
                          <p className="text-sm text-gray-600 mt-1">Rentrée: {candidate.intake}</p>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          {/* Right column - Document preview */}
          <div className="overflow-hidden bg-gray-100 rounded-xl flex items-center justify-center">
            {loadingUrl ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent mx-auto mb-4"></div>
                <p className="text-gray-500">Chargement du document...</p>
              </div>
            ) : documentUrl ? (
              <iframe
                src={documentUrl}
                className="w-full h-full"
                title="Document preview"
              />
            ) : document ? (
              <div className="text-center py-12">
                <FileText size={48} className="text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Impossible de charger le document</p>
                <button
                  onClick={() => window.open(documentUrl, '_blank')}
                  className="mt-4 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
                >
                  Ouvrir dans un nouvel onglet
                </button>
              </div>
            ) : (
              <div className="text-center py-12">
                <FileText size={48} className="text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Aucun document sélectionné</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex-shrink-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-between items-center">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
          >
            Fermer
          </button>
          {document && documentUrl && (
            <button
              onClick={() => window.open(documentUrl, '_blank')}
              className="px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors flex items-center gap-2"
            >
              <Eye size={16} />
              Ouvrir en plein écran
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function DocumentCard({ document, entity, entityType, onValidate, onReject, token, onViewCandidate }) {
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

  const handleViewDocument = async () => {
    try {
      const response = await fetch(apiUrl(`api/documents/${entityType}/${entity._id || entity.id}/${document._id || document.id}/view`), {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la récupération de l\'URL du document');
      }

      const data = await response.json();
      window.open(data.url, '_blank');
    } catch (error) {
      console.error('Error viewing document:', error);
      alert('Erreur lors de l\'ouverture du document');
    }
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
          <button
            onClick={() => entityType === 'candidate' && onViewCandidate(entity, document)}
            className={`font-medium ${entityType === 'candidate' ? 'text-primary-600 hover:text-primary-700 hover:underline cursor-pointer' : 'text-gray-900'}`}
          >
            {entity.firstName} {entity.lastName}
          </button>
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
            onClick={handleViewDocument}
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
              onClick={handleViewDocument}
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
  const { user, token } = useAuthStore();
  const [pendingDocuments, setPendingDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, approved, rejected
  const [typeFilter, setTypeFilter] = useState('all'); // all, candidate, student
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [selectedDocument, setSelectedDocument] = useState(null);

  const handleViewCandidate = (candidate, document) => {
    setSelectedCandidate(candidate);
    setSelectedDocument(document);
  };

  const handleCloseModal = () => {
    setSelectedCandidate(null);
    setSelectedDocument(null);
  };

  useEffect(() => {
    fetchPendingDocuments();
  }, []);

  const fetchPendingDocuments = async () => {
    setLoading(true);
    try {
      const response = await fetch(apiUrl('api/documents/pending'), {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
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

    const endpoint = apiUrl(`api/documents/${entity.type}/${entityId}/${documentId}/validate`);

    try {
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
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

    const endpoint = apiUrl(`api/documents/${entity.type}/${entityId}/${documentId}/validate`);

    try {
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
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
      {/* Candidate Details Modal */}
      {selectedCandidate && (
        <CandidateDetailsModal
          candidate={selectedCandidate}
          document={selectedDocument}
          token={token}
          onClose={handleCloseModal}
        />
      )}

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
                token={token}
                onViewCandidate={handleViewCandidate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
