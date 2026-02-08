import { useState } from 'react';
import { Upload, FileText, CheckCircle, XCircle, Clock, Eye } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { getApiUrl } from '../../config/api';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  IconButton,
  Badge,
  Alert,
  Modal,
  FormField,
  Select,
  Input,
  EmptyState
} from '../../components/ui';

const getDiplomaLabel = (type) => {
  const labels = {
    bac: 'Baccalaureat',
    bachelor: 'Bachelor / Licence',
    master: 'Master'
  };
  return labels[type] || 'Diplome';
};

const DOCUMENT_TYPES = {
  candidate: [
    { id: 'id_card', label: 'Carte d\'identite', required: true, aliases: ['identity_card', 'identity', 'cni'] },
    { id: 'diploma', label: 'Diplome', required: false, aliases: ['diplome', 'certificate'] },
  ],
  student: [
    { id: 'id_card', label: 'Carte d\'identite', required: true },
    { id: 'birth_certificate', label: 'Acte de naissance', required: true },
    { id: 'photo', label: 'Photo d\'identite', required: true },
    { id: 'diploma', label: 'Diplome', required: true },
    { id: 'transcript', label: 'Releve de notes', required: true },
    { id: 'medical', label: 'Certificat medical', required: false },
    { id: 'other', label: 'Autre document', required: false },
  ],
};

