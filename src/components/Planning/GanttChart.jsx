import { useMemo } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

export default function GanttChart({ tasks, startDate, endDate }) {
  // Calculate timeline
  const { weeks, totalWeeks } = useMemo(() => {
    if (!startDate || !endDate) return { weeks: [], totalWeeks: 0 };

    const start = new Date(startDate);
    const end = new Date(endDate);
    const weeks = [];

    let current = new Date(start);
    current.setDate(current.getDate() - current.getDay()); // Start on Sunday

    while (current <= end) {
      weeks.push(new Date(current));
      current.setDate(current.getDate() + 7);
    }

    return { weeks, totalWeeks: weeks.length };
  }, [startDate, endDate]);

  // Calculate task position and width
  const getTaskPosition = (task) => {
    if (!startDate || !endDate) return { left: 0, width: 0 };

    const projectStart = new Date(startDate);
    const projectEnd = new Date(endDate);
    const taskStart = new Date(task.startDate);
    const taskEnd = new Date(task.endDate);

    const totalDuration = projectEnd - projectStart;
    const taskStartOffset = taskStart - projectStart;
    const taskDuration = taskEnd - taskStart;

    const left = (taskStartOffset / totalDuration) * 100;
    const width = (taskDuration / totalDuration) * 100;

    return {
      left: Math.max(0, Math.min(100, left)),
      width: Math.max(0.5, Math.min(100 - left, width)),
    };
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'terminé':
        return 'bg-emerald-500';
      case 'en cours':
        return 'bg-blue-500';
      case 'en retard':
        return 'bg-red-500';
      case 'bloqué':
        return 'bg-orange-500';
      default:
        return 'bg-gray-400';
    }
  };

  // Group tasks by category
  const tasksByCategory = useMemo(() => {
    return tasks.reduce((acc, task) => {
      const cat = task.categoryName || 'Sans catégorie';
      if (!acc[cat]) {
        acc[cat] = {
          name: cat,
          color: task.categoryColor || '#6366f1',
          tasks: [],
        };
      }
      acc[cat].tasks.push(task);
      return acc;
    }, {});
  }, [tasks]);

  if (!tasks || tasks.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-white rounded-xl border border-gray-200">
        <div className="text-center text-gray-500">
          <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-400" />
          <p className="font-semibold">Aucune tâche à afficher</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Timeline Header */}
      <div className="border-b border-gray-200 bg-gray-50">
        <div className="flex">
          <div className="w-64 px-6 py-4 font-semibold text-gray-900 border-r border-gray-200">
            Tâches
          </div>
          <div className="flex-1 overflow-x-auto">
            <div className="flex h-full">
              {weeks.map((week, index) => {
                const weekStart = new Date(week);
                const weekEnd = new Date(week);
                weekEnd.setDate(weekEnd.getDate() + 6);

                return (
                  <div
                    key={index}
                    className="flex-1 min-w-[80px] px-2 py-4 text-center border-r border-gray-200 last:border-r-0"
                  >
                    <div className="text-xs font-semibold text-gray-900">
                      S{index + 1}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {weekStart.getDate()}/{weekStart.getMonth() + 1}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Gantt Rows */}
      <div className="divide-y divide-gray-200">
        {Object.values(tasksByCategory).map((category) => (
          <div key={category.name}>
            {/* Category Header */}
            <div
              className="px-6 py-3 font-semibold text-white text-sm"
              style={{ backgroundColor: category.color }}
            >
              {category.name} ({category.tasks.length})
            </div>

            {/* Tasks in Category */}
            {category.tasks.map((task) => {
              const position = getTaskPosition(task);

              return (
                <div key={task.id} className="flex hover:bg-gray-50 transition-colors">
                  {/* Task Name */}
                  <div className="w-64 px-6 py-4 border-r border-gray-200">
                    <div className="font-medium text-sm text-gray-900 truncate">
                      {task.title}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {task.lead}
                    </div>
                  </div>

                  {/* Timeline Bar */}
                  <div className="flex-1 py-4 px-2 relative">
                    <div className="h-full relative">
                      {/* Grid lines */}
                      <div className="absolute inset-0 flex">
                        {weeks.map((_, index) => (
                          <div
                            key={index}
                            className="flex-1 border-r border-gray-100 last:border-r-0"
                          />
                        ))}
                      </div>

                      {/* Task Bar */}
                      <div
                        className={`absolute h-8 rounded-lg ${getStatusColor(task.status)} flex items-center px-3 shadow-sm cursor-pointer hover:shadow-md transition-shadow group`}
                        style={{
                          left: `${position.left}%`,
                          width: `${position.width}%`,
                        }}
                      >
                        <span className="text-xs text-white font-medium truncate">
                          {task.progress}%
                        </span>

                        {/* Tooltip on hover */}
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                          <div className="bg-gray-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap shadow-xl">
                            <div className="font-semibold mb-1">{task.title}</div>
                            <div>
                              {new Date(task.startDate).toLocaleDateString('fr-FR')} -{' '}
                              {new Date(task.endDate).toLocaleDateString('fr-FR')}
                            </div>
                            <div className="mt-1">Avancement: {task.progress}%</div>
                          </div>
                          {/* Arrow */}
                          <div className="w-2 h-2 bg-gray-900 rotate-45 absolute top-full left-1/2 -translate-x-1/2 -mt-1"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Today Marker */}
      {startDate && endDate && (() => {
        const projectStart = new Date(startDate);
        const projectEnd = new Date(endDate);
        const today = new Date();

        if (today >= projectStart && today <= projectEnd) {
          const totalDuration = projectEnd - projectStart;
          const todayOffset = today - projectStart;
          const todayPosition = (todayOffset / totalDuration) * 100;

          return (
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-red-500 pointer-events-none z-10"
              style={{ left: `calc(16rem + ${todayPosition}%)` }}
            >
              <div className="absolute -top-2 -left-2 w-4 h-4 bg-red-500 rounded-full"></div>
              <div className="absolute -top-6 left-2 text-xs font-semibold text-red-600 whitespace-nowrap">
                Aujourd'hui
              </div>
            </div>
          );
        }
        return null;
      })()}
    </div>
  );
}
