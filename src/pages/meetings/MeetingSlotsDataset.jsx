import { useCallback } from 'react';
import { useApiStore } from '../../store/apiStore';
import { Dataset } from '../../components/dataset';
import { Toast, useToast, ConfirmDialog, useConfirmDialog } from '../../components/ui';

export default function MeetingSlotsDataset() {
  const deleteMeetingSlot = useApiStore((s) => s.deleteMeetingSlot);
  const { showToast, toastProps } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

  const handleAction = useCallback(async (action, payload) => {
    const item = payload?.data || payload;
    if (action === 'deleteMeetingSlot') {
      showConfirm({
        title: 'Supprimer le rendez-vous',
        message: 'Voulez-vous vraiment supprimer ce rendez-vous ?',
        variant: 'danger',
        onConfirm: async () => {
          try {
            await deleteMeetingSlot(item._id || item.id);
            showToast('Rendez-vous supprime', 'success');
          } catch {
            showToast('Erreur lors de la suppression', 'error');
          }
        },
      });
    }
  }, [deleteMeetingSlot, showToast, showConfirm]);

  return (
    <>
      <Dataset configId="meetingSlots" onAction={handleAction} />
      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </>
  );
}
