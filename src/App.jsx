import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useAppStore } from './store/appStore';
import { initializeIntegrationsStore } from './store/integrationsStore';
import useNavigationStore from './store/navigationStore';
import { Sidebar, Header } from './components/Layout';
import { initSecurityProgram } from './utils/initSecurityProgram';
import { configureIntegrations } from './services/integrations';
import './utils/migrateLocalStorage'; // Load migration utilities
import {
  Login,
  AuthCallback,
  Dashboard,
  Students,
  Attendance,
  Grades,
  Finance,
  StudentPortal,
  ParentPortal,
  Admissions,
  Enrollments,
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
import CandidateSignup from './pages/CandidateSignup';
import CandidatePortal from './pages/CandidatePortal';
import EpitechActivitiesGrading from './pages/EpitechActivitiesGrading';
import InterviewSlots from './pages/InterviewSlots';

const MODULE_LABELS = {
  dashboard: 'Tableau de bord',
  students: 'Gestion des Étudiants',
  promotions: 'Promotions',
  modules: 'Modules & Cursus',
  projects: 'Projets Étudiants',
  grades: 'Notation',
  'epitech-grading': 'Notation Epitech',
  attendance: 'Assiduité',
  'pedagogical-team': 'Équipe Pédagogique',
  teachers: 'Gestion des Enseignants',
  planning: 'Planning & Planification',
  'retro-planning': 'Rétro Planning',
  'team-dashboard': 'Dashboard Équipe',
  'template-editor': 'Templates de Rétro Planning',
  admissions: 'Admissions',
  enrollments: 'Inscriptions',
  'interview-slots': 'Créneaux d\'entretien',
  templates: 'Templates Messages',
  crm: 'Contacts',
  documents: 'Documents & Templates',
  'file-explorer': 'Explorateur de Fichiers',
  'template-builder': 'PDF Template Builder',
  events: 'Événements',
  rooms: 'Gestion des Salles',
  buildings: 'Gestion des Bâtiments',
  inventory: 'Inventaire',
  'career-center': 'Career Center',
  alumni: 'Réseau Alumni',
  achievements: 'Achievements & Gamification',
  finance: 'Finance',
  reports: 'Rapports',
  settings: 'Paramètres',
  'integrations-settings': 'Intégrations',
  'data-import': 'Import/Export de Données',
  'forms-manager': 'Gestion des Formulaires',
  'document-validation': 'Validation Documents',
  'pedagogical-analytics': 'Analytics Pédagogiques',
  'quiz-management': 'Gestion des QCM',
  'tig-management': 'Gestion des TIG',
  'class-councils': 'Conseils de Classe',
  'disciplinary-councils': 'Conseils de Discipline',
  'student-profile': 'Profil Étudiant',
};

function MainApp() {
  const { user } = useAuthStore();
  const store = useAppStore();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeModule, setActiveModule] = useState('dashboard');
  const [expandedSections, setExpandedSections] = useState(['academic', 'admissions-section']);
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  // Navigation function to view student profile
  const handleViewStudentProfile = (studentId) => {
    setSelectedStudentId(studentId);
    setActiveModule('student-profile');
  };

  // Navigation back from student profile
  const handleBackFromStudentProfile = () => {
    setSelectedStudentId(null);
    setActiveModule('students');
  };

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

  // Initialize navigation store with setActiveModule callback
  useEffect(() => {
    useNavigationStore.getState().initialize(setActiveModule);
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

  // Render the active module content
  const renderContent = () => {
    switch (activeModule) {
      case 'dashboard':
        return <Dashboard />;
      case 'students':
        return <Students onViewProfile={handleViewStudentProfile} />;
      case 'student-profile':
        return <StudentProfile studentId={selectedStudentId} onBack={handleBackFromStudentProfile} />;
      case 'attendance':
        return <Attendance />;
      case 'grades':
        return <Grades />;
      case 'epitech-grading':
        return <EpitechActivitiesGrading />;
      case 'finance':
        return <Finance />;
      case 'admissions':
        return <Admissions />;
      case 'enrollments':
        return <Enrollments />;
      case 'interview-slots':
        return <InterviewSlots />;
      case 'templates':
        return <Templates />;
      case 'crm':
        return <CRM />;
      case 'documents':
        return <Documents />;
      case 'file-explorer':
        return <FileExplorer />;
      case 'template-builder':
        return <TemplateBuilder />;
      case 'promotions':
        return <Promotions />;
      case 'projects':
        return <Projects />;
      case 'pedagogical-team':
        return <PedagogicalTeam />;
      case 'teachers':
        return <Teachers />;
      case 'planning':
        return <Planning />;
      case 'retro-planning':
        return <RetroPlanning />;
      case 'team-dashboard':
        return <TeamDashboard />;
      case 'template-editor':
        return <TemplateEditor />;
      case 'events':
        return <Events />;
      case 'rooms':
        return <Rooms />;
      case 'buildings':
        return <BuildingsManagement />;
      case 'settings':
        return <Settings />;
      case 'integrations-settings':
        return <Settings />;
      case 'reports':
        return <Reports />;
      case 'inventory':
        return <Inventory />;
      case 'career-center':
        return <Career />;
      case 'modules':
        return <Modules />;
      case 'alumni':
        return <Alumni />;
      case 'achievements':
        return <Achievements />;
      case 'data-import':
        return <DataImport />;
      case 'forms-manager':
        return <FormsManager />;
      case 'document-validation':
        return <DocumentValidation />;
      case 'pedagogical-analytics':
        return <PedagogicalAnalytics />;
      case 'quiz-management':
        return <QuizManagement />;
      case 'tig-management':
        return <TIGManagement />;
      case 'class-councils':
        return <ClassCouncils />;
      case 'disciplinary-councils':
        return <DisciplinaryCouncils />;
      default:
        return (
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-4 bg-gray-100 rounded-xl flex items-center justify-center">
                <span className="text-2xl text-gray-400">?</span>
              </div>
              <h2 className="heading-3 mb-2">Module en développement</h2>
              <p className="text-gray-500">Cette section sera bientôt disponible.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Sidebar
        isOpen={sidebarOpen}
        activeModule={activeModule}
        setActiveModule={setActiveModule}
        expandedSections={expandedSections}
        toggleSection={toggleSection}
      />
      <div className={`transition-all duration-200 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          activeModuleLabel={MODULE_LABELS[activeModule] || activeModule}
        />
        <main className="p-6">
          {renderContent()}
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
