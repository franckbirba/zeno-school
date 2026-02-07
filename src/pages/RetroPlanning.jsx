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
  X,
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

    // For demo, use current date + 6 months for Rentree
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
      case 'termine':
        return <CheckCircle2 size={14} strokeWidth={1.5} className="text-emerald-500" />;
      case 'en cours':
        return <PlayCircle size={14} strokeWidth={1.5} className="text-primary-500" />;
      case 'en retard':
        return <AlertCircle size={14} strokeWidth={1.5} className="text-red-500" />;
      case 'bloque':
        return <XCircle size={14} strokeWidth={1.5} className="text-orange-500" />;
      default:
        return <Clock size={14} strokeWidth={1.5} className="text-gray-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'termine':
        return 'bg-emerald-500/10 text-emerald-600';
      case 'en cours':
        return 'bg-primary-500/10 text-primary-600';
      case 'en retard':
        return 'bg-red-500/10 text-red-600';
      case 'bloque':
        return 'bg-orange-500/10 text-orange-600';
      default:
        return 'bg-gray-500/10 text-gray-600';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-500/10 text-red-600';
      case 'medium':
        return 'bg-amber-500/10 text-amber-600';
      default:
        return 'bg-gray-500/10 text-gray-600';
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="px-6 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Retro Planning</h1>
            <p className="text-sm text-gray-500 mt-1">
              Gestion de projets et taches par template
            </p>
          </div>
          <button
            onClick={() => setShowTemplateModal(true)}
            className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2"
          >
            <Plus size={14} strokeWidth={1.5} />
            Nouveau Projet
          </button>
        </div>

        {/* Project Selector & Stats */}
        {currentProject && (
          <div className="flex items-center gap-6">
            <select
              value={selectedProject || ''}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="input w-64"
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
                  <span className="text-gray-500">Total:</span>
                  <span className="font-medium text-gray-900">{stats.total}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={14} strokeWidth={1.5} className="text-emerald-500" />
                  <span className="font-medium text-emerald-600">{stats.completed}</span>
                </div>
                <div className="flex items-center gap-2">
                  <PlayCircle size={14} strokeWidth={1.5} className="text-primary-500" />
                  <span className="font-medium text-primary-600">{stats.inProgress}</span>
                </div>
                <div className="flex items-center gap-2">
                  <AlertCircle size={14} strokeWidth={1.5} className="text-red-500" />
                  <span className="font-medium text-red-600">{stats.overdue}</span>
                </div>
                <div className="h-4 w-px bg-gray-200"></div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">Avancement:</span>
                  <span className="font-medium text-primary-600">{stats.averageProgress}%</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Toolbar */}
      <div className="px-6 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} strokeWidth={1.5} />
              <input
                type="text"
                placeholder="Rechercher une tache..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input pl-10 w-72"
              />
            </div>

            {/* Filters */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2"
            >
              <Filter size={14} strokeWidth={1.5} />
              Filtres
              <ChevronDown size={14} strokeWidth={1.5} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {/* View Mode */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 transition-colors ${viewMode === 'list' ? 'text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
              title="Vue Liste"
            >
              <List size={14} strokeWidth={1.5} />
            </button>
            <button
              onClick={() => setViewMode('gantt')}
              className={`p-2 transition-colors ${viewMode === 'gantt' ? 'text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
              title="Vue Gantt"
            >
              <GanttChartSquare size={14} strokeWidth={1.5} />
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-2 transition-colors ${viewMode === 'kanban' ? 'text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
              title="Vue Kanban"
            >
              <LayoutGrid size={14} strokeWidth={1.5} />
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`p-2 transition-colors ${viewMode === 'calendar' ? 'text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}
              title="Vue Calendrier"
            >
              <Calendar size={14} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="mt-4 p-5 border border-gray-100 rounded-lg">
            <div className="grid grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Statut</label>
                <select className="input w-full">
                  <option value="">Tous</option>
                  {STATUS_OPTIONS.map(status => (
                    <option key={status.value} value={status.value}>{status.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Responsable</label>
                <select className="input w-full">
                  <option value="">Tous</option>
                  {LEAD_OPTIONS.map(lead => (
                    <option key={lead} value={lead}>{lead}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Priorite</label>
                <select className="input w-full">
                  <option value="">Toutes</option>
                  {PRIORITY_OPTIONS.map(priority => (
                    <option key={priority.value} value={priority.value}>{priority.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Periode</label>
                <select className="input w-full">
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
      <div className="flex-1 overflow-auto px-6 pb-6">
        {!currentProject ? (
          <div className="flex flex-col items-center justify-center h-full">
            <div className="border border-gray-100 rounded-lg p-12 text-center">
              <BarChart3 size={14} strokeWidth={1.5} className="mx-auto mb-4 text-gray-400" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucun projet selectionne</h3>
              <p className="text-sm text-gray-500 mb-6">Creez un nouveau projet depuis un template pour commencer</p>
              <button
                onClick={() => setShowTemplateModal(true)}
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2 mx-auto"
              >
                <Plus size={14} strokeWidth={1.5} />
                Creer un projet
              </button>
            </div>
          </div>
        ) : (
          <div>
            {/* List View */}
            {viewMode === 'list' && (
              <div className="space-y-6">
                {/* Group tasks by category */}
                {Object.entries(
                  currentTasks.reduce((acc, task) => {
                    const cat = task.categoryName || 'Sans categorie';
                    if (!acc[cat]) acc[cat] = [];
                    acc[cat].push(task);
                    return acc;
                  }, {})
                ).map(([categoryName, tasks]) => (
                  <div key={categoryName} className="border border-gray-100 rounded-lg overflow-hidden">
                    <div
                      className="px-5 py-4 border-b border-gray-100 font-medium text-white"
                      style={{ backgroundColor: tasks[0]?.categoryColor || '#013AFB' }}
                    >
                      {categoryName} ({tasks.length})
                    </div>
                    <div className="divide-y divide-gray-100">
                      {tasks.map(task => (
                        <div key={task.id} className="px-6 py-4 hover:bg-gray-50 transition-colors group">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                {getStatusIcon(task.status)}
                                <h4 className="font-medium text-gray-900">{task.title}</h4>
                                <span className={`text-xs px-2.5 py-1 rounded-lg font-medium ${getPriorityColor(task.priority)}`}>
                                  {PRIORITY_OPTIONS.find(p => p.value === task.priority)?.label}
                                </span>
                                <button
                                  onClick={() => setSelectedTask(task)}
                                  className="opacity-0 group-hover:opacity-100 transition-opacity ml-auto p-2 text-primary-600 hover:text-primary-700"
                                  title="Modifier"
                                >
                                  <Edit size={14} strokeWidth={1.5} />
                                </button>
                              </div>
                              {task.description && (
                                <p className="text-sm text-gray-500 mb-3">{task.description}</p>
                              )}
                              <div className="flex items-center gap-4 text-sm text-gray-500">
                                <div className="flex items-center gap-1.5">
                                  <Users size={14} strokeWidth={1.5} />
                                  {task.lead}
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <Calendar size={14} strokeWidth={1.5} />
                                  {new Date(task.startDate).toLocaleDateString('fr-FR')} - {new Date(task.endDate).toLocaleDateString('fr-FR')}
                                </div>
                                {task.estimatedHours && (
                                  <div className="flex items-center gap-1.5">
                                    <Clock size={14} strokeWidth={1.5} />
                                    {task.estimatedHours}h estimees
                                  </div>
                                )}
                                <div className="flex items-center gap-1.5">
                                  <span className="font-medium text-primary-600">{task.progress}%</span>
                                </div>
                              </div>
                            </div>
                            <div className="ml-4">
                              <span className={`inline-block px-3 py-1.5 rounded-lg text-sm font-medium ${getStatusColor(task.status)}`}>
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
              <div className="flex items-center justify-center h-64 border border-gray-100 rounded-lg">
                <div className="text-center">
                  <Calendar size={14} strokeWidth={1.5} className="mx-auto mb-3 text-gray-400" />
                  <p className="font-medium text-gray-900">Vue Calendrier en cours de developpement</p>
                  <p className="text-sm text-gray-500 mt-1">Utilisez les autres vues pour le moment</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Template Selection Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-gray-100 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Creer un projet depuis un template</h2>
              <button
                onClick={() => setShowTemplateModal(false)}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                <X size={14} strokeWidth={1.5} />
              </button>
            </div>
            <div className="p-6 pt-4 overflow-y-auto max-h-[calc(90vh-180px)]">
              <div className="grid grid-cols-2 gap-4">
                {PLANNING_TEMPLATES.map(template => (
                  <div
                    key={template.id}
                    onClick={() => handleCreateProject(template.id)}
                    className="border border-gray-100 rounded-lg p-6 hover:bg-gray-50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-semibold text-lg text-gray-900">{template.name}</h3>
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: template.color }}
                      ></div>
                    </div>
                    <p className="text-sm text-gray-500 mb-4">{template.description}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <Clock size={14} strokeWidth={1.5} />
                        {template.duration}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <LayoutGrid size={14} strokeWidth={1.5} />
                        {template.categories.length} categories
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
