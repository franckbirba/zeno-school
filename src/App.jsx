import React, { useState, useEffect, useMemo } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useAppStore } from './store/appStore';
import { useApiStore } from './store/apiStore';
import { initializeIntegrationsStore } from './store/integrationsStore';
import { Sidebar, Header } from './components/Layout';
import { configureIntegrations } from './services/integrations';
import { ChatProvider } from './contexts/ChatContext';
import { getPortalFromHostname, getPortalUrl, isRoleAllowedOnPortal, getPortalForRole, PORTAL_CONFIG } from './config/portal';
import './utils/migrateLocalStorage';

// DEV ONLY - Role Switcher (now integrated in Header user menu)
// import { RoleSwitcher } from './components/dev';
import { ZenoDevTool, DemoRunner } from './components/dev';
import {
  Login,
  AuthCallback,
  PortalLogin,
  Dashboard,
  StudentsDataset,
  StudentForm,
  Attendance,
  Grades,
  StudentGradesPage,
  GradeEntryPage,
  CompetencyGradeEntryPage,
  EpitechActivitiesGrading,
  ModuleDetailPage,
  BaremeEntryPage,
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
  PartnerPortal,
  AlumniPortal,
  PortalLanding,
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
  BookingPage,
  Settings,
  Reports,
  CareerDataset,
  ModulesDataset,
  CursusDataset,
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
  InternshipsDataset,
  InternshipDetail,
  InternshipForm,
  JobOfferForm,
  AlumniForm,
  AlumniDetail,
  AchievementForm,
  ExperienceForm,
  MeetingSlotsDataset,
  MeetingSlotForm,
  MeetingSlotDetail,
  MeetingInvitePage,
  PartnersDataset,
  PartnerForm,
  PartnerDetail,
  ImportPage,
  FormsManager,
  FormManagerForm,
  DocumentValidation,
  DocumentValidationDetail,
  TemplateConfigForm,
  PedagogicalAnalytics,
  DropoutDashboard,
  QuizzesDataset,
  TIGDataset,
  TIGDetail,
  TIGTypesConfig,
  TIGTypeForm,
  TIGAssignForm,
  ClassCouncilsDataset,
  ClassCouncilDetail,
  ClassCouncilForm,
  ClassCouncilSession,
  DisciplinaryCouncilsDataset,
  DisciplinaryCouncilDetail,
  DisciplinaryCouncilForm,
  IncidentForm,
  InterventionForm,
  EvaluationForm,
  BuildingsDataset,
  BuildingForm,
  EventsDataset,
  EventForm,
  EventDetail,
  EventCheckin,
  RoomsDataset,
  RoomForm,
  InventoryDataset,
  InventoryForm,
  StudentProfile,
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
  UserForm,
  PedagogyDashboard,
  AdmissionsDashboard,
  CampusDashboard,
  CareerDashboard,
} from './pages';
import { FormsDataset, FormBuilder as FormBuilderPage, FormDetail as FormDetailPage, FormPreview as FormPreviewPage } from './pages/forms';
import { AnalyticsDashboard } from './pages/analytics';
import {
  MarketingDashboard,
  MarketingPipeline,
  MarketingFunnels,
  MarketingPersonas,
  MarketingAnalyticsGA4,
  MarketingSocialSeo,
  MarketingEmailAutomation,
  MarketingUTMBuilder,
  UTMLinksDataset,
  UTMLinkDetail,
  MarketingUnifiedJourney,
  MarketingArchitecture,
  AutomationsDataset,
  AutomationDetail,
  AutomationForm,
} from './pages/marketing';

// Redirect home to user's first available app dashboard
const APP_DASHBOARD_MAP = [
  { teamSlugs: ['pedagogy'], path: '/pedagogy-dashboard' },
  { teamSlugs: ['admission', 'admissions'], path: '/admissions-dashboard' },
  { teamSlugs: ['crm', 'marketing', 'communication'], path: '/marketing/dashboard' },
  { teamSlugs: ['campus'], path: '/campus-dashboard' },
  { teamSlugs: ['career'], path: '/career-dashboard' },
  { teamSlugs: ['project-mgmt', 'projects'], path: '/team-dashboard' },
  { teamSlugs: ['finance'], path: '/finance/analytics' },
];

