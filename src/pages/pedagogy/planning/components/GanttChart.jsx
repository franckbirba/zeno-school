import { useMemo } from 'react';
import { Calendar } from 'lucide-react';
import { Card, EmptyState, Badge, Tooltip, Strong, Muted, Inline } from '../../../../components/ui';

// Predefined palette for promotion color-coding
const PROMOTION_COLORS = [
  { bg: '#6366f1', border: '#4f46e5', light: '#eef2ff', name: 'Indigo' },
  { bg: '#0ea5e9', border: '#0284c7', light: '#e0f2fe', name: 'Sky' },
  { bg: '#10b981', border: '#059669', light: '#d1fae5', name: 'Emerald' },
  { bg: '#f59e0b', border: '#d97706', light: '#fef3c7', name: 'Amber' },
  { bg: '#ef4444', border: '#dc2626', light: '#fee2e2', name: 'Red' },
  { bg: '#8b5cf6', border: '#7c3aed', light: '#ede9fe', name: 'Violet' },
  { bg: '#ec4899', border: '#db2777', light: '#fce7f3', name: 'Pink' },
  { bg: '#14b8a6', border: '#0d9488', light: '#ccfbf1', name: 'Teal' },
];

function getPromotionColor(promotionId, promotionMap) {
  if (!promotionId) return null;
  const keys = Object.keys(promotionMap);
  const idx = keys.indexOf(promotionId);
  return idx >= 0 ? PROMOTION_COLORS[idx % PROMOTION_COLORS.length] : null;
}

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

  const getStatusConfig = (status) => {
    switch (status) {
      case 'termine':
        return { color: 'bg-emerald-500', variant: 'success' };
      case 'en cours':
        return { color: 'bg-primary-500', variant: 'info' };
      case 'en retard':
        return { color: 'bg-red-500', variant: 'error' };
      case 'bloque':
        return { color: 'bg-amber-500', variant: 'warning' };
      default:
        return { color: 'bg-gray-400', variant: 'default' };
    }
  };

  // Build promotion color map
  const promotionMap = useMemo(() => {
    const map = {};
    tasks.forEach(task => {
      if (task.promotionId && !map[task.promotionId]) {
        map[task.promotionId] = task.promotionName || task.promotionId;
      }
    });
    return map;
  }, [tasks]);

  const hasMultiplePromotions = Object.keys(promotionMap).length > 1;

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
      <EmptyState
        icon={Calendar}
        title="Aucune tâche à afficher"
        description="Les tâches apparaîtront ici une fois créées"
      />
    );
  }

  return (
    <Card className="overflow-hidden p-0">
      {/* Timeline Header */}
      <div className="bg-gray-100/50 rounded-t-2xl">
        <div className="flex">
          <div className="w-64 px-6 py-4 font-semibold text-gray-900">
            Tâches
          </div>
          <div className="flex-1 overflow-x-auto">
            <div className="flex h-full">
              {weeks.map((week, index) => {
                const weekStart = new Date(week);

                return (
                  <div
                    key={index}
                    className="flex-1 min-w-[80px] px-2 py-4 text-center"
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
      <div className="divide-y divide-gray-100">
        {Object.values(tasksByCategory).map((category) => (
          <div key={category.name}>
            {/* Category Header */}
            <div
              className="px-6 py-3 font-semibold text-white text-sm rounded-lg mx-2 mt-2"
              style={{ backgroundColor: category.color }}
            >
              {category.name} ({category.tasks.length})
            </div>

            {/* Tasks in Category */}
            {category.tasks.map((task) => {
              const position = getTaskPosition(task);
              const statusConfig = getStatusConfig(task.status);

              const tooltipContent = (
                <div>
                  <div className="font-semibold mb-1">{task.title}</div>
                  {task.promotionName && <div className="text-xs opacity-80 mb-1">{task.promotionName}</div>}
                  <div>
                    {new Date(task.startDate).toLocaleDateString('fr-FR')} -{' '}
                    {new Date(task.endDate).toLocaleDateString('fr-FR')}
                  </div>
                  <div className="mt-1">Avancement: {task.progress}%</div>
                </div>
              );

              const promoColor = hasMultiplePromotions ? getPromotionColor(task.promotionId, promotionMap) : null;

              return (
                <div
                  key={task.id}
                  className="flex hover:bg-gray-50/50 transition-colors"
                  style={promoColor ? { borderLeft: `4px solid ${promoColor.bg}`, backgroundColor: promoColor.light + '40' } : undefined}
                >
                  {/* Task Name */}
                  <div className="w-64 px-6 py-4">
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
                            className="flex-1 border-r border-gray-100/50 last:border-r-0"
                          />
                        ))}
                      </div>

                      {/* Task Bar */}
                      <Tooltip content={tooltipContent} position="top">
                        <div
                          className={`absolute h-8 rounded-xl ${statusConfig.color} flex items-center px-3 cursor-pointer hover:opacity-90 transition-opacity`}
                          style={{
                            left: `${position.left}%`,
                            width: `${position.width}%`,
                          }}
                        >
                          <Strong className="text-xs text-white truncate">
                            {task.progress}%
                          </Strong>
                        </div>
                      </Tooltip>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Promotion Legend */}
      {hasMultiplePromotions && (
        <div className="px-6 py-3 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl">
          <Inline gap={4} align="center" className="flex-wrap">
            <Muted className="text-xs font-medium uppercase tracking-wide">Promotions</Muted>
            {Object.entries(promotionMap).map(([promoId, promoName]) => {
              const color = getPromotionColor(promoId, promotionMap);
              return (
                <Inline key={promoId} gap={1.5} align="center">
                  <span
                    className="w-3 h-3 rounded-sm flex-shrink-0"
                    style={{ backgroundColor: color?.bg }}
                  />
                  <Muted className="text-xs">{promoName}</Muted>
                </Inline>
              );
            })}
          </Inline>
        </div>
      )}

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
              <Badge variant="error" size="sm" className="absolute -top-6 left-2 whitespace-nowrap">
                Aujourd'hui
              </Badge>
            </div>
          );
        }
        return null;
      })()}
    </Card>
  );
}
