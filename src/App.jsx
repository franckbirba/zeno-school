import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useAppStore } from './store/appStore';
import { useApiStore } from './store/apiStore';
import { initializeIntegrationsStore } from './store/integrationsStore';
import { Sidebar, Header } from './components/Layout';
import { configureIntegrations } from './services/integrations';
import { ChatProvider } from './contexts/ChatContext';
import './utils/migrateLocalStorage';

// DEV ONLY - Role Switcher
import { RoleSwitcher } from './components/dev';
import {
  Login,
  AuthCallback,
  Dashboard,
  StudentsDataset,
  StudentForm,
  Attendance,
  Grades,
  StudentGradesPage,
  GradeEntryPage,
  CompetencyGradeEntryPage,
  EpitechActivitiesGrading,
  Finance,
  FinancialDashboard,
  PaymentForm,
  PaymentDetail,
  StudentTuitionDetail,
  ImportPaymentsPage,
  InstallmentSchedule,
  InstallmentForm,
  StudentPortal,
  ParentPortal,
  MeetingRequestForm,
  Admissions,
  AddCandidateModal,
  AnalyticsDashboardModal,
  EnrollmentsDataset,
  EnrollmentDetail,
  InterviewSlotsDataset,
  InterviewSlotForm,
  CampaignForm,
  CandidateSignup,
  CandidatePortal,
  CandidateProfile,
  AdmissionsChat,
  Settings,
  Reports,
  CareerDataset,
  ModulesDataset,
  AlumniDataset,
  Planning,
  PlanningDetail,
  PlanningForm,
  RetroPlanning,
  TaskForm,
  TeamDashboard,
  PlanningTemplateEditor,
  PlanningTemplateForm,
  TemplateEditor,
  TemplatesDataset,
  TemplateForm,
  QuizForm,
  QuestionForm,
  CRM,
  ContactDetail,
  ContactForm,
  DocumentsDataset,
  TemplateBuilder,
  ProjectsDataset,
  ProjectForm,
  PedagogicalTeamDataset,
  PedagogicalTeamForm,
  PedagoProfile,
  TeachersDataset,
  TeacherDetail,
  TeacherForm,
  AchievementsDataset,
  JobOfferForm,
  AlumniForm,
  AlumniDetail,
  AchievementForm,
  ExperienceForm,
  DataImport,
  FormsManager,
  FormManagerForm,
  DocumentValidation,
  TemplateConfigForm,
  PedagogicalAnalytics,
  QuizzesDataset,
  TIGDataset,
  TIGTypeForm,
  TIGAssignForm,
  ClassCouncilsDataset,
  ClassCouncilForm,
  DisciplinaryCouncilsDataset,
  IncidentForm,
  InterventionForm,
  EvaluationForm,
  BuildingsDataset,
  BuildingForm,
  EventsDataset,
  EventForm,
  RoomsDataset,
  RoomForm,
  InventoryDataset,
  InventoryForm,
  StudentProfile,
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
  ModuleDetail,
  CursusDetail,
  CursusForm,
  ModuleForm,
  FileExplorer,
  ProcessTemplatesListModal,
  UserForm
} from './pages';