function useHomeDashboard() {
  const { user } = useAuthStore();
  const allTeams = useApiStore(state => state.teams);
  const isAdmin = user?.role === 'admin' || user?.role === 'director';
  const userTeams = (user?.teams || []).map(t => typeof t === 'string' ? t : t.slug).filter(Boolean);

  if (isAdmin) return '/pedagogy-dashboard';

  // Find the first dashboard the user has access to
  const userTeamSlugs = new Set(userTeams);
  const userTeamObjects = (allTeams || []).filter(t => userTeamSlugs.has(t.slug));
  const userModuleIds = new Set(userTeamObjects.flatMap(t => t.modules || []));

  for (const app of APP_DASHBOARD_MAP) {
    if (!app.teamSlugs.some(slug => userTeams.includes(slug))) continue;
    // Check that the dashboard pageId is accessible
    const pageId = app.path.replace('/', '').replace(/\//g, '-');
    const hasAccess = userModuleIds.has(pageId) ||
      Object.entries(GROUP_TO_PAGES).some(([group, pages]) => userModuleIds.has(group) && pages.includes(pageId));
    if (hasAccess) return app.path;
  }

  // Fallback: first app the user has team access to (skip access check — will land on the dashboard)
  for (const app of APP_DASHBOARD_MAP) {
    if (app.teamSlugs.some(slug => userTeams.includes(slug))) {
      return app.path;
    }
  }

  return '/pedagogy-dashboard';
}

function HomeRedirect() {
  const location = useLocation();
  const target = useHomeDashboard();

  // Prevent infinite redirect
  if (location.pathname === target || location.pathname !== '/') return null;
  return <Navigate to={target} replace />;
}

// Page-level access: maps group IDs → individual page IDs (mirrors server/src/middleware/auth.js)
const GROUP_TO_PAGES = {
  'pedagogy':     ['students', 'promotions', 'cursus', 'modules', 'projects', 'grades', 'epitech-grading', 'attendance', 'pedagogical-team', 'teachers', 'tig-management', 'class-councils', 'disciplinary-councils', 'pedagogical-analytics', 'dropout-scoring'],
  'project-mgmt': ['planning', 'retro-planning', 'team-dashboard', 'planning-templates'],
  'admissions':   ['admissions-pipeline', 'enrollments', 'interview-slots', 'quiz-management'],
  'crm':          ['crm-contacts', 'partners', 'templates', 'documents', 'file-explorer', 'template-builder', 'document-validation'],
  'campus':       ['events', 'rooms', 'buildings', 'inventory', 'meeting-slots'],
  'career':       ['career-center', 'internships', 'alumni', 'achievements'],
  'finance':      ['finance-dashboard', 'finance-payments', 'finance-schedule', 'finance-import'],
  'reports':      ['reports-analytics'],
  'marketing':    ['marketing-dashboard', 'marketing-pipeline', 'marketing-funnels', 'marketing-personas', 'marketing-analytics', 'marketing-social-seo', 'marketing-automations', 'marketing-email', 'marketing-utm', 'marketing-journey', 'marketing-architecture', 'forms'],
};

// Shared rights → pages they grant access to (mirrors server RIGHT_TO_PAGES)
const RIGHT_TO_PAGES = {
  'crm':       ['crm-contacts', 'partners', 'templates', 'documents', 'file-explorer', 'template-builder', 'document-validation'],
  'projects':  ['planning', 'retro-planning', 'team-dashboard', 'planning-templates'],
  'documents': ['documents', 'file-explorer', 'template-builder', 'document-validation'],
  'reports':   ['reports-analytics'],
  'marketing': ['marketing-dashboard', 'marketing-pipeline', 'marketing-funnels', 'marketing-personas', 'marketing-analytics', 'marketing-social-seo', 'marketing-automations', 'marketing-email', 'marketing-utm', 'marketing-journey', 'marketing-architecture', 'forms'],
};

// Route guard — redirects to user's home dashboard if access denied (never to "/" to avoid redirect loops)
function PageRoute({ pageId, children }) {
  const { user } = useAuthStore();
  const allTeams = useApiStore(state => state.teams);
  const homeDashboard = useHomeDashboard();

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

  if (!hasAccess) return <Navigate to={homeDashboard} replace />;
  return children;
}

function MainApp() {
  const { user, restoreDevRole, theme } = useAuthStore();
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
      if (window.innerWidth < 768) {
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

  // Portal-aware routing: if user's role doesn't match the current subdomain portal,
  // redirect them to the correct subdomain.
  const currentPortal = getPortalFromHostname();

  const needsSubdomainRedirect = currentPortal === 'staff' && user?.role && !isRoleAllowedOnPortal(user.role, 'staff');
  const redirectPortalUrl = useMemo(() => {
    if (!needsSubdomainRedirect) return null;
    const correctPortal = getPortalForRole(user.role);
    return getPortalUrl(correctPortal, '/');
  }, [needsSubdomainRedirect, user?.role]);

  useEffect(() => {
    if (redirectPortalUrl && redirectPortalUrl !== '/') {
      window.location.href = redirectPortalUrl;
    }
  }, [redirectPortalUrl]);

  if (needsSubdomainRedirect) {
    if (redirectPortalUrl && redirectPortalUrl !== '/') {
      return null; // Waiting for redirect
    }
    // Legacy fallback: role-based path redirect (when subdomains aren't configured)
    const legacyRedirects = {
      student: '/student',
      parent: '/parent-portal',
      partner: '/partner-portal',
      alumni: '/alumni-portal',
    };
    if (legacyRedirects[user?.role]) {
      return <Navigate to={legacyRedirects[user.role]} replace />;
    }
  }

  // Key forces full remount when role/teams change (role switcher support)
  const layoutKey = `${user?.role}-${(user?.teams || []).join(',')}`;

  return (
    <div key={layoutKey} className="h-screen flex overflow-hidden bg-[var(--bg-base)]">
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
        <main className="absolute inset-0 overflow-y-auto overflow-x-hidden px-3 py-3 md:px-6 md:py-6 lg:px-8 lg:py-8">
          <Routes>
            {/* Redirect home to user's first app dashboard */}
            <Route index element={<HomeRedirect />} />

            {/* App Dashboards */}
            {/* Dashboards are always accessible — sidebar controls visibility, no PageRoute guard */}
            <Route path="pedagogy-dashboard" element={<PedagogyDashboard />} />
            <Route path="admissions-dashboard" element={<AdmissionsDashboard />} />
            <Route path="campus-dashboard" element={<CampusDashboard />} />
            <Route path="career-dashboard" element={<CareerDashboard />} />

            {/* Pedagogy */}
            <Route path="students" element={<PageRoute pageId="students"><StudentsDataset /></PageRoute>} />
            <Route path="students/new" element={<PageRoute pageId="students"><StudentForm /></PageRoute>} />
            <Route path="students/import" element={<PageRoute pageId="students"><ImportPage /></PageRoute>} />
            <Route path="students/:id" element={<PageRoute pageId="students"><StudentProfile /></PageRoute>} />
            <Route path="students/:id/edit" element={<StudentForm />} />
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
            <Route path="cursus" element={<CursusDataset />} />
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
            <Route path="grades/modules/:code/baremes/:baremeId/entry" element={<BaremeEntryPage />} />
            <Route path="grades/modules/:code" element={<ModuleDetailPage />} />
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
            <Route path="tig-management/:id" element={<TIGDetail />} />
            <Route path="class-councils" element={<ClassCouncilsDataset />} />
            <Route path="class-councils/new" element={<ClassCouncilForm />} />
            <Route path="class-councils/import" element={<ImportPage entity="classCouncils" />} />
            <Route path="class-councils/:id/edit" element={<ClassCouncilForm />} />
            <Route path="class-councils/:id/session" element={<ClassCouncilSession />} />
            <Route path="class-councils/:id" element={<ClassCouncilDetail />} />
            <Route path="disciplinary-councils" element={<DisciplinaryCouncilsDataset />} />
            <Route path="disciplinary-councils/new" element={<IncidentForm />} />
            <Route path="disciplinary-councils/import" element={<ImportPage entity="disciplinaryCouncils" />} />
            <Route path="disciplinary-councils/:id" element={<DisciplinaryCouncilDetail />} />
            <Route path="disciplinary-councils/:id/edit" element={<DisciplinaryCouncilForm />} />

            {/* Messages - Unified for all teams */}
            <Route path="messages" element={<Messages />} />

            {/* Admissions */}
            <Route path="admissions" element={<PageRoute pageId="admissions-pipeline"><Admissions /></PageRoute>} />
            <Route path="campaigns" element={<PageRoute pageId="campaigns"><CampaignsDataset /></PageRoute>} />
            <Route path="campaigns/new" element={<PageRoute pageId="campaigns"><CampaignForm /></PageRoute>} />
            <Route path="campaigns/:id" element={<PageRoute pageId="campaigns"><CampaignDetail /></PageRoute>} />
            <Route path="campaigns/import" element={<PageRoute pageId="campaigns"><ImportPage /></PageRoute>} />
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
            <Route path="events/:id" element={<PageRoute pageId="events"><EventDetail /></PageRoute>} />
            <Route path="events/:id/edit" element={<PageRoute pageId="events"><EventForm /></PageRoute>} />
            <Route path="events/:id/checkin" element={<PageRoute pageId="events"><EventCheckin /></PageRoute>} />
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
            <Route path="meeting-slots" element={<PageRoute pageId="meeting-slots"><MeetingSlotsDataset /></PageRoute>} />
            <Route path="meeting-slots/invite" element={<PageRoute pageId="meeting-slot-invite"><MeetingInvitePage /></PageRoute>} />
            <Route path="meeting-slots/new" element={<PageRoute pageId="meeting-slot-new"><MeetingSlotForm /></PageRoute>} />
            <Route path="meeting-slots/:id" element={<PageRoute pageId="meeting-slot-detail"><MeetingSlotDetail /></PageRoute>} />
            <Route path="meeting-slots/:id/edit" element={<PageRoute pageId="meeting-slot-edit"><MeetingSlotForm /></PageRoute>} />
            <Route path="meeting-slots/import" element={<PageRoute pageId="meeting-slots"><ImportPage /></PageRoute>} />

            {/* Career */}
            <Route path="career" element={<PageRoute pageId="career-center"><CareerDataset /></PageRoute>} />
            <Route path="career/offers/import" element={<PageRoute pageId="career-center"><ImportPage entity="jobOffers" /></PageRoute>} />
            <Route path="career/offers/new" element={<PageRoute pageId="career-center"><JobOfferForm /></PageRoute>} />
            <Route path="career/offers/:id" element={<PageRoute pageId="career-center"><JobOfferForm /></PageRoute>} />
            <Route path="career/offers/:id/edit" element={<PageRoute pageId="career-center"><JobOfferForm /></PageRoute>} />
            {/* Internships */}
            <Route path="internships" element={<PageRoute pageId="internships"><InternshipsDataset /></PageRoute>} />
            <Route path="internships/new" element={<PageRoute pageId="internships"><InternshipForm /></PageRoute>} />
            <Route path="internships/:id" element={<PageRoute pageId="internships"><InternshipDetail /></PageRoute>} />
            <Route path="internships/:id/edit" element={<PageRoute pageId="internships"><InternshipForm /></PageRoute>} />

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
            <Route path="achievements/import" element={<PageRoute pageId="achievements"><ImportPage /></PageRoute>} />
            <Route path="achievements/:id" element={<PageRoute pageId="achievements"><AchievementForm /></PageRoute>} />
            <Route path="achievements/:id/edit" element={<PageRoute pageId="achievements"><AchievementForm /></PageRoute>} />

            {/* Partners */}
            <Route path="partners" element={<PageRoute pageId="partners"><PartnersDataset /></PageRoute>} />
            <Route path="partners/new" element={<PageRoute pageId="partners"><PartnerForm /></PageRoute>} />
            <Route path="partners/import" element={<PageRoute pageId="partners"><ImportPage /></PageRoute>} />
            <Route path="partners/:id" element={<PageRoute pageId="partners"><PartnerDetail /></PageRoute>} />
            <Route path="partners/:id/edit" element={<PageRoute pageId="partners"><PartnerForm /></PageRoute>} />

            {/* Finance & Reports */}
            <Route path="finance" element={<PageRoute pageId="finance-dashboard"><Finance /></PageRoute>} />
            <Route path="finance/import" element={<PageRoute pageId="finance-import"><ImportPaymentsPage /></PageRoute>} />
            <Route path="finance/import/:importType" element={<PageRoute pageId="finance-import"><ImportPaymentsPage /></PageRoute>} />
            <Route path="finance/schedule" element={<PageRoute pageId="finance-schedule"><InstallmentSchedule /></PageRoute>} />
            <Route path="finance/installments/new" element={<PageRoute pageId="finance-schedule"><InstallmentForm /></PageRoute>} />
            <Route path="finance/installments/:id" element={<PageRoute pageId="finance-schedule"><InstallmentForm /></PageRoute>} />
            <Route path="finance/installments/:id/edit" element={<PageRoute pageId="finance-schedule"><InstallmentForm /></PageRoute>} />
            <Route path="finance/analytics" element={<FinancialDashboard />} />
            <Route path="finance/students/:id" element={<PageRoute pageId="finance-dashboard"><StudentTuitionDetail /></PageRoute>} />
            <Route path="finance/payments" element={<PageRoute pageId="finance-payments"><Finance /></PageRoute>} />
            <Route path="finance/payments/new" element={<PageRoute pageId="finance-payments"><PaymentForm /></PageRoute>} />
            <Route path="finance/payments/:id" element={<PageRoute pageId="finance-payments"><PaymentDetail /></PageRoute>} />
            <Route path="finance/payments/:id/edit" element={<PageRoute pageId="finance-payments"><PaymentForm /></PageRoute>} />
            <Route path="reports" element={<PageRoute pageId="reports-analytics"><Reports /></PageRoute>} />
            <Route path="pedagogical-analytics" element={<PageRoute pageId="pedagogical-analytics"><PedagogicalAnalytics /></PageRoute>} />
            <Route path="dropout-scoring" element={<PageRoute pageId="dropout-scoring"><DropoutDashboard /></PageRoute>} />

            {/* Marketing Intelligence */}
            <Route path="marketing/dashboard" element={<MarketingDashboard />} />
            <Route path="marketing/pipeline" element={<PageRoute pageId="marketing-pipeline"><MarketingPipeline /></PageRoute>} />
            <Route path="marketing/funnels" element={<PageRoute pageId="marketing-funnels"><MarketingFunnels /></PageRoute>} />
            <Route path="marketing/personas" element={<PageRoute pageId="marketing-personas"><MarketingPersonas /></PageRoute>} />
            <Route path="marketing/analytics" element={<PageRoute pageId="marketing-analytics"><MarketingAnalyticsGA4 /></PageRoute>} />
            <Route path="marketing/social-seo" element={<PageRoute pageId="marketing-social-seo"><MarketingSocialSeo /></PageRoute>} />
            <Route path="marketing/social-seo/instagram/import" element={<PageRoute pageId="marketing-social-seo"><ImportPage entity="instagramPosts" /></PageRoute>} />
            <Route path="marketing/social-seo/linkedin/import" element={<PageRoute pageId="marketing-social-seo"><ImportPage entity="linkedinPosts" /></PageRoute>} />
            <Route path="marketing/social-seo/facebook/import" element={<PageRoute pageId="marketing-social-seo"><ImportPage entity="facebookPosts" /></PageRoute>} />
            <Route path="marketing/social-seo/tiktok/import" element={<PageRoute pageId="marketing-social-seo"><ImportPage entity="tiktokPosts" /></PageRoute>} />
            <Route path="marketing/social-seo/youtube/import" element={<PageRoute pageId="marketing-social-seo"><ImportPage entity="youtubePosts" /></PageRoute>} />
            <Route path="marketing/social-seo/gbp/import" element={<PageRoute pageId="marketing-social-seo"><ImportPage entity="gbpReviews" /></PageRoute>} />
            <Route path="marketing/email" element={<PageRoute pageId="marketing-email"><MarketingEmailAutomation /></PageRoute>} />
            <Route path="marketing/utm-links" element={<PageRoute pageId="marketing-utm-links"><UTMLinksDataset /></PageRoute>} />
            <Route path="marketing/utm-links/new" element={<PageRoute pageId="marketing-utm-links"><MarketingUTMBuilder /></PageRoute>} />
            <Route path="marketing/utm-links/import" element={<PageRoute pageId="marketing-utm-links"><ImportPage entity="utmLinks" /></PageRoute>} />
            <Route path="marketing/utm-links/:id" element={<PageRoute pageId="marketing-utm-links"><UTMLinkDetail /></PageRoute>} />
            <Route path="marketing/journey" element={<PageRoute pageId="marketing-journey"><MarketingUnifiedJourney /></PageRoute>} />
            <Route path="marketing/architecture" element={<PageRoute pageId="marketing-architecture"><MarketingArchitecture /></PageRoute>} />
            <Route path="marketing/automations" element={<PageRoute pageId="marketing-automations"><AutomationsDataset /></PageRoute>} />
            <Route path="marketing/automations/new" element={<PageRoute pageId="marketing-automations"><AutomationForm /></PageRoute>} />
            <Route path="marketing/automations/import" element={<PageRoute pageId="marketing-automations"><ImportPage /></PageRoute>} />
            <Route path="marketing/automations/:id" element={<PageRoute pageId="marketing-automations"><AutomationDetail /></PageRoute>} />
            <Route path="marketing/automations/:id/edit" element={<PageRoute pageId="marketing-automations"><AutomationForm /></PageRoute>} />

            {/* Forms — Form Builder System */}
            <Route path="forms" element={<FormsDataset />} />
            <Route path="forms/import" element={<ImportPage />} />
            <Route path="forms/new" element={<FormBuilderPage />} />
            <Route path="forms/:id" element={<FormDetailPage />} />
            <Route path="forms/:id/edit" element={<FormBuilderPage />} />
            <Route path="forms/:id/preview" element={<FormPreviewPage />} />

            {/* Settings — admin/director only (legacy forms-manager kept for backward compat) */}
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

// Cross-subdomain redirect — navigates via window.location to a different portal
function PortalRedirect({ to }) {
  const url = getPortalUrl(to, '/');
  useEffect(() => {
    if (url && url !== '/') {
      window.location.href = url;
    }
  }, [url]);
  return null;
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
      partner: '/partner-portal',
      alumni: '/alumni-portal',
    };
    return <Navigate to={portalRedirects[user?.role] || '/login'} replace />;
  }

  return children;
}

function App() {
  const { isAuthenticated, user, restoreDevRole } = useAuthStore();
  const currentPortal = getPortalFromHostname();

  // DEV MODE: Restore dev role override on app mount
  useEffect(() => {
    if (import.meta.env.DEV) {
      restoreDevRole();
    }
  }, [restoreDevRole]);

  // Portal-aware routing: when on a specific subdomain, render only that portal
  const renderPortalRoutes = () => {
    // If user is on a non-staff portal subdomain and authenticated,
    // verify their role matches the portal — redirect is handled by PortalRedirect below
    if (currentPortal !== 'staff' && isAuthenticated && user?.role) {
      if (!isRoleAllowedOnPortal(user.role, currentPortal)) {
        return <PortalRedirect to={getPortalForRole(user.role)} />;
      }
    }

    switch (currentPortal) {
      case 'student':
        return (
          <Routes>
            {!isAuthenticated && <Route path="/" element={<PortalLanding portal="student" />} />}
            <Route path="/login" element={!isAuthenticated ? <PortalLogin portal="student" /> : <Navigate to="/" replace />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/*" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentPortal />
              </ProtectedRoute>
            } />
          </Routes>
        );

      case 'parent':
        return (
          <Routes>
            {!isAuthenticated && <Route path="/" element={<PortalLanding portal="parent" />} />}
            <Route path="/login" element={!isAuthenticated ? <PortalLogin portal="parent" /> : <Navigate to="/" replace />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/*" element={
              <ProtectedRoute allowedRoles={['parent']}>
                <ParentPortal />
              </ProtectedRoute>
            } />
          </Routes>
        );

      case 'alumni':
        return (
          <Routes>
            {!isAuthenticated && <Route path="/" element={<PortalLanding portal="alumni" />} />}
            <Route path="/login" element={!isAuthenticated ? <PortalLogin portal="alumni" /> : <Navigate to="/" replace />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/*" element={
              <ProtectedRoute allowedRoles={['alumni']}>
                <AlumniPortal />
              </ProtectedRoute>
            } />
          </Routes>
        );

      case 'partner':
        return (
          <Routes>
            {!isAuthenticated && <Route path="/" element={<PortalLanding portal="partner" />} />}
            <Route path="/login" element={!isAuthenticated ? <PortalLogin portal="partner" /> : <Navigate to="/" replace />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/*" element={
              <ProtectedRoute allowedRoles={['partner']}>
                <PartnerPortal />
              </ProtectedRoute>
            } />
          </Routes>
        );

      case 'candidate':
        return (
          <Routes>
            {!isAuthenticated && <Route path="/" element={<PortalLanding portal="candidate" />} />}
            <Route path="/login" element={!isAuthenticated ? <PortalLogin portal="candidate" /> : <Navigate to="/" replace />} />
            <Route path="/signup" element={<CandidateSignup />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/*" element={
              <ProtectedRoute allowedRoles={['candidate']}>
                <CandidatePortal />
              </ProtectedRoute>
            } />
          </Routes>
        );

      case 'staff':
      default:
        // Staff portal — its own landing + login + full admin app
        return (
          <Routes>
            <Route path="/login" element={!isAuthenticated ? <PortalLogin portal="staff" /> : <Navigate to="/" replace />} />
            <Route path="/auth/callback" element={<AuthCallback />} />
            <Route path="/book/:token" element={<BookingPage />} />

            {/* Legacy path-based portal routes (backward compat for role switcher + préprod without subdomains) */}
            <Route path="/candidate" element={
              <ProtectedRoute allowedRoles={['candidate']}>
                <CandidatePortal />
              </ProtectedRoute>
            } />
            <Route path="/student/*" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentPortal />
              </ProtectedRoute>
            } />
            <Route path="/parent-portal/*" element={
              <ProtectedRoute allowedRoles={['parent']}>
                <ParentPortal />
              </ProtectedRoute>
            } />
            <Route path="/partner-portal/*" element={
              <ProtectedRoute allowedRoles={['partner']}>
                <PartnerPortal />
              </ProtectedRoute>
            } />
            <Route path="/alumni-portal/*" element={
              <ProtectedRoute allowedRoles={['alumni']}>
                <AlumniPortal />
              </ProtectedRoute>
            } />

            {/* Staff/Admin main app (catch-all) — unauthenticated users see landing */}
            <Route path="/*" element={!isAuthenticated ? <PortalLanding portal="staff" /> : (
              <ProtectedRoute allowedRoles={['admin', 'director', 'daf', 'pedagogical_manager', 'pedagogy', 'admissions', 'staff']}>
                <MainApp />
              </ProtectedRoute>
            )} />
          </Routes>
        );
    }
  };

  return (
    <ChatProvider>
      {renderPortalRoutes()}
      {import.meta.env.DEV && <ZenoDevTool />}
      <DemoRunner />
    </ChatProvider>
  );
}

export default App;
