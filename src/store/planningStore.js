import { create } from 'zustand';
import { isTaskOverdue } from '../utils/progressUtils';
import apiService from '../services/apiService';

// ===== STORE POUR LE RETRO PLANNING (GESTION DE PROJETS & TODOS) =====
// API-backed — all mutations go through the server, then update local state

// Normalize MongoDB _id to id for backward compat
const normalize = (obj) => {
  if (!obj) return obj;
  if (Array.isArray(obj)) return obj.map(normalize);
  const { _id, ...rest } = obj;
  return { ...rest, id: obj.id || _id };
};

export const usePlanningStore = create((set, get) => ({
  // ===== STATE =====
  projects: [],
  tasks: [],
  templates: [],

  // Loading / error
  loading: false,
  error: null,

  // UI State
  selectedProject: null,
  viewMode: 'list',
  filters: {
    status: [],
    lead: [],
    category: [],
    dateRange: null,
  },

  // ===== ACTIONS - FETCH =====

  fetchProjects: async () => {
    set({ loading: true, error: null });
    try {
      const data = await apiService.getRetroProjects();
      set({ projects: normalize(data), loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  fetchTasks: async (projectId) => {
    if (!projectId) return;
    set({ loading: true, error: null });
    try {
      const data = await apiService.getRetroTasks({ projectId });
      set({ tasks: normalize(data), loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  // ===== ACTIONS - PROJECTS =====

  createProjectFromTemplate: async (templateOrId, customData) => {
    // Accept either a template object or an ID string
    let template;
    if (typeof templateOrId === 'object' && templateOrId !== null) {
      template = templateOrId;
    } else {
      const templates = get().templates;
      template = templates.find(t => t.id === templateOrId);
    }

    if (!template) {
      console.error(`Template not found`);
      return null;
    }

    set({ loading: true, error: null });
    try {
      const result = await apiService.createRetroProjectFromTemplate(template, customData);
      const project = normalize(result.project);
      const tasks = normalize(result.tasks);

      set(state => ({
        projects: [...state.projects, project],
        tasks: [...state.tasks, ...tasks],
        selectedProject: project.id,
        loading: false,
      }));

      return { project, tasks };
    } catch (err) {
      set({ error: err.message, loading: false });
      return null;
    }
  },

  createProject: async (projectData) => {
    set({ loading: true, error: null });
    try {
      const data = await apiService.createRetroProject(projectData);
      const project = normalize(data);

      set(state => ({
        projects: [...state.projects, project],
        selectedProject: project.id,
        loading: false,
      }));

      return project;
    } catch (err) {
      set({ error: err.message, loading: false });
      return null;
    }
  },

  updateProject: async (projectId, updates) => {
    try {
      const data = await apiService.updateRetroProject(projectId, updates);
      const project = normalize(data);
      set(state => ({
        projects: state.projects.map(p => p.id === projectId ? project : p),
      }));
    } catch (err) {
      set({ error: err.message });
    }
  },

  deleteProject: async (projectId) => {
    try {
      await apiService.deleteRetroProject(projectId);
      set(state => ({
        projects: state.projects.filter(p => p.id !== projectId),
        tasks: state.tasks.filter(t => t.projectId !== projectId),
        selectedProject: state.selectedProject === projectId ? null : state.selectedProject,
      }));
    } catch (err) {
      set({ error: err.message });
    }
  },

  setSelectedProject: (projectId) => set({ selectedProject: projectId }),

  // ===== ACTIONS - TASKS =====

  addTask: async (taskData) => {
    try {
      const data = await apiService.createRetroTask(taskData);
      const task = normalize(data);

      set(state => ({
        tasks: [...state.tasks, task],
      }));

      return task;
    } catch (err) {
      set({ error: err.message });
      return null;
    }
  },

  updateTask: async (taskId, updates) => {
    try {
      const data = await apiService.updateRetroTask(taskId, updates);
      const task = normalize(data);

      set(state => ({
        tasks: state.tasks.map(t => t.id === taskId ? task : t),
      }));

      return task;
    } catch (err) {
      set({ error: err.message });
      return null;
    }
  },

  deleteTask: async (taskId) => {
    try {
      await apiService.deleteRetroTask(taskId);
      set(state => ({
        tasks: state.tasks.filter(t => t.id !== taskId),
      }));
    } catch (err) {
      set({ error: err.message });
    }
  },

  duplicateTask: async (taskId) => {
    const task = get().tasks.find(t => t.id === taskId);
    if (!task) return null;

    const { id, _id, createdAt, updatedAt, ...taskData } = task;
    const newTaskData = {
      ...taskData,
      title: `${task.title} (copie)`,
      status: 'non démarré',
      progress: 0,
      actualHours: 0,
    };

    try {
      const data = await apiService.createRetroTask(newTaskData);
      const newTask = normalize(data);

      set(state => ({
        tasks: [...state.tasks, newTask],
      }));

      return newTask;
    } catch (err) {
      set({ error: err.message });
      return null;
    }
  },

  // Bulk create (for CSV/JSON import)
  bulkAddTasks: async (tasks) => {
    try {
      const data = await apiService.bulkCreateRetroTasks(tasks);
      const created = normalize(data);

      set(state => ({
        tasks: [...state.tasks, ...created],
      }));

      return created;
    } catch (err) {
      set({ error: err.message });
      return null;
    }
  },

  // ===== QUERIES (local — no API call) =====

  getProjectById: (projectId) => {
    return get().projects.find(p => p.id === projectId);
  },

  getProjectsByTeam: (teamId) => {
    if (!teamId) return get().projects;
    return get().projects.filter(p => p.teamId === teamId);
  },

  getTasksByProject: (projectId) => {
    return get().tasks.filter(t => t.projectId === projectId);
  },

  getTasksByLead: (lead) => {
    return get().tasks.filter(t =>
      (t.assignees && t.assignees.includes(lead)) || t.lead === lead
    );
  },

  getTasksByStatus: (status) => {
    return get().tasks.filter(t => t.status === status);
  },

  getOverdueTasks: (teamId) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const projects = teamId ? get().getProjectsByTeam(teamId) : get().projects;
    const projectIds = new Set(projects.map(p => p.id));
    return get().tasks.filter(t =>
      t.status !== 'terminé' &&
      new Date(t.endDate) < today &&
      (!teamId || projectIds.has(t.projectId))
    );
  },

  getUpcomingTasks: (daysAhead = 7, teamId) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const futureDate = new Date(today);
    futureDate.setDate(today.getDate() + daysAhead);
    const projects = teamId ? get().getProjectsByTeam(teamId) : get().projects;
    const projectIds = new Set(projects.map(p => p.id));

    return get().tasks.filter(t => {
      if (t.status === 'terminé') return false;
      if (teamId && !projectIds.has(t.projectId)) return false;

      const taskStart = new Date(t.startDate);
      const taskEnd = new Date(t.endDate);
      taskStart.setHours(0, 0, 0, 0);
      taskEnd.setHours(0, 0, 0, 0);

      return (taskStart <= futureDate && taskEnd >= today);
    });
  },

  getTodayTasks: (teamId) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const projects = teamId ? get().getProjectsByTeam(teamId) : get().projects;
    const projectIds = new Set(projects.map(p => p.id));

    return get().tasks.filter(t => {
      if (t.status === 'terminé') return false;
      if (teamId && !projectIds.has(t.projectId)) return false;
      const taskStart = new Date(t.startDate);
      const taskEnd = new Date(t.endDate);
      taskStart.setHours(0, 0, 0, 0);
      taskEnd.setHours(23, 59, 59, 999);
      return taskStart <= today && taskEnd >= today;
    });
  },

  getMyTasks: ({ teamId, userId, period = 'week' } = {}) => {
    const store = get();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get tasks scoped to team
    const projects = teamId ? store.getProjectsByTeam(teamId) : store.projects;
    const projectIds = new Set(projects.map(p => p.id));
    const teamTasks = store.tasks.filter(t => !teamId || projectIds.has(t.projectId));

    // Filter by user assignment
    const myTasks = userId
      ? teamTasks.filter(t =>
          (t.assignees && t.assignees.includes(userId)) || t.lead === userId
        )
      : teamTasks;

    // Period range
    const endRange = new Date(today);
    if (period === 'today') endRange.setDate(today.getDate() + 1);
    else if (period === 'week') endRange.setDate(today.getDate() + 7);
    else if (period === 'month') endRange.setMonth(today.getMonth() + 1);

    const overdue = myTasks.filter(t =>
      t.status !== 'terminé' && new Date(t.endDate) < today
    );

    const todayTasks = myTasks.filter(t => {
      if (t.status === 'terminé') return false;
      const start = new Date(t.startDate);
      const end = new Date(t.endDate);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);
      return start <= today && end >= today;
    });

    const upcoming = myTasks.filter(t => {
      if (t.status === 'terminé') return false;
      const start = new Date(t.startDate);
      start.setHours(0, 0, 0, 0);
      return start > today && start <= endRange;
    });

    const completed = myTasks.filter(t => t.status === 'terminé');

    // Compute progress
    const total = myTasks.length;
    const progress = total > 0 ? Math.round((completed.length / total) * 100) : 0;

    return { overdue, todayTasks, upcoming, completed, total, progress, projects };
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
      const owners = (task.assignees && task.assignees.length > 0)
        ? task.assignees
        : (task.lead ? [task.lead] : []);

      owners.forEach(owner => {
        if (!workload[owner]) {
          workload[owner] = {
            lead: owner,
            total: 0,
            inProgress: 0,
            notStarted: 0,
            overdue: 0,
            estimatedHours: 0,
          };
        }
        workload[owner].total++;
        if (task.status === 'en cours') workload[owner].inProgress++;
        if (task.status === 'non démarré') workload[owner].notStarted++;
        if (task.status === 'en retard') workload[owner].overdue++;
        workload[owner].estimatedHours += task.estimatedHours || 0;
      });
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
      filtered = filtered.filter(t => {
        if (t.assignees && t.assignees.length > 0) {
          return t.assignees.some(a => filters.lead.includes(a));
        }
        return filters.lead.includes(t.lead);
      });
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

  bulkUpdateStatus: async (taskIds, status) => {
    try {
      await Promise.all(
        taskIds.map(id => apiService.updateRetroTask(id, { status }))
      );
      // Re-fetch to get server-computed state
      const projectId = get().selectedProject;
      if (projectId) await get().fetchTasks(projectId);
    } catch (err) {
      set({ error: err.message });
    }
  },

  bulkDelete: async (taskIds) => {
    try {
      await Promise.all(
        taskIds.map(id => apiService.deleteRetroTask(id))
      );
      set(state => ({
        tasks: state.tasks.filter(t => !taskIds.includes(t.id)),
      }));
    } catch (err) {
      set({ error: err.message });
    }
  },
}));
