import { create } from 'zustand';
import apiService from '../services/apiService';

/**
 * API-backed store - Remplace progressivement localStorage
 * Ce store gère les données en les synchronisant avec l'API backend
 */
// Normalize legacy label-based module strings to system module IDs
// Old seeds stored page-level labels (e.g. "Pipeline Admissions") or system labels (e.g. "Admissions")
// This maps all known variants to the canonical system module ID
const MODULE_LABEL_TO_ID = {
  // System-level labels
  'Pédagogie':              'pedagogy',
  'Carrière':               'career',
  'Vie Campus':             'campus',
  'Admissions':             'admissions',
  'Finance':                'finance',
  'CRM & Documents':        'crm',
  'Rapports & Analytics':   'reports',
  'Import / Export':        'import-export',
  'Gestion de Projets':     'project-mgmt',
  'Paramètres':             'settings',

  // Page-level labels (admission team old seed)
  'Pipeline Admissions':    'admissions',
  'Inscriptions':           'admissions',
  'Entretiens':             'admissions',
  'QCM & Tests':            'admissions',

  // Page-level labels (career team old seed)
  'Career Center':          'career',
  'Alumni':                 'career',
  'Achievements':           'career',

  // Page-level labels (campus team old seed)
  'Événements':             'campus',
  'Salles':                 'campus',
  'Bâtiments':              'campus',
  'Inventaire':             'campus',

  // Page-level labels (finance team old seed)
  'Paiements':              'finance',
  'Échéancier':             'finance',
  'Import Données':         'finance',
};
const normalizeTeamModules = (team) => ({
  ...team,
  // Map labels → IDs and deduplicate (multiple pages map to same module ID)
  modules: [...new Set((team.modules || []).map(m => MODULE_LABEL_TO_ID[m] || m))],
});

