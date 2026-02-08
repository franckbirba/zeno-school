import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useAppStore } from './store/appStore';
import { initializeIntegrationsStore } from './store/integrationsStore';
import { Sidebar, Header } from './components/Layout';
import { initSecurityProgram } from './utils/initSecurityProgram';
import { configureIntegrations } from './services/integrations';
import { getModuleFromPath } from './config/routes';
import './utils/migrateLocalStorage';
import {
  Login,
  AuthCallback,
  Dashboard,
  Students,
  Attendance,
  Grades,
  EpitechActivitiesGrading,
  Finance,
  StudentPortal,
  ParentPortal,
  Admissions,
  Enrollments,
  InterviewSlots,
  CandidateSignup,
  CandidatePortal,
  Promotions,
  Events,
  Settings,
  Reports,
  Inventory,
  Career,
  Modules,
  Alumni,
  PedagogicalTeam,
  Teachers,
  Planning,
  Rooms,
  RetroPlanning,
  TeamDashboard,
  TemplateEditor,
  Templates,
  CRM,
  Documents,
  TemplateBuilder,
  Projects,
  Achievements,
  DataImport,
  FormsManager,
  DocumentValidation,
  PedagogicalAnalytics,
  QuizManagement,
  TIGManagement,
  ClassCouncils,
  DisciplinaryCouncils,
  BuildingsManagement,
  StudentProfile,
  FileExplorer
} from './pages';

function MainApp() {
  const { user } = useAuthStore();
  const store = useAppStore();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedSections, setExpandedSections] = useState(['academic', 'admissions-section']);

  // Get active module from current URL path
  const activeModule = getModuleFromPath(location.pathname);

  // Initialize security program data on first load
  useEffect(() => {
    const isInitialized = localStorage.getItem('security_program_initialized');
    if (!isInitialized) {
      initSecurityProgram(store);
      localStorage.setItem('security_program_initialized', 'true');
    }
  }, [store]);

  // Load integrations configuration on app startup
  useEffect(() => {
    const saved = localStorage.getItem('integrations_config');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        configureIntegrations(parsed);
        console.log('Configurations des intégrations chargées');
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
    <div className="min-h-screen bg-white">
      <Sidebar
        isOpen={sidebarOpen}
        activeModule={activeModule}
        expandedSections={expandedSections}
        toggleSection={toggleSection}
      />
      <div className={`transition-all duration-200 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />
        <main className="p-6">
          <Routes>
            {/* Dashboard */}
            <Route index element={<Dashboard />} />

            {/* Pedagogy */}
            <Route path="students" element={<Students />} />
            <Route path="students/:studentId" element={<StudentProfile />} />
            <Route path="promotions" element={<Promotions />} />
            <Route path="modules" element={<Modules />} />
            <Route path="projects" element={<Projects />} />
            <Route path="grades" element={<Grades />} />
            <Route path="epitech-grading" element={<EpitechActivitiesGrading />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="pedagogical-team" element={<PedagogicalTeam />} />
            <Route path="teachers" element={<Teachers />} />
            <Route path="planning" element={<Planning />} />
            <Route path="retro-planning" element={<RetroPlanning />} />
            <Route path="team-dashboard" element={<TeamDashboard />} />
            <Route path="template-editor" element={<TemplateEditor />} />
            <Route path="tig-management" element={<TIGManagement />} />
            <Route path="class-councils" element={<ClassCouncils />} />
            <Route path="disciplinary-councils" element={<DisciplinaryCouncils />} />

            {/* Admissions */}
            <Route path="admissions" element={<Admissions />} />
            <Route path="enrollments" element={<Enrollments />} />
            <Route path="interview-slots" element={<InterviewSlots />} />
            <Route path="quiz-management" element={<QuizManagement />} />
            <Route path="templates" element={<Templates />} />

            {/* CRM */}
            <Route path="crm" element={<CRM />} />
            <Route path="documents" element={<Documents />} />
            <Route path="file-explorer" element={<FileExplorer />} />
            <Route path="template-builder" element={<TemplateBuilder />} />
            <Route path="document-validation" element={<DocumentValidation />} />

            {/* Campus */}
            <Route path="events" element={<Events />} />
            <Route path="rooms" element={<Rooms />} />
            <Route path="buildings" element={<BuildingsManagement />} />
            <Route path="inventory" element={<Inventory />} />

            {/* Career */}
            <Route path="career" element={<Career />} />
            <Route path="alumni" element={<Alumni />} />
            <Route path="achievements" element={<Achievements />} />

            {/* Finance & Reports */}
            <Route path="finance" element={<Finance />} />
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
          <ProtectedRoute allowedRoles={['admin', 'director', 'daf', 'pedagogy', 'staff']}>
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
