import { useMemo } from 'react';
import { useAllIntervenants } from '../../../hooks/useAllIntervenants';
import { useApiStore } from '../../../store/apiStore';
import GanttChart from './GanttChart';

/**
 * RetroGanttView - Dataset-compatible wrapper for GanttChart
 * Adapts Dataset view props to GanttChart's expected interface.
 *
 * Receives from Dataset: { config, data, ... }
 * Passes to GanttChart: { tasks, startDate, endDate, allIntervenants }
 */
export default function RetroGanttView({ data }) {
  const allIntervenants = useAllIntervenants();
  const retroProjects = useApiStore((s) => s.retroProjects);

  // Compute project date range from tasks' parent project
  const { startDate, endDate } = useMemo(() => {
    if (!data || data.length === 0) return { startDate: null, endDate: null };

    // Try to find the parent project from the first task's projectId
    const projectId = data[0]?.projectId;
    if (projectId && retroProjects.length > 0) {
      const project = retroProjects.find(
        (p) => String(p._id || p.id) === String(projectId)
      );
      if (project?.startDate && project?.endDate) {
        return { startDate: project.startDate, endDate: project.endDate };
      }
    }

    // Fallback: compute from min/max of task dates
    let minDate = null;
    let maxDate = null;
    data.forEach((task) => {
      if (task.startDate) {
        const d = new Date(task.startDate);
        if (!minDate || d < minDate) minDate = d;
      }
      if (task.endDate) {
        const d = new Date(task.endDate);
        if (!maxDate || d > maxDate) maxDate = d;
      }
    });

    return {
      startDate: minDate ? minDate.toISOString().split('T')[0] : null,
      endDate: maxDate ? maxDate.toISOString().split('T')[0] : null,
    };
  }, [data, retroProjects]);

  return (
    <GanttChart
      tasks={data}
      startDate={startDate}
      endDate={endDate}
      allIntervenants={allIntervenants}
    />
  );
}
