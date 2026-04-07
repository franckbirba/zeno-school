import { useState, useRef, useMemo } from 'react';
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
  EmptyState,
  Strong,
  Muted,
  Text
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
  // Auto-select rejected document type — but only if no newer upload replaces it
  // Only show rejected alert if the BEST doc for that type is still rejected
  const rejectedDoc = documents.find(d => {
    if (d.status !== 'rejected') return false;
    // Check if there's ANY non-rejected doc of the same type (regardless of date)
    const hasReplacement = documents.some(other =>
      other !== d && other.type === d.type && other.status !== 'rejected'
    );
    return !hasReplacement;
  });

  const [selectedType, setSelectedType] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [uploadSuccess, setUploadSuccess] = useState(null);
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

  // Compute effective type: user selection > auto-detect
  const effectiveType = useMemo(() => {
    if (selectedType) return selectedType;
    if (rejectedDoc?.type) return rejectedDoc.type;
    if (documentTypes.length === 1) return documentTypes[0].id;
    return documentTypes[0]?.id || '';
  }, [selectedType, rejectedDoc?.type, documentTypes]);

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
    if (!effectiveType || !selectedFile) {
      setError(`Veuillez selectionner ${!effectiveType ? 'un type de document' : ''}${!effectiveType && !selectedFile ? ' et ' : ''}${!selectedFile ? 'un fichier' : ''}`);
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('type', effectiveType);
      formData.append('name', selectedFile.name);

      const response = await fetch(`${getApiUrl()}/documents/${entityType}/${entityId}/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      let data;
      try {
        data = await response.json();
      } catch {
        const text = await response.text().catch(() => '');
        throw new Error(`Erreur serveur (${response.status}): ${text || 'Reponse invalide'}`);
      }

      if (!response.ok) {
        throw new Error(data.error || data.message || `Erreur lors de l'upload (${response.status})`);
      }

      setSelectedFile(null);
      setSelectedType(''); // Reset — effectiveType will auto-compute
      if (fileInputRef.current) fileInputRef.current.value = '';
      setUploadSuccess(data.document?.type || selectedType);

      if (onUpload) onUpload(data.document);
      if (onRefresh) onRefresh();

      // Clear success message after 4 seconds
      setTimeout(() => setUploadSuccess(null), 4000);

    } catch (err) {
      console.error('[DocumentUpload] Upload error:', err);
      setError(err.message || 'Une erreur est survenue lors du telechargement');
    } finally {
      setUploading(false);
    }
  };

  // Find the most relevant document for a type: prefer latest non-rejected, then latest overall
  const findBestDoc = (type) => {
    const docType = documentTypes.find(dt => dt.id === type);
    const aliases = docType?.aliases || [];
    const matches = documents.filter(d => d.type === type || aliases.includes(d.type));
    if (matches.length === 0) return null;
    // Prefer non-rejected docs, then sort by upload date (latest first)
    const sorted = [...matches].sort((a, b) => {
      if (a.status === 'rejected' && b.status !== 'rejected') return 1;
      if (a.status !== 'rejected' && b.status === 'rejected') return -1;
      return new Date(b.uploadedAt || 0) - new Date(a.uploadedAt || 0);
    });
    return sorted[0];
  };

  const getDocumentStatus = (type) => {
    const doc = findBestDoc(type);
    return doc ? doc.status : null;
  };

  const getDocumentInfo = (type) => {
    return findBestDoc(type);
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
      {/* Rejected document alert */}
      {rejectedDoc && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-3">
          <XCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-800">Document rejete : {documentTypes.find(t => t.id === rejectedDoc.type)?.label || rejectedDoc.type}</p>
            {rejectedDoc.rejectionReason && <p className="text-xs text-red-600 mt-0.5">{rejectedDoc.rejectionReason}</p>}
            <p className="text-xs text-red-600 mt-1">Veuillez telecharger un nouveau document ci-dessous.</p>
          </div>
        </div>
      )}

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
                    <Strong className="text-sm truncate">{selectedFile.name}</Strong>
                    <Muted className="text-xs">{(selectedFile.size / 1024).toFixed(0)} KB</Muted>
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
                    <Text className="text-sm text-gray-600">
                      <Strong className="text-primary-600">Cliquez</Strong> ou glissez-deposez
                    </Text>
                    <Muted className="text-xs text-gray-400">JPG, PNG ou PDF (max. 10MB)</Muted>
                  </Stack>
                </Flex>
              )}
            </div>

            {/* Right: Type selector + Upload button */}
            <Stack gap={2} className="w-52 flex-shrink-0">
              {documentTypes.length <= 3 ? (
                // Few types: show as clickable pills instead of dropdown
                <div className="flex flex-wrap gap-1.5">
                  {documentTypes.map(type => {
                    const status = getDocumentStatus(type.id);
                    const isSelected = effectiveType === type.id;
                    return (
                      <button
                        key={type.id}
                        onClick={() => setSelectedType(type.id)}
                        className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all ${
                          isSelected
                            ? 'border-[#013AFB] bg-[#013AFB]/5 text-[#013AFB] font-medium'
                            : status === 'rejected'
                            ? 'border-red-200 bg-red-50 text-red-600 hover:border-red-300'
                            : status === 'approved'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-600'
                            : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        {type.label}{type.required ? ' *' : ''}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <Select
                  value={effectiveType}
                  onChange={(val) => setSelectedType(val)}
                  fullWidth
                  options={[
                    { value: '', label: 'Type de document' },
                    ...documentTypes.map(type => {
                      const status = getDocumentStatus(type.id);
                      return {
                        value: type.id,
                        label: `${type.label}${type.required ? ' *' : ''}${status ? ` (${STATUS_CONFIG[status].label})` : ''}`,
                      };
                    }),
                  ]}
                />
              )}
              <Button
                onClick={handleUpload}
                disabled={!effectiveType || !selectedFile}
                loading={uploading}
                icon={Upload}
                size="sm"
                className="w-full"
              >
                {uploading ? 'Envoi...' : `Envoyer${effectiveType ? ` (${documentTypes.find(t => t.id === effectiveType)?.label || ''})` : ''}`}
              </Button>
            </Stack>
          </Flex>

          {/* Success message */}
          {uploadSuccess && (
            <div className="mt-3 bg-emerald-50 border border-emerald-200 rounded-lg p-3 flex items-center gap-2 text-sm text-emerald-700">
              <CheckCircle size={18} />
              Document televerse avec succes. En attente de validation.
            </div>
          )}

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
          <Strong className="text-sm text-gray-700">Documents</Strong>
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
                    <Strong className="text-sm truncate">
                      {type.label}
                      {type.required && !doc && <Text className="text-red-500 ml-0.5">*</Text>}
                    </Strong>
                    {doc ? (
                      <Inline gap={1} align="center">
                        {StatusIcon && <StatusIcon size={11} strokeWidth={1.5} className={
                          status === 'approved' ? 'text-emerald-500' :
                          status === 'rejected' ? 'text-red-500' : 'text-amber-500'
                        } />}
                        <Muted className={`text-xs ${
                          status === 'approved' ? 'text-emerald-600' :
                          status === 'rejected' ? 'text-red-600' : 'text-amber-600'
                        }`}>
                          {STATUS_CONFIG[status]?.label}
                        </Muted>
                      </Inline>
                    ) : (
                      <Muted className="text-xs text-gray-400">
                        {type.required ? 'A fournir' : 'Optionnel'}
                      </Muted>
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
            <Muted className="text-xs mb-2 block">Autres documents</Muted>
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
                    <FileText size={18} strokeWidth={1.5} className="text-gray-400" />
                    <Text className="text-sm text-gray-700 flex-1 truncate">{doc.name}</Text>
                    <Inline gap={1} align="center">
                      <StatusIcon size={16} strokeWidth={1.5} className={
                        status === 'approved' ? 'text-emerald-500' :
                        status === 'rejected' ? 'text-red-500' : 'text-amber-500'
                      } />
                      <Muted className="text-xs">{STATUS_CONFIG[status]?.label}</Muted>
                    </Inline>
                    <Eye size={18} strokeWidth={1.5} className="text-gray-400 flex-shrink-0" />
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
                <Text className="text-xs text-red-600">
                  Raison : {previewDoc.rejectionReason}
                </Text>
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
