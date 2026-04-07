import { useState, useCallback, useEffect, useMemo } from 'react';
import { useApiStore } from '../../../store/apiStore';
import { useEntityDetail } from '../../../hooks/useEntityDetail';
import {
  Page, PageHeader, PageBreadcrumb,
  Card, CardContent, CardHeader, CardTitle,
  ContentGrid, LabelValue,
  Badge, Button,
  ChipInput,
  Textarea,
  Toast, useToast,
  LoadingState,
} from '../../../components/ui';
import apiService from '../../../services/apiService';
import { File, Download, ExternalLink, Folder, Calendar, User, Tag, FileText, Image, Eye, FileSpreadsheet, FileCode, FileArchive, Music, Video } from 'lucide-react';

const DOC_TYPE_LABELS = {
  contract: { label: 'Contrat', variant: 'purple' },
  identity: { label: 'Identité', variant: 'success' },
  diploma: { label: 'Diplôme', variant: 'warning' },
  transcript: { label: 'Relevé', variant: 'info' },
  invoice: { label: 'Facture', variant: 'error' },
  receipt: { label: 'Reçu', variant: 'success' },
  other: { label: 'Autre', variant: 'default' },
};

export default function FileDetail() {
  const { entity: doc, id, loading, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'explorerDocuments',
    fetchAction: 'fetchExplorerDocuments',
  });

  const updateDocumentMetadata = useApiStore(s => s.updateDocumentMetadata);
  const folders = useApiStore(s => s.folders);
  const { showToast, toastProps } = useToast();

  const [tags, setTags] = useState(null); // null = not yet initialized
  const [description, setDescription] = useState(null);
  const [saving, setSaving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  // Initialize local state from entity when loaded
  if (doc && tags === null) {
    setTags(doc.tags || []);
    setDescription(doc.description || '');
  }

  // Fetch preview URL for the file
  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    const fetchUrl = async () => {
      setPreviewLoading(true);
      try {
        const result = await apiService.get(`/documents/explorer/${id}/url`);
        if (!cancelled && result.success && result.url) {
          setPreviewUrl(result.url);
        }
      } catch {
        // Preview not available — not critical
      } finally {
        if (!cancelled) setPreviewLoading(false);
      }
    };
    fetchUrl();
    return () => { cancelled = true; };
  }, [id]);

  const folder = doc?.folderId ? folders.find(f => f._id === doc.folderId) : null;
  const typeConfig = doc ? DOC_TYPE_LABELS[doc.documentType] || DOC_TYPE_LABELS.other : null;

  // Build file system path breadcrumb: / > FolderName > filename
  const breadcrumbItems = useMemo(() => {
    const items = [{ label: '/', path: '/file-explorer' }];

    if (folder) {
      const chain = [];
      let current = folder;
      while (current) {
        chain.unshift(current);
        current = current.parentId ? folders.find(f => f._id === current.parentId) : null;
      }
      chain.forEach(f => {
        items.push({ label: f.name, path: `/file-explorer/folder/${f._id}` });
      });
    }

    items.push({ label: doc?.filename || '', path: null });
    return items;
  }, [folder, folders, doc]);

  const handleSaveMetadata = useCallback(async () => {
    setSaving(true);
    try {
      await updateDocumentMetadata(id, { tags, description });
      showToast('Métadonnées sauvegardées', 'success');
    } catch (error) {
      showToast(`Erreur: ${error.message}`, 'error');
    } finally {
      setSaving(false);
    }
  }, [id, tags, description, updateDocumentMetadata, showToast]);

  const handleView = useCallback(async () => {
    try {
      const result = await apiService.get(`/documents/explorer/${id}/url`);
      if (result.success && result.url) window.open(result.url, '_blank');
    } catch (error) {
      showToast(`Erreur: ${error.message}`, 'error');
    }
  }, [id, showToast]);

  const handleDownload = useCallback(async () => {
    try {
      const result = await apiService.get(`/documents/explorer/${id}/url?download=true`);
      if (result.success) {
        const link = document.createElement('a');
        link.href = result.url;
        link.download = result.filename || doc?.originalFilename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      showToast(`Erreur: ${error.message}`, 'error');
    }
  }, [id, doc, showToast]);

  if (loading || !doc) {
    return <Page><LoadingState message="Chargement du document..." /></Page>;
  }

  const hasChanges = (
    JSON.stringify(tags) !== JSON.stringify(doc.tags || []) ||
    description !== (doc.description || '')
  );

  return (
    <Page>
      <PageBreadcrumb items={breadcrumbItems} showHome={false} />

      <PageHeader
        title={doc.filename || doc.originalFilename}
        subtitle={doc.originalFilename !== doc.filename ? doc.originalFilename : undefined}
        icon={File}
        badge={typeConfig ? <Badge variant={typeConfig.variant}>{typeConfig.label}</Badge> : null}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleView}>
              <ExternalLink className="w-4 h-4 mr-1.5" />
              Voir
            </Button>
            <Button variant="primary" size="sm" onClick={handleDownload}>
              <Download className="w-4 h-4 mr-1.5" />
              Télécharger
            </Button>
          </>
        }
      />

      <ContentGrid cols={2}>
        {/* Left: Preview + File info */}
        <div className="space-y-4">
          {/* Preview card */}
          <Card>
            <CardHeader>
              <CardTitle>
                <Eye className="w-4 h-4 mr-2 inline" />
                Aperçu
              </CardTitle>
            </CardHeader>
            <CardContent>
              <FilePreview
                url={previewUrl}
                filename={doc.originalFilename || doc.filename}
                mimeType={doc.mimeType}
                loading={previewLoading}
                onOpenExternal={handleView}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                <FileText className="w-4 h-4 mr-2 inline" />
                Informations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <LabelValue label="Type de document" value={typeConfig?.label || doc.documentType} />
              <LabelValue
                label="Dossier"
                value={
                  folder ? (
                    <span
                      className="text-primary-600 cursor-pointer hover:underline"
                      onClick={() => navigate(`/file-explorer/folder/${folder._id}`)}
                    >
                      <Folder className="w-3.5 h-3.5 inline mr-1" />
                      {folder.name}
                    </span>
                  ) : 'Racine'
                }
              />
              {doc.fileSize && (
                <LabelValue label="Taille" value={formatFileSize(doc.fileSize)} />
              )}
              <LabelValue label="Date d'upload" value={formatDate(doc.uploadedAt)} />
              {doc.associations?.studentName && (
                <LabelValue label="Étudiant" value={doc.associations.studentName} />
              )}
              {doc.associations?.candidateName && (
                <LabelValue label="Candidat" value={doc.associations.candidateName} />
              )}
              {doc.status && (
                <LabelValue label="Statut" value={doc.status} />
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Tags & Description */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>
                <Tag className="w-4 h-4 mr-2 inline" />
                Tags
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChipInput
                value={tags || []}
                onChange={setTags}
                placeholder="Ajouter un tag..."
                allowCreate
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={description || ''}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ajouter une description..."
                rows={4}
              />
            </CardContent>
          </Card>

          {hasChanges && (
            <div className="flex justify-end">
              <Button
                variant="primary"
                onClick={handleSaveMetadata}
                disabled={saving}
              >
                {saving ? 'Sauvegarde...' : 'Sauvegarder les modifications'}
              </Button>
            </div>
          )}
        </div>
      </ContentGrid>

      <Toast {...toastProps} />
    </Page>
  );
}

