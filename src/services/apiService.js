const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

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
      console.error(`API Error [${endpoint}]:`, error);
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

  // Payments
  async getPayments(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/payments${query ? `?${query}` : ''}`);
  }

  // Grades
  async getGrades(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/grades${query ? `?${query}` : ''}`);
  }

  // Attendance
  async getAttendance(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/attendance${query ? `?${query}` : ''}`);
  }
}

export const apiService = new ApiService();
export default apiService;
