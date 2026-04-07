import React, { useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Home, Users, GraduationCap, BookOpen, ClipboardCheck,
  Calendar, Building2, Briefcase, DollarSign, Settings,
  UserCircle, Heart, Package,
  Users2, Network, BarChart3, UserCheck, CalendarClock,
  Target, FileEdit, FileText, MessageSquare,
  Trophy, UserCog, Cpu, ClipboardList,
  Layers, Wallet, Upload, TrendingUp, Receipt,
  Award, Clock, CalendarCheck, FolderTree,
  Scale, Gavel, HardHat, AlertTriangle
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useApiStore } from '../../store/apiStore';

// ─── ZENO APPS ─────────────────────────────────────────────────────────────
// Each app maps to a team. The sidebar shows the current app's pages.
// Admin/Director sees all apps via the app switcher.

export const ZENO_APPS = [
  {
    id: 'pedagogy',
    label: 'Pédagogie',
    subtitle: 'Suivi académique',
    icon: GraduationCap,
    teamSlugs: ['pedagogy'],
    pages: [
      { id: 'pedagogy-dashboard', label: 'Tableau de bord', icon: Home, path: '/pedagogy-dashboard' },
      { id: 'attendance', label: 'Assiduité', icon: Calendar, path: '/attendance' },
      { id: 'grades', label: 'Notation', icon: ClipboardCheck, path: '/grades' },
      { id: 'epitech-grading', label: 'Notation Epitech', icon: Cpu, path: '/epitech-grading' },
      { id: 'students', label: 'Étudiants', icon: Users, path: '/students' },
      { id: 'promotions', label: 'Promotions', icon: Users2, path: '/promotions' },
      { id: 'cursus', label: 'Cursus', icon: FolderTree, path: '/cursus' },
      { id: 'modules', label: 'Modules', icon: BookOpen, path: '/modules' },
      { id: 'projects', label: 'Projets', icon: Target, path: '/projects' },
      { id: 'class-councils', label: 'Conseils de Classe', icon: Scale, path: '/class-councils' },
      { id: 'disciplinary-councils', label: 'Conseils Discipline', icon: Gavel, path: '/disciplinary-councils' },
      { id: 'tig-management', label: 'TIG', icon: HardHat, path: '/tig-management' },
      { id: 'pedagogical-analytics', label: 'Analytics', icon: BarChart3, path: '/pedagogical-analytics' },
      { id: 'dropout-scoring', label: 'Décrochage', icon: AlertTriangle, path: '/dropout-scoring' },
      { id: 'pedagogical-team', label: 'Équipe Pédago', icon: UserCheck, path: '/pedagogical-team' },
      { id: 'teachers', label: 'Enseignants', icon: UserCog, path: '/teachers' },
    ],
  },
  {
    id: 'admissions',
    label: 'Admissions',
    subtitle: 'Pipeline candidats',
    icon: UserCircle,
    teamSlugs: ['admission', 'admissions'],
    pages: [
      { id: 'admissions-dashboard', label: 'Tableau de bord', icon: Home, path: '/admissions-dashboard' },
      { id: 'admissions-pipeline', label: 'Pipeline', icon: UserCircle, path: '/admissions' },
      { id: 'campaigns', label: 'Campagnes', icon: Target, path: '/campaigns' },
      { id: 'enrollments', label: 'Inscriptions', icon: ClipboardCheck, path: '/enrollments' },
      { id: 'interview-slots', label: 'Entretiens', icon: Calendar, path: '/interview-slots' },
      { id: 'quiz-management', label: 'QCM & Tests', icon: ClipboardList, path: '/quiz-management' },
    ],
  },
  {
    id: 'communication',
    label: 'Communication',
    subtitle: 'Marketing & CRM',
    icon: MessageSquare,
    teamSlugs: ['crm', 'marketing', 'communication'],
    pages: [
      { id: 'marketing-dashboard', label: 'Tableau de bord', icon: Home, path: '/marketing/dashboard' },
      { id: 'crm-contacts', label: 'Contacts', icon: Users, path: '/crm' },
      { id: 'partners', label: 'Partenaires', icon: Building2, path: '/partners' },
      { id: 'marketing-automations', label: 'Automations', icon: Target, path: '/marketing/automations' },
      { id: 'marketing-utm', label: 'UTM Links', icon: TrendingUp, path: '/marketing/utm-links' },
      { id: 'marketing-social-seo', label: 'Social & SEO', icon: TrendingUp, path: '/marketing/social-seo' },
      { id: 'marketing-funnels', label: 'Funnels', icon: TrendingUp, path: '/marketing/funnels' },
      { id: 'templates', label: 'Templates', icon: MessageSquare, path: '/templates' },
      { id: 'forms', label: 'Formulaires', icon: FileText, path: '/forms' },
      { id: 'documents', label: 'Documents', icon: FileText, path: '/documents' },
      { id: 'file-explorer', label: 'Fichiers', icon: FolderTree, path: '/file-explorer' },
      { id: 'document-validation', label: 'Validations', icon: ClipboardCheck, path: '/document-validation' },
      { id: 'template-builder', label: 'PDF Builder', icon: FileEdit, path: '/template-builder' },
    ],
  },
  {
    id: 'campus',
    label: 'Campus',
    subtitle: 'Vie scolaire',
    icon: Building2,
    teamSlugs: ['campus'],
    pages: [
      { id: 'campus-dashboard', label: 'Tableau de bord', icon: Home, path: '/campus-dashboard' },
      { id: 'events', label: 'Événements', icon: Heart, path: '/events' },
      { id: 'rooms', label: 'Salles', icon: Building2, path: '/rooms' },
      { id: 'buildings', label: 'Bâtiments', icon: Layers, path: '/buildings' },
      { id: 'inventory', label: 'Inventaire', icon: Package, path: '/inventory' },
      { id: 'meeting-slots', label: 'Rendez-vous', icon: CalendarCheck, path: '/meeting-slots' },
    ],
  },
  {
    id: 'career',
    label: 'Carrière',
    subtitle: 'Stages & Alumni',
    icon: Briefcase,
    teamSlugs: ['career'],
    pages: [
      { id: 'career-dashboard', label: 'Tableau de bord', icon: Home, path: '/career-dashboard' },
      { id: 'career-center', label: 'Career Center', icon: Briefcase, path: '/career' },
      { id: 'alumni', label: 'Réseau Alumni', icon: Network, path: '/alumni' },
      { id: 'achievements', label: 'Achievements', icon: Trophy, path: '/achievements' },
    ],
  },
  {
    id: 'project-mgmt',
    label: 'Gestion de Projet',
    subtitle: 'Plannings & Retros',
    icon: Layers,
    teamSlugs: ['project-mgmt', 'projects', 'pedagogy'],
    pages: [
      { id: 'team-dashboard', label: 'Tableau de bord', icon: Home, path: '/team-dashboard' },
      { id: 'planning-templates', label: 'Templates Planning', icon: FileText, path: '/planning-templates' },
    ],
  },
  {
    id: 'finance',
    label: 'Finance',
    subtitle: 'Paiements & Budget',
    icon: DollarSign,
    teamSlugs: ['finance'],
    pages: [
      { id: 'finance-dashboard', label: 'Dashboard', icon: TrendingUp, path: '/finance/analytics' },
      { id: 'finance-payments', label: 'Paiements', icon: Wallet, path: '/finance' },
      { id: 'finance-schedule', label: 'Échéancier', icon: Receipt, path: '/finance/schedule' },
      { id: 'finance-import', label: 'Import', icon: Upload, path: '/finance/import' },
    ],
  },
  {
    id: 'direction',
    label: 'Direction',
    subtitle: 'Vue globale',
    icon: BarChart3,
    teamSlugs: [], // admin/director only
    adminOnly: true,
    pages: [
      { id: 'reports-analytics', label: 'Rapports', icon: BarChart3, path: '/reports' },
      { id: 'analytics', label: 'Analytics', icon: BarChart3, path: '/analytics' },
      { id: 'settings', label: 'Paramètres', icon: Settings, path: '/settings' },
    ],
  },
];

