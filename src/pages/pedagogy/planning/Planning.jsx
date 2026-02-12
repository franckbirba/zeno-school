import React, { useState, useCallback } from 'react';
import { Dataset } from '../../../components/dataset/Dataset';
import { useApiStore } from '../../../store/apiStore';
import apiService from '../../../services/apiService';
import EventModal from './components/EventModal';
import EventDetailModal from './components/EventDetailModal';
import BulkShiftModal from './components/BulkShiftModal';

/**
 * Planning page — uses Dataset with custom views (week, day, month, gantt)
 *
 * Dataset handles: views, filters, search, pagination, header actions
 * This wrapper handles: modals (EventModal, EventDetailModal, BulkShiftModal),
 * custom event actions (edit, delete, duplicate, drag-drop update, shift)
 */
export default function Planning() {
  const rooms = useApiStore((s) => s.rooms);
  const modules = useApiStore((s) => s.modules);
  const promotions = useApiStore((s) => s.promotions);
  const pedagogicalTeam = useApiStore((s) => s.pedagogicalTeam);
  const students = useApiStore((s) => s.students);
  const fetchPlanningEvents = useApiStore((s) => s.fetchPlanningEvents);
  const addPlanningEvent = useApiStore((s) => s.addPlanningEvent);
  const updatePlanningEvent = useApiStore((s) => s.updatePlanningEvent);
  const deletePlanningEvent = useApiStore((s) => s.deletePlanningEvent);

  // Modal state
  const [showEventModal, setShowEventModal] = useState(false);
  const [editEvent, setEditEvent] = useState(null);
  const [showBulkShiftModal, setShowBulkShiftModal] = useState(false);
  const [selectedEventDetail, setSelectedEventDetail] = useState(null);

  // ============================================================
  // Event CRUD handlers
  // ============================================================

  const handleSaveEvent = useCallback(async (eventData) => {
    try {
      if (editEvent && editEvent._id) {
        await updatePlanningEvent(editEvent._id, eventData);
      } else {
        await addPlanningEvent(eventData);
      }
      setShowEventModal(false);
      setEditEvent(null);
      fetchPlanningEvents();
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement:', error);
      alert('Erreur lors de l\'enregistrement de l\'evenement');
    }
  }, [editEvent, updatePlanningEvent, addPlanningEvent, fetchPlanningEvents]);

  const handleDeleteEvent = useCallback(async (id) => {
    if (typeof id === 'string' && (id.startsWith('campaign-') || id.startsWith('interview-'))) {
      alert('Les evenements d\'admission ne peuvent pas etre supprimes depuis cette page.');
      return;
    }
    try {
      await deletePlanningEvent(id);
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      alert('Erreur lors de la suppression de l\'evenement');
    }
  }, [deletePlanningEvent]);

  const handleDuplicateEvent = useCallback(async (event) => {
    if (event.isAdmission) {
      setEditEvent({ ...event, _id: null, id: null, date: event.date, isAdmission: false });
      setShowEventModal(true);
      return;
    }
    try {
      const duplicatedEvent = await apiService.duplicatePlanningEvent(event._id, event.date);
      setEditEvent(duplicatedEvent);
      setShowEventModal(true);
      fetchPlanningEvents();
    } catch (error) {
      console.error('Erreur lors de la duplication:', error);
      setEditEvent({ ...event, _id: null, id: null, date: event.date });
      setShowEventModal(true);
    }
  }, [fetchPlanningEvents]);

  const handleShiftPlanning = useCallback(async (days) => {
    // TODO: Could use URL filter to get selected promotion
    try {
      const params = new URLSearchParams(window.location.search);
      const selectedPromo = params.get('promotion');
      if (selectedPromo) {
        await apiService.shiftPlanningEvents(selectedPromo, days);
        fetchPlanningEvents();
      } else {
        alert('Veuillez selectionner une promotion pour decaler le planning');
      }
    } catch (error) {
      console.error('Erreur lors du decalage:', error);
      alert('Erreur lors du decalage du planning');
    }
  }, [fetchPlanningEvents]);

  // ============================================================
  // Action handler (receives actions from Dataset views)
  // ============================================================

  const handleAction = useCallback((action, payload) => {
    switch (action) {
      // Header button actions (from config.actions.header)
      case 'openModal':
        if (payload?.modalId === 'EventModal') {
          setEditEvent(null);
          setShowEventModal(true);
        } else if (payload?.modalId === 'BulkShiftModal') {
          setShowBulkShiftModal(true);
        }
        break;

      // Row click → show detail
      case 'openDetail':
        setSelectedEventDetail(payload);
        break;

      // View actions (from PlanningDayView, PlanningWeekView, etc.)
      case 'editEvent':
        setEditEvent(payload);
        setShowEventModal(true);
        break;

      case 'deleteEvent':
        handleDeleteEvent(payload);
        break;

      case 'duplicateEvent':
        handleDuplicateEvent(payload);
        break;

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
  }, [handleDeleteEvent, handleDuplicateEvent, updatePlanningEvent, fetchPlanningEvents]);

  return (
    <>
      <Dataset
        configId="planningEvents"
        onAction={handleAction}
      />

      {/* Event Create/Edit Modal */}
      {showEventModal && (
        <EventModal
          event={editEvent}
          onClose={() => { setShowEventModal(false); setEditEvent(null); }}
          onSave={handleSaveEvent}
          modules={modules}
          rooms={rooms}
          promotions={promotions}
          pedagogicalTeam={pedagogicalTeam}
          students={students}
        />
      )}

      {/* Bulk Shift Modal */}
      {showBulkShiftModal && (
        <BulkShiftModal
          onClose={() => setShowBulkShiftModal(false)}
          onShift={handleShiftPlanning}
        />
      )}

      {/* Event Detail Modal */}
      {selectedEventDetail && (
        <EventDetailModal
          event={selectedEventDetail}
          rooms={rooms}
          onClose={() => setSelectedEventDetail(null)}
          onEdit={() => {
            setEditEvent(selectedEventDetail);
            setShowEventModal(true);
            setSelectedEventDetail(null);
          }}
          onDuplicate={handleDuplicateEvent}
          onDelete={handleDeleteEvent}
        />
      )}
    </>
  );
}
