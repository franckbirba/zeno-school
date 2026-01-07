import { useMemo } from 'react';
import { usePlanningStore } from '../../store/planningStore';
import { STATUS_OPTIONS } from '../../data/planningTemplates';
import { Clock, Users, Calendar, AlertCircle } from 'lucide-react';

export default function KanbanBoard({ tasks }) {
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

  const handleDrop = (e, newStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    updateTask(taskId, { status: newStatus });
  };

  const getColumnColor = (status) => {
    switch (status) {
      case 'terminé':
        return 'border-emerald-200 bg-emerald-50';
      case 'en cours':
        return 'border-blue-200 bg-blue-50';
      case 'en retard':
        return 'border-red-200 bg-red-50';
      case 'bloqué':
        return 'border-orange-200 bg-orange-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-700';
      case 'medium':
        return 'bg-amber-100 text-amber-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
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
          <div className={`rounded-t-xl border-2 ${getColumnColor(column.value)} px-4 py-3`}>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">{column.label}</h3>
              <span className="px-2 py-1 bg-white rounded-full text-sm font-semibold text-gray-700">
                {column.tasks.length}
              </span>
            </div>
          </div>

          {/* Cards Container */}
          <div className={`border-2 border-t-0 ${getColumnColor(column.value)} rounded-b-xl p-3 space-y-3 min-h-[500px]`}>
            {column.tasks.map(task => (
              <div
                key={task.id}
                draggable
                onDragStart={(e) => handleDragStart(e, task.id)}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 cursor-move hover:shadow-md transition-shadow"
              >
                {/* Category Badge */}
                <div
                  className="inline-block px-2 py-1 rounded text-xs font-semibold text-white mb-2"
                  style={{ backgroundColor: task.categoryColor }}
                >
                  {task.categoryName}
                </div>

                {/* Task Title */}
                <h4 className="font-semibold text-gray-900 mb-2">{task.title}</h4>

                {/* Description */}
                {task.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {task.description}
                  </p>
                )}

                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                    <span>Avancement</span>
                    <span className="font-semibold">{task.progress}%</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 transition-all"
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                </div>

                {/* Meta Info */}
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    <span>{task.lead}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span className="text-xs">
                      {new Date(task.startDate).toLocaleDateString('fr-FR')} -{' '}
                      {new Date(task.endDate).toLocaleDateString('fr-FR')}
                    </span>
                  </div>

                  {task.estimatedHours && (
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>{task.estimatedHours}h estimées</span>
                    </div>
                  )}
                </div>

                {/* Priority Badge */}
                {task.priority && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(task.priority)}`}>
                      Priorité: {task.priority === 'high' ? 'Haute' : task.priority === 'medium' ? 'Moyenne' : 'Basse'}
                    </span>
                  </div>
                )}

                {/* Overdue Warning */}
                {task.status !== 'terminé' && new Date(task.endDate) < new Date() && (
                  <div className="mt-3 flex items-center gap-2 text-xs text-red-600 bg-red-50 px-2 py-1.5 rounded">
                    <AlertCircle className="w-4 h-4" />
                    <span>En retard</span>
                  </div>
                )}
              </div>
            ))}

            {column.tasks.length === 0 && (
              <div className="text-center text-gray-400 py-8">
                <p className="text-sm">Aucune tâche</p>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
