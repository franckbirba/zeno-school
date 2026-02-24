import { useCallback, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
import { FolderInput, X } from 'lucide-react';

export default function FileExplorer() {
  const { folderId } = useParams();
  const navigate = useNavigate();
  const { showToast, toastProps } = useToast();
  const currentFolder = folderId || null;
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
      path: i < chain.length - 1 ? `/file-explorer/folder/${f._id}` : null,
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
            navigate(`/file-explorer/folder/${payload._id}`);
          } else {
            navigate(`/file-explorer/${payload._id}`);
          }
          break;

        case 'view': {
          // Folders → navigate into
          if (payload._isFolder) {
            navigate(`/file-explorer/folder/${payload._id}`);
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
      }
      // Refresh current folder view
      await fetchExplorerDocuments({ folderId: currentFolder }, { force: true });
      showToast(movingDoc._isFolder ? 'Dossier déplacé' : 'Document déplacé', 'success');
      setMovingDoc(null);
    } catch (error) {
      showToast(`Erreur: ${error.message}`, 'error');
    } finally {
      setMoveLoading(false);
    }
  }, [movingDoc, moveTarget, moveDocuments, moveFolder, fetchExplorerDocuments, currentFolder, showToast]);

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

      {/* Contextual move picker */}
      {movingDoc && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-32 pointer-events-none">
          <div className="pointer-events-auto w-80 bg-white rounded-xl border border-gray-200 shadow-2xl animate-slide-in">
            <div className="flex items-center gap-2 px-4 pt-4 pb-2">
              <FolderInput className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-900 truncate">
                Déplacer « {movingDoc.filename} »
              </span>
              <button
                onClick={() => setMovingDoc(null)}
                className="ml-auto p-1 text-gray-400 hover:text-gray-600 rounded transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="px-4 pb-3">
              <SearchableSelect
                options={folderOptions}
                value={moveTarget}
                onChange={setMoveTarget}
                placeholder="Choisir un dossier..."
              />
            </div>
            <div className="flex justify-end gap-2 px-4 pb-4">
              <Button size="sm" variant="ghost" onClick={() => setMovingDoc(null)}>
                Annuler
              </Button>
              <Button
                size="sm"
                variant="primary"
                onClick={handleMoveConfirm}
                disabled={!moveTarget || moveLoading}
              >
                {moveLoading ? 'Déplacement...' : 'Déplacer'}
              </Button>
            </div>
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