const STATUS_CONFIG = {
  pending: {
    label: 'En attente',
    variant: 'warning',
    icon: Clock,
  },
  approved: {
    label: 'Approuve',
    variant: 'success',
    icon: CheckCircle,
  },
  rejected: {
    label: 'Rejete',
    variant: 'error',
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

  // Adapter les types de documents selon le diplome requis
  const baseDocumentTypes = DOCUMENT_TYPES[entityType] || [];
  const documentTypes = baseDocumentTypes.map(doc => {
    if (doc.id === 'diploma') {
      return {
        ...doc,
        label: requiredDiploma ? getDiplomaLabel(requiredDiploma) : 'Diplome',
        required: !!requiredDiploma,
      };
    }
    return doc;
  }).filter(doc => {
    if (doc.id === 'diploma' && !requiredDiploma) return false;
    return true;
  });

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setError('Fichier trop volumineux (10MB maximum)');
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      setError('Format non autorise. Utilisez JPG, PNG ou PDF.');
      return;
    }

    setSelectedFile(file);
    setError('');
  };

  const handleUpload = async () => {
    if (!selectedType || !selectedFile) {
      setError('Veuillez selectionner un type de document et un fichier');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('type', selectedType);
      formData.append('name', selectedFile.name);

      const response = await fetch(`${getApiUrl()}/documents/${entityType}/${entityId}/upload`, {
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

      setSelectedType('');
      setSelectedFile(null);
      document.getElementById('file-input').value = '';

      if (onUpload) onUpload(data.document);
      if (onRefresh) onRefresh();

    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const getDocumentStatus = (type) => {
    const docType = documentTypes.find(dt => dt.id === type);
    const aliases = docType?.aliases || [];
    const doc = documents.find(d => d.type === type || aliases.includes(d.type));
    if (!doc) return null;
    return doc.status;
  };

  const getDocumentInfo = (type) => {
    const docType = documentTypes.find(dt => dt.id === type);
    const aliases = docType?.aliases || [];
    return documents.find(d => d.type === type || aliases.includes(d.type));
  };

  const handleViewDocument = async (doc) => {
    try {
      const response = await fetch(`${getApiUrl()}/documents/${entityType}/${entityId}/${doc._id}/view`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la recuperation de l\'URL du document');
      }

      const data = await response.json();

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
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload size={20} strokeWidth={1.75} />
            Televerser un document
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Selection du type */}
          <FormField label="Type de document" required>
            <Select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              <option value="">Selectionner un type</option>
              {documentTypes.map(type => {
                const status = getDocumentStatus(type.id);
                return (
                  <option key={type.id} value={type.id}>
                    {type.label} {type.required ? '(Requis)' : '(Optionnel)'}
                    {status ? ` - ${STATUS_CONFIG[status].label}` : ''}
                  </option>
                );
              })}
            </Select>
          </FormField>

          {/* Selection du fichier */}
          <FormField label="Fichier" required>
            <Input
              id="file-input"
              type="file"
              accept="image/jpeg,image/png,image/jpg,application/pdf"
              onChange={handleFileSelect}
            />
            <p className="text-xs text-gray-500 mt-1">
              Formats acceptes : JPG, PNG, PDF (10MB maximum)
            </p>
          </FormField>

          {/* Message d'erreur */}
          {error && (
            <Alert variant="error">
              {error}
            </Alert>
          )}

          {/* Bouton d'upload */}
          <Button
            onClick={handleUpload}
            disabled={!selectedType || !selectedFile}
            loading={uploading}
            icon={Upload}
            className="w-full"
          >
            {uploading ? 'Televersement en cours...' : 'Televerser le document'}
          </Button>
        </CardContent>
      </Card>

      {/* Liste des documents televerses */}
      <Card>
        <CardHeader>
          <CardTitle>Documents televerses</CardTitle>
        </CardHeader>

        <CardContent>
          {documents.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="Aucun document"
              description="Aucun document televerse"
              className="py-8"
            />
          ) : (
            <div className="space-y-3">
              {/* Debug: show raw document count */}
              {console.log('DocumentUpload - documents received:', documents)}
              {documentTypes.map(type => {
                const doc = getDocumentInfo(type.id);
                const status = getDocumentStatus(type.id);

                if (!doc) {
                  return (
                    <div
                      key={type.id}
                      className="flex items-center justify-between p-3 bg-white rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <FileText size={20} strokeWidth={1.75} className="text-gray-400" />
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
                    className="flex items-center justify-between p-3 bg-white rounded-xl hover:bg-gray-100/50 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <FileText size={20} strokeWidth={1.75} className="text-gray-600 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-gray-900 truncate">{type.label}</p>
                        <p className="text-xs text-gray-500 truncate">{doc.name}</p>
                        <p className="text-xs text-gray-500">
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
                      <IconButton
                        icon={Eye}
                        onClick={() => handleViewDocument(doc)}
                        title="Voir le document"
                      />
                      <Badge variant={STATUS_CONFIG[status].variant} className="flex items-center gap-1">
                        <StatusIcon size={12} strokeWidth={1.75} />
                        {STATUS_CONFIG[status].label}
                      </Badge>
                    </div>
                  </div>
                );
              })}

              {/* Show any documents with unrecognized types */}
              {documents.filter(doc => {
                const allTypeIds = documentTypes.map(t => t.id);
                const allAliases = documentTypes.flatMap(t => t.aliases || []);
                return !allTypeIds.includes(doc.type) && !allAliases.includes(doc.type);
              }).map(doc => {
                const status = doc.status || 'pending';
                const StatusIcon = STATUS_CONFIG[status]?.icon || Clock;

                return (
                  <div
                    key={doc._id || doc.id}
                    className="flex items-center justify-between p-3 bg-white rounded-xl hover:bg-gray-100/50 transition-colors"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <FileText size={20} strokeWidth={1.75} className="text-gray-600 flex-shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-gray-900 truncate">{doc.type || 'Document'}</p>
                        <p className="text-xs text-gray-500 truncate">{doc.name}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(doc.uploadedAt).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <IconButton
                        icon={Eye}
                        onClick={() => handleViewDocument(doc)}
                        title="Voir le document"
                      />
                      <Badge variant={STATUS_CONFIG[status]?.variant || 'default'} className="flex items-center gap-1">
                        <StatusIcon size={12} strokeWidth={1.75} />
                        {STATUS_CONFIG[status]?.label || status}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de previsualisation */}
      <Modal
        isOpen={!!previewDoc}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.name}
        subtitle={previewDoc ? `Televerse le ${new Date(previewDoc.uploadedAt).toLocaleDateString('fr-FR')}` : ''}
        size="xl"
        footer={
          <>
            <div className="flex items-center gap-2 mr-auto">
              {previewDoc?.status && (
                <Badge variant={STATUS_CONFIG[previewDoc.status].variant}>
                  {STATUS_CONFIG[previewDoc.status].label}
                </Badge>
              )}
              {previewDoc?.status === 'rejected' && previewDoc?.rejectionReason && (
                <span className="text-xs text-red-600">
                  Raison : {previewDoc.rejectionReason}
                </span>
              )}
            </div>
            {previewDoc?.signedUrl && (
              <a
                href={previewDoc.signedUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="primary">
                  Ouvrir dans un nouvel onglet
                </Button>
              </a>
            )}
          </>
        }
      >
        {previewDoc?.signedUrl && (
          <div className="w-full h-full flex items-center justify-center">
            {previewDoc.name?.toLowerCase().endsWith('.pdf') ? (
              <iframe
                src={previewDoc.signedUrl}
                className="w-full h-[70vh] rounded-xl"
                title="Document preview"
              />
            ) : (
              <img
                src={previewDoc.signedUrl}
                alt={previewDoc.name}
                className="max-w-full max-h-[70vh] object-contain rounded-xl"
              />
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
