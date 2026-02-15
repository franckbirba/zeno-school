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
  StudentProfile,
  StudentsDataset,
  StudentForm,
  StudentPedagogicalPage,
  PedagogicalCommentForm,
  PedagogicalSanctionForm,
  PedagogicalTIGForm,
  PedagogicalTIGActivityForm,
  PedagogicalConvocationForm,
  PedagogicalAlertForm,
  PedagogicalTrackingForm,
  PromotionDetail,
  PromotionsDataset,
  PromotionForm,
  ModulesDataset,
  ModuleDetail,
  CursusDetail,
  CursusForm,
  ModuleForm,
  Grades,
  EpitechActivitiesGrading,
  Attendance,
  TeachersDataset,
  TeacherDetail,
  TeacherForm,
  PedagogicalTeamDataset,
  Planning,
  PlanningDetail,
  PlanningForm,
  RetroPlanning,
  TeamDashboard,
  TemplateEditor,
  ClassCouncilsDataset,
  DisciplinaryCouncilsDataset,
  TIGDataset,
  TIGTypeForm,
  ProjectsDataset,
  ProjectForm,
  PedagogicalTeamForm,
  PedagoProfile,
  PedagogicalAnalytics
} from './pedagogy';

// Admissions (pipeline, tests, interviews, enrollments, templates, candidates)
export {
  Admissions,
  QuizzesDataset,
  InterviewSlotsDataset,
  EnrollmentsDataset,
  TemplatesDataset,
  CandidateSignup,
  CandidatePortal,
  CandidateProfile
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
  EventsDataset,
  EventForm,
  RoomsDataset,
  RoomForm,
  BuildingsManagement,
  BuildingsDataset,
  BuildingForm,
  InventoryDataset,
  InventoryForm
} from './campus';

// Career
export {
  CareerDataset,
  AlumniDataset,
  AchievementsDataset,
  JobOfferForm,
  AlumniForm,
  AlumniDetail,
  AchievementForm,
  ExperienceForm
} from './career';

// Finance
export {
  Finance,
  FinanceDataset,
  FinancialDashboard,
  PaymentForm,
  PaymentDetail,
  StudentTuitionDetail,
  ImportPaymentsPage,
  InstallmentSchedule
} from './finance';

// Reports
export { Reports } from './reports';

// Settings
export { Settings, DataImport, FormsManager } from './settings';

// Portals (student, parent)
export { StudentPortal, ParentPortal } from './portals';
