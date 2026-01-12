import { useState } from 'react';
import { Upload, FileText, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';

const DOCUMENT_TYPES = {
  candidate: [
    { id: 'id_card', label: 'Carte d\'identité', required: true },
    { id: 'birth_certificate', label: 'Acte de naissance', required: true },
    { id: 'photo', label: 'Photo d\'identité', required: true },
    { id: 'diploma', label: 'Diplôme', required: false },
    { id: 'transcript', label: 'Relevé de notes', required: false },
    { id: 'motivation_letter', label: 'Lettre de motivation', required: false },
    { id: 'cv', label: 'CV', required: false },
    { id: 'other', label: 'Autre document', required: false },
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

export default function DocumentUpload({ entityId, entityType, documents = [], onUpload, onRefresh }) {
  const [selectedType, setSelectedType] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const documentTypes = DOCUMENT_TYPES[entityType] || [];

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

      const response = await fetch(`http://localhost:3001/api/documents/${entityType}/${entityId}/upload`, {
        method: 'POST',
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
    </div>
  );
}