// --- File Preview Component ---

const FILE_TYPE_ICONS = {
  image: Image,
  pdf: FileText,
  spreadsheet: FileSpreadsheet,
  code: FileCode,
  archive: FileArchive,
  audio: Music,
  video: Video,
  default: File,
};

function getFileCategory(filename, mimeType) {
  const ext = (filename || '').split('.').pop()?.toLowerCase();
  if (mimeType?.startsWith('image/') || ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp'].includes(ext)) return 'image';
  if (mimeType === 'application/pdf' || ext === 'pdf') return 'pdf';
  if (['xls', 'xlsx', 'csv', 'ods'].includes(ext) || mimeType?.includes('spreadsheet')) return 'spreadsheet';
  if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext) || mimeType?.includes('archive') || mimeType?.includes('zip')) return 'archive';
  if (mimeType?.startsWith('audio/') || ['mp3', 'wav', 'ogg', 'flac'].includes(ext)) return 'audio';
  if (mimeType?.startsWith('video/') || ['mp4', 'avi', 'mov', 'mkv', 'webm'].includes(ext)) return 'video';
  if (['js', 'jsx', 'ts', 'tsx', 'py', 'java', 'c', 'cpp', 'html', 'css', 'json', 'xml'].includes(ext)) return 'code';
  return 'default';
}