// Shared pages visible in ALL apps — prepended to app pages (top of sidebar)
const SHARED_PAGES = [
  { id: 'messages', label: 'Messages', icon: MessageSquare, path: '/messages' },
];

// Shared utility pages — appended to app pages (bottom of sidebar)
const SHARED_BOTTOM_PAGES = [
  { id: 'planning', label: 'Planning', icon: CalendarClock, path: '/planning' },
  { id: 'retro-planning', label: 'Retro Planning', icon: CalendarClock, path: '/retro-planning' },
];

// Portal menus (unchanged)
const STUDENT_PORTAL_MODULES = [
  { id: 'overview', label: 'Accueil', icon: Home, path: '/student/overview' },
  { id: 'messages', label: 'Messages', icon: MessageSquare, path: '/student/messages' },
  { id: 'modules', label: 'Mes Modules', icon: BookOpen, path: '/student/modules' },
  { id: 'grades', label: 'Mes Notes', icon: Award, path: '/student/grades' },
  { id: 'attendance', label: 'Assiduité', icon: Clock, path: '/student/attendance' },
  { id: 'schedule', label: 'Emploi du temps', icon: CalendarCheck, path: '/student/schedule' },
  { id: 'meetings', label: 'Rendez-vous', icon: Calendar, path: '/student/meetings' },
  { id: 'events', label: 'Événements', icon: Heart, path: '/student/events' },
  { id: 'documents', label: 'Mes Documents', icon: FileText, path: '/student/documents' },
  { id: 'finance', label: 'Paiements', icon: DollarSign, path: '/student/finance' },
  { id: 'career', label: 'Carrière & Stage', icon: Briefcase, path: '/student/career' },
];

