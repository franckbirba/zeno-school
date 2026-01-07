import { create } from 'zustand';

// ===== STORE POUR LE RETRO PLANNING (GESTION DE PROJETS & TODOS) =====
// Séparé du planning académique (planningEvents dans appStore)

export const usePlanningStore = create((set, get) => ({
  // ===== STATE =====
  projects: [], // Liste des projets (ex: Rentrée Tek1 2025-2026)
  tasks: [],    // Toutes les tâches de tous les projets
  templates: [], // Templates disponibles (chargés depuis planningTemplates.js)

  // UI State
  selectedProject: null,
  viewMode: 'list', // 'list' | 'gantt' | 'calendar' | 'kanban'
  filters: {
    status: [], // 'non démarré', 'en cours', 'terminé', 'bloqué', 'en retard'
    lead: [],   // Filtrer par responsable
    category: [],
    dateRange: null,
  },

  // ===== ACTIONS - PROJECTS =====

  /**
   * Créer un nouveau projet depuis un template
   */
  createProjectFromTemplate: (templateId, customData) => {
    const templates = get().templates;
    const template = templates.find(t => t.id === templateId);

    if (!template) {
      console.error(`Template ${templateId} not found`);
      return null;
    }

    const projectId = `PROJ-${Date.now()}`;
    const project = {
      id: projectId,
      name: customData.name || template.name,
      description: customData.description || template.description,
      templateId: template.id,
      manager: customData.manager,
      startDate: customData.startDate,
      endDate: customData.endDate,
      status: 'en cours',
      createdAt: new Date().toISOString(),
      createdBy: customData.createdBy,
      color: template.color || '#6366f1',
    };

    // Générer toutes les tâches depuis le template
    const tasks = [];
    template.categories.forEach(category => {
      category.tasks.forEach(taskTemplate => {
        const taskId = `TASK-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        // Calculer les dates réelles
        const startDate = calculateDateFromOffset(customData.startDate, taskTemplate.startOffset);
        const endDate = calculateDateFromOffset(customData.startDate, taskTemplate.endOffset);

        tasks.push({
          id: taskId,
          projectId: projectId,
          categoryName: category.name,
          categoryColor: category.color,
          title: taskTemplate.title,
          description: taskTemplate.description || '',
          lead: taskTemplate.lead,
          status: 'non démarré',
          startDate: startDate,
          endDate: endDate,
          dependencies: taskTemplate.dependencies || [],
          tags: taskTemplate.tags || [],
          priority: taskTemplate.priority || 'medium',
          estimatedHours: taskTemplate.estimatedHours,
          actualHours: 0,
          progress: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      });
    });

    set(state => ({
      projects: [...state.projects, project],
      tasks: [...state.tasks, ...tasks],
      selectedProject: projectId,
    }));

    return { project, tasks };
  },

  /**
   * Créer un projet vide (sans template)
   */
  createProject: (projectData) => {
    const projectId = `PROJ-${Date.now()}`;
    const project = {
      id: projectId,
      ...projectData,
      status: 'en cours',
      createdAt: new Date().toISOString(),
    };

    set(state => ({
      projects: [...state.projects, project],
      selectedProject: projectId,
    }));

    return project;
  },

  updateProject: (projectId, updates) => {
    set(state => ({
      projects: state.projects.map(p =>
        p.id === projectId ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
      ),
    }));
  },

  deleteProject: (projectId) => {
    set(state => ({
      projects: state.projects.filter(p => p.id !== projectId),
      tasks: state.tasks.filter(t => t.projectId !== projectId),
      selectedProject: state.selectedProject === projectId ? null : state.selectedProject,
    }));
  },

  setSelectedProject: (projectId) => set({ selectedProject: projectId }),

  // ===== ACTIONS - TASKS =====

  addTask: (taskData) => {
    const taskId = `TASK-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const task = {
      id: taskId,
      status: 'non démarré',
      progress: 0,
      actualHours: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...taskData,
    };

    set(state => ({
      tasks: [...state.tasks, task],
    }));

    return task;
  },

  updateTask: (taskId, updates) => {
    set(state => ({
      tasks: state.tasks.map(t => {
        if (t.id !== taskId) return t;

        const updatedTask = {
          ...t,
          ...updates,
          updatedAt: new Date().toISOString()
        };

        // Auto-update status based on progress
        if (updates.progress !== undefined) {
          if (updates.progress === 0) {
            updatedTask.status = 'non démarré';
          } else if (updates.progress === 100) {
            updatedTask.status = 'terminé';
          } else if (t.status === 'non démarré' || t.status === 'terminé') {
            updatedTask.status = 'en cours';
          }
        }

        // Check if task is overdue
        if (updatedTask.status !== 'terminé' && new Date(updatedTask.endDate) < new Date()) {
          updatedTask.status = 'en retard';
        }

        return updatedTask;
      }),
    }));
  },

  deleteTask: (taskId) => {
    set(state => ({
      tasks: state.tasks.filter(t => t.id !== taskId),
    }));
  },

  duplicateTask: (taskId) => {
    const task = get().tasks.find(t => t.id === taskId);
    if (!task) return null;

    const newTaskId = `TASK-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newTask = {
      ...task,
      id: newTaskId,
      title: `${task.title} (copie)`,
      status: 'non démarré',
      progress: 0,
      actualHours: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    set(state => ({
      tasks: [...state.tasks, newTask],
    }));

    return newTask;
  },

  // ===== QUERIES =====

  getProjectById: (projectId) => {
    return get().projects.find(p => p.id === projectId);
  },

  getTasksByProject: (projectId) => {
    return get().tasks.filter(t => t.projectId === projectId);
  },

  getTasksByLead: (lead) => {
    return get().tasks.filter(t => t.lead === lead);
  },

  getTasksByStatus: (status) => {
    return get().tasks.filter(t => t.status === status);
  },

  getOverdueTasks: () => {
    const today = new Date();
    return get().tasks.filter(t =>
      t.status !== 'terminé' && new Date(t.endDate) < today
    );
  },

  getUpcomingTasks: (daysAhead = 7) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset to start of day
    const futureDate = new Date(today);
    futureDate.setDate(today.getDate() + daysAhead);

    return get().tasks.filter(t => {
      if (t.status === 'terminé') return false;

      const taskStart = new Date(t.startDate);
      const taskEnd = new Date(t.endDate);
      taskStart.setHours(0, 0, 0, 0);
      taskEnd.setHours(0, 0, 0, 0);

      // Include tasks that start or end within the next X days, or are currently ongoing
      return (taskStart <= futureDate && taskEnd >= today);
    });
  },

  getTasksInProgress: () => {
    return get().tasks.filter(t => t.status === 'en cours');
  },

  getTasksByCategory: (projectId, categoryName) => {
    return get().tasks.filter(t =>
      t.projectId === projectId && t.categoryName === categoryName
    );
  },

  // ===== STATISTICS =====

  getProjectStats: (projectId) => {
    const tasks = get().getTasksByProject(projectId);
    const total = tasks.length;

    if (total === 0) {
      return {
        total: 0,
        completed: 0,
        inProgress: 0,
        notStarted: 0,
        overdue: 0,
        completionRate: 0,
        averageProgress: 0,
      };
    }

    const completed = tasks.filter(t => t.status === 'terminé').length;
    const inProgress = tasks.filter(t => t.status === 'en cours').length;
    const notStarted = tasks.filter(t => t.status === 'non démarré').length;
    const overdue = tasks.filter(t => t.status === 'en retard').length;
    const totalProgress = tasks.reduce((sum, t) => sum + (t.progress || 0), 0);

    return {
      total,
      completed,
      inProgress,
      notStarted,
      overdue,
      completionRate: Math.round((completed / total) * 100),
      averageProgress: Math.round(totalProgress / total),
    };
  },

  getTeamWorkload: () => {
    const tasks = get().tasks.filter(t => t.status !== 'terminé');
    const workload = {};

    tasks.forEach(task => {
      if (!task.lead) return;
      if (!workload[task.lead]) {
        workload[task.lead] = {
          lead: task.lead,
          total: 0,
          inProgress: 0,
          notStarted: 0,
          overdue: 0,
          estimatedHours: 0,
        };
      }
      workload[task.lead].total++;
      if (task.status === 'en cours') workload[task.lead].inProgress++;
      if (task.status === 'non démarré') workload[task.lead].notStarted++;
      if (task.status === 'en retard') workload[task.lead].overdue++;
      workload[task.lead].estimatedHours += task.estimatedHours || 0;
    });

    return Object.values(workload);
  },

  // ===== TEMPLATES =====

  setTemplates: (templates) => set({ templates }),

  // ===== FILTERS =====

  setFilters: (filters) => set({ filters }),

  setViewMode: (mode) => set({ viewMode: mode }),

  getFilteredTasks: () => {
    const { tasks, filters } = get();
    let filtered = [...tasks];

    if (filters.status && filters.status.length > 0) {
      filtered = filtered.filter(t => filters.status.includes(t.status));
    }

    if (filters.lead && filters.lead.length > 0) {
      filtered = filtered.filter(t => filters.lead.includes(t.lead));
    }

    if (filters.category && filters.category.length > 0) {
      filtered = filtered.filter(t => filters.category.includes(t.categoryName));
    }

    if (filters.dateRange) {
      const { start, end } = filters.dateRange;
      filtered = filtered.filter(t => {
        const taskStart = new Date(t.startDate);
        const taskEnd = new Date(t.endDate);
        return taskStart <= end && taskEnd >= start;
      });
    }

    return filtered;
  },

  // ===== BULK ACTIONS =====

  bulkUpdateStatus: (taskIds, status) => {
    set(state => ({
      tasks: state.tasks.map(t =>
        taskIds.includes(t.id)
          ? { ...t, status, updatedAt: new Date().toISOString() }
          : t
      ),
    }));
  },

  bulkDelete: (taskIds) => {
    set(state => ({
      tasks: state.tasks.filter(t => !taskIds.includes(t.id)),
    }));
  },
}));

// ===== UTILITY FUNCTIONS =====

/**
 * Calcule une date réelle à partir d'une date de référence et d'un offset
 * @param {string} referenceDate - Date de référence (ISO format)
 * @param {string} offset - Offset au format "S-24" (24 semaines avant) ou "J-3" (3 jours avant) ou "S+2" (2 semaines après)
 * @returns {string} - Date calculée (ISO format)
 */
function calculateDateFromOffset(referenceDate, offset) {
  if (!offset) return referenceDate;

  const date = new Date(referenceDate);
  const match = offset.match(/^([SJ])([+-])(\d+)$/);

  if (!match) return referenceDate;

  const [, unit, operator, value] = match;
  const multiplier = operator === '+' ? 1 : -1;
  const days = unit === 'S' ? parseInt(value) * 7 : parseInt(value);

  date.setDate(date.getDate() + (days * multiplier));

  return date.toISOString().split('T')[0];
}
