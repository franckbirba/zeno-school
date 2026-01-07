import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  students as mockStudents,
  promotions as mockPromotions,
  modules as mockModules,
  grades as mockGrades,
  attendance as mockAttendance,
  payments as mockPayments,
  events as mockEvents,
  candidates as mockCandidates,
  notifications as mockNotifications,
  dashboardStats,
  financeSummary,
  teachers as mockTeachers
} from '../data/mockData';

import { mockAppointments } from '../data/admissionsMockData';
import { mockAchievements, mockCompanies } from '../data/achievementsMockData';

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
  return [
    {
      id: 'USR-001',
      name: 'Admin User',
      email: 'admin@epitech.ci',
      role: 'admin',
      status: 'active',
      createdAt: '2024-01-01',
    },
  ];
};

export const useAppStore = create(
  persist(
    (set, get) => ({
  // Data
  students: mockStudents,
  promotions: mockPromotions,
  modules: mockModules, // Use mock modules for now
  cursus: [], // Programs/Cursus list
  grades: mockGrades,
  attendance: mockAttendance,
  payments: mockPayments,
  events: mockEvents,
  candidates: mockCandidates,
  notifications: mockNotifications,
  dashboardStats,
  financeSummary,
  inventory: [],
  jobOffers: [],
  alumni: [],
  pedagogicalTeam: [],
  teachers: mockTeachers, // Teachers / Intervenants
  studentComments: [], // Fil de suivi étudiant (traçabilité)
  planningEvents: [], // Planning events
  appointments: mockAppointments, // Rendez-vous admissions
  projects: [ // Student projects - Mock data
    {
      id: 'PRJ-001',
      name: 'E-commerce Platform',
      description: 'Développement d\'une plateforme e-commerce complète avec React, Node.js et PostgreSQL',
      type: 'team',
      promotionId: 'promo-002',
      students: ['STU-006', 'STU-007', 'STU-008'],
      team: 'Team Alpha',
      repository: 'https://github.com/epitech/ecommerce-platform',
      startDate: '2025-01-15',
      endDate: '2025-04-30',
      technologies: ['React', 'Node.js', 'PostgreSQL', 'Docker', 'AWS'],
      status: 'in_progress',
      createdAt: '2025-01-15',
      milestones: [
        { title: 'Setup projet et architecture', date: '2025-01-22', completed: true },
        { title: 'Authentification et gestion utilisateurs', date: '2025-02-10', completed: true },
        { title: 'Catalogue produits et panier', date: '2025-03-05', completed: false },
        { title: 'Paiement et facturation', date: '2025-03-28', completed: false },
        { title: 'Déploiement et tests finaux', date: '2025-04-25', completed: false },
      ],
      evaluations: [
        { id: 'EVAL-001', criterion: 'Architecture du code', score: '16', comment: 'Bonne séparation des responsabilités', evaluator: 'M. Koné', date: '2025-02-15' },
        { id: 'EVAL-002', criterion: 'Documentation technique', score: '14', comment: 'À améliorer', evaluator: 'Mme Traoré', date: '2025-02-20' },
      ]
    },
    {
      id: 'PRJ-002',
      name: 'Chatbot IA pour Support Client',
      description: 'Développement d\'un chatbot intelligent utilisant le NLP pour automatiser le support client',
      type: 'team',
      promotionId: 'promo-002',
      students: ['STU-009', 'STU-010'],
      team: 'AI Warriors',
      repository: 'https://github.com/epitech/ai-chatbot',
      startDate: '2025-02-01',
      endDate: '2025-05-15',
      technologies: ['Python', 'TensorFlow', 'Flask', 'MongoDB', 'Docker'],
      status: 'in_progress',
      createdAt: '2025-02-01',
      milestones: [
        { title: 'Collecte et préparation des données', date: '2025-02-15', completed: true },
        { title: 'Entraînement du modèle NLP', date: '2025-03-10', completed: false },
        { title: 'Développement de l\'API', date: '2025-04-05', completed: false },
        { title: 'Interface utilisateur', date: '2025-04-25', completed: false },
        { title: 'Tests et optimisation', date: '2025-05-10', completed: false },
      ],
      evaluations: []
    },
    {
      id: 'PRJ-003',
      name: 'Application Mobile de Gestion de Tâches',
      description: 'Application mobile cross-platform pour la gestion de tâches collaboratives avec React Native',
      type: 'individual',
      promotionId: 'promo-001',
      students: ['STU-001'],
      team: '',
      repository: 'https://github.com/epitech/task-manager-mobile',
      startDate: '2025-01-10',
      endDate: '2025-03-30',
      technologies: ['React Native', 'Firebase', 'Redux'],
      status: 'completed',
      createdAt: '2025-01-10',
      milestones: [
        { title: 'Setup et configuration', date: '2025-01-15', completed: true },
        { title: 'Authentification', date: '2025-01-28', completed: true },
        { title: 'CRUD des tâches', date: '2025-02-18', completed: true },
        { title: 'Notifications push', date: '2025-03-10', completed: true },
        { title: 'Publication sur stores', date: '2025-03-28', completed: true },
      ],
      evaluations: [
        { id: 'EVAL-003', criterion: 'UX/UI Design', score: '18', comment: 'Excellent travail sur l\'interface', evaluator: 'Mme Bamba', date: '2025-03-29' },
        { id: 'EVAL-004', criterion: 'Fonctionnalités', score: '17', comment: 'Complet et fonctionnel', evaluator: 'M. Ouattara', date: '2025-03-29' },
        { id: 'EVAL-005', criterion: 'Code quality', score: '16', comment: 'Code propre et bien structuré', evaluator: 'M. Koné', date: '2025-03-30' },
      ]
    },
    {
      id: 'PRJ-004',
      name: 'Système de Réservation de Salles',
      description: 'Plateforme web pour la réservation et gestion des salles du campus',
      type: 'hackathon',
      promotionId: 'promo-001',
      students: ['STU-002', 'STU-003', 'STU-004'],
      team: 'Hackathon Heroes',
      repository: 'https://github.com/epitech/room-booking',
      startDate: '2025-03-15',
      endDate: '2025-03-17',
      technologies: ['Vue.js', 'Node.js', 'MySQL'],
      status: 'completed',
      createdAt: '2025-03-15',
      milestones: [
        { title: 'Développement MVP', date: '2025-03-16', completed: true },
        { title: 'Présentation jury', date: '2025-03-17', completed: true },
      ],
      evaluations: [
        { id: 'EVAL-006', criterion: 'Innovation', score: '19', comment: 'Solution très innovante', evaluator: 'Jury Hackathon', date: '2025-03-17' },
        { id: 'EVAL-007', criterion: 'Présentation', score: '17', comment: 'Excellente démo', evaluator: 'Jury Hackathon', date: '2025-03-17' },
      ]
    },
  ], // Student projects

  // Achievements & Gamification
  achievements: mockAchievements, // Student achievements and badges
  badges: [ // Available badges catalog
    { id: 'FIRST_HACKATHON', name: 'Premier Hackathon', icon: '💻', description: 'Participer à son premier hackathon', criteria: 'participate_hackathon', rarity: 'common', xp: 50 },
    { id: 'HACKATHON_WINNER', name: 'Vainqueur Hackathon', icon: '🏆', description: 'Remporter un hackathon', criteria: 'win_hackathon', rarity: 'epic', xp: 200 },
    { id: 'CHALLENGE_MASTER', name: 'Maître du Challenge', icon: '🎯', description: 'Terminer premier à un challenge technique', criteria: 'win_challenge', rarity: 'rare', xp: 150 },
    { id: 'CERTIFICATION_PRO', name: 'Certifié Professionnel', icon: '📜', description: 'Obtenir une certification professionnelle', criteria: 'get_certification', rarity: 'rare', xp: 150 },
    { id: 'PERFECT_ATTENDANCE', name: 'Assiduité Parfaite', icon: '⭐', description: '100% de présence sur un mois', criteria: 'perfect_attendance_month', rarity: 'uncommon', xp: 75 },
    { id: 'TOP_STUDENT', name: 'Top Étudiant', icon: '👑', description: 'Classé dans le top 3 de la promotion', criteria: 'top_3_promotion', rarity: 'legendary', xp: 300 },
    { id: 'GPA_MASTER', name: 'Excellence Académique', icon: '🎓', description: 'Maintenir un GPA supérieur à 3.5', criteria: 'gpa_above_3_5', rarity: 'epic', xp: 200 },
    { id: 'COMMUNITY_HELPER', name: 'Esprit d\'Entraide', icon: '🤝', description: 'Aider 10 camarades sur des projets', criteria: 'help_10_students', rarity: 'uncommon', xp: 100 },
    { id: 'OPEN_SOURCE', name: 'Open Source Contributor', icon: '🌟', description: 'Contribuer à un projet open source', criteria: 'opensource_contribution', rarity: 'rare', xp: 125 },
    { id: 'INNOVATION_AWARD', name: 'Prix Innovation', icon: '💡', description: 'Remporter un prix d\'innovation', criteria: 'innovation_award', rarity: 'legendary', xp: 250 },
    { id: 'INTERNSHIP_STAR', name: 'Stagiaire Étoile', icon: '⚡', description: 'Excellent feedback de stage', criteria: 'excellent_internship', rarity: 'epic', xp: 175 },
    { id: 'SPEAKER', name: 'Conférencier', icon: '🎤', description: 'Présenter une conférence technique', criteria: 'give_talk', rarity: 'rare', xp: 150 },
    { id: 'TEAM_LEADER', name: 'Leader d\'Équipe', icon: '👥', description: 'Mener une équipe de projet avec succès', criteria: 'successful_team_lead', rarity: 'uncommon', xp: 100 },
    { id: 'EARLY_BIRD', name: 'Lève-Tôt', icon: '🌅', description: 'Premier arrivé 20 fois', criteria: 'early_arrival_20', rarity: 'common', xp: 50 },
    { id: 'NIGHT_OWL', name: 'Noctambule du Code', icon: '🦉', description: 'Participer à 5 coding nights', criteria: 'coding_nights_5', rarity: 'uncommon', xp: 75 },
  ],
  companies: mockCompanies, // Partner companies

  rooms: [ // Available rooms
    { id: 'ROOM-001', name: 'Salle A1', capacity: 30, equipment: ['Projecteur', 'Tableau', 'WiFi'], building: 'Bâtiment A', floor: 1 },
    { id: 'ROOM-002', name: 'Salle A2', capacity: 25, equipment: ['Projecteur', 'Tableau', 'WiFi'], building: 'Bâtiment A', floor: 1 },
    { id: 'ROOM-003', name: 'Lab Info 1', capacity: 20, equipment: ['PC x20', 'Projecteur', 'WiFi'], building: 'Bâtiment B', floor: 2 },
    { id: 'ROOM-004', name: 'Lab Info 2', capacity: 20, equipment: ['PC x20', 'Projecteur', 'WiFi'], building: 'Bâtiment B', floor: 2 },
    { id: 'ROOM-005', name: 'Amphithéâtre', capacity: 100, equipment: ['Projecteur', 'Micro', 'Sono', 'WiFi'], building: 'Bâtiment C', floor: 0 },
    { id: 'ROOM-006', name: 'Salle Projet', capacity: 15, equipment: ['Écrans TV', 'WiFi'], building: 'Bâtiment A', floor: 2 },
  ],
  users: loadUsers(),
  settings: loadSettings(),

  // UI State
  sidebarOpen: true,
  activeModule: 'dashboard',
  selectedStudent: null,
  selectedPromotion: null,

  // Actions
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setActiveModule: (module) => set({ activeModule: module }),
  setSelectedStudent: (student) => set({ selectedStudent: student }),
  setSelectedPromotion: (promotion) => set({ selectedPromotion: promotion }),

  // Student actions
  getStudentById: (id) => get().students.find(s => s.id === id),
  getStudentsByPromotion: (promotionId) =>
    get().students.filter(s => s.promotionId === promotionId),

  addStudent: (student) => {
    const newStudent = {
      ...student,
      id: `STU-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    set((state) => ({
      students: [...state.students, newStudent],
    }));
    return newStudent;
  },

  updateStudent: (id, data) => {
    set((state) => ({
      students: state.students.map(s =>
        s.id === id ? { ...s, ...data } : s
      ),
    }));
  },

  deleteStudent: (id) => {
    set((state) => ({
      students: state.students.filter(s => s.id !== id),
    }));
  },

  // Attendance actions
  getAttendanceByStudent: (studentId) =>
    get().attendance.filter(a => a.studentId === studentId),

  getAttendanceByDate: (date) =>
    get().attendance.filter(a => a.date === date),

  updateAttendance: (studentId, date, status) => {
    const existingIndex = get().attendance.findIndex(
      a => a.studentId === studentId && a.date === date
    );

    if (existingIndex >= 0) {
      set((state) => ({
        attendance: state.attendance.map((a, i) =>
          i === existingIndex ? { ...a, status } : a
        ),
      }));
    } else {
      set((state) => ({
        attendance: [
          ...state.attendance,
          {
            id: `ATT-${studentId}-${date.replace(/-/g, '')}`,
            studentId,
            date,
            status,
            session: 'morning',
          },
        ],
      }));
    }
  },

  // Grade actions
  getGradesByStudent: (studentId) =>
    get().grades.filter(g => g.studentId === studentId),

  addGrade: (grade) => {
    set((state) => ({
      grades: [...state.grades, { ...grade, id: `GRD-${Date.now()}` }],
    }));
  },

  updateGrade: (id, data) => {
    set((state) => ({
      grades: state.grades.map(g =>
        g.id === id ? { ...g, ...data } : g
      ),
    }));
  },

  deleteGrade: (id) => {
    set((state) => ({
      grades: state.grades.filter(g => g.id !== id),
    }));
  },

  // Payment actions
  getPaymentsByStudent: (studentId) =>
    get().payments.filter(p => p.studentId === studentId),

  addPayment: (payment) => {
    const newPayment = {
      ...payment,
      id: `PAY-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    set((state) => ({
      payments: [...state.payments, newPayment],
    }));
    return newPayment;
  },

  updatePayment: (id, data) => {
    set((state) => ({
      payments: state.payments.map(p =>
        p.id === id ? { ...p, ...data } : p
      ),
    }));
  },

  deletePayment: (id) => {
    set((state) => ({
      payments: state.payments.filter(p => p.id !== id),
    }));
  },

  // Notification actions
  markNotificationRead: (id) => {
    set((state) => ({
      notifications: state.notifications.map(n =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  },

  getUnreadNotificationsCount: () =>
    get().notifications.filter(n => !n.read).length,

  // Candidate actions
  addCandidate: (candidate) => {
    set((state) => ({
      candidates: [...state.candidates, candidate],
    }));
  },

  updateCandidate: (id, data) => {
    set((state) => ({
      candidates: state.candidates.map(c =>
        c.id === id ? { ...c, ...data } : c
      ),
    }));
  },

  deleteCandidate: (id) => {
    set((state) => ({
      candidates: state.candidates.filter(c => c.id !== id),
    }));
  },

  updateCandidateStatus: (id, status, stage) => {
    set((state) => ({
      candidates: state.candidates.map(c =>
        c.id === id ? { ...c, status, stage } : c
      ),
    }));
  },

  // Event actions
  addEvent: (event) => {
    set((state) => ({
      events: [...state.events, event],
    }));
  },

  updateEvent: (id, data) => {
    set((state) => ({
      events: state.events.map(e =>
        e.id === id ? { ...e, ...data } : e
      ),
    }));
  },

  deleteEvent: (id) => {
    set((state) => ({
      events: state.events.filter(e => e.id !== id),
    }));
  },

  // Promotion actions
  addPromotion: (promotion) => {
    set((state) => ({
      promotions: [...state.promotions, promotion],
    }));
  },

  updatePromotion: (id, data) => {
    set((state) => ({
      promotions: state.promotions.map(p =>
        p.id === id ? { ...p, ...data } : p
      ),
    }));
  },

  deletePromotion: (id) => {
    set((state) => ({
      promotions: state.promotions.filter(p => p.id !== id),
    }));
  },

  // Module actions
  getModuleById: (id) => get().modules.find(m => m.id === id),

  addModule: (module) => {
    // If module already has an ID, use it (for initialization), otherwise generate unique ID
    const moduleId = module.id || `MOD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const newModule = {
      ...module,
      id: moduleId,
      createdAt: module.createdAt || new Date().toISOString().split('T')[0],
    };
    set((state) => ({
      modules: [...state.modules, newModule],
    }));
    return newModule;
  },

  updateModule: (id, data) => {
    set((state) => ({
      modules: state.modules.map(m =>
        m.id === id ? { ...m, ...data } : m
      ),
    }));
  },

  deleteModule: (id) => {
    set((state) => ({
      modules: state.modules.filter(m => m.id !== id),
    }));
  },

  duplicateModule: (moduleId, targetCursusId) => {
    const module = get().modules.find(m => m.id === moduleId);
    if (!module) return null;

    const newModule = {
      ...module,
      id: `MOD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      cursusId: targetCursusId,
      createdAt: new Date().toISOString().split('T')[0],
    };

    set((state) => ({
      modules: [...state.modules, newModule],
    }));
    return newModule;
  },

  // Cursus actions
  getCursusById: (id) => get().cursus.find(c => c.id === id),

  addCursus: (cursus) => {
    const newCursus = {
      ...cursus,
      id: cursus.id || `CUR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    set((state) => ({
      cursus: [...state.cursus, newCursus],
    }));
    return newCursus;
  },

  updateCursus: (id, data) => {
    set((state) => ({
      cursus: state.cursus.map(c =>
        c.id === id ? { ...c, ...data } : c
      ),
    }));
  },

  deleteCursus: (id) => {
    // Also delete all modules associated with this cursus
    set((state) => ({
      cursus: state.cursus.filter(c => c.id !== id),
      modules: state.modules.filter(m => m.cursusId !== id),
    }));
  },

  // Inventory actions
  getInventoryById: (id) => get().inventory.find(i => i.id === id),

  addInventoryItem: (item) => {
    const newItem = {
      ...item,
      id: item.id || `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: item.createdAt || new Date().toISOString().split('T')[0],
    };
    set((state) => ({
      inventory: [...state.inventory, newItem],
    }));
    return newItem;
  },

  updateInventoryItem: (id, data) => {
    set((state) => ({
      inventory: state.inventory.map(i =>
        i.id === id ? { ...i, ...data } : i
      ),
    }));
  },

  deleteInventoryItem: (id) => {
    set((state) => ({
      inventory: state.inventory.filter(i => i.id !== id),
    }));
  },

  // Job Offers / Career actions
  getJobOfferById: (id) => get().jobOffers.find(j => j.id === id),

  addJobOffer: (offer) => {
    const newOffer = {
      ...offer,
      id: offer.id || `JOB-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: offer.createdAt || new Date().toISOString().split('T')[0],
      applications: offer.applications || [],
    };
    set((state) => ({
      jobOffers: [...state.jobOffers, newOffer],
    }));
    return newOffer;
  },

  updateJobOffer: (id, data) => {
    set((state) => ({
      jobOffers: state.jobOffers.map(j =>
        j.id === id ? { ...j, ...data } : j
      ),
    }));
  },

  deleteJobOffer: (id) => {
    set((state) => ({
      jobOffers: state.jobOffers.filter(j => j.id !== id),
    }));
  },

  addJobApplication: (offerId, application) => {
    set((state) => ({
      jobOffers: state.jobOffers.map(j =>
        j.id === offerId
          ? { ...j, applications: [...(j.applications || []), { ...application, id: `APP-${Date.now()}` }] }
          : j
      ),
    }));
  },

  // Alumni actions
  getAlumniById: (id) => get().alumni.find(a => a.id === id),

  addAlumni: (alumniData) => {
    const newAlumni = {
      ...alumniData,
      id: alumniData.id || `ALU-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: alumniData.createdAt || new Date().toISOString().split('T')[0],
    };
    set((state) => ({
      alumni: [...state.alumni, newAlumni],
    }));
    return newAlumni;
  },

  updateAlumni: (id, data) => {
    set((state) => ({
      alumni: state.alumni.map(a =>
        a.id === id ? { ...a, ...data } : a
      ),
    }));
  },

  deleteAlumni: (id) => {
    set((state) => ({
      alumni: state.alumni.filter(a => a.id !== id),
    }));
  },

  // Users / Settings actions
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

  // Stats calculations
  calculatePromotionStats: (promotionId) => {
    const students = get().getStudentsByPromotion(promotionId);
    if (students.length === 0) return null;

    const avgGpa = students.reduce((sum, s) => sum + s.gpa, 0) / students.length;
    const avgAttendance = students.reduce((sum, s) => sum + s.attendanceRate, 0) / students.length;
    const paidCount = students.filter(s => s.tuitionStatus === 'paid').length;
    const partialCount = students.filter(s => s.tuitionStatus === 'partial').length;
    const lateCount = students.filter(s => s.tuitionStatus === 'late').length;

    return {
      totalStudents: students.length,
      avgGpa: avgGpa.toFixed(2),
      avgAttendance: Math.round(avgAttendance),
      paidCount,
      partialCount,
      lateCount,
      collectionRate: Math.round(((paidCount + partialCount * 0.7) / students.length) * 100),
    };
  },

  // Pedagogical Team actions
  getPedagoById: (id) => get().pedagogicalTeam.find(p => p.id === id),

  addPedago: (pedago) => {
    const newPedago = {
      ...pedago,
      id: `PED-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    set((state) => ({
      pedagogicalTeam: [...state.pedagogicalTeam, newPedago],
    }));
    return newPedago;
  },

  updatePedago: (id, data) => {
    set((state) => ({
      pedagogicalTeam: state.pedagogicalTeam.map(p =>
        p.id === id ? { ...p, ...data } : p
      ),
    }));
  },

  deletePedago: (id) => {
    set((state) => ({
      pedagogicalTeam: state.pedagogicalTeam.filter(p => p.id !== id),
    }));
  },

  // Student Comments actions (Fil de suivi)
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

  // Planning actions
  addPlanningEvent: (event) => {
    set((state) => ({
      planningEvents: [...state.planningEvents, event],
    }));
  },

  updatePlanningEvent: (id, data) => {
    set((state) => ({
      planningEvents: state.planningEvents.map(e =>
        e.id === id ? { ...e, ...data } : e
      ),
    }));
  },

  deletePlanningEvent: (id) => {
    set((state) => ({
      planningEvents: state.planningEvents.filter(e => e.id !== id),
    }));
  },

  shiftPlanningEvents: (promotionId, days) => {
    set((state) => ({
      planningEvents: state.planningEvents.map(event => {
        if (event.promotionId === promotionId) {
          const currentDate = new Date(event.date);
          currentDate.setDate(currentDate.getDate() + days);
          return {
            ...event,
            date: currentDate.toISOString().split('T')[0],
          };
        }
        return event;
      }),
    }));
  },

  // Room actions
  addRoom: (room) => {
    const newRoom = {
      ...room,
      id: `ROOM-${Date.now()}`,
    };
    set((state) => ({
      rooms: [...state.rooms, newRoom],
    }));
    return newRoom;
  },

  updateRoom: (id, data) => {
    set((state) => ({
      rooms: state.rooms.map(r =>
        r.id === id ? { ...r, ...data } : r
      ),
    }));
  },

  deleteRoom: (id) => {
    set((state) => ({
      rooms: state.rooms.filter(r => r.id !== id),
    }));
  },

  // Appointment actions (for admissions)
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
      status: appointment.status || 'scheduled', // scheduled, confirmed, attended, no_show, cancelled, rescheduled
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

  // Teacher actions
  getTeacherById: (id) => get().teachers.find(t => t.id === id),

  getTeachersBySpecialty: (specialty) =>
    get().teachers.filter(t => t.specialties.includes(specialty)),

  getAvailableTeachers: () =>
    get().teachers.filter(t => t.status === 'active' && t.availability === 'available'),

  addTeacher: (teacher) => {
    const newTeacher = {
      ...teacher,
      id: `TEACH-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString().split('T')[0],
      status: teacher.status || 'active',
      availability: teacher.availability || 'available',
      documents: teacher.documents || [],
      interventions: teacher.interventions || [],
      evaluations: teacher.evaluations || [],
      totalHoursPlanned: 0,
      totalHoursCompleted: 0,
      averageRating: 0,
    };
    set((state) => ({
      teachers: [...state.teachers, newTeacher],
    }));
    return newTeacher;
  },

  updateTeacher: (id, data) => {
    set((state) => ({
      teachers: state.teachers.map(t =>
        t.id === id ? { ...t, ...data } : t
      ),
    }));
  },

  deleteTeacher: (id) => {
    set((state) => ({
      teachers: state.teachers.filter(t => t.id !== id),
    }));
  },

  // Teacher interventions
  addTeacherIntervention: (teacherId, intervention) => {
    const newIntervention = {
      ...intervention,
      id: `INT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      status: intervention.status || 'planned',
    };
    set((state) => ({
      teachers: state.teachers.map(t => {
        if (t.id === teacherId) {
          const interventions = [...(t.interventions || []), newIntervention];
          const totalHoursPlanned = interventions.reduce((sum, i) => sum + i.hours, 0);
          const totalHoursCompleted = interventions.filter(i => i.status === 'completed').reduce((sum, i) => sum + i.hours, 0);
          return { ...t, interventions, totalHoursPlanned, totalHoursCompleted };
        }
        return t;
      }),
    }));
    return newIntervention;
  },

  updateTeacherIntervention: (teacherId, interventionId, data) => {
    set((state) => ({
      teachers: state.teachers.map(t => {
        if (t.id === teacherId) {
          const interventions = t.interventions.map(i =>
            i.id === interventionId ? { ...i, ...data } : i
          );
          const totalHoursPlanned = interventions.reduce((sum, i) => sum + i.hours, 0);
          const totalHoursCompleted = interventions.filter(i => i.status === 'completed').reduce((sum, i) => sum + i.hours, 0);
          return { ...t, interventions, totalHoursPlanned, totalHoursCompleted };
        }
        return t;
      }),
    }));
  },

  deleteTeacherIntervention: (teacherId, interventionId) => {
    set((state) => ({
      teachers: state.teachers.map(t => {
        if (t.id === teacherId) {
          const interventions = t.interventions.filter(i => i.id !== interventionId);
          const totalHoursPlanned = interventions.reduce((sum, i) => sum + i.hours, 0);
          const totalHoursCompleted = interventions.filter(i => i.status === 'completed').reduce((sum, i) => sum + i.hours, 0);
          return { ...t, interventions, totalHoursPlanned, totalHoursCompleted };
        }
        return t;
      }),
    }));
  },

  // Teacher evaluations
  addTeacherEvaluation: (teacherId, evaluation) => {
    const newEvaluation = {
      ...evaluation,
      id: `EVAL-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      date: new Date().toISOString().split('T')[0],
    };
    set((state) => ({
      teachers: state.teachers.map(t => {
        if (t.id === teacherId) {
          const evaluations = [...(t.evaluations || []), newEvaluation];
          const averageRating = evaluations.reduce((sum, e) => sum + e.rating, 0) / evaluations.length;
          return { ...t, evaluations, averageRating };
        }
        return t;
      }),
    }));
    return newEvaluation;
  },

  // Teacher documents
  addTeacherDocument: (teacherId, document) => {
    const newDocument = {
      ...document,
      id: `DOC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      uploadedAt: new Date().toISOString().split('T')[0],
    };
    set((state) => ({
      teachers: state.teachers.map(t => {
        if (t.id === teacherId) {
          const documents = [...(t.documents || []), newDocument];
          return { ...t, documents };
        }
        return t;
      }),
    }));
    return newDocument;
  },

  deleteTeacherDocument: (teacherId, documentId) => {
    set((state) => ({
      teachers: state.teachers.map(t => {
        if (t.id === teacherId) {
          const documents = t.documents.filter(d => d.id !== documentId);
          return { ...t, documents };
        }
        return t;
      }),
    }));
  },

  // Teacher schedule
  getTeacherSchedule: (teacherId, startDate, endDate) => {
    const teacher = get().teachers.find(t => t.id === teacherId);
    if (!teacher) return [];

    return teacher.interventions.filter(i => {
      const interventionDate = new Date(i.date);
      const start = new Date(startDate);
      const end = new Date(endDate);
      return interventionDate >= start && interventionDate <= end;
    }).sort((a, b) => new Date(a.date) - new Date(b.date));
  },

  // Teacher payments calculation
  calculateTeacherPayment: (teacherId, month, year) => {
    const teacher = get().teachers.find(t => t.id === teacherId);
    if (!teacher) return { totalHours: 0, totalAmount: 0, interventions: [] };

    const interventions = teacher.interventions.filter(i => {
      if (i.status !== 'completed') return false;
      const interventionDate = new Date(i.date);
      return interventionDate.getMonth() === month && interventionDate.getFullYear() === year;
    });

    const totalHours = interventions.reduce((sum, i) => sum + i.hours, 0);
    const totalAmount = totalHours * teacher.hourlyRate;

    return { totalHours, totalAmount, interventions, hourlyRate: teacher.hourlyRate };
  },

  // Project actions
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

  // Achievement actions
  getAchievementsByStudent: (studentId) =>
    get().achievements.filter(a => a.studentId === studentId).sort((a, b) =>
      new Date(b.date) - new Date(a.date)
    ),

  addAchievement: (achievement) => {
    const badge = get().badges.find(b => b.id === achievement.badgeId);
    const newAchievement = {
      ...achievement,
      id: `ACH-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      date: achievement.date || new Date().toISOString().split('T')[0],
      xp: badge?.xp || 0,
      badge: badge,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({
      achievements: [...state.achievements, newAchievement],
    }));
    return newAchievement;
  },

  updateAchievement: (id, data) => {
    set((state) => ({
      achievements: state.achievements.map(a =>
        a.id === id ? { ...a, ...data } : a
      ),
    }));
  },

  deleteAchievement: (id) => {
    set((state) => ({
      achievements: state.achievements.filter(a => a.id !== id),
    }));
  },

  getStudentXP: (studentId) => {
    const studentAchievements = get().getAchievementsByStudent(studentId);
    return studentAchievements.reduce((total, a) => total + (a.xp || 0), 0);
  },

  getLeaderboard: (promotionId = null) => {
    const students = promotionId
      ? get().students.filter(s => s.promotionId === promotionId)
      : get().students;

    return students
      .map(student => ({
        ...student,
        totalXP: get().getStudentXP(student.id),
        badgeCount: get().getAchievementsByStudent(student.id).length,
      }))
      .sort((a, b) => b.totalXP - a.totalXP)
      .map((student, index) => ({
        ...student,
        rank: index + 1,
      }));
  },

  getBadgeById: (badgeId) => get().badges.find(b => b.id === badgeId),

  // Company / Partner actions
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
}),
    {
      name: 'epitech-app-storage',
      version: 1,
    }
  )
);
