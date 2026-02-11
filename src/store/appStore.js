import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { alumniMockData } from '../data/alumniMockData';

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
  // Data
  students: [], // TODO: Remove - use apiStore.students instead
  promotions: [], // TODO: Remove - use apiStore.promotions instead
  modules: [], // TODO: Remove - use apiStore.modules instead
  cursus: [], // TODO: Remove - use apiStore.cursus instead
  grades: [], // TODO: Remove - use apiStore.grades instead
  attendance: [], // TODO: Remove - use apiStore.attendance instead
  payments: [], // TODO: Remove - use apiStore.payments instead
  events: [], // TODO: Remove - use apiStore.events instead
  candidates: [], // TODO: Remove - use apiStore.candidates instead
  // TODO: Notifications need API endpoint: GET /api/notifications
  // - Should return: { id, type (alert|warning|success|info), message, time, read, module, createdAt }
  // - POST /api/notifications/mark-read/:id to mark as read
  // - GET /api/notifications/unread-count for badge count
  notifications: [],
  dashboardStats: {}, // TODO: Remove - calculate from real API data
  inventory: [],
  jobOffers: [],
  alumni: [],
  pedagogicalTeam: [],
  teachers: [], // TODO: Remove - use apiStore.teachers instead
  studentComments: [], // Fil de suivi étudiant (traçabilité)
  planningEvents: [], // Planning events
  // TODO: Appointments need API endpoint: GET /api/appointments
  // - Should return: { id, candidateId, candidateName, candidateEmail, date, time, type (interview|test|visit|other), location, status (scheduled|confirmed|attended|no_show|rescheduled), notes, outcome, createdAt }
  // - POST /api/appointments to create
  // - PUT /api/appointments/:id to update
  // - DELETE /api/appointments/:id to delete
  // - PUT /api/appointments/:id/reschedule to reschedule
  // - GET /api/appointments/by-date-range?start=&end= for calendar view
  // - GET /api/appointments/candidate/:candidateId for candidate appointments
  appointments: [],
  // TODO: Replace with API call to fetch projects from backend
  // Projects should be loaded from: GET /api/projects
  // Structure: { id, name, description, type, promotionId, students[], team, repository, startDate, endDate, technologies[], status, milestones[], evaluations[] }
  projects: [], // Student projects

  // Achievements & Gamification
  // TODO: Load achievements from API - student achievements and badges earned
  achievements: [],

  // TODO: Load badges catalog from API - GET /api/badges
  // Badge catalog defines available badges that can be earned
  // Structure: { id, name, icon, description, criteria, rarity (common|uncommon|rare|epic|legendary), xp }
  badges: [],

  // TODO: Load companies/partners from API
  companies: [],

  // TODO: Load rooms from API - GET /api/rooms
  // Structure: { id, name, capacity, equipment[], building, floor, status }
  rooms: [],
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

  // Alumni Experience CRUD actions
  getAlumniExperiences: (alumniId) => {
    const alumni = get().alumni.find(a => a.id === alumniId);
    return alumni?.experiences || [];
  },

  addAlumniExperience: (alumniId, experienceData) => {
    const newExperience = {
      ...experienceData,
      id: `EXP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      alumniId,
      createdAt: new Date().toISOString().split('T')[0],
    };
    set((state) => ({
      alumni: state.alumni.map(a =>
        a.id === alumniId
          ? { ...a, experiences: [...(a.experiences || []), newExperience] }
          : a
      ),
    }));
    return newExperience;
  },

  updateAlumniExperience: (alumniId, experienceId, data) => {
    set((state) => ({
      alumni: state.alumni.map(a =>
        a.id === alumniId
          ? {
              ...a,
              experiences: (a.experiences || []).map(exp =>
                exp.id === experienceId ? { ...exp, ...data } : exp
              ),
            }
          : a
      ),
    }));
  },

  deleteAlumniExperience: (alumniId, experienceId) => {
    set((state) => ({
      alumni: state.alumni.map(a =>
        a.id === alumniId
          ? {
              ...a,
              experiences: (a.experiences || []).filter(exp => exp.id !== experienceId),
            }
          : a
      ),
    }));
  },

  importAlumniExperiences: (alumniId, experiencesData) => {
    // Import multiple experiences from CSV
    const newExperiences = experiencesData.map((exp, index) => ({
      ...exp,
      id: `EXP-${Date.now()}-${index}-${Math.random().toString(36).substr(2, 9)}`,
      alumniId,
      createdAt: new Date().toISOString().split('T')[0],
    }));
    set((state) => ({
      alumni: state.alumni.map(a =>
        a.id === alumniId
          ? { ...a, experiences: [...(a.experiences || []), ...newExperiences] }
          : a
      ),
    }));
    return newExperiences.length;
  },

  // Sync graduated students to alumni
  // Can accept external students/promotions (from apiStore) or use local state
  // Also updates existing auto-imported alumni with fresh data
  syncGraduatedStudentsToAlumni: (externalStudents = null, externalPromotions = null) => {
    const state = get();
    const students = externalStudents || state.students;
    const promotions = externalPromotions || state.promotions;

    // Country name to code mapping
    const countryNameToCode = {
      'Bénin': 'BJ', 'Benin': 'BJ',
      'Côte d\'Ivoire': 'CI', 'Cote d\'Ivoire': 'CI', 'Ivory Coast': 'CI',
      'France': 'FR',
      'Sénégal': 'SN', 'Senegal': 'SN',
      'Maroc': 'MA', 'Morocco': 'MA',
      'Togo': 'TG',
      'Burkina Faso': 'BF',
      'Mali': 'ML',
      'Cameroun': 'CM', 'Cameroon': 'CM',
      'Gabon': 'GA',
      'Congo': 'CG',
      'États-Unis': 'US', 'Etats-Unis': 'US', 'USA': 'US', 'United States': 'US',
      'Canada': 'CA',
      'Royaume-Uni': 'GB', 'UK': 'GB', 'United Kingdom': 'GB',
      'Émirats Arabes Unis': 'AE', 'Emirats Arabes Unis': 'AE', 'UAE': 'AE',
    };

    // Helper to normalize country to code
    const normalizeCountry = (country) => {
      if (!country) return '';
      // If already a 2-letter code, return as-is
      if (country.length === 2 && country === country.toUpperCase()) return country;
      // Try to find in mapping
      return countryNameToCode[country] || country;
    };

    // Helper to build alumni data from student
    const buildAlumniData = (student) => {
      const promo = promotions.find(p =>
        p.id === student.promotionId || p._id === student.promotionId
      );
      const gradYear = promo?.endDate
        ? new Date(promo.endDate).getFullYear()
        : (student.graduationYear || new Date().getFullYear());

      // Use promoName directly if it already contains cursus info (e.g., "Bachelor Cotonou 2018")
      const promoName = student.promoName || promo?.name || '';
      const cursusName = promo?.program || promo?.cursusName || student.cursusName || '';
      // Only append cursusName if promoName doesn't already contain it
      const fullPromoName = promoName || (cursusName ? `${cursusName} - Promo ${gradYear}` : `Promo ${gradYear}`);

      // Get location/country - prioritize student data over afterEpitech
      const afterEpitech = student.afterEpitech || {};
      const location = student.city || afterEpitech.location || student.birthCity || promo?.city || '';
      const rawCountry = student.country || afterEpitech.country || promo?.country || '';
      const country = normalizeCountry(rawCountry);

      // Get sector from afterEpitech if available
      const sector = afterEpitech.domain || afterEpitech.sector || '';

      // Get position and company from afterEpitech if available
      const currentPosition = afterEpitech.position || afterEpitech.situation || '';
      const company = afterEpitech.company || afterEpitech.organization || '';

      return {
        graduationYear: gradYear,
        promotion: fullPromoName,
        promotionId: promo?.id || promo?._id || student.promotionId || null,
        cursusName: cursusName,
        cursusId: promo?.cursusId || promo?.programId || student.cursusId || null,
        currentPosition,
        company,
        sector,
        location,
        country,
      };
    };

    const graduatedStudents = students.filter(s => s.status === 'graduated');

    // Find existing auto-imported alumni to update
    const existingAutoImported = state.alumni.filter(a => a.autoImported && a.studentId);
    const existingAlumniByStudentId = {};
    existingAutoImported.forEach(a => {
      existingAlumniByStudentId[a.studentId] = a;
    });

    // Separate new vs existing
    const newAlumni = [];
    const updatedAlumni = [];

    graduatedStudents.forEach(student => {
      const studentId = student.id || student._id;
      const existingAlumni = existingAlumniByStudentId[studentId];
      const alumniData = buildAlumniData(student);

      if (existingAlumni) {
        // Update existing auto-imported alumni with fresh data
        updatedAlumni.push({
          ...existingAlumni,
          ...alumniData,
          // Keep user-edited fields if they exist
          bio: existingAlumni.bio || '',
          skills: existingAlumni.skills?.length > 0 ? existingAlumni.skills : (student.skills || []),
          isMentor: existingAlumni.isMentor,
          achievements: existingAlumni.achievements || [],
        });
      } else {
        // Create new alumni
        newAlumni.push({
          id: `ALU-${studentId}`,
          studentId,
          firstName: student.firstName,
          lastName: student.lastName,
          email: student.email,
          phone: student.phone || '',
          ...alumniData,
          bio: '',
          skills: student.skills || [],
          isMentor: false,
          isActive: true,
          achievements: [],
          createdAt: new Date().toISOString().split('T')[0],
          autoImported: true,
        });
      }
    });

    // Apply updates
    if (newAlumni.length > 0 || updatedAlumni.length > 0) {
      set((state) => {
        // Keep manually created alumni and non-updated auto-imported
        const updatedIds = new Set(updatedAlumni.map(a => a.id));
        const existingToKeep = state.alumni.filter(a => !updatedIds.has(a.id));
        return {
          alumni: [...existingToKeep, ...updatedAlumni, ...newAlumni],
        };
      });
    }

    return newAlumni.length + updatedAlumni.length;
  },

  // Load alumni mock data if alumni is empty (for development/testing)
  loadAlumniMockData: () => {
    const state = get();
    if (state.alumni.length === 0) {
      set({ alumni: alumniMockData });
      return alumniMockData.length;
    }
    return 0;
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
