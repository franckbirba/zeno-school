import { useMemo } from 'react';
import { Calendar } from 'lucide-react';
import { useAllIntervenants } from '../../../hooks/useAllIntervenants';
import { EmptyState } from '../../../components/ui';
import GanttChart from './GanttChart';

/**
 * RetroGanttView - Dataset-compatible wrapper for GanttChart
 * Derives timeline range from actual task dates (NOT project dates)
 * so the Gantt zooms to where tasks actually are.
 */
export default function RetroGanttView({ data }) {
  const allIntervenants = useAllIntervenants();

  // Compute timeline range from actual task dates only
  const { startDate, endDate } = useMemo(() => {
    if (!Array.isArray(data) || data.length === 0) return { startDate: null, endDate: null };

    let minDate = null;
    let maxDate = null;
    data.forEach((task) => {
      if (task.startDate) {
        const d = new Date(task.startDate);
        if (!isNaN(d) && (!minDate || d < minDate)) minDate = d;
      }
      if (task.endDate) {
        const d = new Date(task.endDate);
        if (!isNaN(d) && (!maxDate || d > maxDate)) maxDate = d;
      }
    });

    if (!minDate || !maxDate) return { startDate: null, endDate: null };

    // Add 1 week padding on each side
    const padded = new Date(minDate);
    padded.setDate(padded.getDate() - 7);
    const paddedEnd = new Date(maxDate);
    paddedEnd.setDate(paddedEnd.getDate() + 7);

    return {
      startDate: padded.toISOString().split('T')[0],
      endDate: paddedEnd.toISOString().split('T')[0],
    };
  }, [data]);

  if (!Array.isArray(data) || data.length === 0) {
    return (
      <EmptyState
        icon={Calendar}
        title="Aucune tâche à afficher"
        description="Ajoutez des tâches au projet pour voir le diagramme de Gantt"
      />
    );
  }

  return (
    <GanttChart
      tasks={data}
      startDate={startDate}
      endDate={endDate}
      allIntervenants={allIntervenants}
    />
  );
}
