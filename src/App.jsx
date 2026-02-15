import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useAppStore } from './store/appStore';
import { useApiStore } from './store/apiStore';
import { initializeIntegrationsStore } from './store/integrationsStore';
import { Sidebar, Header } from './components/Layout';
import { configureIntegrations } from './services/integrations';
import './utils/migrateLocalStorage';
import {
  Login,
  AuthCallback,
  Dashboard,
  StudentsDataset,
  StudentForm,
  Attendance,
  Grades,
  EpitechActivitiesGrading,
  Finance,
  FinancialDashboard,
  PaymentForm,
  PaymentDetail,
  StudentTuitionDetail,
  ImportPaymentsPage,
  InstallmentSchedule,
  StudentPortal,
  ParentPortal,
  Admissions,
  EnrollmentsDataset,
  InterviewSlotsDataset,
  CandidateSignup,
  CandidatePortal,
  CandidateProfile,
  Settings,
  Reports,
  CareerDataset,
  ModulesDataset,
  AlumniDataset,
  Planning,
  PlanningDetail,
  PlanningForm,
  RetroPlanning,
  TeamDashboard,
  TemplateEditor,
  TemplatesDataset,
  CRM,
  Documents,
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
  DocumentValidation,
  PedagogicalAnalytics,
  QuizzesDataset,
  TIGDataset,
  TIGTypeForm,
  ClassCouncilsDataset,
  DisciplinaryCouncilsDataset,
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
  FileExplorer
} from './pages';

function MainApp() {
  const { user } = useAuthStore();
  const store = useAppStore();
  // Use Zustand store for sidebar state - persists across navigation
  const sidebarOpen = useAppStore((state) => state.sidebarOpen);
  const setSidebarOpen = useAppStore((state) => state.setSidebarOpen);
  const [expandedSections, setExpandedSections] = useState(['academic', 'admissions-section']);
  const [initialResizeDone, setInitialResizeDone] = useState(false);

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

  // If user is a student, show the student portal
  if (user?.role === 'student') {
    return <StudentPortal />;
  }

  // If user is a parent, show the parent portal
  if (user?.role === 'parent') {
    return <ParentPortal />;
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
            <Route path="planning" element={<Planning />} />
            <Route path="planning/new" element={<PlanningForm />} />
            <Route path="planning/:id" element={<PlanningDetail />} />
            <Route path="planning/:id/edit" element={<PlanningForm />} />
            <Route path="retro-planning" element={<RetroPlanning />} />
            <Route path="team-dashboard" element={<TeamDashboard />} />
            <Route path="template-editor" element={<TemplateEditor />} />
            <Route path="tig-management" element={<TIGDataset />} />
            <Route path="tig-management/types/new" element={<TIGTypeForm />} />
            <Route path="tig-management/types/:id" element={<TIGTypeForm />} />
            <Route path="class-councils" element={<ClassCouncilsDataset />} />
            <Route path="disciplinary-councils" element={<DisciplinaryCouncilsDataset />} />

            {/* Admissions */}
            <Route path="admissions" element={<Admissions />} />
            <Route path="admissions/candidates/:id" element={<CandidateProfile />} />
            <Route path="enrollments" element={<EnrollmentsDataset />} />
            <Route path="interview-slots" element={<InterviewSlotsDataset />} />
            <Route path="quiz-management" element={<QuizzesDataset />} />
            <Route path="templates" element={<TemplatesDataset />} />

            {/* CRM */}
            <Route path="crm" element={<CRM />} />
            <Route path="documents" element={<Documents />} />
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
            <Route path="settings" element={<Settings />} />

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
  const { isAuthenticated, user } = useAuthStore();

  return (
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
  );
}

export default App;
