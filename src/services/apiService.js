// Import centralized API URL configuration
import { getApiUrl } from '../config/api';

// Use centralized getApiUrl which already includes /api
const API_URL = getApiUrl();

class ApiService {
  constructor() {
    // baseURL already includes /api from getApiUrl()
    this.baseURL = API_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;

    // Get token from localStorage (Zustand persist stores it there)
    const authStorage = localStorage.getItem('auth-storage');
    const token = authStorage ? JSON.parse(authStorage).state?.token : null;

    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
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

  // Users
  async getUsers(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/users${query ? `?${query}` : ''}`);
  }

  async getUser(id) {
    return this.request(`/users/${id}`);
  }

  async createUser(data) {
    return this.request('/users', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateUser(id, data) {
    return this.request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteUser(id) {
    return this.request(`/users/${id}`, {
      method: 'DELETE',
    });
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
    try {
      return await this.request('/contacts/fields');
    } catch (error) {
      // Fallback to mock data if API is unavailable
      console.warn('API unavailable, using mock CRM fields');
      return {
        fields: [
          // Base
          { name: 'firstName', label: 'Prénom', type: 'string', category: 'base' },
          { name: 'lastName', label: 'Nom', type: 'string', category: 'base' },
          { name: 'preferredName', label: 'Prénom préféré', type: 'string', category: 'base' },
          { name: 'email', label: 'Email', type: 'email', category: 'base' },
          { name: 'phone', label: 'Téléphone', type: 'phone', category: 'base' },
          { name: 'alternatePhone', label: 'Téléphone alternatif', type: 'phone', category: 'base' },
          { name: 'whatsapp', label: 'WhatsApp', type: 'phone', category: 'base' },

          // Personal
          { name: 'birthDate', label: 'Date de naissance', type: 'date', category: 'personal' },
          { name: 'birthPlace', label: 'Lieu de naissance', type: 'string', category: 'personal' },
          { name: 'nationality', label: 'Nationalité', type: 'string', category: 'personal' },
          { name: 'gender', label: 'Genre', type: 'string', category: 'personal' },

          // Education - Baccalauréat
          { name: 'bac.type', label: 'Type de Bac', type: 'string', category: 'education' },
          { name: 'bac.series', label: 'Série du Bac', type: 'string', category: 'education' },
          { name: 'bac.specialty', label: 'Spécialité du Bac', type: 'string', category: 'education' },
          { name: 'bac.number', label: 'Numéro d\'inscription Bac', type: 'string', category: 'education' },
          { name: 'bac.year', label: 'Année d\'obtention du Bac', type: 'string', category: 'education' },
          { name: 'bac.nationality', label: 'Nationalité du Bac', type: 'string', category: 'education' },
          { name: 'bac.highSchool.name', label: 'Nom du lycée', type: 'string', category: 'education' },
          { name: 'bac.highSchool.city', label: 'Ville du lycée', type: 'string', category: 'education' },
          { name: 'bac.highSchool.country', label: 'Pays du lycée', type: 'string', category: 'education' },

          // Education - Higher Education
          { name: 'higherEducation.hasStudies', label: 'A suivi des études supérieures', type: 'boolean', category: 'education' },
          { name: 'higherEducation.program', label: 'Programme universitaire', type: 'string', category: 'education' },
          { name: 'higherEducation.diploma', label: 'Diplôme obtenu', type: 'string', category: 'education' },
          { name: 'higherEducation.university.name', label: 'Nom de l\'université', type: 'string', category: 'education' },
          { name: 'higherEducation.university.city', label: 'Ville de l\'université', type: 'string', category: 'education' },
          { name: 'higherEducation.university.country', label: 'Pays de l\'université', type: 'string', category: 'education' },

          // Health
          { name: 'allergies', label: 'Allergies', type: 'string', category: 'health' },
          { name: 'sportsPreference', label: 'Préférence sportive', type: 'string', category: 'health' },

          // Address
          { name: 'address.street', label: 'Rue', type: 'string', category: 'address' },
          { name: 'address.city', label: 'Ville', type: 'string', category: 'address' },
          { name: 'address.country', label: 'Pays', type: 'string', category: 'address' },
          { name: 'address.postalCode', label: 'Code postal', type: 'string', category: 'address' },

          // Legal Guardian
          { name: 'legalGuardian.name', label: 'Nom complet du référent pédagogique', type: 'string', category: 'guardian' },
          { name: 'legalGuardian.firstName', label: 'Prénom du représentant légal', type: 'string', category: 'guardian' },
          { name: 'legalGuardian.lastName', label: 'Nom du représentant légal', type: 'string', category: 'guardian' },
          { name: 'legalGuardian.relation', label: 'Relation', type: 'string', category: 'guardian' },
          { name: 'legalGuardian.job', label: 'Emploi/Fonction', type: 'string', category: 'guardian' },
          { name: 'legalGuardian.email', label: 'Email du représentant légal', type: 'email', category: 'guardian' },
          { name: 'legalGuardian.phone', label: 'Téléphone du représentant légal', type: 'phone', category: 'guardian' },

          // Financial Guardian
          { name: 'financialGuardian.name', label: 'Nom complet du référent financier', type: 'string', category: 'financial' },
          { name: 'financialGuardian.firstName', label: 'Prénom du représentant financier', type: 'string', category: 'financial' },
          { name: 'financialGuardian.lastName', label: 'Nom du représentant financier', type: 'string', category: 'financial' },
          { name: 'financialGuardian.relation', label: 'Relation', type: 'string', category: 'financial' },
          { name: 'financialGuardian.job', label: 'Emploi/Fonction', type: 'string', category: 'financial' },
          { name: 'financialGuardian.email', label: 'Email du représentant financier', type: 'email', category: 'financial' },
          { name: 'financialGuardian.phone', label: 'Téléphone du représentant financier', type: 'phone', category: 'financial' },

          // Fillout Metadata
          { name: 'fillout.submissionId', label: 'Fillout Submission ID', type: 'string', category: 'fillout' },
          { name: 'fillout.status', label: 'Fillout statut', type: 'string', category: 'fillout' },
          { name: 'fillout.airtableRecordId', label: 'Airtable Record ID', type: 'string', category: 'fillout' },
        ],
        categories: {
          base: 'Informations de base',
          personal: 'Informations personnelles',
          education: 'Éducation et formation',
          health: 'Santé et préférences',
          address: 'Adresse',
          guardian: 'Représentant légal / pédagogique',
          financial: 'Représentant financier',
          fillout: 'Métadonnées Fillout',
        }
      };
    }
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
