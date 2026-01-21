import { useState } from 'react';
import { Upload, FileText, CheckCircle, XCircle, Clock, AlertCircle, Eye, X } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { getApiUrl } from '../config/api';

const getDiplomaLabel = (type) => {
  const labels = {
    bac: 'Baccalauréat',
    bachelor: 'Bachelor / Licence',
    master: 'Master'
  };
  return labels[type] || 'Diplôme';
};

const DOCUMENT_TYPES = {
  candidate: [
    { id: 'id_card', label: 'Carte d\'identité', required: true },
    { id: 'diploma', label: 'Diplôme', required: false },
  ],
  student: [
    { id: 'id_card', label: 'Carte d\'identité', required: true },
    { id: 'birth_certificate', label: 'Acte de naissance', required: true },
    { id: 'photo', label: 'Photo d\'identité', required: true },
    { id: 'diploma', label: 'Diplôme', required: true },
    { id: 'transcript', label: 'Relevé de notes', required: true },
    { id: 'medical', label: 'Certificat médical', required: false },
    { id: 'other', label: 'Autre document', required: false },
  ],
};

const STATUS_CONFIG = {
  pending: {
    label: 'En attente',
    color: 'text-amber-700 bg-amber-100',
    icon: Clock,
  },
  approved: {
    label: 'Approuvé',
    color: 'text-emerald-700 bg-emerald-100',
    icon: CheckCircle,
  },
  rejected: {
    label: 'Rejeté',
    color: 'text-red-700 bg-red-100',
    icon: XCircle,
  },
};