function MainApp() {
  const { user, restoreDevRole } = useAuthStore();
  const store = useAppStore();
  // Use Zustand store for sidebar state - persists across navigation
  const sidebarOpen = useAppStore((state) => state.sidebarOpen);
  const setSidebarOpen = useAppStore((state) => state.setSidebarOpen);
  const [expandedSections, setExpandedSections] = useState(['academic', 'admissions-section']);
  const [initialResizeDone, setInitialResizeDone] = useState(false);

  // DEV MODE: Restore dev role override on page load
  useEffect(() => {
    if (import.meta.env.DEV) {
      restoreDevRole();
    }
  }, [restoreDevRole]);

  // Handle window resize - collapse sidebar on smaller screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setSidebarOpen(false);
      }
    };

    // Only set initial state once on first mount
    if (!initialResizeDone) {
      handleResize();
      setInitialResizeDone(true);
    }

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [initialResizeDone, setSidebarOpen]);

  // Fetch roles from API on startup
  useEffect(() => {
    useApiStore.getState().fetchRoles();
  }, []);

  // Load integrations configuration on app startup
  useEffect(() => {
    const saved = localStorage.getItem('integrations_config');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        configureIntegrations(parsed);
      } catch (error) {
        console.error('Erreur de chargement des configurations:', error);
      }
    }
  }, []);

  // Load integrations from MongoDB on app startup
  useEffect(() => {
    initializeIntegrationsStore();
  }, []);

  const toggleSection = (sectionId) => {
    setExpandedSections(prev =>
      prev.includes(sectionId)
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  // If user is a student, redirect to student portal
  if (user?.role === 'student') {
    return <Navigate to="/student" replace />;
  }

  // If user is a parent, redirect to parent portal
  if (user?.role === 'parent') {
    return <Navigate to="/parent-portal" replace />;
  }

  return (
    <div className="h-screen flex overflow-hidden bg-white">
      <Sidebar
        isOpen={sidebarOpen}
        expandedSections={expandedSections}
        toggleSection={toggleSection}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />
        <div className="relative flex-1">
        <main className="absolute inset-0 overflow-y-auto px-4 py-3">
          <Routes>
            {/* Dashboard */}
            <Route index element={<Dashboard />} />

            {/* Pedagogy */}
            <Route path="students" element={<StudentsDataset />} />
            <Route path="students/new" element={<StudentForm />} />
            <Route path="students/:id" element={<StudentProfile />} />
            <Route path="students/:id/edit" element={<StudentForm />} />
            <Route path="students/:id/pedagogical" element={<StudentPedagogicalPage />} />
            <Route path="students/:id/pedagogical/comments/new" element={<PedagogicalCommentForm />} />
            <Route path="students/:id/pedagogical/sanctions/new" element={<PedagogicalSanctionForm />} />
            <Route path="students/:id/pedagogical/tig/new" element={<PedagogicalTIGForm />} />
            <Route path="students/:id/pedagogical/tig/:tigId/activity" element={<PedagogicalTIGActivityForm />} />
            <Route path="students/:id/pedagogical/convocations/new" element={<PedagogicalConvocationForm />} />
            <Route path="students/:id/pedagogical/alerts/new" element={<PedagogicalAlertForm />} />
            <Route path="students/:id/pedagogical/tracking/new" element={<PedagogicalTrackingForm />} />
            <Route path="promotions" element={<PromotionsDataset />} />
            <Route path="promotions/new" element={<PromotionForm />} />
            <Route path="promotions/:id" element={<PromotionDetail />} />
            <Route path="promotions/:id/edit" element={<PromotionForm />} />
            <Route path="modules" element={<ModulesDataset />} />
            <Route path="modules/new" element={<ModuleForm />} />
            <Route path="modules/:id" element={<ModuleDetail />} />
            <Route path="modules/:id/edit" element={<ModuleForm />} />
            <Route path="cursus/:id" element={<CursusDetail />} />
            <Route path="cursus/new" element={<CursusForm />} />
            <Route path="cursus/:id/edit" element={<CursusForm />} />
            <Route path="projects" element={<ProjectsDataset />} />
            <Route path="projects/new" element={<ProjectForm />} />
            <Route path="projects/:id" element={<ProjectForm />} />
            <Route path="projects/:id/edit" element={<ProjectForm />} />
            <Route path="grades" element={<Grades />} />
            <Route path="grades/students/:studentId" element={<StudentGradesPage />} />
            <Route path="grades/modules/:moduleId/entry" element={<GradeEntryPage />} />
            <Route path="grades/modules/:moduleId/competency-entry" element={<CompetencyGradeEntryPage />} />
            <Route path="epitech-grading" element={<EpitechActivitiesGrading />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="pedagogical-team" element={<PedagogicalTeamDataset />} />
            <Route path="pedagogical-team/new" element={<PedagogicalTeamForm />} />
            <Route path="pedagogical-team/:id" element={<PedagoProfile />} />
            <Route path="pedagogical-team/:id/edit" element={<PedagogicalTeamForm />} />
            <Route path="teachers" element={<TeachersDataset />} />
            <Route path="teachers/new" element={<TeacherForm />} />
            <Route path="teachers/:id" element={<TeacherDetail />} />
            <Route path="teachers/:id/edit" element={<TeacherForm />} />
            <Route path="teachers/:id/interventions/new" element={<InterventionForm />} />
            <Route path="teachers/:id/evaluations/new" element={<EvaluationForm />} />
            <Route path="planning" element={<Planning />} />
            <Route path="planning/new" element={<PlanningForm />} />
            <Route path="planning/:id" element={<PlanningDetail />} />
            <Route path="planning/:id/edit" element={<PlanningForm />} />
            <Route path="retro-planning" element={<RetroPlanning />} />
            <Route path="retro-planning/tasks/:taskId/edit" element={<TaskForm />} />
            <Route path="team-dashboard" element={<TeamDashboard />} />
            <Route path="templates" element={<PlanningTemplateEditor />} />
            <Route path="templates/new" element={<PlanningTemplateForm />} />
            <Route path="templates/:id/edit" element={<PlanningTemplateForm />} />
            <Route path="tig-management" element={<TIGDataset />} />
            <Route path="tig-management/new" element={<TIGAssignForm />} />
            <Route path="tig-management/types/new" element={<TIGTypeForm />} />
            <Route path="tig-management/types/:id" element={<TIGTypeForm />} />
            <Route path="class-councils" element={<ClassCouncilsDataset />} />
            <Route path="class-councils/new" element={<ClassCouncilForm />} />
            <Route path="disciplinary-councils" element={<DisciplinaryCouncilsDataset />} />
            <Route path="disciplinary-councils/new" element={<IncidentForm />} />

            {/* Admissions */}
            <Route path="admissions" element={<Admissions />} />
            <Route path="admissions/chat" element={<AdmissionsChat />} />
            <Route path="admissions/campaigns/new" element={<CampaignForm />} />
            <Route path="admissions/candidates/new" element={<AddCandidateModal />} />
            <Route path="admissions/candidates/:id" element={<CandidateProfile />} />
            <Route path="admissions/process-templates" element={<ProcessTemplatesListModal />} />
            <Route path="admissions/analytics" element={<AnalyticsDashboardModal />} />
            <Route path="enrollments" element={<EnrollmentsDataset />} />
            <Route path="enrollments/:id" element={<EnrollmentDetail />} />
            <Route path="interview-slots" element={<InterviewSlotsDataset />} />
            <Route path="interview-slots/new" element={<InterviewSlotForm />} />
            <Route path="quiz-management" element={<QuizzesDataset />} />
            <Route path="quiz-management/quizzes/new" element={<QuizForm />} />
            <Route path="quiz-management/quizzes/:id/edit" element={<QuizForm />} />
            <Route path="quiz-management/questions/new" element={<QuestionForm />} />
            <Route path="quiz-management/questions/:id/edit" element={<QuestionForm />} />
            <Route path="templates" element={<TemplatesDataset />} />
            <Route path="templates/new" element={<TemplateForm />} />
            <Route path="templates/:id/edit" element={<TemplateForm />} />

            {/* CRM */}
            <Route path="crm" element={<CRM />} />
            <Route path="crm/new" element={<ContactForm />} />
            <Route path="crm/:id" element={<ContactDetail />} />
            <Route path="crm/:id/edit" element={<ContactForm />} />
            <Route path="documents" element={<DocumentsDataset />} />
            <Route path="documents/templates/:templateId/config" element={<TemplateConfigForm />} />
            <Route path="file-explorer" element={<FileExplorer />} />
            <Route path="template-builder" element={<TemplateBuilder />} />
            <Route path="document-validation" element={<DocumentValidation />} />

            {/* Campus */}
            <Route path="events" element={<EventsDataset />} />
            <Route path="events/new" element={<EventForm />} />
            <Route path="events/:id" element={<EventForm />} />
            <Route path="events/:id/edit" element={<EventForm />} />
            <Route path="rooms" element={<RoomsDataset />} />
            <Route path="rooms/new" element={<RoomForm />} />
            <Route path="rooms/:id" element={<RoomForm />} />
            <Route path="rooms/:id/edit" element={<RoomForm />} />
            <Route path="buildings" element={<BuildingsDataset />} />
            <Route path="buildings/new" element={<BuildingForm />} />
            <Route path="buildings/:id" element={<BuildingForm />} />
            <Route path="buildings/:id/edit" element={<BuildingForm />} />
            <Route path="inventory" element={<InventoryDataset />} />
            <Route path="inventory/new" element={<InventoryForm />} />
            <Route path="inventory/:id" element={<InventoryForm />} />
            <Route path="inventory/:id/edit" element={<InventoryForm />} />

            {/* Career */}
            <Route path="career" element={<CareerDataset />} />
            <Route path="career/offers/new" element={<JobOfferForm />} />
            <Route path="career/offers/:id" element={<JobOfferForm />} />
            <Route path="career/offers/:id/edit" element={<JobOfferForm />} />
            <Route path="alumni" element={<AlumniDataset />} />
            <Route path="alumni/new" element={<AlumniForm />} />
            <Route path="alumni/:id" element={<AlumniDetail />} />
            <Route path="alumni/:id/edit" element={<AlumniForm />} />
            <Route path="alumni/:alumniId/experiences/new" element={<ExperienceForm />} />
            <Route path="alumni/:alumniId/experiences/:experienceId" element={<ExperienceForm />} />
            <Route path="alumni/:alumniId/experiences/:experienceId/edit" element={<ExperienceForm />} />
            <Route path="achievements" element={<AchievementsDataset />} />
            <Route path="achievements/new" element={<AchievementForm />} />
            <Route path="achievements/:id" element={<AchievementForm />} />
            <Route path="achievements/:id/edit" element={<AchievementForm />} />

            {/* Finance & Reports */}
            <Route path="finance" element={<Finance />} />
            <Route path="finance/import" element={<ImportPaymentsPage />} />
            <Route path="finance/import/:importType" element={<ImportPaymentsPage />} />
            <Route path="finance/schedule" element={<InstallmentSchedule />} />
            <Route path="finance/installments/new" element={<InstallmentForm />} />
            <Route path="finance/installments/:id" element={<InstallmentForm />} />
            <Route path="finance/analytics" element={<FinancialDashboard />} />
            <Route path="finance/students/:id" element={<StudentTuitionDetail />} />
            <Route path="finance/payments" element={<Finance />} />
            <Route path="finance/payments/new" element={<PaymentForm />} />
            <Route path="finance/payments/:id" element={<PaymentDetail />} />
            <Route path="finance/payments/:id/edit" element={<PaymentForm />} />
            <Route path="reports" element={<Reports />} />
            <Route path="pedagogical-analytics" element={<PedagogicalAnalytics />} />

            {/* Settings */}
            <Route path="data-import" element={<DataImport />} />
            <Route path="forms-manager" element={<FormsManager />} />
            <Route path="forms-manager/new" element={<FormManagerForm />} />
            <Route path="forms-manager/:id/edit" element={<FormManagerForm />} />
            <Route path="settings" element={<Settings />} />
            <Route path="settings/users/new" element={<UserForm />} />
            <Route path="settings/users/:id/edit" element={<UserForm />} />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        </div>
      </div>
    </div>
  );
}

// Protected Route Component
function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function App() {
  const { isAuthenticated, user, restoreDevRole } = useAuthStore();

  // DEV MODE: Restore dev role override on app mount
  useEffect(() => {
    if (import.meta.env.DEV) {
      restoreDevRole();
    }
  }, [restoreDevRole]);

  return (
    <ChatProvider>
      {/* DEV MODE: Role Switcher - visible on all pages */}
      {import.meta.env.DEV && isAuthenticated && <RoleSwitcher />}

      <Routes>
      {/* Public routes */}
      <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/" replace />} />
      <Route path="/signup" element={<CandidateSignup />} />
      <Route path="/auth/callback" element={<AuthCallback />} />

      {/* Protected routes - Candidate portal */}
      <Route
        path="/candidate"
        element={
          <ProtectedRoute allowedRoles={['candidate']}>
            <CandidatePortal />
          </ProtectedRoute>
        }
      />

      {/* Protected routes - Student portal */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentPortal />
          </ProtectedRoute>
        }
      />

      {/* Protected routes - Parent portal */}
      <Route
        path="/parent-portal"
        element={
          <ProtectedRoute allowedRoles={['parent']}>
            <ParentPortal />
          </ProtectedRoute>
        }
      />
      <Route
        path="/parent-portal/meeting-request/new"
        element={
          <ProtectedRoute allowedRoles={['parent']}>
            <MeetingRequestForm />
          </ProtectedRoute>
        }
      />

      {/* Protected routes - Staff/Admin main app */}
      <Route
        path="/*"
        element={
          <ProtectedRoute allowedRoles={['admin', 'director', 'daf', 'pedagogical_manager', 'staff']}>
            <MainApp />
          </ProtectedRoute>
        }
      />

      {/* Default redirect based on role */}
      <Route
        path="/"
        element={
          isAuthenticated ? (
            user?.role === 'candidate' ? (
              <Navigate to="/candidate" replace />
            ) : user?.role === 'student' ? (
              <Navigate to="/student" replace />
            ) : (
              <MainApp />
            )
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      </Routes>
    </ChatProvider>
  );
}

export default App;
