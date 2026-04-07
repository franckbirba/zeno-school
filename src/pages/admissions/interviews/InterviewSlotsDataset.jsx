import { useCallback } from 'react';
import { useApiStore } from '../../../store/apiStore';
import { Dataset } from '../../../components/dataset';
import { Toast, useToast, ConfirmDialog, useConfirmDialog } from '../../../components/ui';

export default function InterviewSlotsDataset() {
  const deleteInterviewSlot = useApiStore((s) => s.deleteInterviewSlot);
  const cancelInterviewBooking = useApiStore((s) => s.cancelInterviewBooking);
  const fetchInterviewSlots = useApiStore((s) => s.fetchInterviewSlots);
  const { showToast, toastProps } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

  const handleAction = useCallback(async (action, payload) => {
    const item = payload?.data || payload;
    if (action === 'deleteInterviewSlot') {
      if (item.status === 'booked') {
        showToast('Impossible de supprimer un creneau reserve.', 'error');
        return;
      }
      showConfirm({
        title: 'Supprimer le creneau',
        message: 'Voulez-vous vraiment supprimer ce creneau ?',
        variant: 'danger',
        onConfirm: async () => {
          try {
            await deleteInterviewSlot(item._id || item.id);
            showToast('Creneau supprime', 'success');
          } catch {
            showToast('Erreur lors de la suppression', 'error');
          }
        },
      });
    } else if (action === 'cancelInterviewBooking') {
      showConfirm({
        title: 'Annuler la reservation',
        message: 'Voulez-vous vraiment annuler cette reservation ?',
        variant: 'danger',
        onConfirm: async () => {
          try {
            await cancelInterviewBooking(item._id || item.id);
            showToast('Reservation annulee', 'success');
            fetchInterviewSlots();
          } catch {
            showToast('Erreur lors de l\'annulation', 'error');
          }
        },
      });
    }
  }, [deleteInterviewSlot, cancelInterviewBooking, fetchInterviewSlots, showToast, showConfirm]);

  return (
    <>
      <Dataset configId="interviewSlots" onAction={handleAction} />
      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </>
  );
}