const PARTNER_PORTAL_MODULES = [
  { id: 'dashboard', label: 'Tableau de bord', icon: Home, path: '/partner-portal/dashboard' },
  { id: 'job-offers', label: 'Offres d\'emploi', icon: Briefcase, path: '/partner-portal/job-offers' },
  { id: 'events', label: 'Evenements', icon: CalendarCheck, path: '/partner-portal/events' },
  { id: 'meetings', label: 'Rendez-vous', icon: Calendar, path: '/partner-portal/meetings' },
  { id: 'profile', label: 'Profil', icon: UserCircle, path: '/partner-portal/profile' },
];

const ALUMNI_PORTAL_MODULES = [
  { id: 'dashboard', label: 'Tableau de bord', icon: Home, path: '/alumni-portal/dashboard' },
  { id: 'profile', label: 'Mon profil', icon: UserCircle, path: '/alumni-portal/profile' },
  { id: 'career', label: 'Opportunités', icon: Briefcase, path: '/alumni-portal/career' },
  { id: 'experiences', label: 'Expériences', icon: Users2, path: '/alumni-portal/experiences' },
  { id: 'network', label: 'Réseau Alumni', icon: Network, path: '/alumni-portal/network' },
];

const PARENT_PORTAL_MODULES = [
  { id: 'dashboard', label: 'Accueil', icon: Home, path: '/parent-portal/dashboard' },
  { id: 'messages', label: 'Messages', icon: MessageSquare, path: '/parent-portal/messages' },
  { id: 'grades', label: 'Notes', icon: Award, path: '/parent-portal/grades' },
  { id: 'attendance', label: 'Assiduité', icon: Clock, path: '/parent-portal/attendance' },
  { id: 'schedule', label: 'Emploi du temps', icon: CalendarCheck, path: '/parent-portal/schedule' },
  { id: 'documents', label: 'Documents', icon: FileText, path: '/parent-portal/documents' },
  { id: 'payments', label: 'Paiements', icon: DollarSign, path: '/parent-portal/payments' },
  { id: 'meetings', label: 'Rendez-vous', icon: Calendar, path: '/parent-portal/meetings' },
  { id: 'events', label: 'Événements', icon: Heart, path: '/parent-portal/events' },
];

// Note: GROUP_TO_PAGES moved to Header.jsx for mobile nav compat

// ─── SIDEBAR COMPONENT ─────────────────────────────────────────────────────

