import React, { useState, useEffect, useMemo } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useAppStore } from './store/appStore';
import { useApiStore } from './store/apiStore';
import { initializeIntegrationsStore } from './store/integrationsStore';
import { Sidebar, Header } from './components/Layout';
import { configureIntegrations } from './services/integrations';
import { ChatProvider } from './contexts/ChatContext';
import './utils/migrateLocalStorage';

// DEV ONLY - Role Switcher (now integrated in Header user menu)
// import { RoleSwitcher } from './components/dev';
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
  Admissions,
  AddCandidateModal,
  AnalyticsDashboardModal,
  EnrollmentsDataset,
  EnrollmentDetail,
  InterviewSlotsDataset,
  InterviewSlotForm,
  InterviewSlotDetail,
  CampaignForm,
  CampaignDetail,
  CampaignsDataset,
  CandidateSignup,
  CandidatePortal,
  CandidateProfile,
  Messages,
  Settings,
  Reports,
  CareerDataset,
  ModulesDataset,
  AlumniDataset,
  Planning,
  PlanningDetail,
  PlanningForm,
  RetroPlanning,
  RetroProjectDetail,
  NewRetroProject,
  RetroImportPage,
  TaskForm,
  TeamDashboard,
  PlanningTemplatesDataset,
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
  ImportPage,
  FormsManager,
  FormManagerForm,
  DocumentValidation,
  DocumentValidationDetail,
  TemplateConfigForm,
  PedagogicalAnalytics,
  QuizzesDataset,
  TIGDataset,
  TIGTypesConfig,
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
  FileDetail,
  FileUploadForm,
  FolderForm,
  ProcessTemplatesListModal,
  UserForm
} from './pages';
import { AnalyticsDashboard } from './pages/analytics';

// Page-level access: maps group IDs → individual page IDs (mirrors server/src/middleware/auth.js)
const GROUP_TO_PAGES = {
  'pedagogy':     ['students', 'promotions', 'modules', 'projects', 'grades', 'epitech-grading', 'attendance', 'pedagogical-team', 'teachers', 'tig-management', 'class-councils', 'disciplinary-councils', 'pedagogical-analytics'],
  'project-mgmt': ['planning', 'retro-planning', 'team-dashboard', 'planning-templates'],
  'admissions':   ['admissions-pipeline', 'enrollments', 'interview-slots', 'quiz-management'],
  'crm':          ['crm-contacts', 'templates', 'documents', 'file-explorer', 'template-builder', 'document-validation'],
  'campus':       ['events', 'rooms', 'buildings', 'inventory'],
  'career':       ['career-center', 'alumni', 'achievements'],
  'finance':      ['finance-dashboard', 'finance-payments', 'finance-schedule', 'finance-import'],
  'reports':      ['reports-analytics'],
};

// Shared rights → pages they grant access to (mirrors server RIGHT_TO_PAGES)
const RIGHT_TO_PAGES = {
  'crm':       ['crm-contacts', 'templates', 'documents', 'file-explorer', 'template-builder', 'document-validation'],
  'projects':  ['planning', 'retro-planning', 'team-dashboard', 'planning-templates'],
  'documents': ['documents', 'file-explorer', 'template-builder', 'document-validation'],
  'reports':   ['reports-analytics'],
};

// Route guard — redirects to / if user's teams don't grant access to pageId
function PageRoute({ pageId, children }) {
  const { user } = useAuthStore();
  const allTeams = useApiStore(state => state.teams);

  const hasAccess = useMemo(() => {
    if (!user) return false;
    // Admin and director bypass all team checks
    if (user.role === 'admin' || user.role === 'director') return true;
    // Student/parent/candidate have dedicated portals — don't redirect them from here
    if (['student', 'parent', 'candidate', 'partner'].includes(user.role)) return true;

    const userTeamSlugs = new Set(user.teams || []);
    const userTeamObjects = (allTeams || []).filter(t => userTeamSlugs.has(t.slug));
    const userModuleIds = new Set(userTeamObjects.flatMap(t => t.modules || []));

    // 1. Direct page ID match via team modules
    if (userModuleIds.has(pageId)) return true;

    // 2. GROUP_TO_PAGES backward compat: group ID expands to page IDs
    for (const [group, pages] of Object.entries(GROUP_TO_PAGES)) {
      if (userModuleIds.has(group) && pages.includes(pageId)) return true;
    }

    // 3. RIGHT_TO_PAGES: check if user's effective rights grant access
    const effectiveRights = new Set([
      ...(user.rights || []),
      ...userTeamObjects.flatMap(t => t.rights || []),
    ]);
    for (const [right, pages] of Object.entries(RIGHT_TO_PAGES)) {
      if (effectiveRights.has(right) && pages.includes(pageId)) return true;
    }

    return false;
  }, [user, allTeams, pageId]);

  if (!hasAccess) return <Navigate to="/" replace />;
  return children;
}

