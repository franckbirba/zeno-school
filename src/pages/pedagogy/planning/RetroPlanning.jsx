import { useState, useEffect } from 'react';
import { usePlanningStore } from '../../../store/planningStore';
import { PLANNING_TEMPLATES, STATUS_OPTIONS, PRIORITY_OPTIONS, LEAD_OPTIONS } from '../../../data/planningTemplates';
import { GanttChart, KanbanBoard, TaskModal } from './components';
import {
  PageHeader,
  StatCard,
  StatsGrid,
  Button,
  Text,
  Heading,
  Caption,
  Small,
  Strong,
  Stack,
  Flex,
  Inline,
  Grid,
  Card,
  Center,
  Modal,
  Badge,
  EmptyState,
  Toolbar,
  ToolbarLeft,
  ToolbarRight,
} from '../../../components/ui';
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
  ListTodo,
  TrendingUp,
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
    <Flex direction="column" align="stretch" gap={0} className="h-full bg-white">
      {/* Header */}
      <Stack gap={6} className="px-6 py-6">
        <PageHeader
          title="Retroplanning"
          subtitle="Planification et suivi des jalons"
          actions={
            <Button icon={Plus} onClick={() => setShowTemplateModal(true)}>
              Nouveau Projet
            </Button>
          }
        />

        {/* Project Selector & Stats */}
        {currentProject && (
          <Stack gap={4}>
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
              <StatsGrid columns={5}>
                <StatCard
                  icon={ListTodo}
                  label="Total"
                  value={stats.total}
                  color="gray"
                />
                <StatCard
                  icon={CheckCircle2}
                  label="Terminees"
                  value={stats.completed}
                  color="green"
                />
                <StatCard
                  icon={PlayCircle}
                  label="En cours"
                  value={stats.inProgress}
                  color="primary"
                />
                <StatCard
                  icon={AlertCircle}
                  label="En retard"
                  value={stats.overdue}
                  color="red"
                />
                <StatCard
                  icon={TrendingUp}
                  label="Avancement"
                  value={`${stats.averageProgress}%`}
                  color="primary"
                />
              </StatsGrid>
            )}
          </Stack>
        )}
      </Stack>

      {/* Toolbar */}
      <Stack gap={4} className="px-6 pb-4">
        <Toolbar>
          <ToolbarLeft>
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
              <Text variant="small" className="text-primary-600">Filtres</Text>
              <ChevronDown size={14} strokeWidth={1.5} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </button>
          </ToolbarLeft>

          {/* View Mode */}
          <ToolbarRight>
            <Inline gap={1}>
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
            </Inline>
          </ToolbarRight>
        </Toolbar>

        {/* Filter Panel */}
        {showFilters && (
          <Card bordered className="p-5">
            <Grid columns={4} gap={4}>
              <Stack gap={2}>
                <Text variant="label">Statut</Text>
                <select className="input w-full">
                  <option value="">Tous</option>
                  {STATUS_OPTIONS.map(status => (
                    <option key={status.value} value={status.value}>{status.label}</option>
                  ))}
                </select>
              </Stack>
              <Stack gap={2}>
                <Text variant="label">Responsable</Text>
                <select className="input w-full">
                  <option value="">Tous</option>
                  {LEAD_OPTIONS.map(lead => (
                    <option key={lead} value={lead}>{lead}</option>
                  ))}
                </select>
              </Stack>
              <Stack gap={2}>
                <Text variant="label">Priorite</Text>
                <select className="input w-full">
                  <option value="">Toutes</option>
                  {PRIORITY_OPTIONS.map(priority => (
                    <option key={priority.value} value={priority.value}>{priority.label}</option>
                  ))}
                </select>
              </Stack>
              <Stack gap={2}>
                <Text variant="label">Periode</Text>
                <select className="input w-full">
                  <option value="">Toutes</option>
                  <option value="upcoming">7 prochains jours</option>
                  <option value="month">Ce mois</option>
                  <option value="overdue">En retard</option>
                </select>
              </Stack>
            </Grid>
          </Card>
        )}
      </Stack>

      {/* Content Area */}
      <div className="flex-1 overflow-auto px-6 pb-6">
        {!currentProject ? (
          <Center className="h-full">
            <Card bordered className="p-12 text-center">
              <BarChart3 size={14} strokeWidth={1.5} className="mx-auto mb-4 text-gray-400" />
              <Heading level={2} className="mb-2">Aucun projet selectionne</Heading>
              <Text variant="body" muted className="mb-6">Creez un nouveau projet depuis un template pour commencer</Text>
              <button
                onClick={() => setShowTemplateModal(true)}
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2 mx-auto"
              >
                <Plus size={14} strokeWidth={1.5} />
                <Text variant="small" className="text-primary-600">Creer un projet</Text>
              </button>
            </Card>
          </Center>
        ) : (
          <div>
            {/* List View */}
            {viewMode === 'list' && (
              <Stack gap={6}>
                {/* Group tasks by category */}
                {Object.entries(
                  currentTasks.reduce((acc, task) => {
                    const cat = task.categoryName || 'Sans categorie';
                    if (!acc[cat]) acc[cat] = [];
                    acc[cat].push(task);
                    return acc;
                  }, {})
                ).map(([categoryName, tasks]) => (
                  <Card key={categoryName} bordered className="overflow-hidden p-0">
                    <div
                      className="px-5 py-4 border-b border-gray-100 font-medium text-white"
                      style={{ backgroundColor: tasks[0]?.categoryColor || '#013AFB' }}
                    >
                      <Text variant="body" className="text-white font-medium">{categoryName} ({tasks.length})</Text>
                    </div>
                    <Stack gap={0} className="divide-y divide-gray-100">
                      {tasks.map(task => (
                        <div key={task.id} className="px-6 py-4 hover:bg-gray-50 transition-colors group">
                          <Flex align="start" justify="between">
                            <Stack gap={2} className="flex-1">
                              <Inline gap={3}>
                                {getStatusIcon(task.status)}
                                <Heading level={4}>{task.title}</Heading>
                                <Small className={`px-2.5 py-1 rounded-lg font-medium ${getPriorityColor(task.priority)}`}>
                                  {PRIORITY_OPTIONS.find(p => p.value === task.priority)?.label}
                                </Small>
                                <button
                                  onClick={() => setSelectedTask(task)}
                                  className="opacity-0 group-hover:opacity-100 transition-opacity ml-auto p-2 text-primary-600 hover:text-primary-700"
                                  title="Modifier"
                                >
                                  <Edit size={14} strokeWidth={1.5} />
                                </button>
                              </Inline>
                              {task.description && (
                                <Text variant="body" muted>{task.description}</Text>
                              )}
                              <Inline gap={4}>
                                <Inline gap={1}>
                                  <Users size={14} strokeWidth={1.5} className="text-gray-500" />
                                  <Small muted>{task.lead}</Small>
                                </Inline>
                                <Inline gap={1}>
                                  <Calendar size={14} strokeWidth={1.5} className="text-gray-500" />
                                  <Small muted>{new Date(task.startDate).toLocaleDateString('fr-FR')} - {new Date(task.endDate).toLocaleDateString('fr-FR')}</Small>
                                </Inline>
                                {task.estimatedHours && (
                                  <Inline gap={1}>
                                    <Clock size={14} strokeWidth={1.5} className="text-gray-500" />
                                    <Small muted>{task.estimatedHours}h estimees</Small>
                                  </Inline>
                                )}
                                <Inline gap={1}>
                                  <Strong className="text-primary-600">{task.progress}%</Strong>
                                </Inline>
                              </Inline>
                            </Stack>
                            <div className="ml-4">
                              <Small className={`inline-block px-3 py-1.5 rounded-lg font-medium ${getStatusColor(task.status)}`}>
                                {STATUS_OPTIONS.find(s => s.value === task.status)?.label}
                              </Small>
                            </div>
                          </Flex>
                        </div>
                      ))}
                    </Stack>
                  </Card>
                ))}
              </Stack>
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
              <Card bordered className="h-64">
                <Center className="h-full">
                  <Stack gap={3} className="text-center">
                    <Calendar size={14} strokeWidth={1.5} className="mx-auto text-gray-400" />
                    <Text variant="value">Vue Calendrier en cours de developpement</Text>
                    <Text variant="body" muted>Utilisez les autres vues pour le moment</Text>
                  </Stack>
                </Center>
              </Card>
            )}
          </div>
        )}
      </div>

      {/* Template Selection Modal */}
      <Modal
        isOpen={showTemplateModal}
        onClose={() => setShowTemplateModal(false)}
        title="Creer un projet depuis un template"
        size="xl"
      >
        <Grid columns={2} gap={4}>
          {PLANNING_TEMPLATES.map(template => (
            <Card
              key={template.id}
              bordered
              hover
              onClick={() => handleCreateProject(template.id)}
              className="p-6"
            >
              <Flex align="start" justify="between" className="mb-3">
                <Heading level={3}>{template.name}</Heading>
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: template.color }}
                ></div>
              </Flex>
              <Text variant="body" muted className="mb-4">{template.description}</Text>
              <Inline gap={4}>
                <Inline gap={1}>
                  <Clock size={14} strokeWidth={1.5} className="text-gray-500" />
                  <Small muted>{template.duration}</Small>
                </Inline>
                <Inline gap={1}>
                  <LayoutGrid size={14} strokeWidth={1.5} className="text-gray-500" />
                  <Small muted>{template.categories.length} categories</Small>
                </Inline>
              </Inline>
            </Card>
          ))}
        </Grid>
      </Modal>

      {/* Task Edit Modal */}
      {selectedTask && (
        <TaskModal
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </Flex>
  );
}