export const useApiStore = create((set, get) => ({
  // Loading states
  loading: {
    students: false,
    promotions: false,
    modules: false,
    cursus: false,
    candidates: false,
    attendance: false,
    grades: false,
    payments: false,
    installments: false,
    events: false,
    academicRecords: false,
    tigs: false,
    classCouncils: false,
    disciplinaryCouncils: false,
    rooms: false,
    inventory: false,
    buildings: false,
    alumni: false,
    jobOffers: false,
    badges: false,
    achievements: false,
    teachers: false,
    pedagogicalTeam: false,
    planningEvents: false,
    planningTemplates: false,
    retroProjects: false,
    retroTasks: false,
    contacts: false,
    messageTemplates: false,
    interviewSlots: false,
    quizzes: false,
    questions: false,
    enrollments: false,
    pendingDocuments: false,
    folders: false,
    explorerDocuments: false,
  },

  // Errors
  errors: {
    students: null,
    promotions: null,
    modules: null,
    cursus: null,
    candidates: null,
    attendance: null,
    grades: null,
    payments: null,
    installments: null,
    events: null,
    academicRecords: null,
    tigs: null,
    classCouncils: null,
    disciplinaryCouncils: null,
    rooms: null,
    inventory: null,
    buildings: null,
    alumni: null,
    jobOffers: null,
    badges: null,
    achievements: null,
    teachers: null,
    pedagogicalTeam: null,
    planningEvents: null,
    planningTemplates: null,
    retroProjects: null,
    retroTasks: null,
    contacts: null,
    messageTemplates: null,
    interviewSlots: null,
    quizzes: null,
    questions: null,
    enrollments: null,
    pendingDocuments: null,
    folders: null,
    explorerDocuments: null,
  },

  // Data
  students: [],
  promotions: [],
  modules: [],
  cursus: [],
  candidates: [],
  attendance: [],
  grades: [],
  payments: [],
  installments: [],
  events: [],
  academicRecords: [],
  tigs: [],
  classCouncils: [],
  disciplinaryCouncils: [],
  rooms: [],
  inventory: [],
  buildings: [],
  alumni: [],
  jobOffers: [],
  badges: [],
  achievements: [],
  teachers: [],
  pedagogicalTeam: [],
  planningEvents: [],
  planningTemplates: [],
  retroProjects: [],
  retroTasks: [],
  contacts: [],
  messageTemplates: [],
  interviewSlots: [],
  quizzes: [],
  questions: [],
  enrollments: [],
  pendingDocuments: [],
  admittedCandidates: [],
  roles: [],
  teams: [],
  folders: [],
  explorerDocuments: [],

  // Generic loading state setter
  setLoading: (entity, isLoading) =>
    set((state) => ({
      loading: { ...state.loading, [entity]: isLoading },
    })),

  // Generic error setter
  setError: (entity, error) =>
    set((state) => ({
      errors: { ...state.errors, [entity]: error },
    })),

  // ========== ROLES ==========
  fetchRoles: async (_options) => {
    const { roles } = get();
    if (!_options?.force && roles.length > 0) return roles;
    try {
      const data = await apiService.getRoles();
      const roles = Array.isArray(data) ? data : data.roles || data.data || [];
      set({ roles });
      return roles;
    } catch (error) {
      console.error('Error fetching roles:', error);
      return [];
    }
  },

  getRoleInfo: (roleId) => {
    const { roles } = get();
    const role = roles.find(r => (r._id || r.id) === roleId);
    return role
      ? { label: role.label || role.name, color: role.color || 'bg-gray-100 text-gray-700' }
      : { label: roleId, color: 'bg-gray-100 text-gray-700' };
  },

  // ========== TEAMS ==========
  fetchTeams: async (_options) => {
    const { teams } = get();
    if (!_options?.force && teams.length > 0) return teams;
    try {
      const data = await apiService.request('/teams');
      const raw = Array.isArray(data) ? data : [];
      const teams = raw.map(normalizeTeamModules);
      set({ teams });
      return teams;
    } catch (error) {
      console.error('Error fetching teams:', error);
      return [];
    }
  },

  createTeam: async (teamData) => {
    const team = await apiService.request('/teams', {
      method: 'POST',
      body: JSON.stringify(teamData),
    });
    set(state => ({ teams: [...state.teams, normalizeTeamModules(team)] }));
    return team;
  },

  updateTeam: async (id, teamData) => {
    const team = await apiService.request(`/teams/${id}`, {
      method: 'PUT',
      body: JSON.stringify(teamData),
    });
    set(state => ({ teams: state.teams.map(t => t._id === id ? normalizeTeamModules(team) : t) }));
    return team;
  },

  deleteTeam: async (id) => {
    await apiService.request(`/teams/${id}`, { method: 'DELETE' });
    set(state => ({ teams: state.teams.filter(t => t._id !== id) }));
  },

  // ========== STUDENTS ==========
  fetchStudents: async (params, _options) => {
    const { students, loading } = get();
    if (!_options?.force) {
      if (loading.students) return students;
      if (!params && students.length > 0) return students;
    }
    const { setLoading, setError } = get();
    setLoading('students', true);
    setError('students', null);

    try {
      const students = await apiService.getStudents(params);
      set({ students });
      return students;
    } catch (error) {
      setError('students', error.message);
      console.error('Error fetching students:', error);
      throw error;
    } finally {
      setLoading('students', false);
    }
  },

  addStudent: async (studentData) => {
    try {
      const newStudent = await apiService.createStudent(studentData);
      set((state) => ({ students: [...state.students, newStudent] }));
      return newStudent;
    } catch (error) {
      console.error('Error adding student:', error);
      throw error;
    }
  },

  updateStudent: async (id, updates) => {
    try {
      const updated = await apiService.updateStudent(id, updates);
      set((state) => ({
        students: state.students.map((s) =>
          s._id === id || s.id === id ? { ...s, ...updated } : s
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating student:', error);
      throw error;
    }
  },

  deleteStudent: async (id) => {
    try {
      await apiService.deleteStudent(id);
      set((state) => ({
        students: state.students.filter((s) => s._id !== id && s.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting student:', error);
      throw error;
    }
  },

  // ========== PROMOTIONS ==========
  fetchPromotions: async (params, _options) => {
    const { promotions, loading } = get();
    if (!_options?.force) {
      if (loading.promotions) return promotions;
      if (!params && promotions.length > 0) return promotions;
    }
    const { setLoading, setError } = get();
    setLoading('promotions', true);
    setError('promotions', null);

    try {
      const promotions = await apiService.getPromotions(params);
      set({ promotions });
      return promotions;
    } catch (error) {
      setError('promotions', error.message);
      console.error('Error fetching promotions:', error);
      throw error;
    } finally {
      setLoading('promotions', false);
    }
  },

  addPromotion: async (promotionData) => {
    try {
      const newPromotion = await apiService.createPromotion(promotionData);
      set((state) => ({ promotions: [...state.promotions, newPromotion] }));
      return newPromotion;
    } catch (error) {
      console.error('Error adding promotion:', error);
      throw error;
    }
  },

  updatePromotion: async (id, updates) => {
    try {
      const updated = await apiService.updatePromotion(id, updates);
      set((state) => ({
        promotions: state.promotions.map((p) =>
          p._id === id || p.id === id ? { ...p, ...updated } : p
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating promotion:', error);
      throw error;
    }
  },

  deletePromotion: async (id) => {
    try {
      await apiService.deletePromotion(id);
      set((state) => ({
        promotions: state.promotions.filter((p) => p._id !== id && p.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting promotion:', error);
      throw error;
    }
  },

  // ========== MODULES ==========
  fetchModules: async (params, _options) => {
    const { modules: currentModules, loading } = get();
    if (!_options?.force) {
      if (loading.modules) return currentModules;
      if (!params && currentModules.length > 0) return currentModules;
    }
    const { setLoading, setError } = get();
    setLoading('modules', true);
    setError('modules', null);

    try {
      const fetchedModules = await apiService.getModules(params);

      // Try to get saved order from localStorage as fallback
      let savedOrder = {};
      try {
        const saved = localStorage.getItem('moduleOrder');
        if (saved) savedOrder = JSON.parse(saved);
      } catch (e) { /* ignore parse errors */ }

      // Preserve moduleOrder from current state or localStorage
      const moduleOrderMap = new Map(
        currentModules.map(m => [m._id || m.id, m.moduleOrder])
      );

      const modules = fetchedModules.map(m => {
        const id = m._id || m.id;
        return {
          ...m,
          // Priority: API value > current state > localStorage > default
          moduleOrder: m.moduleOrder ?? moduleOrderMap.get(id) ?? savedOrder[id] ?? 999
        };
      });

      set({ modules });
      return modules;
    } catch (error) {
      setError('modules', error.message);
      console.error('Error fetching modules:', error);
      throw error;
    } finally {
      setLoading('modules', false);
    }
  },

  addModule: async (moduleData) => {
    try {
      const newModule = await apiService.createModule(moduleData);
      set((state) => ({ modules: [...state.modules, newModule] }));
      return newModule;
    } catch (error) {
      console.error('Error adding module:', error);
      throw error;
    }
  },

  updateModule: async (id, updates) => {
    try {
      const updated = await apiService.updateModule(id, updates);
      set((state) => {
        const newModules = state.modules.map((m) =>
          // Merge: original module + our updates + API response
          // This ensures moduleOrder is preserved even if API doesn't return it
          m._id === id || m.id === id ? { ...m, ...updates, ...updated } : m
        );

        // Save moduleOrder to localStorage as backup persistence
        if (updates.moduleOrder !== undefined) {
          try {
            const savedOrder = JSON.parse(localStorage.getItem('moduleOrder') || '{}');
            savedOrder[id] = updates.moduleOrder;
            localStorage.setItem('moduleOrder', JSON.stringify(savedOrder));
          } catch (e) { /* ignore storage errors */ }
        }

        return { modules: newModules };
      });
      return updated;
    } catch (error) {
      console.error('Error updating module:', error);
      throw error;
    }
  },

  deleteModule: async (id) => {
    try {
      await apiService.deleteModule(id);
      set((state) => ({
        modules: state.modules.filter((m) => m._id !== id && m.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting module:', error);
      throw error;
    }
  },

  // ========== CURSUS ==========
  fetchCursus: async (params, _options) => {
    const { cursus, loading } = get();
    if (!_options?.force) {
      if (loading.cursus) return cursus;
      if (!params && cursus.length > 0) return cursus;
    }
    const { setLoading, setError } = get();
    setLoading('cursus', true);
    setError('cursus', null);

    try {
      const cursus = await apiService.getCursus(params);
      set({ cursus });
      return cursus;
    } catch (error) {
      setError('cursus', error.message);
      console.error('Error fetching cursus:', error);
      throw error;
    } finally {
      setLoading('cursus', false);
    }
  },

  addCursus: async (cursusData) => {
    try {
      const newCursus = await apiService.createCursus(cursusData);
      set((state) => ({ cursus: [...state.cursus, newCursus] }));
      return newCursus;
    } catch (error) {
      console.error('Error adding cursus:', error);
      throw error;
    }
  },

  updateCursus: async (id, updates) => {
    try {
      const updated = await apiService.updateCursus(id, updates);
      set((state) => ({
        cursus: state.cursus.map((c) =>
          c._id === id || c.id === id ? { ...c, ...updated } : c
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating cursus:', error);
      throw error;
    }
  },

  deleteCursus: async (id) => {
    try {
      await apiService.deleteCursus(id);
      set((state) => ({
        cursus: state.cursus.filter((c) => c._id !== id && c.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting cursus:', error);
      throw error;
    }
  },

  // ========== CANDIDATES ==========
  fetchCandidates: async (params, _options) => {
    const { candidates, loading } = get();
    if (!_options?.force) {
      if (loading.candidates) return candidates;
      if (!params && candidates.length > 0) return candidates;
    }
    const { setLoading, setError } = get();
    setLoading('candidates', true);
    setError('candidates', null);

    try {
      const candidates = await apiService.getCandidates(params);
      set({ candidates });
      return candidates;
    } catch (error) {
      setError('candidates', error.message);
      console.error('Error fetching candidates:', error);
      throw error;
    } finally {
      setLoading('candidates', false);
    }
  },

  addCandidate: async (candidateData) => {
    try {
      const newCandidate = await apiService.createCandidate(candidateData);
      set((state) => ({ candidates: [...state.candidates, newCandidate] }));
      return newCandidate;
    } catch (error) {
      console.error('Error adding candidate:', error);
      throw error;
    }
  },

  updateCandidate: async (id, updates) => {
    try {
      const updated = await apiService.updateCandidate(id, updates);
      set((state) => ({
        candidates: state.candidates.map((c) =>
          c._id === id || c.id === id ? { ...c, ...updated } : c
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating candidate:', error);
      throw error;
    }
  },

  batchSyncCandidates: async (creates, updates) => {
    try {
      const result = await apiService.batchSyncCandidates(creates, updates);
      if (result.candidates) {
        set({ candidates: result.candidates });
      }
      return result;
    } catch (error) {
      console.error('Error batch syncing candidates:', error);
      throw error;
    }
  },

  deleteCandidate: async (id) => {
    try {
      await apiService.deleteCandidate(id);
      set((state) => ({
        candidates: state.candidates.filter((c) => c._id !== id && c.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting candidate:', error);
      throw error;
    }
  },

  addCandidateNote: async (id, note) => {
    try {
      const updated = await apiService.addCandidateNote(id, note);
      set((state) => ({
        candidates: state.candidates.map((c) =>
          c._id === id || c.id === id ? updated : c
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error adding candidate note:', error);
      throw error;
    }
  },

  addCandidateTest: async (id, test) => {
    try {
      const updated = await apiService.addCandidateTest(id, test);
      set((state) => ({
        candidates: state.candidates.map((c) =>
          c._id === id || c.id === id ? updated : c
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error adding candidate test:', error);
      throw error;
    }
  },

  // ========== ATTENDANCE ==========
  fetchAttendance: async (params, _options) => {
    const { attendance, loading } = get();
    if (!_options?.force) {
      if (loading.attendance) return attendance;
      if (!params && attendance.length > 0) return attendance;
    }
    const { setLoading, setError } = get();
    setLoading('attendance', true);
    setError('attendance', null);

    try {
      const attendance = await apiService.getAttendance(params);
      set({ attendance });
      return attendance;
    } catch (error) {
      setError('attendance', error.message);
      console.error('Error fetching attendance:', error);
      throw error;
    } finally {
      setLoading('attendance', false);
    }
  },

  addAttendance: async (attendanceData) => {
    try {
      const newAttendance = await apiService.createAttendance(attendanceData);
      set((state) => ({ attendance: [...state.attendance, newAttendance] }));
      return newAttendance;
    } catch (error) {
      console.error('Error adding attendance:', error);
      throw error;
    }
  },

  updateAttendance: async (id, updates) => {
    try {
      const updated = await apiService.updateAttendance(id, updates);
      set((state) => ({
        attendance: state.attendance.map((a) =>
          a._id === id || a.id === id ? { ...a, ...updated } : a
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating attendance:', error);
      throw error;
    }
  },

  deleteAttendance: async (id) => {
    try {
      await apiService.deleteAttendance(id);
      set((state) => ({
        attendance: state.attendance.filter((a) => a._id !== id && a.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting attendance:', error);
      throw error;
    }
  },

  getAttendanceStats: async (studentId) => {
    try {
      return await apiService.getAttendanceStats(studentId);
    } catch (error) {
      console.error('Error getting attendance stats:', error);
      throw error;
    }
  },

  // ========== GRADES ==========
  fetchGrades: async (params, _options) => {
    const { grades, loading } = get();
    if (!_options?.force) {
      if (loading.grades) return grades;
      if (!params && grades.length > 0) return grades;
    }
    const { setLoading, setError } = get();
    setLoading('grades', true);
    setError('grades', null);

    try {
      const grades = await apiService.getGrades(params);
      set({ grades });
      return grades;
    } catch (error) {
      setError('grades', error.message);
      console.error('Error fetching grades:', error);
      throw error;
    } finally {
      setLoading('grades', false);
    }
  },

  addGrade: async (gradeData) => {
    try {
      const newGrade = await apiService.createGrade(gradeData);
      set((state) => ({ grades: [...state.grades, newGrade] }));
      return newGrade;
    } catch (error) {
      console.error('Error adding grade:', error);
      throw error;
    }
  },

  updateGrade: async (id, updates) => {
    try {
      const updated = await apiService.updateGrade(id, updates);
      set((state) => ({
        grades: state.grades.map((g) =>
          g._id === id || g.id === id ? { ...g, ...updated } : g
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating grade:', error);
      throw error;
    }
  },

  deleteGrade: async (id) => {
    try {
      await apiService.deleteGrade(id);
      set((state) => ({
        grades: state.grades.filter((g) => g._id !== id && g.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting grade:', error);
      throw error;
    }
  },

  getStudentGPA: async (studentId) => {
    try {
      return await apiService.getStudentGPA(studentId);
    } catch (error) {
      console.error('Error getting student GPA:', error);
      throw error;
    }
  },

  // Competency-based grading
  computeCompetencyGrades: async (studentId, moduleId) => {
    return apiService.computeCompetencyGrades(studentId, moduleId);
  },

  computeCompetencyGradesBatch: async (moduleId, promotionId) => {
    return apiService.computeCompetencyGradesBatch(moduleId, promotionId);
  },

  getStudentCompetencySummary: async (studentId) => {
    return apiService.getStudentCompetencySummary(studentId);
  },

  // ========== PAYMENTS ==========
  fetchPayments: async (params, _options) => {
    const { payments, loading } = get();
    if (!_options?.force) {
      if (loading.payments) return payments;
      if (!params && payments.length > 0) return payments;
    }
    const { setLoading, setError } = get();
    setLoading('payments', true);
    setError('payments', null);

    try {
      const payments = await apiService.getPayments(params);
      set({ payments });
      return payments;
    } catch (error) {
      setError('payments', error.message);
      console.error('Error fetching payments:', error);
      throw error;
    } finally {
      setLoading('payments', false);
    }
  },

  addPayment: async (paymentData) => {
    try {
      const newPayment = await apiService.createPayment(paymentData);
      set((state) => ({ payments: [...state.payments, newPayment] }));
      return newPayment;
    } catch (error) {
      console.error('Error adding payment:', error);
      throw error;
    }
  },

  updatePayment: async (id, updates) => {
    try {
      const updated = await apiService.updatePayment(id, updates);
      set((state) => ({
        payments: state.payments.map((p) =>
          p._id === id || p.id === id ? { ...p, ...updated } : p
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating payment:', error);
      throw error;
    }
  },

  validatePayment: async (id, validatedBy) => {
    try {
      const updated = await apiService.validatePayment(id, validatedBy);
      set((state) => ({
        payments: state.payments.map((p) =>
          p._id === id || p.id === id ? updated : p
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error validating payment:', error);
      throw error;
    }
  },

  rejectPayment: async (id, notes) => {
    try {
      const updated = await apiService.rejectPayment(id, notes);
      set((state) => ({
        payments: state.payments.map((p) =>
          p._id === id || p.id === id ? updated : p
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error rejecting payment:', error);
      throw error;
    }
  },

  getPaymentStats: async (studentId) => {
    try {
      return await apiService.getPaymentStats(studentId);
    } catch (error) {
      console.error('Error getting payment stats:', error);
      throw error;
    }
  },

  // ========== INSTALLMENTS (Echeancier) ==========
  fetchInstallments: async (params, _options) => {
    const { installments, loading } = get();
    if (!_options?.force) {
      if (loading.installments) return installments;
      if (!params && installments.length > 0) return installments;
    }
    const { setLoading, setError } = get();
    setLoading('installments', true);
    setError('installments', null);

    try {
      const installments = await apiService.getInstallments(params);
      set({ installments });
      return installments;
    } catch (error) {
      setError('installments', error.message);
      console.error('Error fetching installments:', error);
      throw error;
    } finally {
      setLoading('installments', false);
    }
  },

  fetchStudentInstallments: async (studentId, academicYear) => {
    try {
      return await apiService.getStudentInstallments(studentId, academicYear);
    } catch (error) {
      console.error('Error fetching student installments:', error);
      throw error;
    }
  },

  addInstallment: async (installmentData) => {
    try {
      const newInstallment = await apiService.createInstallment(installmentData);
      set((state) => ({ installments: [...state.installments, newInstallment] }));
      return newInstallment;
    } catch (error) {
      console.error('Error adding installment:', error);
      throw error;
    }
  },

  bulkAddInstallments: async (installments, importBatchId) => {
    try {
      const result = await apiService.bulkCreateInstallments(installments, importBatchId);
      // Refetch to get the updated list
      const { fetchInstallments } = get();
      await fetchInstallments(undefined, { force: true });
      return result;
    } catch (error) {
      console.error('Error bulk adding installments:', error);
      throw error;
    }
  },

  updateInstallment: async (id, updates) => {
    try {
      const updated = await apiService.updateInstallment(id, updates);
      set((state) => ({
        installments: state.installments.map((i) =>
          i._id === id || i.id === id ? { ...i, ...updated } : i
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating installment:', error);
      throw error;
    }
  },

  rescheduleInstallment: async (id, newDueDate, notes) => {
    try {
      const updated = await apiService.rescheduleInstallment(id, newDueDate, notes);
      set((state) => ({
        installments: state.installments.map((i) =>
          i._id === id || i.id === id ? updated : i
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error rescheduling installment:', error);
      throw error;
    }
  },

  markInstallmentPaid: async (id, paymentId, paidAmount, paidDate, createPayment) => {
    try {
      const updated = await apiService.markInstallmentPaid(id, { paymentId, paidAmount, paidDate, createPayment });
      set((state) => ({
        installments: state.installments.map((i) =>
          i._id === id || i.id === id ? updated : i
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error marking installment paid:', error);
      throw error;
    }
  },

  cancelInstallment: async (id, notes) => {
    try {
      const updated = await apiService.cancelInstallment(id, notes);
      set((state) => ({
        installments: state.installments.map((i) =>
          i._id === id || i.id === id ? updated : i
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error cancelling installment:', error);
      throw error;
    }
  },

  deleteInstallment: async (id) => {
    try {
      await apiService.deleteInstallment(id);
      set((state) => ({
        installments: state.installments.filter((i) => i._id !== id && i.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting installment:', error);
      throw error;
    }
  },

  reconcileInstallments: async (studentId, balance, createPayments = true) => {
    try {
      const result = await apiService.reconcileInstallments(studentId, balance, createPayments);
      // Refetch installments and payments after reconciliation
      const { fetchInstallments, fetchPayments } = get();
      await Promise.all([fetchInstallments(undefined, { force: true }), fetchPayments(undefined, { force: true })]);
      return result;
    } catch (error) {
      console.error('Error reconciling installments:', error);
      throw error;
    }
  },

  getInstallmentsSummary: async (academicYear, promotionId) => {
    try {
      return await apiService.getInstallmentsSummary(academicYear, promotionId);
    } catch (error) {
      console.error('Error getting installments summary:', error);
      throw error;
    }
  },

  getOverdueInstallments: async (params) => {
    try {
      return await apiService.getOverdueInstallments(params);
    } catch (error) {
      console.error('Error getting overdue installments:', error);
      throw error;
    }
  },

  // ========== EVENTS ==========
  fetchEvents: async (params, _options) => {
    const { events, loading } = get();
    if (!_options?.force) {
      if (loading.events) return events;
      if (!params && events.length > 0) return events;
    }
    const { setLoading, setError } = get();
    setLoading('events', true);
    setError('events', null);

    try {
      const events = await apiService.getEvents(params);
      set({ events });
      return events;
    } catch (error) {
      setError('events', error.message);
      console.error('Error fetching events:', error);
      throw error;
    } finally {
      setLoading('events', false);
    }
  },

  addEvent: async (eventData) => {
    try {
      const newEvent = await apiService.createEvent(eventData);
      set((state) => ({ events: [...state.events, newEvent] }));
      return newEvent;
    } catch (error) {
      console.error('Error adding event:', error);
      throw error;
    }
  },

  updateEvent: async (id, updates) => {
    try {
      const updated = await apiService.updateEvent(id, updates);
      set((state) => ({
        events: state.events.map((e) =>
          e._id === id || e.id === id ? { ...e, ...updated } : e
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating event:', error);
      throw error;
    }
  },

  deleteEvent: async (id) => {
    try {
      await apiService.deleteEvent(id);
      set((state) => ({
        events: state.events.filter((e) => e._id !== id && e.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting event:', error);
      throw error;
    }
  },

  registerForEvent: async (eventId, studentId) => {
    try {
      const updated = await apiService.registerForEvent(eventId, studentId);
      set((state) => ({
        events: state.events.map((e) =>
          e._id === eventId || e.id === eventId ? updated : e
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error registering for event:', error);
      throw error;
    }
  },

  markEventAttendance: async (eventId, studentId) => {
    try {
      const updated = await apiService.markEventAttendance(eventId, studentId);
      set((state) => ({
        events: state.events.map((e) =>
          e._id === eventId || e.id === eventId ? updated : e
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error marking event attendance:', error);
      throw error;
    }
  },

  // ========== PLANNING EVENTS ==========
  fetchPlanningEvents: async (params, _options) => {
    const { planningEvents, loading } = get();
    if (!_options?.force) {
      if (loading.planningEvents) return planningEvents;
      if (!params && planningEvents.length > 0) return planningEvents;
    }
    const { setLoading, setError } = get();
    setLoading('planningEvents', true);
    setError('planningEvents', null);

    try {
      const response = await apiService.getPlanningEvents(params);
      const events = (response.events || response || []).map(e => ({
        ...e,
        date: e.date ? new Date(e.date).toISOString().split('T')[0] : e.date,
        roomId: e.roomId?._id || e.roomId || '',
        roomName: e.roomId?.name || e.roomName || '',
        moduleId: e.moduleId?._id || e.moduleId || '',
        moduleCode: e.moduleId?.code || e.moduleCode || '',
        moduleName: e.moduleId?.name || e.moduleName || '',
        promotionId: e.promotionId?._id || e.promotionId || '',
        promotionName: e.promotionId?.name || e.promotionName || '',
        pedagogoIds: (e.pedagogoIds || []).map(p => p?._id || p),
        instructor: e.instructor || (e.pedagogoIds || [])
          .filter(p => p?.firstName)
          .map(p => `${p.firstName} ${p.lastName}`)
          .join(' & ') || '',
      }));
      set({ planningEvents: events });
      return events;
    } catch (error) {
      setError('planningEvents', error.message);
      console.error('Error fetching planning events:', error);
      throw error;
    } finally {
      setLoading('planningEvents', false);
    }
  },

  getPlanningEventById: (id) => {
    const { planningEvents } = get();
    return planningEvents.find((e) => (e._id || e.id) === id);
  },

  addPlanningEvent: async (eventData) => {
    try {
      const newEvent = await apiService.createPlanningEvent(eventData);
      set((state) => ({ planningEvents: [...state.planningEvents, newEvent] }));
      return newEvent;
    } catch (error) {
      console.error('Error adding planning event:', error);
      throw error;
    }
  },

  updatePlanningEvent: async (id, updates) => {
    try {
      const updated = await apiService.updatePlanningEvent(id, updates);
      set((state) => ({
        planningEvents: state.planningEvents.map((e) =>
          (e._id || e.id) === id ? { ...e, ...updated } : e
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating planning event:', error);
      throw error;
    }
  },

  deletePlanningEvent: async (id) => {
    try {
      await apiService.deletePlanningEvent(id);
      set((state) => ({
        planningEvents: state.planningEvents.filter((e) => e._id !== id && e.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting planning event:', error);
      throw error;
    }
  },

  // ========== PLANNING TEMPLATES ==========
  fetchPlanningTemplates: async (_options) => {
    const { planningTemplates, loading } = get();
    if (!_options?.force) {
      if (loading.planningTemplates) return planningTemplates;
      if (planningTemplates.length > 0) return planningTemplates;
    }
    const { setLoading, setError } = get();
    setLoading('planningTemplates', true);
    setError('planningTemplates', null);
    try {
      const templates = await apiService.getPlanningTemplates();
      set({ planningTemplates: templates });
      return templates;
    } catch (error) {
      setError('planningTemplates', error.message);
      console.error('Error fetching planning templates:', error);
      throw error;
    } finally {
      setLoading('planningTemplates', false);
    }
  },

  getPlanningTemplateById: (id) => {
    const { planningTemplates } = get();
    return planningTemplates.find((t) => (t._id || t.id) === id);
  },

  createPlanningTemplate: async (templateData) => {
    try {
      const newTemplate = await apiService.createPlanningTemplate(templateData);
      set((state) => ({ planningTemplates: [...state.planningTemplates, newTemplate] }));
      return newTemplate;
    } catch (error) {
      console.error('Error creating planning template:', error);
      throw error;
    }
  },

  updatePlanningTemplate: async (id, updates) => {
    try {
      const updated = await apiService.updatePlanningTemplate(id, updates);
      set((state) => ({
        planningTemplates: state.planningTemplates.map((t) =>
          (t._id || t.id) === id ? { ...t, ...updated } : t
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating planning template:', error);
      throw error;
    }
  },

  deletePlanningTemplate: async (id) => {
    try {
      await apiService.deletePlanningTemplate(id);
      set((state) => ({
        planningTemplates: state.planningTemplates.filter((t) => t._id !== id && t.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting planning template:', error);
      throw error;
    }
  },

  duplicatePlanningTemplate: async (id) => {
    try {
      const duplicated = await apiService.duplicatePlanningTemplate(id);
      set((state) => ({ planningTemplates: [...state.planningTemplates, duplicated] }));
      return duplicated;
    } catch (error) {
      console.error('Error duplicating planning template:', error);
      throw error;
    }
  },

  // ========== RETRO-PLANNING PROJECTS ==========
  fetchRetroProjects: async (_options) => {
    const { retroProjects, loading } = get();
    if (!_options?.force) {
      if (loading.retroProjects) return retroProjects;
      if (retroProjects.length > 0) return retroProjects;
    }
    const { setLoading, setError } = get();
    setLoading('retroProjects', true);
    setError('retroProjects', null);
    try {
      const data = await apiService.getRetroProjects();
      set({ retroProjects: data });
      return data;
    } catch (error) {
      setError('retroProjects', error.message);
      console.error('Error fetching retro projects:', error);
      throw error;
    } finally {
      setLoading('retroProjects', false);
    }
  },

  updateRetroProject: async (id, updates) => {
    try {
      const updated = await apiService.updateRetroProject(id, updates);
      set((state) => ({
        retroProjects: state.retroProjects.map((p) =>
          (p._id || p.id) === id ? { ...p, ...updated } : p
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating retro project:', error);
      throw error;
    }
  },

  deleteRetroProject: async (id) => {
    try {
      await apiService.deleteRetroProject(id);
      set((state) => ({
        retroProjects: state.retroProjects.filter((p) => p._id !== id && p.id !== id),
        retroTasks: state.retroTasks.filter((t) => String(t.projectId) !== String(id)),
      }));
    } catch (error) {
      console.error('Error deleting retro project:', error);
      throw error;
    }
  },

  // ========== RETRO-PLANNING TASKS ==========
  fetchRetroTasks: async (_options) => {
    const { retroTasks, loading } = get();
    if (!_options?.force) {
      if (loading.retroTasks) return retroTasks;
      if (retroTasks.length > 0) return retroTasks;
    }
    const { setLoading, setError } = get();
    setLoading('retroTasks', true);
    setError('retroTasks', null);
    try {
      const data = await apiService.getRetroTasks();
      set({ retroTasks: data });
      return data;
    } catch (error) {
      setError('retroTasks', error.message);
      console.error('Error fetching retro tasks:', error);
      throw error;
    } finally {
      setLoading('retroTasks', false);
    }
  },

  updateRetroTask: async (id, updates) => {
    try {
      const updated = await apiService.updateRetroTask(id, updates);
      set((state) => ({
        retroTasks: state.retroTasks.map((t) =>
          (t._id || t.id) === id ? { ...t, ...updated } : t
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating retro task:', error);
      throw error;
    }
  },

  deleteRetroTask: async (id) => {
    try {
      await apiService.deleteRetroTask(id);
      set((state) => ({
        retroTasks: state.retroTasks.filter((t) => t._id !== id && t.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting retro task:', error);
      throw error;
    }
  },

  // ========== CONTACTS (CRM) ==========
  fetchContacts: async (params, _options) => {
    const { contacts, loading } = get();
    if (!_options?.force) {
      if (loading.contacts) return contacts;
      if (!params && contacts.length > 0) return contacts;
    }
    const { setLoading, setError } = get();
    setLoading('contacts', true);
    setError('contacts', null);
    try {
      const response = await apiService.getContacts(params);
      const contacts = response.contacts || response || [];
      set({ contacts });
      return contacts;
    } catch (error) {
      setError('contacts', error.message);
      console.error('Error fetching contacts:', error);
      throw error;
    } finally {
      setLoading('contacts', false);
    }
  },

  // ========== ACADEMIC RECORDS ==========
  fetchAcademicRecords: async (params, _options) => {
    const { academicRecords, loading } = get();
    if (!_options?.force) {
      if (loading.academicRecords) return academicRecords;
      if (!params && academicRecords.length > 0) return academicRecords;
    }
    const { setLoading, setError } = get();
    setLoading('academicRecords', true);
    setError('academicRecords', null);

    try {
      const academicRecords = await apiService.getAcademicRecords(params);
      set({ academicRecords });
      return academicRecords;
    } catch (error) {
      setError('academicRecords', error.message);
      console.error('Error fetching academic records:', error);
      throw error;
    } finally {
      setLoading('academicRecords', false);
    }
  },

  getStudentAcademicHistory: async (matricule) => {
    try {
      return await apiService.getStudentAcademicHistory(matricule);
    } catch (error) {
      console.error('Error fetching student academic history:', error);
      throw error;
    }
  },

  addAcademicRecord: async (recordData) => {
    try {
      const newRecord = await apiService.createAcademicRecord(recordData);
      set((state) => ({ academicRecords: [...state.academicRecords, newRecord] }));
      return newRecord;
    } catch (error) {
      console.error('Error adding academic record:', error);
      throw error;
    }
  },

  bulkCreateAcademicRecords: async (records) => {
    try {
      const result = await apiService.bulkCreateAcademicRecords(records);
      // Refresh all records after bulk insert
      get().fetchAcademicRecords(undefined, { force: true });
      return result;
    } catch (error) {
      console.error('Error bulk creating academic records:', error);
      throw error;
    }
  },

  updateAcademicRecord: async (id, updates) => {
    try {
      const updated = await apiService.updateAcademicRecord(id, updates);
      set((state) => ({
        academicRecords: state.academicRecords.map((r) =>
          r._id === id || r.id === id ? { ...r, ...updated } : r
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating academic record:', error);
      throw error;
    }
  },

  deleteAcademicRecord: async (id) => {
    try {
      await apiService.deleteAcademicRecord(id);
      set((state) => ({
        academicRecords: state.academicRecords.filter((r) => r._id !== id && r.id !== id),
      }));
    } catch (error) {
      console.error('Error deleting academic record:', error);
      throw error;
    }
  },

  // ========== TIGs ==========
  fetchTIGs: async (_options) => {
    const { tigs, loading } = get();
    if (!_options?.force) {
      if (loading.tigs) return tigs;
      if (tigs.length > 0) return tigs;
    }
    const { setLoading, setError } = get();
    setLoading('tigs', true);
    setError('tigs', null);

    try {
      const data = await apiService.getPendingTIGs();
      const tigs = data.tigs || [];
      set({ tigs });
      return tigs;
    } catch (error) {
      setError('tigs', error.message);
      console.error('Error fetching TIGs:', error);
      throw error;
    } finally {
      setLoading('tigs', false);
    }
  },

  // ========== CLASS COUNCILS ==========
  fetchClassCouncils: async (_options) => {
    const { classCouncils, loading } = get();
    if (!_options?.force) {
      if (loading.classCouncils) return classCouncils;
      if (classCouncils.length > 0) return classCouncils;
    }
    const { setLoading, setError } = get();
    setLoading('classCouncils', true);
    setError('classCouncils', null);

    try {
      const data = await apiService.getClassCouncils();
      const classCouncils = data.councils || [];
      set({ classCouncils });
      return classCouncils;
    } catch (error) {
      setError('classCouncils', error.message);
      console.error('Error fetching class councils:', error);
      throw error;
    } finally {
      setLoading('classCouncils', false);
    }
  },

  // ========== DISCIPLINARY COUNCILS ==========
  fetchDisciplinaryCouncils: async (_options) => {
    const { disciplinaryCouncils, loading } = get();
    if (!_options?.force) {
      if (loading.disciplinaryCouncils) return disciplinaryCouncils;
      if (disciplinaryCouncils.length > 0) return disciplinaryCouncils;
    }
    const { setLoading, setError } = get();
    setLoading('disciplinaryCouncils', true);
    setError('disciplinaryCouncils', null);

    try {
      const data = await apiService.getDisciplinaryCouncils();
      const disciplinaryCouncils = data.councils || [];
      set({ disciplinaryCouncils });
      return disciplinaryCouncils;
    } catch (error) {
      setError('disciplinaryCouncils', error.message);
      console.error('Error fetching disciplinary councils:', error);
      throw error;
    } finally {
      setLoading('disciplinaryCouncils', false);
    }
  },

  // ========== ROOMS ==========
  fetchRooms: async (_options) => {
    const { rooms, loading } = get();
    if (!_options?.force) {
      if (loading.rooms) return rooms;
      if (rooms.length > 0) return rooms;
    }
    const { setLoading, setError } = get();
    setLoading('rooms', true);
    setError('rooms', null);

    try {
      const rooms = await apiService.getRooms();
      set({ rooms });
      return rooms;
    } catch (error) {
      setError('rooms', error.message);
      console.error('Error fetching rooms:', error);
      throw error;
    } finally {
      setLoading('rooms', false);
    }
  },

  addRoom: async (roomData) => {
    try {
      const newRoom = await apiService.createRoom(roomData);
      set((state) => ({ rooms: [...state.rooms, newRoom] }));
      return newRoom;
    } catch (error) {
      console.error('Error adding room:', error);
      throw error;
    }
  },

  updateRoom: async (id, updates) => {
    try {
      const updatedRoom = await apiService.updateRoom(id, updates);
      set((state) => ({
        rooms: state.rooms.map((room) =>
          (room._id || room.id) === id ? updatedRoom : room
        ),
      }));
      return updatedRoom;
    } catch (error) {
      console.error('Error updating room:', error);
      throw error;
    }
  },

  deleteRoom: async (id) => {
    try {
      await apiService.deleteRoom(id);
      set((state) => ({
        rooms: state.rooms.filter((room) => (room._id || room.id) !== id),
      }));
    } catch (error) {
      console.error('Error deleting room:', error);
      throw error;
    }
  },

  // ========== INVENTORY ==========
  fetchInventory: async (_options) => {
    const { inventory, loading } = get();
    if (!_options?.force) {
      if (loading.inventory) return inventory;
      if (inventory.length > 0) return inventory;
    }
    const { setLoading, setError } = get();
    setLoading('inventory', true);
    setError('inventory', null);

    try {
      const inventory = await apiService.getInventory();
      set({ inventory });
      return inventory;
    } catch (error) {
      setError('inventory', error.message);
      console.error('Error fetching inventory:', error);
      throw error;
    } finally {
      setLoading('inventory', false);
    }
  },

  addInventoryItem: async (itemData) => {
    try {
      const newItem = await apiService.createInventoryItem(itemData);
      set((state) => ({ inventory: [...state.inventory, newItem] }));
      return newItem;
    } catch (error) {
      console.error('Error adding inventory item:', error);
      throw error;
    }
  },

  updateInventoryItem: async (id, updates) => {
    try {
      const updatedItem = await apiService.updateInventoryItem(id, updates);
      set((state) => ({
        inventory: state.inventory.map((item) =>
          (item._id || item.id) === id ? updatedItem : item
        ),
      }));
      return updatedItem;
    } catch (error) {
      console.error('Error updating inventory item:', error);
      throw error;
    }
  },

  deleteInventoryItem: async (id) => {
    try {
      await apiService.deleteInventoryItem(id);
      set((state) => ({
        inventory: state.inventory.filter((item) => (item._id || item.id) !== id),
      }));
    } catch (error) {
      console.error('Error deleting inventory item:', error);
      throw error;
    }
  },

  // ========== BUILDINGS ==========
  fetchBuildings: async (_options) => {
    const { buildings, loading } = get();
    if (!_options?.force) {
      if (loading.buildings) return buildings;
      if (buildings.length > 0) return buildings;
    }
    const { setLoading, setError } = get();
    setLoading('buildings', true);
    setError('buildings', null);

    try {
      const buildings = await apiService.getBuildings();
      set({ buildings });
      return buildings;
    } catch (error) {
      setError('buildings', error.message);
      console.error('Error fetching buildings:', error);
      throw error;
    } finally {
      setLoading('buildings', false);
    }
  },

  addBuilding: async (buildingData) => {
    try {
      const newBuilding = await apiService.createBuilding(buildingData);
      set((state) => ({ buildings: [...state.buildings, newBuilding] }));
      return newBuilding;
    } catch (error) {
      console.error('Error adding building:', error);
      throw error;
    }
  },

  updateBuilding: async (id, updates) => {
    try {
      const updatedBuilding = await apiService.updateBuilding(id, updates);
      set((state) => ({
        buildings: state.buildings.map((building) =>
          (building._id || building.id) === id ? updatedBuilding : building
        ),
      }));
      return updatedBuilding;
    } catch (error) {
      console.error('Error updating building:', error);
      throw error;
    }
  },

  deleteBuilding: async (id) => {
    try {
      await apiService.deleteBuilding(id);
      set((state) => ({
        buildings: state.buildings.filter((building) => (building._id || building.id) !== id),
      }));
    } catch (error) {
      console.error('Error deleting building:', error);
      throw error;
    }
  },

  // ========== ALUMNI ==========
  fetchAlumni: async (params, _options) => {
    const { alumni, loading } = get();
    if (!_options?.force) {
      if (loading.alumni) return alumni;
      if (!params && alumni.length > 0) return alumni;
    }
    const { setLoading, setError } = get();
    setLoading('alumni', true);
    setError('alumni', null);

    try {
      const data = await apiService.getAlumni(params);
      const alumni = Array.isArray(data) ? data : (data.alumni || data.data || []);
      set({ alumni });
      return alumni;
    } catch (error) {
      setError('alumni', error.message);
      console.error('Error fetching alumni:', error);
      throw error;
    } finally {
      setLoading('alumni', false);
    }
  },

  getAlumniById: (id) => {
    const { alumni } = get();
    return alumni.find((a) => (a._id || a.id) === id);
  },

  fetchAlumniById: async (id) => {
    try {
      return await apiService.getAlumniById(id);
    } catch (error) {
      console.error('Error fetching alumni by id:', error);
      throw error;
    }
  },

  addAlumni: async (alumniData) => {
    try {
      const newAlumni = await apiService.createAlumni(alumniData);
      set((state) => ({ alumni: [...state.alumni, newAlumni] }));
      return newAlumni;
    } catch (error) {
      console.error('Error adding alumni:', error);
      throw error;
    }
  },

  updateAlumni: async (id, updates) => {
    try {
      const updated = await apiService.updateAlumni(id, updates);
      set((state) => ({
        alumni: state.alumni.map((a) =>
          (a._id || a.id) === id ? { ...a, ...updated } : a
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating alumni:', error);
      throw error;
    }
  },

  deleteAlumni: async (id) => {
    try {
      await apiService.deleteAlumni(id);
      set((state) => ({
        alumni: state.alumni.filter((a) => (a._id || a.id) !== id),
      }));
    } catch (error) {
      console.error('Error deleting alumni:', error);
      throw error;
    }
  },

  // Sync graduated students to alumni (server-side sync to MongoDB)
  syncAlumniFromStudents: async () => {
    const { setLoading, setError, fetchAlumni } = get();
    setLoading('alumni', true);
    setError('alumni', null);

    try {
      const result = await apiService.syncAlumniFromStudents();
      // Refresh alumni list after sync
      await fetchAlumni(undefined, { force: true });
      return result;
    } catch (error) {
      setError('alumni', error.message);
      console.error('Error syncing alumni from students:', error);
      throw error;
    } finally {
      setLoading('alumni', false);
    }
  },

  // Alumni Experiences
  addAlumniExperience: async (alumniId, experienceData) => {
    try {
      const newExperience = await apiService.createAlumniExperience(alumniId, experienceData);
      set((state) => ({
        alumni: state.alumni.map((a) =>
          (a._id || a.id) === alumniId
            ? { ...a, experiences: [...(a.experiences || []), newExperience] }
            : a
        ),
      }));
      return newExperience;
    } catch (error) {
      console.error('Error adding alumni experience:', error);
      throw error;
    }
  },

  updateAlumniExperience: async (alumniId, experienceId, data) => {
    try {
      const updated = await apiService.updateAlumniExperience(alumniId, experienceId, data);
      set((state) => ({
        alumni: state.alumni.map((a) =>
          (a._id || a.id) === alumniId
            ? {
                ...a,
                experiences: (a.experiences || []).map((exp) =>
                  (exp._id || exp.id) === experienceId ? { ...exp, ...updated } : exp
                ),
              }
            : a
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating alumni experience:', error);
      throw error;
    }
  },

  deleteAlumniExperience: async (alumniId, experienceId) => {
    try {
      await apiService.deleteAlumniExperience(alumniId, experienceId);
      set((state) => ({
        alumni: state.alumni.map((a) =>
          (a._id || a.id) === alumniId
            ? {
                ...a,
                experiences: (a.experiences || []).filter((exp) => (exp._id || exp.id) !== experienceId),
              }
            : a
        ),
      }));
    } catch (error) {
      console.error('Error deleting alumni experience:', error);
      throw error;
    }
  },

  // ========== JOB OFFERS ==========
  fetchJobOffers: async (params, _options) => {
    const { jobOffers, loading } = get();
    if (!_options?.force) {
      if (loading.jobOffers) return jobOffers;
      if (!params && jobOffers.length > 0) return jobOffers;
    }
    const { setLoading, setError } = get();
    setLoading('jobOffers', true);
    setError('jobOffers', null);

    try {
      const data = await apiService.getJobOffers(params);
      const jobOffers = Array.isArray(data) ? data : (data.jobOffers || data.data || []);
      set({ jobOffers });
      return jobOffers;
    } catch (error) {
      setError('jobOffers', error.message);
      console.error('Error fetching job offers:', error);
      throw error;
    } finally {
      setLoading('jobOffers', false);
    }
  },

  getJobOfferById: (id) => {
    const { jobOffers } = get();
    return jobOffers.find((j) => (j._id || j.id) === id);
  },

  addJobOffer: async (offerData) => {
    try {
      const newOffer = await apiService.createJobOffer(offerData);
      set((state) => ({ jobOffers: [...state.jobOffers, newOffer] }));
      return newOffer;
    } catch (error) {
      console.error('Error adding job offer:', error);
      throw error;
    }
  },

  updateJobOffer: async (id, updates) => {
    try {
      const updated = await apiService.updateJobOffer(id, updates);
      set((state) => ({
        jobOffers: state.jobOffers.map((j) =>
          (j._id || j.id) === id ? { ...j, ...updated } : j
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating job offer:', error);
      throw error;
    }
  },

  deleteJobOffer: async (id) => {
    try {
      await apiService.deleteJobOffer(id);
      set((state) => ({
        jobOffers: state.jobOffers.filter((j) => (j._id || j.id) !== id),
      }));
    } catch (error) {
      console.error('Error deleting job offer:', error);
      throw error;
    }
  },

  // ============ BADGES ============

  fetchBadges: async (params = {}, _options) => {
    const { badges, loading } = get();
    if (!_options?.force) {
      if (loading.badges) return badges;
      if (badges.length > 0) return badges;
    }
    const { setLoading, setError } = get();
    setLoading('badges', true);
    try {
      const badges = await apiService.getBadges(params);
      set({ badges });
      setError('badges', null);
      return badges;
    } catch (error) {
      setError('badges', error.message);
      throw error;
    } finally {
      setLoading('badges', false);
    }
  },

  getBadgeById: (id) => {
    const { badges } = get();
    return badges.find((b) => (b._id || b.id) === id);
  },

  addBadge: async (badgeData) => {
    try {
      const newBadge = await apiService.createBadge(badgeData);
      set((state) => ({ badges: [...state.badges, newBadge] }));
      return newBadge;
    } catch (error) {
      console.error('Error adding badge:', error);
      throw error;
    }
  },

  updateBadge: async (id, updates) => {
    try {
      const updated = await apiService.updateBadge(id, updates);
      set((state) => ({
        badges: state.badges.map((b) =>
          (b._id || b.id) === id ? { ...b, ...updated } : b
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating badge:', error);
      throw error;
    }
  },

  deleteBadge: async (id) => {
    try {
      await apiService.deleteBadge(id);
      set((state) => ({
        badges: state.badges.filter((b) => (b._id || b.id) !== id),
      }));
    } catch (error) {
      console.error('Error deleting badge:', error);
      throw error;
    }
  },

  // ============ ACHIEVEMENTS ============

  fetchAchievements: async (params = {}, _options) => {
    const { achievements, loading } = get();
    if (!_options?.force) {
      if (loading.achievements) return achievements;
      if (achievements.length > 0) return achievements;
    }
    const { setLoading, setError } = get();
    setLoading('achievements', true);
    try {
      const achievements = await apiService.getAchievements(params);
      set({ achievements });
      setError('achievements', null);
      return achievements;
    } catch (error) {
      setError('achievements', error.message);
      throw error;
    } finally {
      setLoading('achievements', false);
    }
  },

  getAchievementById: (id) => {
    const { achievements } = get();
    return achievements.find((a) => (a._id || a.id) === id);
  },

  addAchievement: async (achievementData) => {
    try {
      const newAchievement = await apiService.createAchievement(achievementData);
      set((state) => ({ achievements: [...state.achievements, newAchievement] }));
      return newAchievement;
    } catch (error) {
      console.error('Error adding achievement:', error);
      throw error;
    }
  },

  updateAchievement: async (id, updates) => {
    try {
      const updated = await apiService.updateAchievement(id, updates);
      set((state) => ({
        achievements: state.achievements.map((a) =>
          (a._id || a.id) === id ? { ...a, ...updated } : a
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating achievement:', error);
      throw error;
    }
  },

  deleteAchievement: async (id) => {
    try {
      await apiService.deleteAchievement(id);
      set((state) => ({
        achievements: state.achievements.filter((a) => (a._id || a.id) !== id),
      }));
    } catch (error) {
      console.error('Error deleting achievement:', error);
      throw error;
    }
  },

  getLeaderboard: async (promotionId = null) => {
    try {
      const params = {};
      if (promotionId) params.promotionId = promotionId;
      const leaderboard = await apiService.getLeaderboard(params);
      return leaderboard;
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      throw error;
    }
  },

  getAchievementStats: async () => {
    try {
      const stats = await apiService.getAchievementStats();
      return stats;
    } catch (error) {
      console.error('Error fetching achievement stats:', error);
      throw error;
    }
  },

  // ========== TEACHERS ==========

  fetchTeachers: async (params, _options) => {
    const { teachers, loading } = get();
    if (!_options?.force) {
      if (loading.teachers) return teachers;
      if (!params && teachers.length > 0) return teachers;
    }
    const { setLoading, setError } = get();
    setLoading('teachers', true);
    setError('teachers', null);

    try {
      const teachers = await apiService.getTeachers(params);
      set({ teachers });
      return teachers;
    } catch (error) {
      setError('teachers', error.message);
      console.error('Error fetching teachers:', error);
      throw error;
    } finally {
      setLoading('teachers', false);
    }
  },

  getTeacherById: (id) => {
    const { teachers } = get();
    return teachers.find((t) => (t._id || t.id) === id);
  },

  addTeacher: async (teacherData) => {
    try {
      const newTeacher = await apiService.createTeacher(teacherData);
      set((state) => ({ teachers: [...state.teachers, newTeacher] }));
      return newTeacher;
    } catch (error) {
      console.error('Error adding teacher:', error);
      throw error;
    }
  },

  updateTeacher: async (id, updates) => {
    try {
      const updated = await apiService.updateTeacher(id, updates);
      set((state) => ({
        teachers: state.teachers.map((t) =>
          (t._id || t.id) === id ? { ...t, ...updated } : t
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating teacher:', error);
      throw error;
    }
  },

  deleteTeacher: async (id) => {
    try {
      await apiService.deleteTeacher(id);
      set((state) => ({
        teachers: state.teachers.filter((t) => (t._id || t.id) !== id),
      }));
    } catch (error) {
      console.error('Error deleting teacher:', error);
      throw error;
    }
  },

  // Teacher sub-resources — return full teacher to update local state
  addTeacherIntervention: async (teacherId, data) => {
    try {
      const updated = await apiService.addTeacherIntervention(teacherId, data);
      set((state) => ({
        teachers: state.teachers.map((t) =>
          (t._id || t.id) === teacherId ? updated : t
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error adding intervention:', error);
      throw error;
    }
  },

  updateTeacherIntervention: async (teacherId, interventionId, data) => {
    try {
      const updated = await apiService.updateTeacherIntervention(teacherId, interventionId, data);
      set((state) => ({
        teachers: state.teachers.map((t) =>
          (t._id || t.id) === teacherId ? updated : t
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating intervention:', error);
      throw error;
    }
  },

  deleteTeacherIntervention: async (teacherId, interventionId) => {
    try {
      const updated = await apiService.deleteTeacherIntervention(teacherId, interventionId);
      set((state) => ({
        teachers: state.teachers.map((t) =>
          (t._id || t.id) === teacherId ? updated : t
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error deleting intervention:', error);
      throw error;
    }
  },

  addTeacherEvaluation: async (teacherId, data) => {
    try {
      const updated = await apiService.addTeacherEvaluation(teacherId, data);
      set((state) => ({
        teachers: state.teachers.map((t) =>
          (t._id || t.id) === teacherId ? updated : t
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error adding evaluation:', error);
      throw error;
    }
  },

  deleteTeacherEvaluation: async (teacherId, evaluationId) => {
    try {
      const updated = await apiService.deleteTeacherEvaluation(teacherId, evaluationId);
      set((state) => ({
        teachers: state.teachers.map((t) =>
          (t._id || t.id) === teacherId ? updated : t
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error deleting evaluation:', error);
      throw error;
    }
  },

  addTeacherDocument: async (teacherId, data) => {
    try {
      const updated = await apiService.addTeacherDocument(teacherId, data);
      set((state) => ({
        teachers: state.teachers.map((t) =>
          (t._id || t.id) === teacherId ? updated : t
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error adding document:', error);
      throw error;
    }
  },

  deleteTeacherDocument: async (teacherId, documentId) => {
    try {
      const updated = await apiService.deleteTeacherDocument(teacherId, documentId);
      set((state) => ({
        teachers: state.teachers.map((t) =>
          (t._id || t.id) === teacherId ? updated : t
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error deleting document:', error);
      throw error;
    }
  },

  // ========== PEDAGOGICAL TEAM ==========
  fetchPedagogicalTeam: async (params, _options) => {
    const { pedagogicalTeam, loading } = get();
    if (!_options?.force) {
      if (loading.pedagogicalTeam) return pedagogicalTeam;
      if (!params && pedagogicalTeam.length > 0) return pedagogicalTeam;
    }
    const { setLoading, setError } = get();
    setLoading('pedagogicalTeam', true);
    setError('pedagogicalTeam', null);

    try {
      const pedagogicalTeam = await apiService.getPedagogicalTeam(params);
      set({ pedagogicalTeam });
      return pedagogicalTeam;
    } catch (error) {
      setError('pedagogicalTeam', error.message);
      console.error('Error fetching pedagogical team:', error);
      throw error;
    } finally {
      setLoading('pedagogicalTeam', false);
    }
  },

  getPedagogicalTeamMemberById: (id) => {
    const { pedagogicalTeam } = get();
    return pedagogicalTeam.find((m) => (m._id || m.id) === id);
  },

  addPedagogicalTeamMember: async (memberData) => {
    try {
      const newMember = await apiService.createPedagogicalTeamMember(memberData);
      set((state) => ({ pedagogicalTeam: [...state.pedagogicalTeam, newMember] }));
      return newMember;
    } catch (error) {
      console.error('Error adding pedagogical team member:', error);
      throw error;
    }
  },

  updatePedagogicalTeamMember: async (id, updates) => {
    try {
      const updated = await apiService.updatePedagogicalTeamMember(id, updates);
      set((state) => ({
        pedagogicalTeam: state.pedagogicalTeam.map((m) =>
          (m._id || m.id) === id ? { ...m, ...updated } : m
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating pedagogical team member:', error);
      throw error;
    }
  },

  deletePedagogicalTeamMember: async (id) => {
    try {
      await apiService.deletePedagogicalTeamMember(id);
      set((state) => ({
        pedagogicalTeam: state.pedagogicalTeam.filter((m) => (m._id || m.id) !== id),
      }));
    } catch (error) {
      console.error('Error deleting pedagogical team member:', error);
      throw error;
    }
  },

  // ========== MESSAGE TEMPLATES ==========
  fetchMessageTemplates: async (params, _options) => {
    const { messageTemplates, loading } = get();
    if (!_options?.force) {
      if (loading.messageTemplates) return messageTemplates;
      if (!params && messageTemplates.length > 0) return messageTemplates;
    }
    const { setLoading, setError } = get();
    setLoading('messageTemplates', true);
    setError('messageTemplates', null);

    try {
      const response = await apiService.getMessageTemplates(params);
      const messageTemplates = response.templates || response || [];
      set({ messageTemplates });
      return messageTemplates;
    } catch (error) {
      setError('messageTemplates', error.message);
      console.error('Error fetching message templates:', error);
      throw error;
    } finally {
      setLoading('messageTemplates', false);
    }
  },

  getMessageTemplateById: (id) => {
    const { messageTemplates } = get();
    return messageTemplates.find((t) => (t._id || t.id) === id);
  },

  addMessageTemplate: async (templateData) => {
    try {
      const response = await apiService.createMessageTemplate(templateData);
      const newTemplate = response.template || response;
      set((state) => ({ messageTemplates: [...state.messageTemplates, newTemplate] }));
      return newTemplate;
    } catch (error) {
      console.error('Error adding message template:', error);
      throw error;
    }
  },

  updateMessageTemplate: async (id, updates) => {
    try {
      const response = await apiService.updateMessageTemplate(id, updates);
      const updated = response.template || response;
      set((state) => ({
        messageTemplates: state.messageTemplates.map((t) =>
          (t._id || t.id) === id ? { ...t, ...updated } : t
        ),
      }));
      return updated;
    } catch (error) {
      console.error('Error updating message template:', error);
      throw error;
    }
  },

  deleteMessageTemplate: async (id) => {
    try {
      await apiService.deleteMessageTemplate(id);
      set((state) => ({
        messageTemplates: state.messageTemplates.filter((t) => (t._id || t.id) !== id),
      }));
    } catch (error) {
      console.error('Error deleting message template:', error);
      throw error;
    }
  },

  duplicateMessageTemplate: async (id) => {
    try {
      const response = await apiService.duplicateMessageTemplate(id);
      const duplicate = response.template || response;
      set((state) => ({ messageTemplates: [...state.messageTemplates, duplicate] }));
      return duplicate;
    } catch (error) {
      console.error('Error duplicating message template:', error);
      throw error;
    }
  },

  // ========== DOCUMENT VALIDATION ==========

  fetchPendingDocuments: async (_options) => {
    const { pendingDocuments, loading } = get();
    if (!_options?.force) {
      if (loading.pendingDocuments) return pendingDocuments;
      if (pendingDocuments.length > 0) return pendingDocuments;
    }
    const { setLoading, setError } = get();
    setLoading('pendingDocuments', true);
    setError('pendingDocuments', null);

    try {
      const response = await apiService.getPendingDocuments();
      const entities = response.pending || response || [];

      const DOCUMENT_TYPES = {
        id_card: 'Carte d\'identite',
        birth_certificate: 'Acte de naissance',
        photo: 'Photo d\'identite',
        diploma: 'Diplome',
        transcript: 'Releve de notes',
        motivation_letter: 'Lettre de motivation',
        cv: 'CV',
        medical: 'Certificat medical',
        other: 'Autre document',
      };

      // Flatten: each entity's documents become individual rows
      const pendingDocuments = entities.flatMap(entity =>
        (entity.documents || []).map(doc => ({
          id: `${entity._id || entity.id}-${doc._id || doc.id}`,
          entityId: entity._id || entity.id,
          entityType: entity.type || 'candidate',
          entityName: `${entity.firstName || ''} ${entity.lastName || ''}`.trim(),
          entityEmail: entity.email || '',
          entityMatricule: entity.matricule || '',
          docId: doc._id || doc.id,
          docType: doc.type,
          docTypeName: DOCUMENT_TYPES[doc.type] || doc.type,
          docName: doc.name || '',
          status: doc.status || 'pending',
          rejectionReason: doc.rejectionReason || '',
          uploadedAt: doc.uploadedAt,
          _entity: entity,
        }))
      );

      set({ pendingDocuments });
      return pendingDocuments;
    } catch (error) {
      setError('pendingDocuments', error.message);
      console.error('Error fetching pending documents:', error);
      throw error;
    } finally {
      setLoading('pendingDocuments', false);
    }
  },

  validateDocument: async (entityType, entityId, docId, data) => {
    try {
      await apiService.validateDocument(entityType, entityId, docId, data);
      // Re-fetch to update the list
      await get().fetchPendingDocuments({ force: true });
    } catch (error) {
      console.error('Error validating document:', error);
      throw error;
    }
  },

  // ========== INTERVIEW SLOTS ==========
  fetchInterviewSlots: async (_options) => {
    const { interviewSlots, loading } = get();
    if (!_options?.force) {
      if (loading.interviewSlots) return interviewSlots;
      if (interviewSlots.length > 0) return interviewSlots;
    }
    const { setLoading, setError } = get();
    setLoading('interviewSlots', true);
    setError('interviewSlots', null);
    try {
      const response = await apiService.request('/interview-slots');
      const interviewSlots = response.slots || response.data || response || [];
      set({ interviewSlots });
      return interviewSlots;
    } catch (error) {
      setError('interviewSlots', error.message);
      console.error('Error fetching interview slots:', error);
      throw error;
    } finally {
      setLoading('interviewSlots', false);
    }
  },

  deleteInterviewSlot: async (id) => {
    try {
      await apiService.request(`/interview-slots/${id}`, { method: 'DELETE' });
      set((state) => ({
        interviewSlots: state.interviewSlots.filter((s) => (s._id || s.id) !== id),
      }));
    } catch (error) {
      console.error('Error deleting interview slot:', error);
      throw error;
    }
  },

  cancelInterviewBooking: async (id) => {
    try {
      await apiService.request(`/interview-slots/${id}/cancel`, { method: 'POST' });
      set((state) => ({
        interviewSlots: state.interviewSlots.map((s) =>
          (s._id || s.id) === id ? { ...s, status: 'available', candidateName: null, candidateEmail: null } : s
        ),
      }));
    } catch (error) {
      console.error('Error canceling interview booking:', error);
      throw error;
    }
  },

  // ========== QUIZZES ==========
  fetchQuizzes: async (_options) => {
    const { quizzes, loading } = get();
    if (!_options?.force) {
      if (loading.quizzes) return quizzes;
      if (quizzes.length > 0) return quizzes;
    }
    const { setLoading, setError } = get();
    setLoading('quizzes', true);
    setError('quizzes', null);
    try {
      const response = await apiService.request('/quizzes');
      const quizzes = response.quizzes || response.data || response || [];
      set({ quizzes });
      return quizzes;
    } catch (error) {
      setError('quizzes', error.message);
      console.error('Error fetching quizzes:', error);
      throw error;
    } finally {
      setLoading('quizzes', false);
    }
  },

  deleteQuiz: async (id) => {
    try {
      await apiService.request(`/quizzes/${id}`, { method: 'DELETE' });
      set((state) => ({
        quizzes: state.quizzes.filter((q) => (q._id || q.id) !== id),
      }));
    } catch (error) {
      console.error('Error deleting quiz:', error);
      throw error;
    }
  },

  // ========== QUESTIONS ==========
  fetchQuestions: async (_options) => {
    const { questions, loading } = get();
    if (!_options?.force) {
      if (loading.questions) return questions;
      if (questions.length > 0) return questions;
    }
    const { setLoading, setError } = get();
    setLoading('questions', true);
    setError('questions', null);
    try {
      const response = await apiService.request('/questions');
      const questions = response.questions || response.data || response || [];
      set({ questions });
      return questions;
    } catch (error) {
      setError('questions', error.message);
      console.error('Error fetching questions:', error);
      throw error;
    } finally {
      setLoading('questions', false);
    }
  },

  deleteQuestion: async (id) => {
    try {
      await apiService.request(`/questions/${id}`, { method: 'DELETE' });
      set((state) => ({
        questions: state.questions.filter((q) => (q._id || q.id) !== id),
      }));
    } catch (error) {
      console.error('Error deleting question:', error);
      throw error;
    }
  },

  // ========== ENROLLMENTS ==========
  fetchEnrollments: async (_options) => {
    const { enrollments, loading } = get();
    if (!_options?.force) {
      if (loading.enrollments) return enrollments;
      if (enrollments.length > 0) return enrollments;
    }
    const { setLoading, setError } = get();
    setLoading('enrollments', true);
    setError('enrollments', null);
    try {
      const [enrollmentsRes, admittedRes] = await Promise.all([
        apiService.request('/enrollments'),
        apiService.request('/enrollments/admitted'),
      ]);
      const enrollments = enrollmentsRes.data || enrollmentsRes || [];
      const admittedCandidates = admittedRes.data || admittedRes || [];
      set({ enrollments, admittedCandidates });
      return enrollments;
    } catch (error) {
      setError('enrollments', error.message);
      console.error('Error fetching enrollments:', error);
      throw error;
    } finally {
      setLoading('enrollments', false);
    }
  },

  fetchEnrollmentStats: async () => {
    try {
      const result = await apiService.request('/enrollments/stats');
      return result.data || result || null;
    } catch (error) {
      console.error('Error fetching enrollment stats:', error);
      return null;
    }
  },

  createEnrollment: async (candidateId, cursusId, promotionId) => {
    try {
      const body = { candidateId };
      if (cursusId) body.cursusId = cursusId;
      if (promotionId) body.promotionId = promotionId;
      const result = await apiService.request('/enrollments', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      const enrollment = result.data || result;
      set((state) => ({
        enrollments: [enrollment, ...state.enrollments],
      }));
      return enrollment;
    } catch (error) {
      console.error('Error creating enrollment:', error);
      throw error;
    }
  },

  // =====================
  // FOLDERS
  // =====================

  /**
   * Fetch all folders (tree structure)
   */
  fetchFolders: async (_options) => {
    const { folders, loading } = get();
    if (!_options?.force) {
      if (loading.folders) return folders;
      if (folders.length > 0) return folders;
    }
    try {
      get().setLoading('folders', true);
      const result = await apiService.get('/folders/tree');
      if (result.success) {
        set({ folders: flattenTree(result.tree) });
      }
      return result.tree || [];
    } catch (error) {
      console.error('Error fetching folders:', error);
      get().setError('folders', error.message);
      return [];
    } finally {
      get().setLoading('folders', false);
    }
  },

  /**
   * Get folder by ID
   */
  getFolderById: (folderId) => {
    const folders = get().folders;
    return folders.find(f => f._id === folderId);
  },

  /**
   * Create new folder
   */
  createFolder: async (folderData) => {
    try {
      const result = await apiService.post('/folders', folderData);
      if (result.success) {
        // Force refetch to get properly flattened tree with depth
        await get().fetchFolders({ force: true });
        // Also refresh explorer documents so new folder appears in list
        await get().fetchExplorerDocuments(undefined, { force: true });
        return result.folder;
      }
      throw new Error(result.error || 'Failed to create folder');
    } catch (error) {
      console.error('Error creating folder:', error);
      throw error;
    }
  },

  /**
   * Update folder
   */
  updateFolder: async (folderId, updates) => {
    try {
      const result = await apiService.put(`/folders/${folderId}`, updates);
      if (result.success) {
        await get().fetchFolders({ force: true });
        return result.folder;
      }
      throw new Error(result.error || 'Failed to update folder');
    } catch (error) {
      console.error('Error updating folder:', error);
      throw error;
    }
  },

  /**
   * Move folder
   */
  moveFolder: async (folderId, newParentId) => {
    try {
      const result = await apiService.post(`/folders/${folderId}/move`, { newParentId });
      if (result.success) {
        // Refetch tree to update paths
        await get().fetchFolders({ force: true });
        await get().fetchExplorerDocuments(undefined, { force: true });
        return result.folder;
      }
      throw new Error(result.error || 'Failed to move folder');
    } catch (error) {
      console.error('Error moving folder:', error);
      throw error;
    }
  },

  /**
   * Delete folder
   */
  deleteFolder: async (folderId, force = false) => {
    try {
      const result = await apiService.delete(`/folders/${folderId}${force ? '?force=true' : ''}`);
      if (result.success) {
        await get().fetchFolders({ force: true });
        await get().fetchExplorerDocuments(undefined, { force: true });
        return true;
      }
      throw new Error(result.error || 'Failed to delete folder');
    } catch (error) {
      console.error('Error deleting folder:', error);
      throw error;
    }
  },

  // =====================
  // FILE EXPLORER DOCUMENTS
  // =====================

  /**
   * Fetch documents for file explorer (with folder filtering)
   */
  fetchExplorerDocuments: async (params = {}, _options) => {
    const { explorerDocuments, loading } = get();
    if (!_options?.force) {
      if (loading.explorerDocuments) return explorerDocuments;
    }
    try {
      get().setLoading('explorerDocuments', true);

      // Ensure folders are loaded before merging
      let { folders } = get();
      if (folders.length === 0) {
        await get().fetchFolders();
        folders = get().folders;
      }

      const queryParams = new URLSearchParams();

      // Add folder filter from params (passed by Dataset)
      if (params.folderId !== undefined) {
        queryParams.append('folderId', params.folderId || 'root');
      }

      // Add other filters
      if (params.query) queryParams.append('query', params.query);
      if (params.documentType) queryParams.append('documentType', params.documentType);
      if (params.status) queryParams.append('status', params.status);
      if (params.page) queryParams.append('page', params.page);
      if (params.limit) queryParams.append('limit', params.limit);
      if (params.sortBy) queryParams.append('sortBy', params.sortBy);
      if (params.sortOrder) queryParams.append('sortOrder', params.sortOrder);

      const result = await apiService.get(`/documents/explorer?${queryParams.toString()}`);

      if (result.success) {
        // Merge subfolders at current level into document list
        const currentFolderId = params.folderId || null;
        const subfolders = folders
          .filter(f => {
            const fParent = f.parentId || null;
            if (currentFolderId === null && fParent === null) return true;
            return String(fParent) === String(currentFolderId);
          })
          .map(f => ({
            _id: f._id,
            _isFolder: true,
            filename: f.name,
            originalFilename: f.name,
            documentType: 'folder',
            folderId: f.parentId,
            uploadedAt: f.createdAt,
            color: f.color,
            description: f.description,
            fileCount: f.fileCount,
          }));

        const merged = [...subfolders, ...result.documents];
        set({ explorerDocuments: merged });
        return merged;
      }
      return [];
    } catch (error) {
      console.error('Error fetching explorer documents:', error);
      get().setError('explorerDocuments', error.message);
      return [];
    } finally {
      get().setLoading('explorerDocuments', false);
    }
  },

  /**
   * Move documents to folder (batch)
   */
  moveDocuments: async (documentIds, folderId) => {
    try {
      const result = await apiService.post('/documents/move', {
        documentIds,
        folderId: folderId || null,
      });
      if (result.success) {
        // Refresh documents
        await get().fetchExplorerDocuments();
        return result.movedCount;
      }
      throw new Error(result.error || 'Failed to move documents');
    } catch (error) {
      console.error('Error moving documents:', error);
      throw error;
    }
  },

  /**
   * Copy documents to folder (batch)
   */
  copyDocuments: async (documentIds, folderId) => {
    try {
      const result = await apiService.post('/documents/copy', {
        documentIds,
        folderId: folderId || null,
      });
      if (result.success) {
        // Refresh documents
        await get().fetchExplorerDocuments();
        return result.copiedCount;
      }
      throw new Error(result.error || 'Failed to copy documents');
    } catch (error) {
      console.error('Error copying documents:', error);
      throw error;
    }
  },

  /**
   * Upload document to file explorer
   */
  uploadDocument: async (formData) => {
    try {
      const result = await apiService.post('/documents/explorer/upload', formData);
      if (result.success) {
        await get().fetchExplorerDocuments(undefined, { force: true });
      }
      return result;
    } catch (error) {
      console.error('Error uploading document:', error);
      throw error;
    }
  },

  /**
   * Update document metadata (tags, description, type)
   */
  updateDocumentMetadata: async (docId, metadata) => {
    try {
      const result = await apiService.patch(`/documents/explorer/${docId}`, metadata);
      if (result.success) {
        set(state => ({
          explorerDocuments: state.explorerDocuments.map(d =>
            d._id === docId ? { ...d, ...metadata, ...(result.document || {}) } : d
          ),
        }));
      }
      return result;
    } catch (error) {
      console.error('Error updating document metadata:', error);
      throw error;
    }
  },

  /**
   * Delete document from file explorer
   */
  deleteExplorerDocument: async (docId) => {
    try {
      const result = await apiService.delete(`/documents/explorer/${docId}`);
      if (result.success) {
        set(state => ({
          explorerDocuments: state.explorerDocuments.filter(d => d._id !== docId),
        }));
      }
      return result;
    } catch (error) {
      console.error('Error deleting document:', error);
      throw error;
    }
  },
}));

/**
 * Helper: Flatten folder tree to array
 */
function flattenTree(tree, parent = null, depth = 0) {
  const result = [];
  tree.forEach(node => {
    const { children, ...rest } = node;
    result.push({ ...rest, parentId: parent, depth });
    if (children && children.length > 0) {
      result.push(...flattenTree(children, node._id, depth + 1));
    }
  });
  return result;
}

export default useApiStore;