export default function Sidebar({ onClose }) {
  const { user } = useAuthStore();
  const location = useLocation();
  const allTeams = useApiStore(s => s.teams);

  const isAdmin = user?.role === 'admin' || user?.role === 'director';
  const isPortalUser = ['student', 'parent', 'partner', 'alumni'].includes(user?.role);

  // Get user's team slugs
  const userTeamSlugs = useMemo(() => {
    const teamObjects = allTeams.filter(t => user?.teams?.includes(t.slug));
    return new Set(teamObjects.map(t => t.slug));
  }, [allTeams, user?.teams]);

  // Determine which apps the user has access to
  const userApps = useMemo(() => {
    if (isAdmin) return ZENO_APPS; // Admin sees all apps
    return ZENO_APPS.filter(app => {
      if (app.adminOnly) return false;
      return app.teamSlugs.some(slug => userTeamSlugs.has(slug));
    });
  }, [isAdmin, userTeamSlugs]);

  // Auto-detect current app based on URL
  const lastAppRef = React.useRef(null);
  const currentAppFromURL = useMemo(() => {
    const path = location.pathname;
    // Shared pages (like /messages) should NOT change the active app
    if ([...SHARED_PAGES, ...SHARED_BOTTOM_PAGES].some(p => path === p.path || path.startsWith(p.path + '/'))) {
      return lastAppRef.current; // keep previous app
    }
    for (const app of userApps) {
      if (app.pages.some(p => path === p.path || path.startsWith(p.path + '/'))) {
        lastAppRef.current = app.id;
        return app.id;
      }
    }
    return null;
  }, [location.pathname, userApps]);

  // Current app: auto-detected from URL, fallback to first available
  const effectiveAppId = currentAppFromURL || lastAppRef.current || userApps[0]?.id;
  const currentApp = userApps.find(a => a.id === effectiveAppId) || userApps[0];

  // Build the sidebar items for the current app
  const sidebarItems = useMemo(() => {
    if (isPortalUser) {
      const portalMap = {
        student: STUDENT_PORTAL_MODULES,
        parent: PARENT_PORTAL_MODULES,
        partner: PARTNER_PORTAL_MODULES,
        alumni: ALUMNI_PORTAL_MODULES,
      };
      return portalMap[user?.role] || [];
    }
    if (!currentApp) return [...SHARED_PAGES, ...SHARED_BOTTOM_PAGES];
    return [...SHARED_PAGES, ...currentApp.pages, ...SHARED_BOTTOM_PAGES];
  }, [isPortalUser, user?.role, currentApp]);


  return (
    <aside className="hidden md:flex flex-shrink-0 h-full w-48 lg:w-60 bg-slate-50 flex-col relative z-40">
      {/* Logo */}
      <div className="px-4 lg:px-6 pt-5 lg:pt-7 pb-6 lg:pb-8">
        <NavLink to="/" className="flex items-center gap-3.5">
          <img src={`${import.meta.env.BASE_URL}zeno-new-logo.png`} alt="Zeno" className="w-11 h-11 flex-shrink-0" />
          <span className="font-black text-2xl text-emerald-800 font-display tracking-tight">Zeno</span>
        </NavLink>
      </div>

      {/* Current app label */}
      {!isPortalUser && currentApp && (
        <div className="px-5 lg:px-7 mb-3">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{currentApp.label}</p>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 py-1 space-y-1.5 overflow-y-auto scrollbar-minimal px-3">
        {sidebarItems.map((item) => (
          <NavLink
            key={item.id}
            to={item.path}
            end
            onClick={() => {
              if (window.innerWidth < 768) onClose();
            }}
            className={({ isActive }) =>
              `w-full flex items-center gap-3 lg:gap-4 px-3 lg:px-5 py-3 lg:py-3.5 rounded-2xl text-sm lg:text-base transition-all duration-200 ${
                isActive
                  ? 'bg-[#B2E2D4] text-[#191C1E] font-semibold'
                  : 'text-slate-600 hover:text-[var(--text-primary)] hover:bg-slate-200/50'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon size={22} strokeWidth={isActive ? 2 : 1.5} className="flex-shrink-0" />
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom — Settings */}
      <div className="px-3 pb-5 lg:pb-8 flex-shrink-0">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `w-full flex items-center gap-3 lg:gap-4 px-3 lg:px-5 py-3 lg:py-3.5 rounded-2xl text-sm lg:text-base transition-all duration-200 ${
              isActive
                ? 'bg-[#B2E2D4] text-[#191C1E] font-semibold'
                : 'text-slate-600 hover:text-[var(--text-primary)] hover:bg-slate-200/50'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Settings size={22} strokeWidth={isActive ? 2 : 1.5} className="flex-shrink-0" />
              <span>Paramètres</span>
            </>
          )}
        </NavLink>
      </div>
    </aside>
  );
}
