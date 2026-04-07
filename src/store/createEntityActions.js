/**
 * createEntityActions — Factory for standard Zustand CRUD store actions
 *
 * Generates fetch/add/update/delete actions for a given entity, eliminating
 * the copy-paste boilerplate that was repeated 30+ times in apiStore.js.
 *
 * Each generated action preserves the exact same signatures and behavior
 * as the hand-written originals.
 *
 * Naming convention:
 *   fetchName  → fetch${fetchName}         (e.g. fetchStudents, fetchTIGs)
 *   crudName   → add/update/delete${crud}  (e.g. addStudent, updateStudent)
 */
import apiService from '../services/apiService';

/**
 * Capitalize first letter: 'students' → 'Students'
 * Preserves rest of string: 'pedagogicalTeam' → 'PedagogicalTeam'
 */
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Build initial state entries for all entities
 * @param {Array} entities - Entity definitions
 * @returns {object} - Flat state: { students: [], loading: {...}, errors: {...} }
 */
export function buildEntityState(entities) {
  const data = {};
  const loading = {};
  const errors = {};

  for (const entity of entities) {
    data[entity.dataKey] = [];
    loading[entity.dataKey] = false;
    errors[entity.dataKey] = null;
  }

  return { ...data, loading, errors };
}

/**
 * Build all CRUD actions for a list of entities
 * @param {Array} entities - Entity definitions
 * @param {Function} set - Zustand set
 * @param {Function} get - Zustand get
 * @returns {object} - Flat object of all actions
 */
export function buildEntityActions(entities, set, get) {
  const actions = {};

  for (const entity of entities) {
    const { dataKey, endpoint } = entity;
    const fetchName = entity.fetchName || capitalize(dataKey);
    const crud = entity.crudName || fetchName;

    // fetch${FetchName}  — e.g. fetchStudents, fetchTIGs
    actions[`fetch${fetchName}`] = async (params, _options) => {
      const data = get()[dataKey];
      const { loading } = get();
      if (!_options?.force) {
        if (loading[dataKey]) return data;
        if (!params && data.length > 0) return data;
      }
      get().setLoading(dataKey, true);
      get().setError(dataKey, null);
      try {
        const result = await apiService.get(endpoint, params || {});
        // Normalize paginated responses: { data: [...], pagination } → store the array
        const items = Array.isArray(result) ? result : (result?.data && Array.isArray(result.data) ? result.data : result);
        set({ [dataKey]: items });
        return result;
      } catch (error) {
        get().setError(dataKey, error.message);
        console.error(`Error fetching ${dataKey}:`, error);
        throw error;
      } finally {
        get().setLoading(dataKey, false);
      }
    };

    // add${CrudName}  — e.g. addStudent, addTIG
    actions[`add${crud}`] = async (itemData) => {
      try {
        const newItem = await apiService.post(endpoint, itemData);
        set((state) => ({ [dataKey]: [...state[dataKey], newItem] }));
        return newItem;
      } catch (error) {
        console.error(`Error adding ${dataKey}:`, error);
        throw error;
      }
    };

    // update${CrudName}  — e.g. updateStudent, updateTIG
    actions[`update${crud}`] = async (id, updates) => {
      try {
        const updated = await apiService.put(`${endpoint}/${id}`, updates);
        set((state) => ({
          [dataKey]: state[dataKey].map((item) =>
            (item._id === id || item.id === id) ? { ...item, ...updated } : item
          ),
        }));
        return updated;
      } catch (error) {
        console.error(`Error updating ${dataKey}:`, error);
        throw error;
      }
    };

    // delete${CrudName}  — e.g. deleteStudent, deleteTIG
    actions[`delete${crud}`] = async (id) => {
      try {
        await apiService.delete(`${endpoint}/${id}`);
        set((state) => ({
          [dataKey]: state[dataKey].filter((item) => item._id !== id && item.id !== id),
        }));
      } catch (error) {
        console.error(`Error deleting ${dataKey}:`, error);
        throw error;
      }
    };
  }

  return actions;
}

/**
 * Entity registry — maps store dataKey → API endpoint
 *
 * fetchName: overrides the default capitalize(dataKey) for fetch action names.
 *   Example: { fetchName: 'TIGs' } → fetchTIGs
 *
 * crudName: overrides the mutation action names (add/update/delete).
 *   Example: { crudName: 'Student' } → addStudent, updateStudent, deleteStudent
 *   If omitted, falls back to fetchName.
 */
