import { useCallback, useMemo, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Dataset from '../../../components/dataset/Dataset';
import {
  Toast,
  useToast,
  ConfirmInline,
  SearchableSelect,
  Button,
} from '../../../components/ui';
import { useApiStore } from '../../../store/apiStore';
import apiService from '../../../services/apiService';
import { FolderInput, X, Check } from 'lucide-react';

export default function FileExplorer() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { showToast, toastProps } = useToast();
  const currentFolder = searchParams.get('folder') || null;
  const folders = useApiStore(s => s.folders);
  const deleteExplorerDocument = useApiStore(s => s.deleteExplorerDocument);
  const deleteFolder = useApiStore(s => s.deleteFolder);
  const moveDocuments = useApiStore(s => s.moveDocuments);
  const moveFolder = useApiStore(s => s.moveFolder);
  const fetchExplorerDocuments = useApiStore(s => s.fetchExplorerDocuments);

  // Move action state
  const [movingDoc, setMovingDoc] = useState(null);
  const [moveTarget, setMoveTarget] = useState('');
  const [moveLoading, setMoveLoading] = useState(false);

  // Delete confirm state
  const [deletingDoc, setDeletingDoc] = useState(null);

  // Build breadcrumb suffix for folder path (appended to the main route breadcrumb)
  const breadcrumbSuffix = useMemo(() => {
    if (!currentFolder) return null;

    const folder = folders.find(f => f._id === currentFolder);
    if (!folder) return null;

    // Walk up parent chain to build full path
    const chain = [];
    let current = folder;
    while (current) {
      chain.unshift(current);
      current = current.parentId ? folders.find(f => f._id === current.parentId) : null;
    }

    // Each item: intermediate folders are links, last one is current (no path)
    return chain.map((f, i) => ({
      label: f.name,
      path: i < chain.length - 1 ? `/file-explorer?folder=${f._id}` : null,
    }));
  }, [currentFolder, folders]);

  // Folder select options for move picker
  const folderOptions = useMemo(() => {
    return [
      { value: 'root', label: '/ Racine' },
      ...folders.map(f => ({
        value: f._id,
        label: `${f.depth > 0 ? '  '.repeat(f.depth) + '└ ' : ''}${f.name}`,
      })),
    ];
  }, [folders]);

  const handleAction = useCallback(async (action, payload) => {
    try {
      switch (action) {
        case 'openDetail':
          // Folders → navigate into; Files → open detail page
          if (payload._isFolder) {
            navigate(`/file-explorer?folder=${payload._id}`);
          } else {
            navigate(`/file-explorer/${payload._id}`);
          }
          break;

        case 'view': {
          // Folders → navigate into
          if (payload._isFolder) {
            navigate(`/file-explorer?folder=${payload._id}`);
            break;
          }
          const result = await apiService.get(`/documents/explorer/${payload._id}/url`);
          if (result.success && result.url) {
            window.open(result.url, '_blank');
          }
          break;
        }

        case 'download': {
          // Folders don't support download
          if (payload._isFolder) break;
          const result = await apiService.get(`/documents/explorer/${payload._id}/url?download=true`);
          if (result.success) {
            const link = document.createElement('a');
            link.href = result.url;
            link.download = result.filename || payload.originalFilename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          }
          break;
        }

        case 'move':
          setMovingDoc(payload);
          setMoveTarget('');
          break;

        case 'delete':
          setDeletingDoc(payload);
          break;

        default:
          break;
      }
    } catch (error) {
      console.error('Action error:', error);
      showToast(`Erreur: ${error.message}`, 'error');
    }
  }, [navigate, showToast]);

  const handleMoveConfirm = useCallback(async () => {
    if (!movingDoc || !moveTarget) return;
    setMoveLoading(true);
    try {
      const targetId = moveTarget === 'root' ? null : moveTarget;
      if (movingDoc._isFolder) {
        await moveFolder(movingDoc._id, targetId);
      } else {
        await moveDocuments([movingDoc._id], targetId);
        await fetchExplorerDocuments(undefined, { force: true });
      }
      showToast(movingDoc._isFolder ? 'Dossier déplacé' : 'Document déplacé', 'success');
      setMovingDoc(null);
    } catch (error) {
      showToast(`Erreur: ${error.message}`, 'error');
    } finally {
      setMoveLoading(false);
    }
  }, [movingDoc, moveTarget, moveDocuments, moveFolder, fetchExplorerDocuments, showToast]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deletingDoc) return;
    try {
      if (deletingDoc._isFolder) {
        await deleteFolder(deletingDoc._id);
        showToast('Dossier supprimé', 'success');
      } else {
        await deleteExplorerDocument(deletingDoc._id);
        showToast('Document supprimé', 'success');
      }
      setDeletingDoc(null);
    } catch (error) {
      showToast(`Erreur: ${error.message}`, 'error');
    }
  }, [deletingDoc, deleteExplorerDocument, deleteFolder, showToast]);

  return (
    <>
      <Dataset
        configId="fileExplorer"
        onAction={handleAction}
        breadcrumbSuffix={breadcrumbSuffix}
        context={{ currentFolder }}
      />

      {/* Inline move picker */}
      {movingDoc && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg p-4 z-50">
          <div className="max-w-2xl mx-auto flex items-center gap-3">
            <FolderInput className="w-5 h-5 text-gray-500 flex-shrink-0" />
            <span className="text-sm font-medium text-gray-700 flex-shrink-0">
              Déplacer « {movingDoc.filename} » vers :
            </span>
            <div className="flex-1 min-w-0">
              <SearchableSelect
                options={folderOptions}
                value={moveTarget}
                onChange={setMoveTarget}
                placeholder="Choisir un dossier..."
              />
            </div>
            <Button
              size="sm"
              variant="primary"
              onClick={handleMoveConfirm}
              disabled={!moveTarget || moveLoading}
            >
              <Check className="w-4 h-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setMovingDoc(null)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Inline delete confirm */}
      {deletingDoc && (
        <ConfirmInline
          message={`Supprimer « ${deletingDoc.filename} » ?`}
          confirmLabel="Supprimer"
          variant="danger"
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeletingDoc(null)}
        />
      )}

      <Toast {...toastProps} />
    </>
  );
}
