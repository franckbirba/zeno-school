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
    candidates: false,
  },

  // Errors
  errors: {
    students: null,
    promotions: null,
    modules: null,
    candidates: null,
  },

  // Data
  students: [],
  promotions: [],
  modules: [],
  candidates: [],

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
    const { setLoading, setError } = get();
    setLoading('modules', true);
    setError('modules', null);

    try {
      const modules = await apiService.getModules(params);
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
      set((state) => ({
        modules: state.modules.map((m) =>
          m._id === id || m.id === id ? { ...m, ...updated } : m
        ),
      }));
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

  // ========== CANDIDATES ==========
  fetchCandidates: async (params) => {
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
}));

export default useApiStore;
