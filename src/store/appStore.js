import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Load settings from localStorage
const loadSettings = () => {
  try {
    const stored = localStorage.getItem('epitech_settings');
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading settings from localStorage:', error);
  }
  return {
    general: {
      schoolName: 'Epitech Abidjan',
      academicYear: '2024-2025',
      timezone: 'Africa/Abidjan',
      language: 'fr',
    },
    notifications: {
      emailEnabled: true,
      smsEnabled: true,
      absenceAlerts: true,
      paymentReminders: true,
    },
    appearance: {
      theme: 'light',
      primaryColor: '#4F46E5',
    },
  };
};

// Load users from localStorage
const loadUsers = () => {
  try {
    const stored = localStorage.getItem('epitech_users');
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading users from localStorage:', error);
  }
  return []; // TODO: Load from API - GET /api/users
};

export const useAppStore = create(
  persist(
    (set, get) => ({
  // ── Notifications (not yet in apiStore) ──
  // TODO: Notifications need API endpoint: GET /api/notifications
  // - Should return: { id, type (alert|warning|success|info), message, time, read, module, createdAt }
  // - POST /api/notifications/mark-read/:id to mark as read
  // - GET /api/notifications/unread-count for badge count
  notifications: [],

  // ── Projects (not yet in apiStore ENTITIES) ──
  // TODO: Replace with API call to fetch projects from backend
  // Projects should be loaded from: GET /api/projects
  // Structure: { id, name, description, type, promotionId, students[], team, repository, startDate, endDate, technologies[], status, milestones[], evaluations[] }
  // TODO: Student projects need a backend API (model + route + ENTITIES entry)
  // Currently local-only — page shows empty until backend is created
  // Use /new-module to scaffold: Project model, /api/projects route, apiStore entity
  projects: [],

  // ── Appointments (not yet in apiStore) ──
  // TODO: Appointments need API endpoint: GET /api/appointments
  appointments: [],

  // ── Student Comments (not yet in apiStore) ──
  studentComments: [], // Fil de suivi étudiant (traçabilité)

  // ── Companies (not yet in apiStore) ──
  // TODO: Load companies/partners from API
  companies: [],

  // ── Users & Settings (localStorage-backed) ──
  users: loadUsers(),
  settings: loadSettings(),

  // ── UI State ──
  sidebarOpen: true,
  activeModule: 'dashboard',
  selectedStudent: null,
  selectedPromotion: null,

  // ── UI Actions ──
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setActiveModule: (module) => set({ activeModule: module }),
  setSelectedStudent: (student) => set({ selectedStudent: student }),
  setSelectedPromotion: (promotion) => set({ selectedPromotion: promotion }),

  // ── Notification actions ──
  markNotificationRead: (id) => {
    set((state) => ({
      notifications: state.notifications.map(n =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  },

  getUnreadNotificationsCount: () =>
    get().notifications.filter(n => !n.read).length,

  // ── Project actions ──
  getProjectById: (id) => get().projects.find(p => p.id === id),

  getProjectsByStudent: (studentId) =>
    get().projects.filter(p => p.students && p.students.includes(studentId)),

  getProjectsByPromotion: (promotionId) =>
    get().projects.filter(p => p.promotionId === promotionId),

  addProject: (project) => {
    const newProject = {
      ...project,
      id: `PRJ-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString().split('T')[0],
      status: project.status || 'planning',
      milestones: project.milestones || [],
      evaluations: project.evaluations || [],
    };
    set((state) => ({
      projects: [...state.projects, newProject],
    }));
    return newProject;
  },

  updateProject: (id, data) => {
    set((state) => ({
      projects: state.projects.map(p =>
        p.id === id ? { ...p, ...data } : p
      ),
    }));
  },

  deleteProject: (id) => {
    set((state) => ({
      projects: state.projects.filter(p => p.id !== id),
    }));
  },

  addProjectEvaluation: (projectId, evaluation) => {
    set((state) => ({
      projects: state.projects.map(p =>
        p.id === projectId
          ? { ...p, evaluations: [...(p.evaluations || []), { ...evaluation, id: `EVAL-${Date.now()}`, createdAt: new Date().toISOString() }] }
          : p
      ),
    }));
  },

  updateProjectMilestone: (projectId, milestoneIndex, data) => {
    set((state) => ({
      projects: state.projects.map(p => {
        if (p.id === projectId) {
          const updatedMilestones = [...(p.milestones || [])];
          updatedMilestones[milestoneIndex] = { ...updatedMilestones[milestoneIndex], ...data };
          return { ...p, milestones: updatedMilestones };
        }
        return p;
      }),
    }));
  },

  // ── Student Comments actions (Fil de suivi) ──
  getCommentsByStudent: (studentId) =>
    get().studentComments.filter(c => c.studentId === studentId).sort((a, b) =>
      new Date(b.createdAt) - new Date(a.createdAt)
    ),

  addStudentComment: (comment) => {
    const newComment = {
      ...comment,
      id: `CMT-${Date.now()}`,
      createdAt: new Date().toISOString(),
      readBy: [], // Liste des IDs qui ont lu le commentaire
    };
    set((state) => ({
      studentComments: [...state.studentComments, newComment],
    }));
    return newComment;
  },

  updateStudentComment: (id, data) => {
    set((state) => ({
      studentComments: state.studentComments.map(c =>
        c.id === id ? { ...c, ...data } : c
      ),
    }));
  },

  deleteStudentComment: (id) => {
    set((state) => ({
      studentComments: state.studentComments.filter(c => c.id !== id),
    }));
  },

  markCommentAsRead: (commentId, userId) => {
    set((state) => ({
      studentComments: state.studentComments.map(c =>
        c.id === commentId ? { ...c, readBy: [...(c.readBy || []), userId] } : c
      ),
    }));
  },

  // ── Appointment actions (for admissions) ──
  getAppointmentsByCandidate: (candidateId) =>
    get().appointments.filter(a => a.candidateId === candidateId),

  getAppointmentsByDateRange: (startDate, endDate) =>
    get().appointments.filter(a => {
      const appointmentDate = new Date(a.date);
      const start = new Date(startDate);
      const end = new Date(endDate);
      return appointmentDate >= start && appointmentDate <= end;
    }),

  addAppointment: (appointment) => {
    const newAppointment = {
      ...appointment,
      id: `APT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      status: appointment.status || 'scheduled',
    };
    set((state) => ({
      appointments: [...state.appointments, newAppointment],
    }));
    return newAppointment;
  },

  updateAppointment: (id, data) => {
    set((state) => ({
      appointments: state.appointments.map(a =>
        a.id === id ? { ...a, ...data } : a
      ),
    }));
  },

  deleteAppointment: (id) => {
    set((state) => ({
      appointments: state.appointments.filter(a => a.id !== id),
    }));
  },

  rescheduleAppointment: (id, newDate, newTime) => {
    set((state) => ({
      appointments: state.appointments.map(a =>
        a.id === id ? { ...a, date: newDate, time: newTime, status: 'rescheduled', rescheduledAt: new Date().toISOString() } : a
      ),
    }));
  },

  // ── Company / Partner actions ──
  getCompanyById: (id) => get().companies.find(c => c.id === id),

  addCompany: (company) => {
    const newCompany = {
      ...company,
      id: company.id || `COMP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: company.createdAt || new Date().toISOString().split('T')[0],
      partnerships: company.partnerships || [],
    };
    set((state) => ({
      companies: [...state.companies, newCompany],
    }));
    return newCompany;
  },

  updateCompany: (id, data) => {
    set((state) => ({
      companies: state.companies.map(c =>
        c.id === id ? { ...c, ...data } : c
      ),
    }));
  },

  deleteCompany: (id) => {
    set((state) => ({
      companies: state.companies.filter(c => c.id !== id),
    }));
  },

  // ── Users / Settings actions ──
  getUserById: (id) => get().users.find(u => u.id === id),

  addUser: (user) => {
    const newUser = {
      ...user,
      id: `USR-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      status: 'active',
    };
    set((state) => {
      const updatedUsers = [...state.users, newUser];
      localStorage.setItem('epitech_users', JSON.stringify(updatedUsers));
      return { users: updatedUsers };
    });
    return newUser;
  },

  updateUser: (id, data) => {
    set((state) => {
      const updatedUsers = state.users.map(u =>
        u.id === id ? { ...u, ...data } : u
      );
      localStorage.setItem('epitech_users', JSON.stringify(updatedUsers));
      return { users: updatedUsers };
    });
  },

  deleteUser: (id) => {
    set((state) => {
      const updatedUsers = state.users.filter(u => u.id !== id);
      localStorage.setItem('epitech_users', JSON.stringify(updatedUsers));
      return { users: updatedUsers };
    });
  },

  updateSettings: (category, data) => {
    set((state) => {
      const updatedSettings = {
        ...state.settings,
        [category]: {
          ...state.settings[category],
          ...data,
        },
      };
      localStorage.setItem('epitech_settings', JSON.stringify(updatedSettings));
      return { settings: updatedSettings };
    });
  },
}),
    {
      name: 'epitech-app-storage',
      version: 2,
    }
  )
);
