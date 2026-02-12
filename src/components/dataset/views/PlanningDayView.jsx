import React, { useState, useMemo } from 'react';
import { Plus } from 'lucide-react';
import { DateInput, Grid, Stack, Button, EmptyState, Muted } from '../../../components/ui';
import { useApiStore } from '../../../store/apiStore';
import { groupEventsByDate } from '../../../pages/pedagogy/planning/utils/eventLayout';
import DetailedEventCard from '../../../pages/pedagogy/planning/components/DetailedEventCard';

export default function PlanningDayView({ config, data, onRowClick, onAction, loading, error }) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const rooms = useApiStore((state) => state.rooms);

  // Group events by date
  const eventsByDate = useMemo(() => {
    return groupEventsByDate(data || []);
  }, [data]);

  // Get events for selected date
  const selectedEvents = useMemo(() => {
    return (eventsByDate[selectedDate] || []).sort((a, b) => {
      if (!a.startTime) return 1;
      if (!b.startTime) return -1;
      return a.startTime.localeCompare(b.startTime);
    });
  }, [eventsByDate, selectedDate]);

  // Event action handlers
  const handleEdit = (event) => {
    onAction('editEvent', event);
  };

  const handleDelete = (eventId) => {
    onAction('deleteEvent', eventId);
  };

  const handleDuplicate = (event) => {
    onAction('duplicateEvent', event);
  };

  const handleAddEvent = () => {
    onAction('openModal', { modalId: 'EventModal' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Muted>Chargement...</Muted>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <Muted className="text-[var(--accent-error)]">Erreur: {error}</Muted>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Date Selector */}
      <div className="mb-6 pb-4 border-b border-[var(--border-subtle)]">
        <Stack gap={2}>
          <label className="text-sm font-medium text-[var(--text-primary)]">
            Selectionner une date
          </label>
          <DateInput
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="max-w-xs"
          />
        </Stack>
      </div>

      {/* Events Grid */}
      <div className="flex-1 overflow-auto">
        {selectedEvents.length === 0 ? (
          <EmptyState
            icon={Plus}
            title="Aucun evenement"
            description={`Aucun evenement planifie pour le ${new Date(selectedDate).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`}
            action={{
              label: 'Ajouter un evenement',
              onClick: handleAddEvent,
            }}
          />
        ) : (
          <Grid cols={1} gap={4} className="max-w-4xl">
            {selectedEvents.map((event, index) => (
              <DetailedEventCard
                key={event._id || event.id || index}
                event={event}
                rooms={rooms}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onDuplicate={handleDuplicate}
                onClick={onRowClick}
              />
            ))}
          </Grid>
        )}
      </div>
    </div>
  );
}
