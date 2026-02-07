// ============================================
// Zeno School App - Page Exports
// Organized by module for clean architecture
// ============================================

// Auth
export { Login, AuthCallback } from './auth';

// Dashboard
export { Dashboard } from './dashboard';

// Pedagogy (students, promotions, modules, grades, attendance, teachers, planning, councils, projects, analytics)
export {
  Students,
  StudentProfile,
  PedagogicalRecord,
  Promotions,
  Modules,
  Grades,
  EpitechActivitiesGrading,
  Attendance,
  Teachers,
  PedagogicalTeam,
  Planning,
  RetroPlanning,
  TeamDashboard,
  TemplateEditor,
  ClassCouncils,
  DisciplinaryCouncils,
  TIGManagement,
  Projects,
  PedagogicalAnalytics
} from './pedagogy';

// Admissions (pipeline, tests, interviews, enrollments, templates, candidates)
export {
  Admissions,
  QuizManagement,
  InterviewSlots,
  Enrollments,
  Templates,
  CandidateSignup,
  CandidatePortal
} from './admissions';

// CRM (contacts, documents, templates)
export {
  CRM,
  Documents,
  FileExplorer,
  DocumentValidation,
  TemplateBuilder
} from './crm';

// Campus (events, rooms, buildings, inventory)
export {
  Events,
  Rooms,
  BuildingsManagement,
  Inventory
} from './campus';

// Career
export { Career, Alumni, Achievements } from './career';

// Finance
export { Finance } from './finance';

// Reports
export { Reports } from './reports';

// Settings
export { Settings, DataImport, FormsManager } from './settings';

// Portals (student, parent)
export { StudentPortal, ParentPortal } from './portals';
