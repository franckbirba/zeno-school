import { useCallback } from 'react';
import { Dataset } from '../../../components/dataset';
import { useAuthStore } from '../../../store/authStore';
import { useApiStore } from '../../../store/apiStore';
import { apiService } from '../../../services/apiService';
import {
  Toast, useToast,
  ConfirmDialog, useConfirmDialog,
} from '../../../components/ui';

export default function DocumentValidation() {
  const { user } = useAuthStore();
  const fetchPendingDocuments = useApiStore((s) => s.fetchPendingDocuments);
  const { showToast, toastProps } = useToast();
  const { dialogProps, confirm } = useConfirmDialog();

  const handleAction = useCallback(async (action, payload) => {
    const item = payload?.data || payload;

    if (action === 'viewDoc') {
      try {
        const data = await apiService.getDocumentViewUrl(item.entityType, item.entityId, item.docId);
        if (data?.url) {
          window.open(data.url, '_blank');
        } else {
          showToast('URL du document non disponible', 'error');
        }
      } catch {
        showToast('Erreur lors de l\'ouverture du document', 'error');
      }
    } else if (action === 'approve') {
      confirm({
        title: 'Approuver le document',
        message: `Approuver "${item.docTypeName}" de ${item.entityName} ?`,
        variant: 'primary',
        onConfirm: async () => {
          try {
            await apiService.validateDocument(item.entityType, item.entityId, item.docId, {
              status: 'approved',
              validatedBy: user?.name || user?.email,
            });
            showToast('Document approuve', 'success');
            await fetchPendingDocuments();
          } catch {
            showToast('Erreur lors de l\'approbation', 'error');
          }
        },
      });
    } else if (action === 'reject') {
      confirm({
        title: 'Rejeter le document',
        message: `Rejeter "${item.docTypeName}" de ${item.entityName} ? Vous pourrez preciser la raison depuis la fiche du candidat.`,
        variant: 'danger',
        onConfirm: async () => {
          try {
            await apiService.validateDocument(item.entityType, item.entityId, item.docId, {
              status: 'rejected',
              rejectionReason: 'Document non conforme',
              validatedBy: user?.name || user?.email,
            });
            showToast('Document rejete', 'success');
            await fetchPendingDocuments();
          } catch {
            showToast('Erreur lors du rejet', 'error');
          }
        },
      });
    }
  }, [user, showToast, confirm, fetchPendingDocuments]);

  return (
    <>
      <Dataset configId="documentValidations" onAction={handleAction} />
      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </>
  );
}