export const ENTITIES = [
  { dataKey: 'students',              endpoint: '/students',              crudName: 'Student' },
  { dataKey: 'promotions',            endpoint: '/promotions',            crudName: 'Promotion' },
  { dataKey: 'modules',               endpoint: '/modules',               crudName: 'Module' },
  { dataKey: 'cursus',                endpoint: '/cursus',                fetchName: 'Cursus',              crudName: 'Cursus' },
  { dataKey: 'candidates',            endpoint: '/candidates',            crudName: 'Candidate' },
  { dataKey: 'attendance',            endpoint: '/attendance',            crudName: 'Attendance' },
  { dataKey: 'grades',                endpoint: '/grades',                crudName: 'Grade' },
  { dataKey: 'baremes',             endpoint: '/baremes',             fetchName: 'Baremes',             crudName: 'Bareme' },
  { dataKey: 'tesseractModules',    endpoint: '/tesseract-modules',   crudName: 'TesseractModule' },
  { dataKey: 'baremeResults',       endpoint: '/bareme-results',      crudName: 'BaremeResult' },
  { dataKey: 'payments',              endpoint: '/payments',              crudName: 'Payment' },
  { dataKey: 'installments',          endpoint: '/installments',          crudName: 'Installment' },
  { dataKey: 'events',                endpoint: '/events',                crudName: 'Event' },
  { dataKey: 'academicRecords',       endpoint: '/academic-records',      crudName: 'AcademicRecord' },
  { dataKey: 'tigs',                  endpoint: '/tigs',                  fetchName: 'TIGs',                crudName: 'TIG' },
  { dataKey: 'classCouncils',         endpoint: '/class-councils',        crudName: 'ClassCouncil' },
  { dataKey: 'disciplinaryCouncils',  endpoint: '/disciplinary-councils', crudName: 'DisciplinaryCouncil' },
  { dataKey: 'rooms',                 endpoint: '/rooms',                 crudName: 'Room' },
  { dataKey: 'inventory',             endpoint: '/inventory',             fetchName: 'Inventory',           crudName: 'InventoryItem' },
  { dataKey: 'buildings',             endpoint: '/buildings',             crudName: 'Building' },
  { dataKey: 'alumni',                endpoint: '/alumni',                crudName: 'Alumni' },
  { dataKey: 'jobOffers',             endpoint: '/job-offers',            crudName: 'JobOffer' },
  { dataKey: 'badges',                endpoint: '/badges',                crudName: 'Badge' },
  { dataKey: 'achievements',          endpoint: '/achievements',          crudName: 'Achievement' },
  { dataKey: 'teachers',              endpoint: '/teachers',              crudName: 'Teacher' },
  { dataKey: 'pedagogicalTeam',       endpoint: '/pedagogical-team',      fetchName: 'PedagogicalTeam',     crudName: 'PedagogicalTeamMember' },
  { dataKey: 'messageTemplates',      endpoint: '/message-templates',     crudName: 'MessageTemplate' },
  { dataKey: 'interviewSlots',        endpoint: '/interview-slots',       crudName: 'InterviewSlot' },
  { dataKey: 'quizzes',               endpoint: '/quizzes',               fetchName: 'Quizzes',             crudName: 'Quiz' },
  { dataKey: 'questions',             endpoint: '/questions',             crudName: 'Question' },
  { dataKey: 'enrollments',           endpoint: '/enrollments',           crudName: 'Enrollment' },
  { dataKey: 'pendingDocuments',      endpoint: '/documents/pending',     fetchName: 'PendingDocuments',    crudName: 'PendingDocument' },
  { dataKey: 'planningEvents',        endpoint: '/planning',              crudName: 'PlanningEvent' },
  { dataKey: 'planningTemplates',     endpoint: '/planning-templates',    crudName: 'PlanningTemplate' },
  { dataKey: 'retroProjects',         endpoint: '/retro-planning/projects', crudName: 'RetroProject' },
  { dataKey: 'retroTasks',            endpoint: '/retro-planning/tasks',  crudName: 'RetroTask' },
  { dataKey: 'contacts',              endpoint: '/contacts',              crudName: 'Contact' },
  { dataKey: 'campaigns',             endpoint: '/campaigns',             crudName: 'Campaign' },
  { dataKey: 'automations',           endpoint: '/automations',           crudName: 'Automation' },
  { dataKey: 'tasks',                 endpoint: '/tasks',                 crudName: 'Task' },
  { dataKey: 'personas',              endpoint: '/personas',              crudName: 'Persona' },
  { dataKey: 'meetingSlots',           endpoint: '/meeting-slots',         crudName: 'MeetingSlot' },
  { dataKey: 'partners',               endpoint: '/partners',              crudName: 'Partner' },
  { dataKey: 'forms',                 endpoint: '/forms',                 crudName: 'Form' },
  { dataKey: 'utmLinks',              endpoint: '/utm-links',             fetchName: 'UTMLinks',            crudName: 'UTMLink' },
  { dataKey: 'internships',           endpoint: '/internships',           crudName: 'Internship' },
  { dataKey: 'dropoutAlerts',         endpoint: '/dropout-alerts',        crudName: 'DropoutAlert' },

  // Social content (Metricool imports) — one entity per platform
  { dataKey: 'instagramPosts',        endpoint: '/social-content/instagram',  fetchName: 'InstagramPosts',  crudName: 'InstagramPost' },
  { dataKey: 'linkedinPosts',         endpoint: '/social-content/linkedin',   fetchName: 'LinkedinPosts',   crudName: 'LinkedinPost' },
  { dataKey: 'facebookPosts',         endpoint: '/social-content/facebook',   fetchName: 'FacebookPosts',   crudName: 'FacebookPost' },
  { dataKey: 'tiktokPosts',           endpoint: '/social-content/tiktok',     fetchName: 'TiktokPosts',     crudName: 'TiktokPost' },
  { dataKey: 'youtubePosts',          endpoint: '/social-content/youtube',    fetchName: 'YoutubePosts',    crudName: 'YoutubePost' },
  { dataKey: 'gbpReviews',            endpoint: '/social-content/gbp',        fetchName: 'GbpReviews',      crudName: 'GbpReview' },
];
