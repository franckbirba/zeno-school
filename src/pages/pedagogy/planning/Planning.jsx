import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dataset } from '../../../components/dataset/Dataset';
import { useApiStore } from '../../../store/apiStore';
import apiService from '../../../services/apiService';
import BulkShiftModal from './components/BulkShiftModal';
import { Toast, useToast } from '../../../components/ui';

/**
 * Planning page — uses Dataset with custom views (week, day, month, gantt)
 *
 * Dataset handles: views, filters, search, pagination, header actions, navigation
 * This wrapper handles: BulkShift modal, custom view actions (duplicate, drag-drop)
 */
export default function Planning() {
  const navigate = useNavigate();
  const updatePlanningEvent = useApiStore((s) => s.updatePlanningEvent);
  const deletePlanningEvent = useApiStore((s) => s.deletePlanningEvent);
  const fetchPlanningEvents = useApiStore((s) => s.fetchPlanningEvents);

  const { toastProps, showToast } = useToast();
  const [showBulkShiftModal, setShowBulkShiftModal] = useState(false);

  const handleDeleteEvent = useCallback(async (id) => {
    if (typeof id === 'string' && (id.startsWith('campaign-') || id.startsWith('interview-'))) {
      showToast('Les evenements d\'admission ne peuvent pas etre supprimes depuis cette page.', 'warning');
      return;
    }
    try {
      await deletePlanningEvent(id);
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
    }
  }, [deletePlanningEvent]);

  const handleShiftPlanning = useCallback(async (days) => {
    try {
      const params = new URLSearchParams(window.location.search);
      const selectedPromo = params.get('promotion');
      if (selectedPromo) {
        await apiService.shiftPlanningEvents(selectedPromo, days);
        fetchPlanningEvents();
      } else {
        showToast('Veuillez selectionner une promotion pour decaler le planning', 'warning');
      }
    } catch (error) {
      console.error('Erreur lors du decalage:', error);
    }
  }, [fetchPlanningEvents]);

  // Action handler — receives actions from Dataset views
  const handleAction = useCallback((action, payload) => {
    switch (action) {
      case 'openModal':
        if (payload?.modalId === 'BulkShiftModal') {
          setShowBulkShiftModal(true);
        }
        break;

      case 'openDetail': {
        const eventId = payload?._id || payload?.id;
        if (eventId) navigate(`/planning/${eventId}`);
        break;
      }

      case 'editEvent': {
        const eventId = payload?._id || payload?.id;
        if (eventId) navigate(`/planning/${eventId}/edit`);
        break;
      }

      case 'deleteEvent':
        handleDeleteEvent(payload);
        break;

      case 'duplicateEvent': {
        const eventId = payload?._id || payload?.id;
        if (eventId) {
          apiService.duplicatePlanningEvent(eventId, payload.date).then(() => {
            fetchPlanningEvents();
          }).catch(console.error);
        }
        break;
      }

      // Drag-drop update (from PlanningWeekView)
      case 'updateEvent':
        if (payload?.event && payload?.newDate) {
          const eventId = payload.event._id || payload.event.id;
          updatePlanningEvent(eventId, { date: payload.newDate }).then(() => {
            fetchPlanningEvents();
          });
        }
        break;

      default:
        break;
    }
  }, [navigate, handleDeleteEvent, updatePlanningEvent, fetchPlanningEvents]);

  return (
    <>
      <Dataset
        configId="planningEvents"
        onAction={handleAction}
      />

      {showBulkShiftModal && (
        <BulkShiftModal
          onClose={() => setShowBulkShiftModal(false)}
          onShift={handleShiftPlanning}
        />
      )}
      <Toast {...toastProps} />
    </>
  );
}