function MainApp() {
  const { user, restoreDevRole, theme } = useAuthStore();
  const store = useAppStore();
  // Use Zustand store for sidebar state - persists across navigation
  const sidebarOpen = useAppStore((state) => state.sidebarOpen);
  const setSidebarOpen = useAppStore((state) => state.setSidebarOpen);
  const [expandedSections, setExpandedSections] = useState(['academic', 'admissions-section']);
  const [initialResizeDone, setInitialResizeDone] = useState(false);

  // Apply theme on mount and whenever it changes
  useEffect(() => {
    const t = theme || localStorage.getItem('zeno-theme') || 'zeno';
    document.documentElement.setAttribute('data-theme', t);
  }, [theme]);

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

  // Fetch roles and teams from API on startup
  useEffect(() => {
    useApiStore.getState().fetchRoles();
    useApiStore.getState().fetchTeams();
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

  // Key forces full remount when role/teams change (role switcher support)
  const layoutKey = `${user?.role}-${(user?.teams || []).join(',')}`;

  return (
    <div key={layoutKey} className="h-screen flex overflow-hidden bg-white">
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
            <Route path="students" element={<PageRoute pageId="students"><StudentsDataset /></PageRoute>} />
            <Route path="students/new" element={<PageRoute pageId="students"><StudentForm /></PageRoute>} />
            <Route path="students/import" element={<PageRoute pageId="students"><ImportPage /></PageRoute>} />
            <Route path="students/:id" element={<PageRoute pageId="students"><StudentProfile /></PageRoute>} />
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
            <Route path="promotions/import" element={<ImportPage />} />
            <Route path="promotions/:id" element={<PromotionDetail />} />
            <Route path="promotions/:id/edit" element={<PromotionForm />} />
            <Route path="modules" element={<ModulesDataset />} />
            <Route path="modules/new" element={<ModuleForm />} />
            <Route path="modules/import" element={<ImportPage />} />
            <Route path="modules/:id" element={<ModuleDetail />} />
            <Route path="modules/:id/edit" element={<ModuleForm />} />
            <Route path="cursus/import" element={<ImportPage entity="cursus" />} />
            <Route path="cursus/:id" element={<CursusDetail />} />
            <Route path="cursus/new" element={<CursusForm />} />
            <Route path="cursus/:id/edit" element={<CursusForm />} />
            <Route path="projects" element={<ProjectsDataset />} />
            <Route path="projects/import" element={<ImportPage entity="projects" />} />
            <Route path="projects/new" element={<ProjectForm />} />
            <Route path="projects/:id" element={<ProjectForm />} />
            <Route path="projects/:id/edit" element={<ProjectForm />} />
            <Route path="grades" element={<Grades />} />
            <Route path="grades/import" element={<ImportPage entity="grades-import" />} />
            <Route path="grades/students/:studentId" element={<StudentGradesPage />} />
            <Route path="grades/modules/:moduleId/entry" element={<GradeEntryPage />} />
            <Route path="grades/modules/:moduleId/competency-entry" element={<CompetencyGradeEntryPage />} />
            <Route path="epitech-grading" element={<EpitechActivitiesGrading />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="attendance/import" element={<ImportPage entity="attendance" />} />
            <Route path="pedagogical-team" element={<PedagogicalTeamDataset />} />
            <Route path="pedagogical-team/new" element={<PedagogicalTeamForm />} />
            <Route path="pedagogical-team/import" element={<ImportPage entity="pedagogicalTeam" />} />
            <Route path="pedagogical-team/:id" element={<PedagoProfile />} />
            <Route path="pedagogical-team/:id/edit" element={<PedagogicalTeamForm />} />
            <Route path="teachers" element={<TeachersDataset />} />
            <Route path="teachers/new" element={<TeacherForm />} />
            <Route path="teachers/import" element={<ImportPage />} />
            <Route path="teachers/:id" element={<TeacherDetail />} />
            <Route path="teachers/:id/edit" element={<TeacherForm />} />
            <Route path="teachers/:id/interventions/new" element={<InterventionForm />} />
            <Route path="teachers/:id/evaluations/new" element={<EvaluationForm />} />
            <Route path="planning" element={<Planning />} />
            <Route path="planning/import" element={<ImportPage entity="planningEvents" />} />
            <Route path="planning/new" element={<PlanningForm />} />
            <Route path="planning/:id" element={<PlanningDetail />} />
            <Route path="planning/:id/edit" element={<PlanningForm />} />
            <Route path="retro-planning" element={<RetroPlanning />} />
            <Route path="retro-planning/new" element={<NewRetroProject />} />
            <Route path="retro-planning/import" element={<RetroImportPage />} />
            <Route path="retro-planning/tasks/:taskId/edit" element={<TaskForm />} />
            <Route path="retro-planning/:id" element={<RetroProjectDetail />} />
            <Route path="team-dashboard" element={<TeamDashboard />} />
            <Route path="planning-templates" element={<PlanningTemplatesDataset />} />
            <Route path="planning-templates/import" element={<PageRoute pageId="planning-templates"><ImportPage entity="planningTemplates" /></PageRoute>} />
            <Route path="planning-templates/new" element={<PlanningTemplateForm />} />
            <Route path="planning-templates/:id/edit" element={<PlanningTemplateForm />} />
            <Route path="tig-management" element={<TIGDataset />} />
            <Route path="tig-management/new" element={<TIGAssignForm />} />
            <Route path="tig-management/import" element={<ImportPage entity="tigs" />} />
            <Route path="tig-management/types" element={<TIGTypesConfig />} />
            <Route path="tig-management/types/new" element={<TIGTypeForm />} />
            <Route path="tig-management/types/:id" element={<TIGTypeForm />} />
            <Route path="class-councils" element={<ClassCouncilsDataset />} />
            <Route path="class-councils/new" element={<ClassCouncilForm />} />
            <Route path="class-councils/import" element={<ImportPage entity="classCouncils" />} />
            <Route path="disciplinary-councils" element={<DisciplinaryCouncilsDataset />} />
            <Route path="disciplinary-councils/new" element={<IncidentForm />} />
            <Route path="disciplinary-councils/import" element={<ImportPage entity="disciplinaryCouncils" />} />

            {/* Messages - Unified for all teams */}
            <Route path="messages" element={<Messages />} />

            {/* Admissions */}
            <Route path="admissions" element={<PageRoute pageId="admissions-pipeline"><Admissions /></PageRoute>} />
            <Route path="campaigns" element={<PageRoute pageId="campaigns"><CampaignsDataset /></PageRoute>} />
            <Route path="campaigns/new" element={<PageRoute pageId="campaigns"><CampaignForm /></PageRoute>} />
            <Route path="campaigns/:id" element={<PageRoute pageId="campaigns"><CampaignDetail /></PageRoute>} />
            <Route path="admissions/candidates/new" element={<PageRoute pageId="admissions-pipeline"><AddCandidateModal /></PageRoute>} />
            <Route path="admissions/candidates/import" element={<PageRoute pageId="admissions-pipeline"><ImportPage /></PageRoute>} />
            <Route path="admissions/candidates/:id" element={<PageRoute pageId="admissions-pipeline"><CandidateProfile /></PageRoute>} />
            <Route path="admissions/process-templates" element={<PageRoute pageId="admissions-pipeline"><ProcessTemplatesListModal /></PageRoute>} />
            <Route path="admissions/analytics" element={<PageRoute pageId="admissions-pipeline"><AnalyticsDashboardModal /></PageRoute>} />
            <Route path="enrollments" element={<PageRoute pageId="enrollments"><EnrollmentsDataset /></PageRoute>} />
            <Route path="enrollments/import" element={<PageRoute pageId="enrollments"><ImportPage entity="enrollments" /></PageRoute>} />
            <Route path="enrollments/:id" element={<PageRoute pageId="enrollments"><EnrollmentDetail /></PageRoute>} />
            <Route path="interview-slots" element={<PageRoute pageId="interview-slots"><InterviewSlotsDataset /></PageRoute>} />
            <Route path="interview-slots/import" element={<PageRoute pageId="interview-slots"><ImportPage entity="interviewSlots" /></PageRoute>} />
            <Route path="interview-slots/new" element={<PageRoute pageId="interview-slots"><InterviewSlotForm /></PageRoute>} />
            <Route path="interview-slots/:id" element={<PageRoute pageId="interview-slots"><InterviewSlotDetail /></PageRoute>} />
            <Route path="quiz-management" element={<PageRoute pageId="quiz-management"><QuizzesDataset /></PageRoute>} />
            <Route path="quiz-management/quizzes/import" element={<PageRoute pageId="quiz-management"><ImportPage entity="quizzes" /></PageRoute>} />
            <Route path="quiz-management/quizzes/new" element={<QuizForm />} />
            <Route path="quiz-management/quizzes/:id/edit" element={<QuizForm />} />
            <Route path="quiz-management/questions/import" element={<PageRoute pageId="quiz-management"><ImportPage entity="questions" /></PageRoute>} />
            <Route path="quiz-management/questions/new" element={<QuestionForm />} />
            <Route path="quiz-management/questions/:id/edit" element={<QuestionForm />} />

            {/* CRM */}
            <Route path="crm" element={<PageRoute pageId="crm-contacts"><CRM /></PageRoute>} />
            <Route path="crm/contacts/import" element={<PageRoute pageId="crm-contacts"><ImportPage entity="contacts" /></PageRoute>} />
            <Route path="crm/new" element={<PageRoute pageId="crm-contacts"><ContactForm /></PageRoute>} />
            <Route path="crm/:id" element={<PageRoute pageId="crm-contacts"><ContactDetail /></PageRoute>} />
            <Route path="crm/:id/edit" element={<PageRoute pageId="crm-contacts"><ContactForm /></PageRoute>} />
            <Route path="templates" element={<PageRoute pageId="templates"><TemplatesDataset /></PageRoute>} />
            <Route path="templates/import" element={<PageRoute pageId="templates"><ImportPage entity="messageTemplates" /></PageRoute>} />
            <Route path="templates/new" element={<PageRoute pageId="templates"><TemplateForm /></PageRoute>} />
            <Route path="templates/:id/edit" element={<PageRoute pageId="templates"><TemplateForm /></PageRoute>} />
            <Route path="documents" element={<PageRoute pageId="documents"><DocumentsDataset /></PageRoute>} />
            <Route path="documents/templates/:templateId/config" element={<PageRoute pageId="documents"><TemplateConfigForm /></PageRoute>} />
            <Route path="file-explorer" element={<PageRoute pageId="file-explorer"><FileExplorer /></PageRoute>} />
            <Route path="file-explorer/folder/:folderId" element={<PageRoute pageId="file-explorer-folder"><FileExplorer /></PageRoute>} />
            <Route path="file-explorer/upload" element={<PageRoute pageId="file-explorer"><FileUploadForm /></PageRoute>} />
            <Route path="file-explorer/folders/new" element={<PageRoute pageId="file-explorer"><FolderForm /></PageRoute>} />
            <Route path="file-explorer/folders/:id/edit" element={<PageRoute pageId="file-explorer"><FolderForm /></PageRoute>} />
            <Route path="file-explorer/:id" element={<PageRoute pageId="file-explorer"><FileDetail /></PageRoute>} />
            <Route path="template-builder" element={<PageRoute pageId="template-builder"><TemplateBuilder /></PageRoute>} />
            <Route path="document-validation" element={<PageRoute pageId="document-validation"><DocumentValidation /></PageRoute>} />
            <Route path="document-validation/:id" element={<PageRoute pageId="document-validation"><DocumentValidationDetail /></PageRoute>} />

            {/* Campus */}
            <Route path="events" element={<PageRoute pageId="events"><EventsDataset /></PageRoute>} />
            <Route path="events/new" element={<PageRoute pageId="events"><EventForm /></PageRoute>} />
            <Route path="events/import" element={<PageRoute pageId="events"><ImportPage /></PageRoute>} />
            <Route path="events/:id" element={<PageRoute pageId="events"><EventForm /></PageRoute>} />
            <Route path="events/:id/edit" element={<PageRoute pageId="events"><EventForm /></PageRoute>} />
            <Route path="rooms" element={<PageRoute pageId="rooms"><RoomsDataset /></PageRoute>} />
            <Route path="rooms/import" element={<PageRoute pageId="rooms"><ImportPage /></PageRoute>} />
            <Route path="rooms/new" element={<PageRoute pageId="rooms"><RoomForm /></PageRoute>} />
            <Route path="rooms/:id" element={<PageRoute pageId="rooms"><RoomForm /></PageRoute>} />
            <Route path="rooms/:id/edit" element={<PageRoute pageId="rooms"><RoomForm /></PageRoute>} />
            <Route path="buildings" element={<PageRoute pageId="buildings"><BuildingsDataset /></PageRoute>} />
            <Route path="buildings/import" element={<PageRoute pageId="buildings"><ImportPage /></PageRoute>} />
            <Route path="buildings/new" element={<PageRoute pageId="buildings"><BuildingForm /></PageRoute>} />
            <Route path="buildings/:id" element={<PageRoute pageId="buildings"><BuildingForm /></PageRoute>} />
            <Route path="buildings/:id/edit" element={<PageRoute pageId="buildings"><BuildingForm /></PageRoute>} />
            <Route path="inventory" element={<PageRoute pageId="inventory"><InventoryDataset /></PageRoute>} />
            <Route path="inventory/new" element={<PageRoute pageId="inventory"><InventoryForm /></PageRoute>} />
            <Route path="inventory/import" element={<PageRoute pageId="inventory"><ImportPage /></PageRoute>} />
            <Route path="inventory/:id" element={<PageRoute pageId="inventory"><InventoryForm /></PageRoute>} />
            <Route path="inventory/:id/edit" element={<PageRoute pageId="inventory"><InventoryForm /></PageRoute>} />

            {/* Career */}
            <Route path="career" element={<PageRoute pageId="career-center"><CareerDataset /></PageRoute>} />
            <Route path="career/offers/import" element={<PageRoute pageId="career-center"><ImportPage entity="jobOffers" /></PageRoute>} />
            <Route path="career/offers/new" element={<PageRoute pageId="career-center"><JobOfferForm /></PageRoute>} />
            <Route path="career/offers/:id" element={<PageRoute pageId="career-center"><JobOfferForm /></PageRoute>} />
            <Route path="career/offers/:id/edit" element={<PageRoute pageId="career-center"><JobOfferForm /></PageRoute>} />
            <Route path="alumni" element={<PageRoute pageId="alumni"><AlumniDataset /></PageRoute>} />
            <Route path="alumni/new" element={<PageRoute pageId="alumni"><AlumniForm /></PageRoute>} />
            <Route path="alumni/import" element={<PageRoute pageId="alumni"><ImportPage /></PageRoute>} />
            <Route path="alumni/:id" element={<PageRoute pageId="alumni"><AlumniDetail /></PageRoute>} />
            <Route path="alumni/:id/edit" element={<PageRoute pageId="alumni"><AlumniForm /></PageRoute>} />
            <Route path="alumni/:alumniId/experiences/new" element={<PageRoute pageId="alumni"><ExperienceForm /></PageRoute>} />
            <Route path="alumni/:alumniId/experiences/:experienceId" element={<PageRoute pageId="alumni"><ExperienceForm /></PageRoute>} />
            <Route path="alumni/:alumniId/experiences/:experienceId/edit" element={<PageRoute pageId="alumni"><ExperienceForm /></PageRoute>} />
            <Route path="achievements" element={<PageRoute pageId="achievements"><AchievementsDataset /></PageRoute>} />
            <Route path="achievements/new" element={<PageRoute pageId="achievements"><AchievementForm /></PageRoute>} />
            <Route path="achievements/:id" element={<PageRoute pageId="achievements"><AchievementForm /></PageRoute>} />
            <Route path="achievements/:id/edit" element={<PageRoute pageId="achievements"><AchievementForm /></PageRoute>} />

            {/* Finance & Reports */}
            <Route path="finance" element={<PageRoute pageId="finance-dashboard"><Finance /></PageRoute>} />
            <Route path="finance/import" element={<PageRoute pageId="finance-import"><ImportPaymentsPage /></PageRoute>} />
            <Route path="finance/import/:importType" element={<PageRoute pageId="finance-import"><ImportPaymentsPage /></PageRoute>} />
            <Route path="finance/schedule" element={<PageRoute pageId="finance-schedule"><InstallmentSchedule /></PageRoute>} />
            <Route path="finance/installments/new" element={<PageRoute pageId="finance-schedule"><InstallmentForm /></PageRoute>} />
            <Route path="finance/installments/:id" element={<PageRoute pageId="finance-schedule"><InstallmentForm /></PageRoute>} />
            <Route path="finance/analytics" element={<PageRoute pageId="finance-dashboard"><FinancialDashboard /></PageRoute>} />
            <Route path="finance/students/:id" element={<PageRoute pageId="finance-dashboard"><StudentTuitionDetail /></PageRoute>} />
            <Route path="finance/payments" element={<PageRoute pageId="finance-payments"><Finance /></PageRoute>} />
            <Route path="finance/payments/new" element={<PageRoute pageId="finance-payments"><PaymentForm /></PageRoute>} />
            <Route path="finance/payments/:id" element={<PageRoute pageId="finance-payments"><PaymentDetail /></PageRoute>} />
            <Route path="finance/payments/:id/edit" element={<PageRoute pageId="finance-payments"><PaymentForm /></PageRoute>} />
            <Route path="reports" element={<PageRoute pageId="reports-analytics"><Reports /></PageRoute>} />
            <Route path="pedagogical-analytics" element={<PageRoute pageId="pedagogical-analytics"><PedagogicalAnalytics /></PageRoute>} />

            {/* Settings — admin/director only */}
            <Route path="forms-manager" element={<PageRoute pageId="settings"><FormsManager /></PageRoute>} />
            <Route path="forms-manager/new" element={<PageRoute pageId="settings"><FormManagerForm /></PageRoute>} />
            <Route path="forms-manager/:id/edit" element={<PageRoute pageId="settings"><FormManagerForm /></PageRoute>} />
            <Route path="analytics" element={<AnalyticsDashboard />} />
            <Route path="settings" element={<PageRoute pageId="settings"><Settings /></PageRoute>} />
            <Route path="settings/users/new" element={<PageRoute pageId="settings"><UserForm /></PageRoute>} />
            <Route path="settings/users/:id/edit" element={<PageRoute pageId="settings"><UserForm /></PageRoute>} />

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
    const portalRedirects = {
      student: '/student',
      parent: '/parent-portal',
      candidate: '/candidate',
    };
    return <Navigate to={portalRedirects[user?.role] || '/login'} replace />;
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
        path="/student/*"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentPortal />
          </ProtectedRoute>
        }
      />

      {/* Protected routes - Parent portal */}
      <Route
        path="/parent-portal/*"
        element={
          <ProtectedRoute allowedRoles={['parent']}>
            <ParentPortal />
          </ProtectedRoute>
        }
      />

      {/* Protected routes - Staff/Admin main app */}
      <Route
        path="*"
        element={
          <ProtectedRoute allowedRoles={['admin', 'director', 'daf', 'pedagogical_manager', 'pedagogy', 'admissions', 'staff']}>
            <MainApp />
          </ProtectedRoute>
        }
      />

      {/* Default redirect based on role */}
      <Route
        path="*"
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