export default function DocumentUpload({ entityId, entityType, documents = [], onUpload, onRefresh, requiredDiploma }) {
  const { token } = useAuthStore();
  const [selectedType, setSelectedType] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);

  // Adapter les types de documents selon le diplôme requis
  const baseDocumentTypes = DOCUMENT_TYPES[entityType] || [];
  const documentTypes = baseDocumentTypes.map(doc => {
    if (doc.id === 'diploma') {
      return {
        ...doc,
        label: requiredDiploma ? getDiplomaLabel(requiredDiploma) : 'Diplôme',
        required: !!requiredDiploma, // Requis seulement si un diplôme est spécifié
      };
    }
    return doc;
  }).filter(doc => {
    // Si pas de diplôme requis, on ne montre pas le champ diplôme
    if (doc.id === 'diploma' && !requiredDiploma) return false;
    return true;
  });

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Vérifier la taille (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      setError('Fichier trop volumineux (10MB maximum)');
      return;
    }

    // Vérifier le type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      setError('Format non autorisé. Utilisez JPG, PNG ou PDF.');
      return;
    }

    setSelectedFile(file);
    setError('');
  };

  const handleUpload = async () => {
    if (!selectedType || !selectedFile) {
      setError('Veuillez sélectionner un type de document et un fichier');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('type', selectedType);
      formData.append('name', selectedFile.name);

      const response = await fetch(`${getApiUrl()}/api/documents/${entityType}/${entityId}/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de l\'upload');
      }

      // Réinitialiser le formulaire
      setSelectedType('');
      setSelectedFile(null);
      document.getElementById('file-input').value = '';

      // Notifier le parent
      if (onUpload) onUpload(data.document);
      if (onRefresh) onRefresh();

    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const getDocumentStatus = (type) => {
    const doc = documents.find(d => d.type === type);
    if (!doc) return null;
    return doc.status;
  };

  const getDocumentInfo = (type) => {
    return documents.find(d => d.type === type);
  };

  const handleViewDocument = async (doc) => {
    try {
      // Fetch presigned URL from backend
      const response = await fetch(`${getApiUrl()}/api/documents/${entityType}/${entityId}/${doc._id}/view`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la récupération de l\'URL du document');
      }

      const data = await response.json();

      // Set preview doc with signed URL
      setPreviewDoc({
        ...doc,
        signedUrl: data.url,
      });

    } catch (error) {
      console.error('Error fetching document URL:', error);
      setError('Impossible de charger le document');
    }
  };

  return (
    <div className="space-y-6">
      {/* Formulaire d'upload */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Upload size={20} />
          Téléverser un document
        </h3>

        <div className="space-y-4">
          {/* Sélection du type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type de document <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Sélectionner un type</option>
              {documentTypes.map(type => {
                const status = getDocumentStatus(type.id);
                return (
                  <option key={type.id} value={type.id}>
                    {type.label} {type.required ? '(Requis)' : '(Optionnel)'}
                    {status ? ` - ${STATUS_CONFIG[status].label}` : ''}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Sélection du fichier */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fichier <span className="text-red-500">*</span>
            </label>
            <input
              id="file-input"
              type="file"
              accept="image/jpeg,image/png,image/jpg,application/pdf"
              onChange={handleFileSelect}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              Formats acceptés : JPG, PNG, PDF (10MB maximum)
            </p>
          </div>

          {/* Message d'erreur */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2">
              <AlertCircle size={16} className="text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-900">{error}</p>
            </div>
          )}

          {/* Bouton d'upload */}
          <button
            onClick={handleUpload}
            disabled={!selectedType || !selectedFile || uploading}
            className="w-full bg-blue-500 text-white py-2.5 rounded-xl hover:bg-blue-600 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {uploading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                Téléversement en cours...
              </>
            ) : (
              <>
                <Upload size={18} />
                Téléverser le document
              </>
            )}
          </button>
        </div>
      </div>

      {/* Liste des documents téléversés */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Documents téléversés</h3>

        {documents.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-8">
            Aucun document téléversé
          </p>
        ) : (
          <div className="space-y-3">
            {documentTypes.map(type => {
              const doc = getDocumentInfo(type.id);
              const status = getDocumentStatus(type.id);

              if (!doc) {
                return (
                  <div
                    key={type.id}
                    className="flex items-center justify-between p-3 border border-gray-200 rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <FileText size={20} className="text-gray-400" />
                      <div>
                        <p className="font-medium text-gray-900">{type.label}</p>
                        {type.required && (
                          <p className="text-xs text-red-600">Document requis</p>
                        )}
                      </div>
                    </div>
                    <span className="text-xs text-gray-500">Non fourni</span>
                  </div>
                );
              }

              const StatusIcon = STATUS_CONFIG[status].icon;

              return (
                <div
                  key={doc._id || doc.id}
                  className="flex items-center justify-between p-3 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <FileText size={20} className="text-gray-600 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-gray-900 truncate">{type.label}</p>
                      <p className="text-xs text-gray-500 truncate">{doc.name}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(doc.uploadedAt).toLocaleDateString('fr-FR')}
                      </p>
                      {doc.status === 'rejected' && doc.rejectionReason && (
                        <p className="text-xs text-red-600 mt-1">
                          Raison : {doc.rejectionReason}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleViewDocument(doc)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Voir le document"
                    >
                      <Eye size={18} />
                    </button>
                    <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_CONFIG[status].color}`}>
                      <StatusIcon size={12} />
                      {STATUS_CONFIG[status].label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal de prévisualisation */}
      {previewDoc && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{previewDoc.name}</h3>
                <p className="text-sm text-gray-500">
                  Téléversé le {new Date(previewDoc.uploadedAt).toLocaleDateString('fr-FR')}
                </p>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Preview content */}
            <div className="flex-1 overflow-auto p-4">
              {previewDoc.signedUrl && (
                <div className="w-full h-full flex items-center justify-center">
                  {previewDoc.name?.toLowerCase().endsWith('.pdf') ? (
                    <iframe
                      src={previewDoc.signedUrl}
                      className="w-full h-[70vh] border border-gray-200 rounded-lg"
                      title="Document preview"
                    />
                  ) : (
                    <img
                      src={previewDoc.signedUrl}
                      alt={previewDoc.name}
                      className="max-w-full max-h-[70vh] object-contain rounded-lg"
                    />
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200 flex justify-between items-center">
              <div className="flex items-center gap-2">
                {previewDoc.status && (
                  <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_CONFIG[previewDoc.status].color}`}>
                    {STATUS_CONFIG[previewDoc.status].label}
                  </span>
                )}
                {previewDoc.status === 'rejected' && previewDoc.rejectionReason && (
                  <span className="text-xs text-red-600">
                    Raison : {previewDoc.rejectionReason}
                  </span>
                )}
              </div>
              <a
                href={previewDoc.signedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
              >
                Ouvrir dans un nouvel onglet
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
