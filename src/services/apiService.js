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
    const authState = authStorage ? JSON.parse(authStorage).state : null;
    const token = authState?.token;

    // If dev role switcher is active, send overridden role as header so server can honor it
    const devRole = authState?.user?.__devMode ? authState.user.role : null;

    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...(devRole && { 'X-Dev-Role': devRole }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        // Auto-logout on invalid/expired token (prevents console spam on stale sessions)
        if ((response.status === 401 || response.status === 403) && data.error &&
            (data.error.includes('Token') || data.error.includes('token'))) {
          this._handleAuthFailure();
        }
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      return data;
    } catch (error) {
      // Suppress noisy errors: duplicates and 403s on portal endpoints (expected with role switcher)
      const isDuplicate = error.message && (error.message.includes('E11000') || error.message.includes('duplicate'));
      const isPortal403 = error.message && error.message.includes('non autorisé') && endpoint.includes('-portal/');
      if (!isDuplicate && !isPortal403) {
        console.error(`API Error [${endpoint}]:`, error);
      }
      throw error;
    }
  }

  _handleAuthFailure() {
    // Prevent multiple redirects
    if (this._isLoggingOut) return;
    this._isLoggingOut = true;

    // Clear persisted auth state (Zustand persist key)
    localStorage.removeItem('auth-storage');

    // Redirect to login — use setTimeout to let current call stack finish
    setTimeout(() => {
      this._isLoggingOut = false;
      window.location.href = '/app/login';
    }, 100);
  }

  // Generic HTTP methods
  async get(endpoint, params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`${endpoint}${query ? `?${query}` : ''}`);
  }

  async post(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async put(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async patch(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async delete(endpoint) {
    return this.request(endpoint, {
      method: 'DELETE',
    });
  }

  // Roles
  async getRoles() {
    return this.request('/roles');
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

  // Cursus competencies
  async updateCursusCompetencies(cursusId, competencies) {
    return this.request(`/cursus/${cursusId}/competencies`, {
      method: 'PUT',
      body: JSON.stringify({ competencies }),
    });
  }

  // Competency grade computation
  async computeCompetencyGrades(studentId, moduleId) {
    return this.request('/grades/compute-competencies', {
      method: 'POST',
      body: JSON.stringify({ studentId, moduleId }),
    });
  }

  async computeCompetencyGradesBatch(moduleId, promotionId) {
    return this.request('/grades/compute-competencies/batch', {
      method: 'POST',
      body: JSON.stringify({ moduleId, promotionId }),
    });
  }

  async getStudentCompetencySummary(studentId) {
    return this.request(`/grades/student/${studentId}/competency-summary`);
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

  async batchSyncCandidates(creates, updates) {
    return this.request('/candidates/batch-sync', {
      method: 'POST',
      body: JSON.stringify({ creates, updates }),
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

  // Buildings
  async getBuildings(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/buildings${query ? `?${query}` : ''}`);
  }

  async getBuilding(id) {
    return this.request(`/buildings/${id}`);
  }

  async createBuilding(data) {
    return this.request('/buildings', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateBuilding(id, data) {
    return this.request(`/buildings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteBuilding(id) {
    return this.request(`/buildings/${id}`, {
      method: 'DELETE',
    });
  }

  // Rooms
  async getRooms(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/rooms${query ? `?${query}` : ''}`);
  }

  async getRoom(id) {
    return this.request(`/rooms/${id}`);
  }

  async createRoom(data) {
    return this.request('/rooms', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateRoom(id, data) {
    return this.request(`/rooms/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteRoom(id) {
    return this.request(`/rooms/${id}`, {
      method: 'DELETE',
    });
  }

  async checkRoomAvailability(params) {
    // Support both object and individual parameters
    const data = typeof params === 'object'
      ? params
      : { roomId: params, date: arguments[1], startTime: arguments[2], endTime: arguments[3] };
    return this.request('/rooms/availability/check', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async searchAvailableRooms(params) {
    return this.request('/rooms/availability/search', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async getRoomAvailableSlots(roomId, date, duration) {
    return this.request('/rooms/availability/slots', {
      method: 'POST',
      body: JSON.stringify({ roomId, date, duration }),
    });
  }

  async suggestRoomAlternatives(params) {
    return this.request('/rooms/availability/suggest', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  // Room Bookings
  async getRoomBookings(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/rooms/bookings${query ? `?${query}` : ''}`);
  }

  async createRoomBooking(data) {
    return this.request('/rooms/bookings', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateRoomBooking(id, data) {
    return this.request(`/rooms/bookings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async cancelRoomBooking(id, reason) {
    return this.request(`/rooms/bookings/${id}`, {
      method: 'DELETE',
      body: JSON.stringify({ reason }),
    });
  }

  // Inventory
  async getInventory(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/inventory${query ? `?${query}` : ''}`);
  }

  async getInventoryStats() {
    return this.request('/inventory/stats');
  }

  async getInventoryItem(id) {
    return this.request(`/inventory/${id}`);
  }

  async getInventoryByRoom(roomId) {
    return this.request(`/inventory/by-room/${roomId}`);
  }

  async getInventoryCategories() {
    return this.request('/inventory/categories');
  }

  async getAvailableEquipmentForRoom(roomId = null) {
    const params = roomId ? `?roomId=${roomId}` : '';
    return this.request(`/inventory/available-for-room${params}`);
  }

  async createInventoryItem(data) {
    return this.request('/inventory', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateInventoryItem(id, data) {
    return this.request(`/inventory/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async updateInventoryStatus(id, data) {
    return this.request(`/inventory/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteInventoryItem(id) {
    return this.request(`/inventory/${id}`, {
      method: 'DELETE',
    });
  }

  async recordMaintenance(id, data) {
    return this.request(`/inventory/${id}/maintenance`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async assignEquipmentToRoom(id, data) {
    return this.request(`/inventory/${id}/assign-room`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async unassignEquipmentFromRoom(id, data) {
    return this.request(`/inventory/${id}/unassign-room`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async bulkAssignEquipment(data) {
    return this.request('/inventory/bulk-assign', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Settings
  async getSettings() {
    return this.request('/settings');
  }

  async updateSettings(data) {
    return this.request('/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Pedagogical Records
  async getPedagogicalRecord(studentId) {
    return this.request(`/pedagogical-records/${studentId}`);
  }

  async getStudentGrades(studentId) {
    return this.request(`/grades/student/${studentId}`);
  }

  async getStudentBinomes(studentId) {
    return this.request(`/binomes/student/${studentId}`);
  }

  async addPedagogicalComment(studentId, commentData) {
    return this.request(`/pedagogical-records/${studentId}/comments`, {
      method: 'POST',
      body: JSON.stringify(commentData),
    });
  }

  async addPedagogicalSanction(studentId, sanctionData) {
    return this.request(`/pedagogical-records/${studentId}/sanctions`, {
      method: 'POST',
      body: JSON.stringify(sanctionData),
    });
  }

  async addPedagogicalConvocation(studentId, convocationData) {
    return this.request(`/pedagogical-records/${studentId}/convocations`, {
      method: 'POST',
      body: JSON.stringify(convocationData),
    });
  }

  async updatePedagogicalConvocation(studentId, convocationId, data) {
    return this.request(`/pedagogical-records/${studentId}/convocations/${convocationId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async addPedagogicalAlert(studentId, alertData) {
    return this.request(`/pedagogical-records/${studentId}/alerts`, {
      method: 'POST',
      body: JSON.stringify(alertData),
    });
  }

  async updatePedagogicalAlert(studentId, alertId, data) {
    return this.request(`/pedagogical-records/${studentId}/alerts/${alertId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async addPedagogicalTracking(studentId, trackingData) {
    return this.request(`/pedagogical-records/${studentId}/tracking`, {
      method: 'POST',
      body: JSON.stringify(trackingData),
    });
  }

  // TIG (Travaux d'Intérêt Général)
  async getPendingTIGs() {
    return this.request('/pedagogical-records/tig/pending');
  }

  async createTIG(studentId, tigData) {
    return this.request(`/pedagogical-records/${studentId}/tig`, {
      method: 'POST',
      body: JSON.stringify(tigData),
    });
  }

  async updateTIG(studentId, tigId, data) {
    return this.request(`/pedagogical-records/${studentId}/tig/${tigId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async addTIGActivity(studentId, tigId, activityData) {
    return this.request(`/pedagogical-records/${studentId}/tig/${tigId}/activity`, {
      method: 'POST',
      body: JSON.stringify(activityData),
    });
  }

  async completeTIG(studentId, tigId) {
    return this.request(`/pedagogical-records/${studentId}/tig/${tigId}/complete`, {
      method: 'PUT',
    });
  }

  // Class Councils
  async getClassCouncils(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/class-councils${query ? `?${query}` : ''}`);
  }

  async getClassCouncil(id) {
    return this.request(`/class-councils/${id}`);
  }

  async createClassCouncil(data) {
    return this.request('/class-councils', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateClassCouncil(id, data) {
    return this.request(`/class-councils/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async startClassCouncil(id) {
    return this.request(`/class-councils/${id}/start`, {
      method: 'PUT',
    });
  }

  async recordClassCouncilDecision(councilId, studentId, decisionData) {
    return this.request(`/class-councils/${councilId}/case/${studentId}`, {
      method: 'PUT',
      body: JSON.stringify(decisionData),
    });
  }

  async completeClassCouncil(id, minutesData) {
    return this.request(`/class-councils/${id}/complete`, {
      method: 'PUT',
      body: JSON.stringify(minutesData),
    });
  }

  async deleteClassCouncil(id) {
    return this.request(`/class-councils/${id}`, {
      method: 'DELETE',
    });
  }

  // Disciplinary Councils
  async getDisciplinaryCouncils(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/disciplinary-councils${query ? `?${query}` : ''}`);
  }

  async getDisciplinaryCouncil(id) {
    return this.request(`/disciplinary-councils/${id}`);
  }

  async createDisciplinaryCouncil(data) {
    return this.request('/disciplinary-councils', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateDisciplinaryCouncil(id, data) {
    return this.request(`/disciplinary-councils/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async scheduleDisciplinaryCouncil(id, scheduleData) {
    return this.request(`/disciplinary-councils/${id}/schedule`, {
      method: 'PUT',
      body: JSON.stringify(scheduleData),
    });
  }

  async startDisciplinaryCouncil(id) {
    return this.request(`/disciplinary-councils/${id}/start`, {
      method: 'PUT',
    });
  }

  async sendDisciplinaryConvocations(id, convocationsData) {
    return this.request(`/disciplinary-councils/${id}/convocations`, {
      method: 'POST',
      body: JSON.stringify(convocationsData),
    });
  }

  async recordDisciplinaryDeliberation(id, deliberationData) {
    return this.request(`/disciplinary-councils/${id}/deliberation`, {
      method: 'PUT',
      body: JSON.stringify(deliberationData),
    });
  }

  async recordDisciplinaryDecision(id, decisionData) {
    return this.request(`/disciplinary-councils/${id}/decision`, {
      method: 'PUT',
      body: JSON.stringify(decisionData),
    });
  }

  async signDisciplinaryMinutes(id, minutesData) {
    return this.request(`/disciplinary-councils/${id}/minutes`, {
      method: 'PUT',
      body: JSON.stringify(minutesData),
    });
  }

  async recordDisciplinaryAppeal(id, appealData) {
    return this.request(`/disciplinary-councils/${id}/appeal`, {
      method: 'POST',
      body: JSON.stringify(appealData),
    });
  }

  async deleteDisciplinaryCouncil(id) {
    return this.request(`/disciplinary-councils/${id}`, {
      method: 'DELETE',
    });
  }

  // Planning
  async getPlanningEvents(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/planning${query ? `?${query}` : ''}`);
  }

  async getPlanningWeek(date, params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/planning/week/${date}${query ? `?${query}` : ''}`);
  }

  async getPlanningDay(date, params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/planning/day/${date}${query ? `?${query}` : ''}`);
  }

  async getPlanningEvent(id) {
    return this.request(`/planning/${id}`);
  }

  async createPlanningEvent(data) {
    return this.request('/planning', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updatePlanningEvent(id, data) {
    return this.request(`/planning/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deletePlanningEvent(id) {
    return this.request(`/planning/${id}`, {
      method: 'DELETE',
    });
  }

  async duplicatePlanningEvent(id, newDate) {
    return this.request(`/planning/${id}/duplicate`, {
      method: 'POST',
      body: JSON.stringify({ newDate }),
    });
  }

  async updatePlanningEventStatus(id, status) {
    return this.request(`/planning/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  async addDefenseSlots(eventId, slots) {
    return this.request(`/planning/${eventId}/defense-slots`, {
      method: 'POST',
      body: JSON.stringify({ slots }),
    });
  }

  async updateDefenseSlot(eventId, slotIndex, slotData) {
    return this.request(`/planning/${eventId}/defense-slots/${slotIndex}`, {
      method: 'PUT',
      body: JSON.stringify(slotData),
    });
  }

  async createBulkPlanningEvents(events) {
    return this.request('/planning/bulk', {
      method: 'POST',
      body: JSON.stringify({ events }),
    });
  }

  async shiftPlanningEvents(promotionId, days) {
    return this.request('/planning/shift', {
      method: 'PUT',
      body: JSON.stringify({ promotionId, days }),
    });
  }

  async getPlanningStats(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/planning/stats/overview${query ? `?${query}` : ''}`);
  }

  // Planning Templates
  async getPlanningTemplates(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/planning-templates${query ? `?${query}` : ''}`);
  }

  async getPlanningTemplate(id) {
    return this.request(`/planning-templates/${id}`);
  }

  async createPlanningTemplate(data) {
    return this.request('/planning-templates', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updatePlanningTemplate(id, data) {
    return this.request(`/planning-templates/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deletePlanningTemplate(id) {
    return this.request(`/planning-templates/${id}`, {
      method: 'DELETE',
    });
  }

  async duplicatePlanningTemplate(id) {
    return this.request(`/planning-templates/${id}/duplicate`, {
      method: 'POST',
    });
  }

  // Retro Planning - Projects
  async getRetroProjects(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/retro-planning/projects${query ? `?${query}` : ''}`);
  }

  async getRetroProject(id) {
    return this.request(`/retro-planning/projects/${id}`);
  }

  async createRetroProject(data) {
    return this.request('/retro-planning/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async createRetroProjectFromTemplate(template, projectData) {
    return this.request('/retro-planning/projects/from-template', {
      method: 'POST',
      body: JSON.stringify({ template, projectData }),
    });
  }

  async updateRetroProject(id, data) {
    return this.request(`/retro-planning/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteRetroProject(id) {
    return this.request(`/retro-planning/projects/${id}`, {
      method: 'DELETE',
    });
  }

  // Retro Planning - Tasks
  async getRetroTasks(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/retro-planning/tasks${query ? `?${query}` : ''}`);
  }

  async createRetroTask(data) {
    return this.request('/retro-planning/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async bulkCreateRetroTasks(tasks) {
    return this.request('/retro-planning/tasks/bulk', {
      method: 'POST',
      body: JSON.stringify({ tasks }),
    });
  }

  async updateRetroTask(id, data) {
    return this.request(`/retro-planning/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteRetroTask(id) {
    return this.request(`/retro-planning/tasks/${id}`, {
      method: 'DELETE',
    });
  }

  // Alumni
  async getAlumni(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/alumni${query ? `?${query}` : ''}`);
  }

  async getAlumniById(id) {
    return this.request(`/alumni/${id}`);
  }

  async createAlumni(data) {
    return this.request('/alumni', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateAlumni(id, data) {
    return this.request(`/alumni/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteAlumni(id) {
    return this.request(`/alumni/${id}`, {
      method: 'DELETE',
    });
  }

  async syncAlumniFromStudents() {
    return this.request('/alumni/sync-from-students', {
      method: 'POST',
    });
  }

  // Alumni Experiences
  async getAlumniExperiences(alumniId) {
    return this.request(`/alumni/${alumniId}/experiences`);
  }

  async createAlumniExperience(alumniId, data) {
    return this.request(`/alumni/${alumniId}/experiences`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateAlumniExperience(alumniId, experienceId, data) {
    return this.request(`/alumni/${alumniId}/experiences/${experienceId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteAlumniExperience(alumniId, experienceId) {
    return this.request(`/alumni/${alumniId}/experiences/${experienceId}`, {
      method: 'DELETE',
    });
  }

  // Job Offers
  async getJobOffers(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/job-offers${query ? `?${query}` : ''}`);
  }

  async getJobOffer(id) {
    return this.request(`/job-offers/${id}`);
  }

  async createJobOffer(data) {
    return this.request('/job-offers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateJobOffer(id, data) {
    return this.request(`/job-offers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteJobOffer(id) {
    return this.request(`/job-offers/${id}`, {
      method: 'DELETE',
    });
  }

  // Badges
  async getBadges(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/badges${query ? `?${query}` : ''}`);
  }

  async getBadge(id) {
    return this.request(`/badges/${id}`);
  }

  async createBadge(data) {
    return this.request('/badges', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateBadge(id, data) {
    return this.request(`/badges/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteBadge(id) {
    return this.request(`/badges/${id}`, {
      method: 'DELETE',
    });
  }

  // Achievements
  async getAchievements(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/achievements${query ? `?${query}` : ''}`);
  }

  async getAchievement(id) {
    return this.request(`/achievements/${id}`);
  }

  async createAchievement(data) {
    return this.request('/achievements', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateAchievement(id, data) {
    return this.request(`/achievements/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteAchievement(id) {
    return this.request(`/achievements/${id}`, {
      method: 'DELETE',
    });
  }

  async getLeaderboard(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/achievements/stats/leaderboard${query ? `?${query}` : ''}`);
  }

  async getAchievementStats() {
    return this.request('/achievements/stats/overview');
  }

  // ========== TEACHERS ==========

  async getTeachers(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/teachers${query ? `?${query}` : ''}`);
  }

  async getTeacher(id) {
    return this.request(`/teachers/${id}`);
  }

  async createTeacher(data) {
    return this.request('/teachers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTeacher(id, data) {
    return this.request(`/teachers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteTeacher(id) {
    return this.request(`/teachers/${id}`, {
      method: 'DELETE',
    });
  }

  async addTeacherIntervention(teacherId, data) {
    return this.request(`/teachers/${teacherId}/interventions`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTeacherIntervention(teacherId, interventionId, data) {
    return this.request(`/teachers/${teacherId}/interventions/${interventionId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteTeacherIntervention(teacherId, interventionId) {
    return this.request(`/teachers/${teacherId}/interventions/${interventionId}`, {
      method: 'DELETE',
    });
  }

  async addTeacherEvaluation(teacherId, data) {
    return this.request(`/teachers/${teacherId}/evaluations`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteTeacherEvaluation(teacherId, evaluationId) {
    return this.request(`/teachers/${teacherId}/evaluations/${evaluationId}`, {
      method: 'DELETE',
    });
  }

  async addTeacherDocument(teacherId, data) {
    return this.request(`/teachers/${teacherId}/documents`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async deleteTeacherDocument(teacherId, documentId) {
    return this.request(`/teachers/${teacherId}/documents/${documentId}`, {
      method: 'DELETE',
    });
  }

  // ========== PEDAGOGICAL TEAM ==========

  async getPedagogicalTeam(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/pedagogical-team${query ? `?${query}` : ''}`);
  }

  async getPedagogicalTeamMember(id) {
    return this.request(`/pedagogical-team/${id}`);
  }

  async createPedagogicalTeamMember(data) {
    return this.request('/pedagogical-team', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updatePedagogicalTeamMember(id, data) {
    return this.request(`/pedagogical-team/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deletePedagogicalTeamMember(id) {
    return this.request(`/pedagogical-team/${id}`, {
      method: 'DELETE',
    });
  }

  async getPedagogicalTeamByRole(role) {
    return this.request(`/pedagogical-team/by-role/${role}`);
  }

  async getPedagogicalTeamByModule(moduleId) {
    return this.request(`/pedagogical-team/by-module/${moduleId}`);
  }

  // ========== REFERENCE DATA (Generic lookup data for all select fields) ==========

  // Search reference data by type (company, jobTitle, sector, city, country, currency, eventType, ...)
  async searchReferenceData(type, query, limit = 10) {
    const params = new URLSearchParams({ type, q: query, limit }).toString();
    return this.request(`/reference-data/search?${params}`);
  }

  // Get all entries of a specific type
  async getReferenceDataByType(type, limit = 100, sort = 'usageCount') {
    const params = new URLSearchParams({ limit, sort }).toString();
    return this.request(`/reference-data/type/${type}?${params}`);
  }

  // Create or get existing reference data entry (auto-increments usage count)
  async createReferenceData(type, value, metadata = {}) {
    return this.request('/reference-data', {
      method: 'POST',
      body: JSON.stringify({ type, value, metadata }),
    });
  }

  // Batch create reference data entries
  async batchCreateReferenceData(entries) {
    return this.request('/reference-data/batch', {
      method: 'POST',
      body: JSON.stringify({ entries }),
    });
  }

  // Seed initial reference data
  async seedReferenceData() {
    return this.request('/reference-data/seed', {
      method: 'POST',
    });
  }

  // Get reference data stats
  async getReferenceDataStats() {
    return this.request('/reference-data/stats');
  }

  // ========== INSTALLMENTS (Echeancier) ==========

  // Get all installments with optional filters
  async getInstallments(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/installments${query ? `?${query}` : ''}`);
  }

  // Get installments for a specific student
  async getStudentInstallments(studentId, academicYear = null) {
    const params = academicYear ? `?academicYear=${academicYear}` : '';
    return this.request(`/installments/student/${studentId}${params}`);
  }

  // Get overdue installments
  async getOverdueInstallments(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/installments/overdue${query ? `?${query}` : ''}`);
  }

  // Get installments summary statistics
  async getInstallmentsSummary(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/installments/summary${query ? `?${query}` : ''}`);
  }

  // Create a single installment
  async createInstallment(data) {
    return this.request('/installments', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Bulk create installments (for CSV import)
  async bulkCreateInstallments(installments, importBatchId = null) {
    return this.request('/installments/bulk', {
      method: 'POST',
      body: JSON.stringify({ installments, importBatchId }),
    });
  }

  // Update an installment
  async updateInstallment(id, data) {
    return this.request(`/installments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  // Reschedule an installment (change due date)
  async rescheduleInstallment(id, newDueDate, notes = '') {
    return this.request(`/installments/${id}/reschedule`, {
      method: 'POST',
      body: JSON.stringify({ newDueDate, notes }),
    });
  }

  // Mark installment as paid
  async markInstallmentPaid(id, data = {}) {
    return this.request(`/installments/${id}/mark-paid`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Cancel an installment
  async cancelInstallment(id, notes = '') {
    return this.request(`/installments/${id}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ notes }),
    });
  }

  // Delete an installment
  async deleteInstallment(id) {
    return this.request(`/installments/${id}`, {
      method: 'DELETE',
    });
  }

  // Reconcile installments with balance
  async reconcileInstallments(studentId, balance, createPayments = true) {
    return this.request('/installments/reconcile', {
      method: 'POST',
      body: JSON.stringify({ studentId, balance, createPayments }),
    });
  }

  // Message Templates
  async getMessageTemplates(params = {}) {
    return this.get('/message-templates', params);
  }

  async getMessageTemplate(id) {
    return this.get(`/message-templates/${id}`);
  }

  async createMessageTemplate(data) {
    return this.request('/message-templates', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateMessageTemplate(id, data) {
    return this.request(`/message-templates/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteMessageTemplate(id) {
    return this.request(`/message-templates/${id}`, {
      method: 'DELETE',
    });
  }

  async duplicateMessageTemplate(id) {
    return this.request(`/message-templates/${id}/duplicate`, {
      method: 'POST',
    });
  }

  // ========== DOCUMENT VALIDATION ==========

  async getPendingDocuments() {
    return this.get('/documents/pending');
  }

  async validateDocument(entityType, entityId, docId, data) {
    return this.request(`/documents/${entityType}/${entityId}/${docId}/validate`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async getDocumentViewUrl(entityType, entityId, docId) {
    return this.get(`/documents/${entityType}/${entityId}/${docId}/view`);
  }
}

export const apiService = new ApiService();
export default apiService;
