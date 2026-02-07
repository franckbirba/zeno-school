import { create } from 'zustand';
import apiService from '../services/apiService';

/**
 * API-backed store - Remplace progressivement localStorage
 * Ce store gère les données en les synchronisant avec l'API backend
 */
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
    events: false,
    academicRecords: false,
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
    events: null,
    academicRecords: null,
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
  events: [],
  academicRecords: [],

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

  // ========== STUDENTS ==========
  fetchStudents: async (params) => {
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
  fetchPromotions: async (params) => {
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
  fetchModules: async (params) => {
    const { setLoading, setError, modules: currentModules } = get();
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
  fetchCursus: async (params) => {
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
  fetchCandidates: async (params) => {
    const { setLoading, setError } = get();
    setLoading('candidates', true);
    setError('candidates', null);

    try {
      const candidates = await apiService.getCandidates(params);
      console.log('[apiStore] Fetched', candidates.length, 'candidates from API');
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
  fetchAttendance: async (params) => {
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
  fetchGrades: async (params) => {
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

  // ========== PAYMENTS ==========
  fetchPayments: async (params) => {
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

  // ========== EVENTS ==========
  fetchEvents: async (params) => {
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

  // ========== ACADEMIC RECORDS ==========
  fetchAcademicRecords: async (params) => {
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
      get().fetchAcademicRecords();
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
}));

export default useApiStore;
