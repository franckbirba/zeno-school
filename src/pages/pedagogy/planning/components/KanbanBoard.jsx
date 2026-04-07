import { useMemo } from 'react';
import { usePlanningStore } from '../../../../store/planningStore';
import { STATUS_OPTIONS } from '../../../../config/planning';
import { Clock, Users, Calendar, AlertCircle, GripVertical } from 'lucide-react';
import { Badge, ProgressBar, Title, Strong, Muted, Text, Inline } from '../../../../components/ui';

// Predefined palette for promotion color-coding
const PROMOTION_COLORS = [
  { bg: '#6366f1', border: '#4f46e5', light: '#eef2ff' },
  { bg: '#0ea5e9', border: '#0284c7', light: '#e0f2fe' },
  { bg: '#10b981', border: '#059669', light: '#d1fae5' },
  { bg: '#f59e0b', border: '#d97706', light: '#fef3c7' },
  { bg: '#ef4444', border: '#dc2626', light: '#fee2e2' },
  { bg: '#8b5cf6', border: '#7c3aed', light: '#ede9fe' },
  { bg: '#ec4899', border: '#db2777', light: '#fce7f3' },
  { bg: '#14b8a6', border: '#0d9488', light: '#ccfbf1' },
];

function getPromotionColor(promotionId, promotionMap) {
  if (!promotionId) return null;
  const keys = Object.keys(promotionMap);
  const idx = keys.indexOf(promotionId);
  return idx >= 0 ? PROMOTION_COLORS[idx % PROMOTION_COLORS.length] : null;
}

export default function KanbanBoard({ tasks }) {
  const { updateTask } = usePlanningStore();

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

  // Group tasks by status
  const columns = useMemo(() => {
    const grouped = STATUS_OPTIONS.map(status => ({
      ...status,
      tasks: tasks.filter(t => t.status === status.value),
    }));
    return grouped;
  }, [tasks]);

  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, newStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    updateTask(taskId, { status: newStatus });
  };

  const getColumnHeaderColor = (status) => {
    switch (status) {
      case 'termine':
        return 'bg-emerald-500/10';
      case 'en cours':
        return 'bg-primary-500/10';
      case 'en retard':
        return 'bg-red-500/10';
      case 'bloque':
        return 'bg-amber-500/10';
      default:
        return 'bg-gray-100';
    }
  };

  const getColumnTextColor = (status) => {
    switch (status) {
      case 'termine':
        return 'text-emerald-600';
      case 'en cours':
        return 'text-primary-600';
      case 'en retard':
        return 'text-red-600';
      case 'bloque':
        return 'text-amber-600';
      default:
        return 'text-gray-600';
    }
  };

  const getPriorityVariant = (priority) => {
    switch (priority) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getPriorityLabel = (priority) => {
    switch (priority) {
      case 'high':
        return 'Haute';
      case 'medium':
        return 'Moyenne';
      default:
        return 'Basse';
    }
  };

  const getProgressColor = (progress) => {
    if (progress >= 80) return 'success';
    if (progress >= 50) return 'warning';
    return 'primary';
  };

  return (
    <div>
      {/* Promotion Legend */}
      {hasMultiplePromotions && (
        <div className="mb-4 px-1">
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

    <div className="flex gap-4 overflow-x-auto pb-4">
      {columns.map(column => (
        <div
          key={column.value}
          className="flex-shrink-0 w-80"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, column.value)}
        >
          {/* Column Header */}
          <div className={`rounded-t-2xl ${getColumnHeaderColor(column.value)} px-4 py-3`}>
            <div className="flex items-center justify-between">
              <Title className={getColumnTextColor(column.value)}>
                {column.label}
              </Title>
              <span className={`px-3 py-1 bg-white/80 rounded-full text-sm font-medium ${getColumnTextColor(column.value)}`}>
                {column.tasks.length}
              </span>
            </div>
          </div>

          {/* Cards Container */}
          <div className="bg-gray-50 rounded-b-2xl p-3 space-y-3 min-h-[500px]">
            {column.tasks.map(task => {
              const promoColor = hasMultiplePromotions ? getPromotionColor(task.promotionId, promotionMap) : null;
              return (
              <div
                key={task.id}
                draggable
                onDragStart={(e) => handleDragStart(e, task.id)}
                className="bg-white rounded-xl p-4 cursor-move hover:bg-gray-50 transition-colors group"
                style={promoColor ? { borderLeft: `4px solid ${promoColor.bg}` } : undefined}
              >
                {/* Drag Handle & Category Badge */}
                <div className="flex items-start justify-between mb-3">
                  <Badge
                    variant={task.categoryColor ? 'info-solid' : 'default'}
                    size="sm"
                    className={task.categoryColor ? '' : ''}
                    style={task.categoryColor ? { backgroundColor: task.categoryColor } : undefined}
                  >
                    {task.categoryName}
                  </Badge>
                  <GripVertical
                    size={16}
                    strokeWidth={1.75}
                    className="text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity"
                  />
                </div>

                {/* Promotion indicator */}
                {promoColor && task.promotionName && (
                  <Muted className="text-xs mb-1">{task.promotionName}</Muted>
                )}

                {/* Task Title */}
                <Strong className="block mb-2">{task.title}</Strong>

                {/* Description */}
                {task.description && (
                  <Muted className="text-sm mb-3 line-clamp-2">
                    {task.description}
                  </Muted>
                )}

                {/* Progress Bar */}
                <div className="mb-4">
                  <ProgressBar
                    value={task.progress}
                    max={100}
                    size="sm"
                    color={getProgressColor(task.progress)}
                    showLabel
                    label="Avancement"
                  />
                </div>

                {/* Meta Info */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Users size={16} strokeWidth={1.75} />
                    <Text>{task.lead}</Text>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Calendar size={16} strokeWidth={1.75} />
                    <Text>
                      {new Date(task.startDate).toLocaleDateString('fr-FR')} -{' '}
                      {new Date(task.endDate).toLocaleDateString('fr-FR')}
                    </Text>
                  </div>

                  {task.estimatedHours && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Clock size={16} strokeWidth={1.75} />
                      <Text>{task.estimatedHours}h estimées</Text>
                    </div>
                  )}
                </div>

                {/* Priority Badge */}
                {task.priority && (
                  <div className="mt-4 pt-3">
                    <Badge variant={getPriorityVariant(task.priority)} size="lg">
                      Priorité: {getPriorityLabel(task.priority)}
                    </Badge>
                  </div>
                )}

                {/* Overdue Warning */}
                {task.status !== 'termine' && new Date(task.endDate) < new Date() && (
                  <div className="mt-3 flex items-center gap-2 bg-red-500/10 text-red-600 rounded-full px-3 py-1.5">
                    <AlertCircle size={16} strokeWidth={1.75} />
                    <Strong className="text-sm">En retard</Strong>
                  </div>
                )}
              </div>
              );
            })}

            {column.tasks.length === 0 && (
              <div className="text-center text-gray-400 py-12">
                <Muted className="text-sm">Aucune tâche</Muted>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
    </div>
  );
}
