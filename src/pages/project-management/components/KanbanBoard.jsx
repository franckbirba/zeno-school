import { useMemo } from 'react';
import { usePlanningStore } from '../../../store/planningStore';
import { STATUS_OPTIONS } from '../../../config/planning';
import { getAssigneesDisplay } from '../../../utils/progressUtils';
import { Clock, Users, Calendar, AlertCircle, GripVertical } from 'lucide-react';
import { Badge, ProgressBar, Title, Strong, Muted, Text } from '../../../components/ui';

export default function KanbanBoard({ tasks, allIntervenants = [] }) {
  const { updateTask } = usePlanningStore();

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

  const handleDrop = async (e, newStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    try {
      await updateTask(taskId, { status: newStatus });
    } catch (err) {
      console.error('Failed to update task status:', err);
    }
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
            {column.tasks.map(task => (
              <div
                key={task.id}
                draggable
                onDragStart={(e) => handleDragStart(e, task.id)}
                className="bg-white rounded-xl p-4 cursor-move hover:bg-gray-50 transition-colors group"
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
                    <Text>{getAssigneesDisplay(task, allIntervenants)}</Text>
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
                      <Text>{task.estimatedHours}h estimees</Text>
                    </div>
                  )}
                </div>

                {/* Priority Badge */}
                {task.priority && (
                  <div className="mt-4 pt-3">
                    <Badge variant={getPriorityVariant(task.priority)} size="lg">
                      Priorite: {getPriorityLabel(task.priority)}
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
            ))}

            {column.tasks.length === 0 && (
              <div className="text-center text-gray-400 py-12">
                <Muted className="text-sm">Aucune tache</Muted>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
