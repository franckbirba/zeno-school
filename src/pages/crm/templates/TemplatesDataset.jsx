import React, { useCallback } from 'react';
import { Dataset } from '../../../components/dataset';
import { useApiStore } from '../../../store/apiStore';
import { useToast } from '../../../components/ui';

export default function TemplatesDataset() {
  const { duplicateMessageTemplate } = useApiStore();
  const { showToast } = useToast();

  const handleAction = useCallback(async (action, payload) => {
    if (action === 'duplicate') {
      try {
        const templateId = payload.data._id || payload.data.id;
        await duplicateMessageTemplate(templateId);
        showToast?.('Template dupliqué avec succès', 'success');
      } catch (error) {
        showToast?.('Erreur lors de la duplication', 'error');
        console.error('Duplicate error:', error);
      }
    }
  }, [duplicateMessageTemplate, showToast]);

  return <Dataset configId="messageTemplates" onAction={handleAction} />;
}
