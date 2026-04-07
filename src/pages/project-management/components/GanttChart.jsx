import { useMemo, useRef } from 'react';
import { Calendar } from 'lucide-react';
import { getAssigneesDisplay } from '../../../utils/progressUtils';
import { Card, EmptyState, Badge, Tooltip, Strong } from '../../../components/ui';

const LEFT_COL = 'w-56 md:w-64 flex-shrink-0';

export default function GanttChart({ tasks, startDate, endDate, allIntervenants = [] }) {
  const timelineRef = useRef(null);

  // Calculate timeline weeks
  const { weeks } = useMemo(() => {
    if (!startDate || !endDate) return { weeks: [] };

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start) || isNaN(end) || end <= start) return { weeks: [] };

    const weeks = [];
    let current = new Date(start);
    current.setDate(current.getDate() - current.getDay()); // Start on Sunday

    while (current <= end) {
      weeks.push(new Date(current));
      current.setDate(current.getDate() + 7);
    }

    return { weeks };
  }, [startDate, endDate]);

  // Calculate task position and width as percentage of timeline
  const getTaskPosition = (task) => {
    if (!startDate || !endDate || !task.startDate || !task.endDate) return { left: 0, width: 0 };

    const projectStart = new Date(startDate);
    const projectEnd = new Date(endDate);
    const taskStart = new Date(task.startDate);
    const taskEnd = new Date(task.endDate);

    if ([projectStart, projectEnd, taskStart, taskEnd].some(d => isNaN(d))) {
      return { left: 0, width: 0 };
    }

    const totalDuration = projectEnd - projectStart;
    if (totalDuration <= 0) return { left: 0, width: 0 };

    const taskStartOffset = taskStart - projectStart;
    const taskDuration = taskEnd - taskStart;

    const left = (taskStartOffset / totalDuration) * 100;
    const width = (taskDuration / totalDuration) * 100;

    return {
      left: Math.max(0, Math.min(100, left)),
      width: Math.max(1, Math.min(100 - Math.max(0, left), width)),
    };
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'terminé':
      case 'termine':
        return 'bg-emerald-500';
      case 'en cours':
        return 'bg-[var(--accent-primary)]';
      case 'en retard':
        return 'bg-[var(--accent-error)]';
      case 'bloqué':
      case 'bloque':
        return 'bg-amber-500';
      case 'non démarré':
      case 'non demarre':
        return 'bg-slate-400';
      default:
        return 'bg-slate-400';
    }
  };

  // Group tasks by category
  const tasksByCategory = useMemo(() => {
    if (!Array.isArray(tasks)) return {};
    return tasks.reduce((acc, task) => {
      const cat = task.categoryName || 'Sans catégorie';
      if (!acc[cat]) {
        acc[cat] = {
          name: cat,
          color: task.categoryColor || 'var(--accent-primary)',
          tasks: [],
        };
      }
      acc[cat].tasks.push(task);
      return acc;
    }, {});
  }, [tasks]);

  // Today marker position
  const todayMarker = useMemo(() => {
    if (!startDate || !endDate) return null;
    const projectStart = new Date(startDate);
    const projectEnd = new Date(endDate);
    const today = new Date();

    if (isNaN(projectStart) || isNaN(projectEnd)) return null;
    if (today < projectStart || today > projectEnd) return null;

    const totalDuration = projectEnd - projectStart;
    if (totalDuration <= 0) return null;

    return ((today - projectStart) / totalDuration) * 100;
  }, [startDate, endDate]);

  if (!Array.isArray(tasks) || tasks.length === 0) {
    return (
      <EmptyState
        icon={Calendar}
        title="Aucune tâche à afficher"
        description="Les tâches apparaîtront ici une fois créées"
      />
    );
  }

  if (weeks.length === 0) {
    return (
      <EmptyState
        icon={Calendar}
        title="Dates du projet invalides"
        description="Vérifiez les dates de début et fin du projet"
      />
    );
  }

  return (
    <Card className="overflow-hidden !p-0 rounded-2xl">
      <div className="overflow-x-auto">
        <div className="min-w-[700px]">
          {/* Timeline Header */}
          <div className="bg-[var(--bg-elevated)]/50 rounded-t-2xl">
            <div className="flex">
              <div className={`${LEFT_COL} px-4 md:px-6 py-4 md:py-5 text-base md:text-lg font-bold font-display text-[var(--text-primary)]`}>
                Tâches
              </div>
              <div className="flex-1 flex">
                {weeks.map((week, index) => (
                  <div key={index} className="flex-1 min-w-[60px] px-1 md:px-2 py-4 md:py-5 text-center">
                    <div className="text-sm font-semibold text-[var(--text-primary)]">S{index + 1}</div>
                    <div className="text-xs text-[var(--text-muted)] mt-0.5">
                      {week.getDate()}/{week.getMonth() + 1}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Gantt Rows */}
          <div className="divide-y divide-[var(--border-subtle)] relative">
            {Object.values(tasksByCategory).map((category) => (
              <div key={category.name}>
                {/* Category Header */}
                <div
                  className="px-4 md:px-6 py-3 md:py-4 font-bold text-white text-base md:text-lg rounded-xl mx-3 mt-3"
                  style={{ backgroundColor: category.color }}
                >
                  {category.name}
                  <Badge variant="default" className="ml-2 bg-white/20 text-white border-0">
                    {category.tasks.length}
                  </Badge>
                </div>

                {/* Tasks in Category */}
                {category.tasks.map((task) => {
                  const position = getTaskPosition(task);
                  const statusColor = getStatusColor(task.status);

                  const tooltipContent = (
                    <div className="text-sm">
                      <div className="font-semibold mb-1">{task.title}</div>
                      {task.startDate && task.endDate && (
                        <div className="text-[var(--text-muted)]">
                          {new Date(task.startDate).toLocaleDateString('fr-FR')} –{' '}
                          {new Date(task.endDate).toLocaleDateString('fr-FR')}
                        </div>
                      )}
                      {task.progress !== undefined && (
                        <div className="mt-1">Avancement : {task.progress}%</div>
                      )}
                    </div>
                  );

                  return (
                    <div key={task._id || task.id} className="flex hover:bg-[var(--bg-elevated)]/30 transition-colors">
                      {/* Task Name */}
                      <div className={`${LEFT_COL} px-4 md:px-6 py-4 md:py-5`}>
                        <div className="font-medium text-sm md:text-base text-[var(--text-primary)] truncate">
                          {task.title}
                        </div>
                        <div className="text-xs md:text-sm text-[var(--text-muted)] mt-0.5 truncate">
                          {getAssigneesDisplay(task, allIntervenants)}
                        </div>
                      </div>

                      {/* Timeline Bar */}
                      <div className="flex-1 py-4 md:py-5 px-2 md:px-3 relative" ref={timelineRef}>
                        <div className="h-10 relative">
                          {/* Grid lines */}
                          <div className="absolute inset-0 flex">
                            {weeks.map((_, i) => (
                              <div key={i} className="flex-1 border-r border-[var(--border-subtle)]/40 last:border-r-0" />
                            ))}
                          </div>

                          {/* Task Bar — positioned via wrapper, not inner div */}
                          <div
                            className="absolute top-0"
                            style={{
                              left: `${position.left}%`,
                              width: `${Math.max(position.width, 100 / weeks.length)}%`,
                            }}
                          >
                            <Tooltip content={tooltipContent} position="top">
                              <div
                                className={`h-10 w-full rounded-full ${statusColor} flex items-center px-3 md:px-4 cursor-pointer hover:opacity-90 transition-opacity shadow-sm`}
                              >
                                <Strong className="text-xs md:text-sm text-white truncate">
                                  {task.progress !== undefined ? `${task.progress}%` : ''}
                                </Strong>
                              </div>
                            </Tooltip>
                          </div>

                          {/* Today Marker (per-row, positioned relative to timeline) */}
                          {todayMarker !== null && (
                            <div
                              className="absolute top-0 bottom-0 w-0.5 bg-[var(--accent-error)] pointer-events-none z-10"
                              style={{ left: `${todayMarker}%` }}
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Today label - shown once at top of timeline area */}
          {todayMarker !== null && (
            <div className="absolute top-0 right-0 pointer-events-none" style={{ left: 0 }}>
              {/* The marker is drawn per-row above, this is just for reference */}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
