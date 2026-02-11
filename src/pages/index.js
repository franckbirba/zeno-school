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
  StudentsDataset,
  StudentForm,
  StudentPedagogicalPage,
  PedagogicalRecord,
  PedagogicalCommentForm,
  PedagogicalSanctionForm,
  PedagogicalTIGForm,
  PedagogicalTIGActivityForm,
  PedagogicalConvocationForm,
  PedagogicalAlertForm,
  PedagogicalTrackingForm,
  Promotions,
  PromotionDetail,
  PromotionsDataset,
  PromotionForm,
  Modules,
  ModulesDataset,
  ModuleDetail,
  CursusDetail,
  CursusForm,
  ModuleForm,
  Grades,
  EpitechActivitiesGrading,
  Attendance,
  Teachers,
  TeachersDataset,
  PedagogicalTeam,
  PedagogicalTeamDataset,
  Planning,
  RetroPlanning,
  TeamDashboard,
  TemplateEditor,
  ClassCouncils,
  ClassCouncilsDataset,
  DisciplinaryCouncils,
  DisciplinaryCouncilsDataset,
  TIGManagement,
  TIGDataset,
  TIGTypeForm,
  Projects,
  ProjectsDataset,
  ProjectForm,
  PedagogicalTeamForm,
  PedagoProfile,
  PedagogicalAnalytics
} from './pedagogy';

// Admissions (pipeline, tests, interviews, enrollments, templates, candidates)
export {
  Admissions,
  QuizManagement,
  QuizzesDataset,
  InterviewSlots,
  InterviewSlotsDataset,
  Enrollments,
  EnrollmentsDataset,
  Templates,
  TemplatesDataset,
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
  EventsDataset,
  EventForm,
  Rooms,
  RoomsDataset,
  RoomForm,
  BuildingsManagement,
  BuildingsDataset,
  BuildingForm,
  Inventory,
  InventoryDataset,
  InventoryForm
} from './campus';

// Career
export {
  Career,
  Alumni,
  Achievements,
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
