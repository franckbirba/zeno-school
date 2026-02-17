import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dataset } from '../../../components/dataset';
import { useApiStore } from '../../../store/apiStore';
import { useToast } from '../../../components/ui';

/**
 * PlanningTemplatesDataset - Dataset-based planning templates page
 * Uses the planningTemplates dataset configuration
 */
export default function PlanningTemplatesDataset() {
  const navigate = useNavigate();
  const { deletePlanningTemplate, duplicatePlanningTemplate } = useApiStore();
  const { showToast } = useToast();

  const handleAction = useCallback(async (action, payload) => {
    const { data } = payload;
    const id = data._id || data.id;

    try {
      switch (action) {
        case 'deleteTemplate':
          if (confirm(`Êtes-vous sûr de vouloir supprimer le modèle "${data.name}" ?`)) {
            await deletePlanningTemplate(id);
            showToast?.('Modèle supprimé avec succès', 'success');
          }
          break;

        case 'duplicateTemplate':
          const duplicated = await duplicatePlanningTemplate(id);
          showToast?.('Modèle dupliqué avec succès', 'success');
          // Navigate to edit the duplicated template
          navigate(`/planning-templates/${duplicated._id}/edit`);
          break;

        default:
          console.warn('Unknown action:', action);
      }
    } catch (error) {
      console.error(`Error handling action ${action}:`, error);
      showToast?.(error.message || 'Une erreur est survenue', 'error');
    }
  }, [deletePlanningTemplate, duplicatePlanningTemplate, navigate, showToast]);

  return <Dataset configId="planningTemplates" onAction={handleAction} />;
}
