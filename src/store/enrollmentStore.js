import { create } from 'zustand';
import apiService from '../services/apiService';

export const useEnrollmentStore = create((set, get) => ({
  enrollments: [],
  admittedCandidates: [],
  currentEnrollment: null,
  stats: null,
  loading: false,
  error: null,

  // Fetch all enrollments with optional filters
  fetchEnrollments: async (filters = {}) => {
    set({ loading: true, error: null });
    try {
      const [enrollmentsRes, admittedRes] = await Promise.all([
        apiService.get('/enrollments', filters),
        apiService.get('/enrollments/admitted'),
      ]);
      set({
        enrollments: enrollmentsRes.data || [],
        admittedCandidates: admittedRes.data || [],
        loading: false,
      });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  // Fetch enrollment stats
  fetchStats: async (filters = {}) => {
    try {
      const result = await apiService.get('/enrollments/stats', filters);
      set({ stats: result.data || null });
    } catch (error) {
      console.error('Error fetching enrollment stats:', error);
    }
  },

  // Fetch single enrollment
  fetchEnrollment: async (id) => {
    set({ loading: true, error: null });
    try {
      const result = await apiService.get(`/enrollments/${id}`);
      set({ currentEnrollment: result.data || null, loading: false });
      return result.data;
    } catch (error) {
      set({ error: error.message, loading: false });
      return null;
    }
  },

  // Create enrollment from admitted candidate
  // cursusId is optional - backend resolves from candidate.program if not provided
  createEnrollment: async (candidateId, cursusId, promotionId) => {
    set({ loading: true, error: null });
    try {
      const body = { candidateId };
      if (cursusId) body.cursusId = cursusId;
      if (promotionId) body.promotionId = promotionId;
      const result = await apiService.post('/enrollments', body);
      const enrollment = result.data;
      set(state => ({
        enrollments: [enrollment, ...state.enrollments],
        loading: false,
      }));
      return enrollment;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Update a step
  updateStep: async (enrollmentId, step, data, status) => {
    set({ loading: true, error: null });
    try {
      const result = await apiService.put(`/enrollments/${enrollmentId}/steps/${step}`, {
        data,
        status,
      });
      const updated = result.data;
      set(state => ({
        enrollments: state.enrollments.map(e => e._id === enrollmentId ? updated : e),
        currentEnrollment: state.currentEnrollment?._id === enrollmentId ? updated : state.currentEnrollment,
        loading: false,
      }));
      return updated;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Finalize enrollment (create student, user, etc.)
  finalizeEnrollment: async (enrollmentId) => {
    set({ loading: true, error: null });
    try {
      const result = await apiService.put(`/enrollments/${enrollmentId}/steps/final_validation`, {});
      const updated = result.data;
      set(state => ({
        enrollments: state.enrollments.map(e =>
          e._id === enrollmentId ? (updated.enrollment || updated) : e
        ),
        currentEnrollment: updated.enrollment || updated,
        loading: false,
      }));
      return updated;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Abandon enrollment
  abandonEnrollment: async (enrollmentId, reason) => {
    set({ loading: true, error: null });
    try {
      const result = await apiService.post(`/enrollments/${enrollmentId}/abandon`, { reason });
      const updated = result.data;
      set(state => ({
        enrollments: state.enrollments.map(e => e._id === enrollmentId ? updated : e),
        currentEnrollment: state.currentEnrollment?._id === enrollmentId ? updated : state.currentEnrollment,
        loading: false,
      }));
      return updated;
    } catch (error) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  // Add note
  addNote: async (enrollmentId, content) => {
    try {
      const result = await apiService.post(`/enrollments/${enrollmentId}/notes`, { content });
      const updated = result.data;
      set(state => ({
        enrollments: state.enrollments.map(e => e._id === enrollmentId ? updated : e),
        currentEnrollment: state.currentEnrollment?._id === enrollmentId ? updated : state.currentEnrollment,
      }));
      return updated;
    } catch (error) {
      console.error('Error adding note:', error);
      throw error;
    }
  },

  // Clear current enrollment
  clearCurrent: () => set({ currentEnrollment: null }),

  // Clear error
  clearError: () => set({ error: null }),

  // Helpers
  getByStatus: (status) => get().enrollments.filter(e => e.status === status),
  getByCursus: (cursusId) => get().enrollments.filter(e =>
    (e.cursusId?._id || e.cursusId) === cursusId
  ),
}));

export default useEnrollmentStore;
