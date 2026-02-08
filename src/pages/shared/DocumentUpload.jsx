import { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle, XCircle, Clock, Eye, X, Image, File } from 'lucide-react';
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
  Select,
  Stack,
  Flex,
  Inline,
  Center,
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

export default function DocumentUpload({ entityId, entityType, documents = [], onUpload, onRefresh, requiredDiploma, readOnly = false }) {
  const { token } = useAuthStore();
  const [selectedType, setSelectedType] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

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

  const validateFile = (file) => {
    if (!file) return null;

    if (file.size > 10 * 1024 * 1024) {
      return 'Fichier trop volumineux (10MB maximum)';
    }

    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      return 'Format non autorise. Utilisez JPG, PNG ou PDF.';
    }

    return null;
  };

  const handleFileSelect = (file) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    setSelectedFile(file);
    setError('');
  };

  const handleInputChange = (e) => {
    const file = e.target.files[0];
    if (file) handleFileSelect(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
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
      if (fileInputRef.current) fileInputRef.current.value = '';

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

  const isImage = (file) => file?.type?.startsWith('image/');
  const isPdf = (file) => file?.type === 'application/pdf';

  // Count uploaded and required documents
  const requiredCount = documentTypes.filter(t => t.required).length;
  const uploadedRequiredCount = documentTypes.filter(t => t.required && getDocumentInfo(t.id)).length;

  return (
    <Stack gap={4}>
      {/* Upload Section - Compact horizontal layout */}
      {!readOnly && (
        <div className="bg-gray-50 rounded-xl p-4">
          <Flex gap={4} align="start">
            {/* Left: Drop zone */}
            <div
              className={`
                flex-1 border-2 border-dashed rounded-xl p-4 transition-all cursor-pointer
                ${isDragging
                  ? 'border-primary-500 bg-primary-50'
                  : selectedFile
                    ? 'border-emerald-300 bg-emerald-50/50'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-100/50'
                }
              `}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/jpg,application/pdf"
                onChange={handleInputChange}
                className="hidden"
              />

              {selectedFile ? (
                <Flex gap={3} align="center">
                  <Center className={`w-10 h-10 rounded-lg flex-shrink-0 ${isImage(selectedFile) ? 'bg-blue-100' : 'bg-orange-100'}`}>
                    {isImage(selectedFile) ? (
                      <Image size={18} strokeWidth={1.5} className="text-blue-600" />
                    ) : (
                      <File size={18} strokeWidth={1.5} className="text-orange-600" />
                    )}
                  </Center>
                  <Stack gap={0} className="flex-1 min-w-0">
                    <span className="text-sm font-medium text-gray-900 truncate">{selectedFile.name}</span>
                    <span className="text-xs text-gray-500">{(selectedFile.size / 1024).toFixed(0)} KB</span>
                  </Stack>
                  <IconButton
                    icon={X}
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                  />
                </Flex>
              ) : (
                <Flex gap={3} align="center" justify="center" className="py-2">
                  <Center className="w-10 h-10 rounded-lg bg-gray-100">
                    <Upload size={18} strokeWidth={1.5} className="text-gray-400" />
                  </Center>
                  <Stack gap={0}>
                    <span className="text-sm text-gray-600">
                      <span className="text-primary-600 font-medium">Cliquez</span> ou glissez-deposez
                    </span>
                    <span className="text-xs text-gray-400">JPG, PNG ou PDF (max. 10MB)</span>
                  </Stack>
                </Flex>
              )}
            </div>

            {/* Right: Type selector + Upload button */}
            <Stack gap={2} className="w-48 flex-shrink-0">
              <Select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                fullWidth
              >
                <option value="">Type de document</option>
                {documentTypes.map(type => {
                  const status = getDocumentStatus(type.id);
                  return (
                    <option key={type.id} value={type.id}>
                      {type.label} {type.required ? '*' : ''}
                      {status ? ` (${STATUS_CONFIG[status].label})` : ''}
                    </option>
                  );
                })}
              </Select>
              <Button
                onClick={handleUpload}
                disabled={!selectedType || !selectedFile}
                loading={uploading}
                icon={Upload}
                size="sm"
                className="w-full"
              >
                {uploading ? 'Envoi...' : 'Envoyer'}
              </Button>
            </Stack>
          </Flex>

          {/* Error message */}
          {error && (
            <Alert variant="error" className="mt-3">
              {error}
            </Alert>
          )}
        </div>
      )}

      {/* Documents List - Compact cards */}
      <div>
        <Flex justify="between" align="center" className="mb-3">
          <span className="text-sm font-medium text-gray-700">Documents</span>
          {requiredCount > 0 && (
            <Badge variant={uploadedRequiredCount === requiredCount ? 'success' : 'warning'}>
              {uploadedRequiredCount}/{requiredCount} requis
            </Badge>
          )}
        </Flex>

        {documents.length === 0 && documentTypes.filter(t => t.required).length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Aucun document"
            description="Aucun document n'a ete televerse"
            className="py-6"
          />
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {documentTypes.map(type => {
              const doc = getDocumentInfo(type.id);
              const status = doc ? (doc.status || 'pending') : null;
              const StatusIcon = status ? STATUS_CONFIG[status]?.icon : null;

              return (
                <div
                  key={type.id}
                  onClick={doc ? () => handleViewDocument(doc) : undefined}
                  className={`
                    flex items-center gap-3 p-3 rounded-lg border transition-colors
                    ${doc
                      ? status === 'approved'
                        ? 'bg-emerald-50/50 border-emerald-200 hover:bg-emerald-100/50 cursor-pointer'
                        : status === 'rejected'
                          ? 'bg-red-50/50 border-red-200 hover:bg-red-100/50 cursor-pointer'
                          : 'bg-gray-50 border-gray-200 hover:bg-gray-100 cursor-pointer'
                      : type.required
                        ? 'bg-amber-50/30 border-amber-200 border-dashed'
                        : 'bg-gray-50/50 border-gray-100 border-dashed'
                    }
                  `}
                >
                  <Center className={`w-9 h-9 rounded-lg flex-shrink-0 ${
                    doc
                      ? status === 'approved'
                        ? 'bg-emerald-100'
                        : status === 'rejected'
                          ? 'bg-red-100'
                          : 'bg-gray-100'
                      : type.required
                        ? 'bg-amber-100'
                        : 'bg-gray-100'
                  }`}>
                    <FileText size={16} strokeWidth={1.5} className={
                      doc
                        ? status === 'approved'
                          ? 'text-emerald-600'
                          : status === 'rejected'
                            ? 'text-red-600'
                            : 'text-gray-500'
                        : type.required
                          ? 'text-amber-600'
                          : 'text-gray-400'
                    } />
                  </Center>

                  <Stack gap={0} className="flex-1 min-w-0">
                    <span className="text-sm font-medium text-gray-900 truncate">
                      {type.label}
                      {type.required && !doc && <span className="text-red-500 ml-0.5">*</span>}
                    </span>
                    {doc ? (
                      <Inline gap={1} align="center">
                        {StatusIcon && <StatusIcon size={11} strokeWidth={1.5} className={
                          status === 'approved' ? 'text-emerald-500' :
                          status === 'rejected' ? 'text-red-500' : 'text-amber-500'
                        } />}
                        <span className={`text-xs ${
                          status === 'approved' ? 'text-emerald-600' :
                          status === 'rejected' ? 'text-red-600' : 'text-amber-600'
                        }`}>
                          {STATUS_CONFIG[status]?.label}
                        </span>
                      </Inline>
                    ) : (
                      <span className="text-xs text-gray-400">
                        {type.required ? 'A fournir' : 'Optionnel'}
                      </span>
                    )}
                  </Stack>

                  {doc && (
                    <Eye size={16} strokeWidth={1.5} className="text-gray-400 flex-shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Documents with unrecognized types */}
        {documents.filter(doc => {
          const allTypeIds = documentTypes.map(t => t.id);
          const allAliases = documentTypes.flatMap(t => t.aliases || []);
          return !allTypeIds.includes(doc.type) && !allAliases.includes(doc.type);
        }).length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <span className="text-xs text-gray-500 mb-2 block">Autres documents</span>
            <div className="space-y-2">
              {documents.filter(doc => {
                const allTypeIds = documentTypes.map(t => t.id);
                const allAliases = documentTypes.flatMap(t => t.aliases || []);
                return !allTypeIds.includes(doc.type) && !allAliases.includes(doc.type);
              }).map(doc => {
                const status = doc.status || 'pending';
                const StatusIcon = STATUS_CONFIG[status]?.icon || Clock;

                return (
                  <Flex
                    key={doc._id || doc.id}
                    align="center"
                    gap={3}
                    className="p-2 rounded-lg bg-gray-50 hover:bg-gray-100 cursor-pointer transition-colors"
                    onClick={() => handleViewDocument(doc)}
                  >
                    <FileText size={14} strokeWidth={1.5} className="text-gray-400" />
                    <span className="text-sm text-gray-700 flex-1 truncate">{doc.name}</span>
                    <Inline gap={1} align="center">
                      <StatusIcon size={12} strokeWidth={1.5} className={
                        status === 'approved' ? 'text-emerald-500' :
                        status === 'rejected' ? 'text-red-500' : 'text-amber-500'
                      } />
                      <span className="text-xs text-gray-500">{STATUS_CONFIG[status]?.label}</span>
                    </Inline>
                    <Eye size={14} strokeWidth={1.5} className="text-gray-400 flex-shrink-0" />
                  </Flex>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Preview Modal */}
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
    </Stack>
  );
}