function FilePreview({ url, filename, mimeType, loading, onOpenExternal }) {
  const category = getFileCategory(filename, mimeType);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <div className="text-center text-gray-400">
          <div className="animate-spin w-8 h-8 border-2 border-gray-300 border-t-primary-500 rounded-full mx-auto mb-2" />
          <p className="text-sm">Chargement de l'aperçu...</p>
        </div>
      </div>
    );
  }

  // Image preview
  if (category === 'image' && url) {
    return (
      <div className="relative group">
        <div className="bg-gray-50 rounded-lg overflow-hidden flex items-center justify-center" style={{ minHeight: 200, maxHeight: 480 }}>
          <img
            src={url}
            alt={filename}
            className="max-w-full max-h-[480px] object-contain"
            onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
          />
          <div className="hidden items-center justify-center h-64 w-full">
            <FilePlaceholder category={category} filename={filename} />
          </div>
        </div>
        {url && (
          <button
            onClick={onOpenExternal}
            className="absolute top-2 right-2 bg-white/90 hover:bg-white rounded-lg p-1.5 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <ExternalLink className="w-4 h-4 text-gray-600" />
          </button>
        )}
      </div>
    );
  }

  // PDF preview (iframe)
  if (category === 'pdf' && url) {
    return (
      <div className="relative group">
        <div className="bg-gray-50 rounded-lg overflow-hidden" style={{ height: 480 }}>
          <iframe
            src={url}
            title={filename}
            className="w-full h-full border-0 rounded-lg"
          />
        </div>
        <button
          onClick={onOpenExternal}
          className="absolute top-2 right-2 bg-white/90 hover:bg-white rounded-lg p-1.5 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <ExternalLink className="w-4 h-4 text-gray-600" />
        </button>
      </div>
    );
  }

  // Non-previewable: show icon placeholder
  return <FilePlaceholder category={category} filename={filename} onOpenExternal={onOpenExternal} url={url} />;
}

function FilePlaceholder({ category, filename, onOpenExternal, url }) {
  const IconComp = FILE_TYPE_ICONS[category] || FILE_TYPE_ICONS.default;
  const ext = (filename || '').split('.').pop()?.toUpperCase();

  return (
    <div className="flex flex-col items-center justify-center h-64 bg-gray-50 rounded-lg">
      <IconComp className="w-16 h-16 text-gray-300 mb-3" strokeWidth={1.2} />
      {ext && (
        <span className="text-xs font-semibold text-gray-400 bg-gray-200 px-2 py-0.5 rounded mb-3">
          .{ext}
        </span>
      )}
      <p className="text-sm text-gray-400 mb-3">Aperçu non disponible</p>
      {url && onOpenExternal && (
        <Button variant="secondary" size="sm" onClick={onOpenExternal}>
          <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
          Ouvrir dans un nouvel onglet
        </Button>
      )}
    </div>
  );
}

function formatFileSize(bytes) {
  if (!bytes) return '—';
  const units = ['o', 'Ko', 'Mo', 'Go'];
  let i = 0;
  let size = bytes;
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024;
    i++;
  }
  return `${size.toFixed(i > 0 ? 1 : 0)} ${units[i]}`;
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
