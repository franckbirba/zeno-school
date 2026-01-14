// Auto-detect API URL based on environment
const getApiUrl = () => {
  // If VITE_API_URL is explicitly set, use it
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }

  // In production (not localhost), use /api/api workaround
  // Nginx strips first /api/, leaving /api/ which backend expects
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost') {
    return '/api/api';
  }

  // In development, use localhost
  return 'http://localhost:3001/api';
};

const API_URL = getApiUrl();

class ApiService {
  constructor() {
    this.baseURL = API_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      return data;
    } catch (error) {
      // Only log non-duplicate errors to avoid console spam
      const isDuplicate = error.message && (error.message.includes('E11000') || error.message.includes('duplicate'));
      if (!isDuplicate) {
        console.error(`API Error [${endpoint}]:`, error);
      }
      throw error;
    }
  }

  // Students
  async getStudents(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/students${query ? `?${query}` : ''}`);
  }

  async getStudent(id) {
    return this.request(`/students/${id}`);
  }

  async createStudent(data) {
    return this.request('/students', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateStudent(id, data) {
    return this.request(`/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteStudent(id) {
    return this.request(`/students/${id}`, {
      method: 'DELETE',
    });
  }

  async getStudentStats() {
    return this.request('/students/stats/overview');
  }

  // Promotions
  async getPromotions(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/promotions${query ? `?${query}` : ''}`);
  }

  async getPromotion(id) {
    return this.request(`/promotions/${id}`);
  }

  async createPromotion(data) {
    return this.request('/promotions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updatePromotion(id, data) {
    return this.request(`/promotions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deletePromotion(id) {
    return this.request(`/promotions/${id}`, {
      method: 'DELETE',
    });
  }

  // Modules
  async getModules(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/modules${query ? `?${query}` : ''}`);
  }

  async getModule(id) {
    return this.request(`/modules/${id}`);
  }

  async createModule(data) {
    return this.request('/modules', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateModule(id, data) {
    return this.request(`/modules/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteModule(id) {
    return this.request(`/modules/${id}`, {
      method: 'DELETE',
    });
  }

  // Cursus
  async getCursus(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/cursus${query ? `?${query}` : ''}`);
  }

  async getCursusById(id) {
    return this.request(`/cursus/${id}`);
  }

  async createCursus(data) {
    return this.request('/cursus', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCursus(id, data) {
    return this.request(`/cursus/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteCursus(id) {
    return this.request(`/cursus/${id}`, {
      method: 'DELETE',
    });
  }

  // Candidates
  async getCandidates(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/candidates${query ? `?${query}` : ''}`);
  }

  async getCandidate(id) {
    return this.request(`/candidates/${id}`);
  }

  async createCandidate(data) {
    return this.request('/candidates', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateCandidate(id, data) {
    return this.request(`/candidates/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteCandidate(id) {
    return this.request(`/candidates/${id}`, {
      method: 'DELETE',
    });
  }

  async addCandidateNote(id, note) {
    return this.request(`/candidates/${id}/notes`, {
      method: 'POST',
      body: JSON.stringify(note),
    });
  }

  async addCandidateTest(id, test) {
    return this.request(`/candidates/${id}/tests`, {
      method: 'POST',
      body: JSON.stringify(test),
    });
  }

  // Attendance
  async getAttendance(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/attendance${query ? `?${query}` : ''}`);
  }

  async createAttendance(data) {
    return this.request('/attendance', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateAttendance(id, data) {
    return this.request(`/attendance/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteAttendance(id) {
    return this.request(`/attendance/${id}`, {
      method: 'DELETE',
    });
  }

  async getAttendanceStats(studentId) {
    return this.request(`/attendance/stats/${studentId}`);
  }

  // Grades
  async getGrades(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/grades${query ? `?${query}` : ''}`);
  }

  async createGrade(data) {
    return this.request('/grades', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateGrade(id, data) {
    return this.request(`/grades/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteGrade(id) {
    return this.request(`/grades/${id}`, {
      method: 'DELETE',
    });
  }

  async getStudentGPA(studentId) {
    return this.request(`/grades/gpa/${studentId}`);
  }

  // Payments
  async getPayments(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/payments${query ? `?${query}` : ''}`);
  }

  async createPayment(data) {
    return this.request('/payments', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updatePayment(id, data) {
    return this.request(`/payments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async validatePayment(id, validatedBy) {
    return this.request(`/payments/${id}/validate`, {
      method: 'POST',
      body: JSON.stringify({ validatedBy }),
    });
  }

  async rejectPayment(id, notes) {
    return this.request(`/payments/${id}/reject`, {
      method: 'POST',
      body: JSON.stringify({ notes }),
    });
  }

  async getPaymentStats(studentId) {
    return this.request(`/payments/stats/${studentId}`);
  }

  // Events
  async getEvents(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/events${query ? `?${query}` : ''}`);
  }

  async getEvent(id) {
    return this.request(`/events/${id}`);
  }

  async createEvent(data) {
    return this.request('/events', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateEvent(id, data) {
    return this.request(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteEvent(id) {
    return this.request(`/events/${id}`, {
      method: 'DELETE',
    });
  }

  async registerForEvent(eventId, studentId) {
    return this.request(`/events/${eventId}/register`, {
      method: 'POST',
      body: JSON.stringify({ studentId }),
    });
  }

  async markEventAttendance(eventId, studentId) {
    return this.request(`/events/${eventId}/attend/${studentId}`, {
      method: 'POST',
    });
  }

  // Academic Records
  async getAcademicRecords(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/academic-records${query ? `?${query}` : ''}`);
  }

  async getStudentAcademicHistory(matricule) {
    return this.request(`/academic-records/student/${matricule}`);
  }

  async createAcademicRecord(data) {
    return this.request('/academic-records', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async bulkCreateAcademicRecords(records) {
    return this.request('/academic-records/bulk', {
      method: 'POST',
      body: JSON.stringify({ records }),
    });
  }

  async updateAcademicRecord(id, data) {
    return this.request(`/academic-records/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteAcademicRecord(id) {
    return this.request(`/academic-records/${id}`, {
      method: 'DELETE',
    });
  }

  // Contacts (CRM)
  async getUnifiedContacts(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/contacts/unified${query ? `?${query}` : ''}`);
  }

  async getContacts(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/contacts${query ? `?${query}` : ''}`);
  }

  async getContact(id) {
    return this.request(`/contacts/${id}`);
  }

  async getContactFields() {
    return this.request('/contacts/fields');
  }

  async createContact(data) {
    return this.request('/contacts', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateContact(id, data) {
    return this.request(`/contacts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteContact(id) {
    return this.request(`/contacts/${id}`, {
      method: 'DELETE',
    });
  }

  async addContactNote(id, note) {
    return this.request(`/contacts/${id}/notes`, {
      method: 'POST',
      body: JSON.stringify(note),
    });
  }

  async addContactCommunication(id, communication) {
    return this.request(`/contacts/${id}/communications`, {
      method: 'POST',
      body: JSON.stringify(communication),
    });
  }

  async addContactDocument(id, document) {
    return this.request(`/contacts/${id}/documents`, {
      method: 'POST',
      body: JSON.stringify(document),
    });
  }
}

export const apiService = new ApiService();
export default apiService;
