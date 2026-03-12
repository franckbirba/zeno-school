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
  StudentGradesPage,
  GradeEntryPage,
  CompetencyGradeEntryPage,
  EpitechActivitiesGrading,
  Attendance,
  TeachersDataset,
  TeacherDetail,
  TeacherForm,
  PedagogicalTeamDataset,
  PlanningDetail,
  PlanningForm,
  PlanningTemplateEditor,
  PlanningTemplateForm,
  PlanningTemplatesDataset,
  TaskForm,
  ClassCouncilsDataset,
  DisciplinaryCouncilsDataset,
  TIGDataset,
  TIGTypesConfig,
  TIGTypeForm,
  TIGAssignForm,
  ClassCouncilForm,
  IncidentForm,
  InterventionForm,
  EvaluationForm,
  ProjectsDataset,
  ProjectForm,
  PedagogicalTeamForm,
  PedagoProfile,
  PedagogicalAnalytics
} from './pedagogy';

// Project Management (standalone module — for all staff)
export {
  Planning,
  RetroPlanning,
  RetroProjectDetail,
  NewRetroProject,
  RetroImportPage,
  TeamDashboard,
  TemplateEditor,
} from './project-management';

// Admissions (pipeline, tests, interviews, enrollments, candidates)
export {
  Admissions,
  AddCandidateModal,
  AnalyticsDashboardModal,
  ProcessTemplatesListModal,
  QuizzesDataset,
  QuizForm,
  QuestionForm,
  InterviewSlotsDataset,
  InterviewSlotForm,
  InterviewSlotDetail,
  EnrollmentsDataset,
  EnrollmentDetail,
  CampaignForm,
  CampaignDetail,
  CampaignsDataset,
  CandidateSignup,
  CandidateProfile,
} from './admissions';

// Chat (Unified for all teams)
export { default as Messages } from './shared/Messages';

// CRM (contacts, documents, templates)
export {
  CRM,
  ContactDetail,
  ContactForm,
  Documents,
  DocumentsDataset,
  FileExplorer,
  FileDetail,
  FileUploadForm,
  FolderForm,
  DocumentValidation,
  DocumentValidationDetail,
  TemplateBuilder,
  TemplateConfigForm,
  TemplatesDataset,
  TemplateForm
} from './crm';

// Campus (events, rooms, buildings, inventory)
export {
  EventsDataset,
  EventForm,
  RoomsDataset,
  RoomForm,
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
  InstallmentSchedule,
  InstallmentForm
} from './finance';

// Reports
export { Reports } from './reports';

// Settings
export { Settings, FormsManager, FormManagerForm, UserForm } from './settings';

// Import (generic CSV import page)
export { default as ImportPage } from './import/ImportPage';

// Portals (student, parent, candidate)
export { StudentPortal, ParentPortal, CandidatePortal } from './portals';
