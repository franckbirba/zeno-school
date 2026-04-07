import { useCallback } from 'react';
import { useApiStore } from '../../../store/apiStore';
import { useURLTab } from '../../../hooks/useURLState';
import { Dataset } from '../../../components/dataset';
import {
  TabList, TabItem,
  Toast, useToast,
  ConfirmDialog, useConfirmDialog,
} from '../../../components/ui';
import { ClipboardList, BookOpen } from 'lucide-react';

export default function QuizzesDataset() {
  const [activeTab, setActiveTab] = useURLTab('quizzes');
  const deleteQuiz = useApiStore((s) => s.deleteQuiz);
  const deleteQuestion = useApiStore((s) => s.deleteQuestion);
  const { showToast, toastProps } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

  const handleAction = useCallback(async (action, payload) => {
    const item = payload?.data || payload;
    if (action === 'deleteQuiz') {
      showConfirm({
        title: 'Supprimer le quiz',
        message: 'Voulez-vous vraiment supprimer ce quiz ?',
        variant: 'danger',
        onConfirm: async () => {
          try {
            await deleteQuiz(item._id || item.id);
            showToast('Quiz supprime', 'success');
          } catch {
            showToast('Erreur lors de la suppression', 'error');
          }
        },
      });
    } else if (action === 'deleteQuestion') {
      showConfirm({
        title: 'Supprimer la question',
        message: 'Voulez-vous vraiment supprimer cette question ?',
        variant: 'danger',
        onConfirm: async () => {
          try {
            await deleteQuestion(item._id || item.id);
            showToast('Question supprimee', 'success');
          } catch {
            showToast('Erreur lors de la suppression', 'error');
          }
        },
      });
    }
  }, [deleteQuiz, deleteQuestion, showToast, showConfirm]);

  const headerExtra = (
    <TabList value={activeTab} onChange={setActiveTab}>
      <TabItem value="quizzes" icon={ClipboardList}>Quiz</TabItem>
      <TabItem value="questions" icon={BookOpen}>Questions</TabItem>
    </TabList>
  );

  return (
    <>
      {activeTab === 'quizzes' ? (
        <Dataset configId="quizzes" onAction={handleAction} headerExtra={headerExtra} />
      ) : (
        <Dataset configId="questions" onAction={handleAction} headerExtra={headerExtra} />
      )}

      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </>
  );
}
