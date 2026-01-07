import { useState, useEffect } from 'react';
import { usePlanningStore } from '../store/planningStore';
import { PLANNING_TEMPLATES, STATUS_OPTIONS, PRIORITY_OPTIONS, LEAD_OPTIONS } from '../data/planningTemplates';
import { GanttChart, KanbanBoard, TaskModal } from '../components/Planning';
import {
  Plus,
  Filter,
  Calendar,
  List,
  LayoutGrid,
  GanttChartSquare,
  Search,
  ChevronDown,
  Clock,
  AlertCircle,
  CheckCircle2,
  PlayCircle,
  XCircle,
  Users,
  BarChart3,
  Edit,
} from 'lucide-react';

export default function RetroPlanning() {
  const {
    projects,
    selectedProject,
    viewMode,
    filters,
    setSelectedProject,
    setViewMode,
    setFilters,
    createProjectFromTemplate,
    getTasksByProject,
    getProjectStats,
    getFilteredTasks,
  } = usePlanningStore();

  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTask, setSelectedTask] = useState(null);

  // Load templates on mount
  useEffect(() => {
    usePlanningStore.getState().setTemplates(PLANNING_TEMPLATES);
  }, []);

  // Auto-select first project if none selected
  useEffect(() => {
    if (projects.length > 0 && !selectedProject) {
      setSelectedProject(projects[0].id);
    }
  }, [projects, selectedProject, setSelectedProject]);

  const currentProject = selectedProject
    ? projects.find(p => p.id === selectedProject)
    : null;

  const currentTasks = selectedProject
    ? getTasksByProject(selectedProject)
    : [];

  const stats = selectedProject
    ? getProjectStats(selectedProject)
    : null;

  const handleCreateProject = (templateId) => {
    const template = PLANNING_TEMPLATES.find(t => t.id === templateId);
    if (!template) return;

    // For demo, use current date + 6 months for Rentrée
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() + 6);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 6);

    createProjectFromTemplate(templateId, {
      name: `${template.name} ${startDate.getFullYear()}`,
      description: template.description,
      manager: 'Direction',
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      createdBy: 'Admin',
    });

    setShowTemplateModal(false);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'terminé':
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'en cours':
        return <PlayCircle className="w-4 h-4 text-blue-500" />;
      case 'en retard':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'bloqué':
        return <XCircle className="w-4 h-4 text-orange-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'terminé':
        return 'bg-emerald-100 text-emerald-700';
      case 'en cours':
        return 'bg-blue-100 text-blue-700';
      case 'en retard':
        return 'bg-red-100 text-red-700';
      case 'bloqué':
        return 'bg-orange-100 text-orange-700';
      default:
        return 'bg-gray-100 text-gray-700';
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
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Rétro Planning</h1>
            <p className="text-sm text-gray-600 mt-1">
              Gestion de projets et tâches par template
            </p>
          </div>
          <button
            onClick={() => setShowTemplateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nouveau Projet
          </button>
        </div>

        {/* Project Selector & Stats */}
        {currentProject && (
          <div className="flex items-center gap-6">
            <select
              value={selectedProject || ''}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {projects.map(project => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>

            {stats && (
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Total:</span>
                  <span className="font-semibold">{stats.total}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span className="font-semibold text-emerald-700">{stats.completed}</span>
                </div>
                <div className="flex items-center gap-2">
                  <PlayCircle className="w-4 h-4 text-blue-500" />
                  <span className="font-semibold text-blue-700">{stats.inProgress}</span>
                </div>
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500" />
                  <span className="font-semibold text-red-700">{stats.overdue}</span>
                </div>
                <div className="h-4 w-px bg-gray-300"></div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">Avancement:</span>
                  <span className="font-semibold text-indigo-700">{stats.averageProgress}%</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Toolbar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher une tâche..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 w-64"
              />
            </div>

            {/* Filters */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Filter className="w-4 h-4" />
              Filtres
              <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* View Mode */}
          <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded ${viewMode === 'list' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}
              title="Vue Liste"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('gantt')}
              className={`p-2 rounded ${viewMode === 'gantt' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}
              title="Vue Gantt"
            >
              <GanttChartSquare className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-2 rounded ${viewMode === 'kanban' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}
              title="Vue Kanban"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`p-2 rounded ${viewMode === 'calendar' ? 'bg-white shadow-sm' : 'hover:bg-gray-200'}`}
              title="Vue Calendrier"
            >
              <Calendar className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="grid grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Statut</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">Tous</option>
                  {STATUS_OPTIONS.map(status => (
                    <option key={status.value} value={status.value}>{status.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Responsable</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">Tous</option>
                  {LEAD_OPTIONS.map(lead => (
                    <option key={lead} value={lead}>{lead}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Priorité</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">Toutes</option>
                  {PRIORITY_OPTIONS.map(priority => (
                    <option key={priority.value} value={priority.value}>{priority.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Période</label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="">Toutes</option>
                  <option value="upcoming">7 prochains jours</option>
                  <option value="month">Ce mois</option>
                  <option value="overdue">En retard</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-auto p-6">
        {!currentProject ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <BarChart3 className="w-16 h-16 mb-4 text-gray-400" />
            <h3 className="text-xl font-semibold mb-2">Aucun projet sélectionné</h3>
            <p className="text-sm mb-4">Créez un nouveau projet depuis un template pour commencer</p>
            <button
              onClick={() => setShowTemplateModal(true)}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Créer un projet
            </button>
          </div>
        ) : (
          <div>
            {/* List View */}
            {viewMode === 'list' && (
              <div className="space-y-6">
                {/* Group tasks by category */}
                {Object.entries(
                  currentTasks.reduce((acc, task) => {
                    const cat = task.categoryName || 'Sans catégorie';
                    if (!acc[cat]) acc[cat] = [];
                    acc[cat].push(task);
                    return acc;
                  }, {})
                ).map(([categoryName, tasks]) => (
                  <div key={categoryName} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div
                      className="px-6 py-4 font-semibold text-white"
                      style={{ backgroundColor: tasks[0]?.categoryColor || '#6366f1' }}
                    >
                      {categoryName} ({tasks.length})
                    </div>
                    <div className="divide-y divide-gray-200">
                      {tasks.map(task => (
                        <div key={task.id} className="px-6 py-4 hover:bg-gray-50 transition-colors group">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                {getStatusIcon(task.status)}
                                <h4 className="font-semibold text-gray-900">{task.title}</h4>
                                <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(task.priority)}`}>
                                  {PRIORITY_OPTIONS.find(p => p.value === task.priority)?.label}
                                </span>
                                <button
                                  onClick={() => setSelectedTask(task)}
                                  className="opacity-0 group-hover:opacity-100 transition-opacity ml-auto p-1.5 hover:bg-indigo-100 rounded-lg"
                                  title="Modifier"
                                >
                                  <Edit className="w-4 h-4 text-indigo-600" />
                                </button>
                              </div>
                              {task.description && (
                                <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                              )}
                              <div className="flex items-center gap-4 text-sm text-gray-500">
                                <div className="flex items-center gap-1">
                                  <Users className="w-4 h-4" />
                                  {task.lead}
                                </div>
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-4 h-4" />
                                  {new Date(task.startDate).toLocaleDateString('fr-FR')} - {new Date(task.endDate).toLocaleDateString('fr-FR')}
                                </div>
                                {task.estimatedHours && (
                                  <div className="flex items-center gap-1">
                                    <Clock className="w-4 h-4" />
                                    {task.estimatedHours}h estimées
                                  </div>
                                )}
                                <div className="flex items-center gap-1">
                                  <span className="font-semibold text-indigo-600">{task.progress}%</span>
                                </div>
                              </div>
                            </div>
                            <div className="ml-4">
                              <span className={`inline-block px-3 py-1 rounded-full text-sm ${getStatusColor(task.status)}`}>
                                {STATUS_OPTIONS.find(s => s.value === task.status)?.label}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Gantt View */}
            {viewMode === 'gantt' && (
              <GanttChart
                tasks={currentTasks}
                startDate={currentProject?.startDate}
                endDate={currentProject?.endDate}
              />
            )}

            {/* Kanban View */}
            {viewMode === 'kanban' && (
              <KanbanBoard tasks={currentTasks} />
            )}

            {/* Calendar View (placeholder) */}
            {viewMode === 'calendar' && (
              <div className="flex items-center justify-center h-64 bg-white rounded-xl border border-gray-200">
                <div className="text-center text-gray-500">
                  <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                  <p className="font-semibold">Vue Calendrier en cours de développement</p>
                  <p className="text-sm mt-1">Utilisez les autres vues pour le moment</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Template Selection Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Créer un projet depuis un template</h2>
              <button
                onClick={() => setShowTemplateModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
              <div className="grid grid-cols-2 gap-4">
                {PLANNING_TEMPLATES.map(template => (
                  <div
                    key={template.id}
                    onClick={() => handleCreateProject(template.id)}
                    className="border-2 border-gray-200 rounded-xl p-6 hover:border-indigo-500 hover:shadow-lg transition-all cursor-pointer"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-bold text-lg text-gray-900">{template.name}</h3>
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: template.color }}
                      ></div>
                    </div>
                    <p className="text-sm text-gray-600 mb-4">{template.description}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {template.duration}
                      </div>
                      <div className="flex items-center gap-1">
                        <LayoutGrid className="w-4 h-4" />
                        {template.categories.length} catégories
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Task Edit Modal */}
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </div>
  );
}
