import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Home, Users, GraduationCap, BookOpen, ClipboardCheck,
  Calendar, Building2, Briefcase, DollarSign, Settings,
  ChevronDown, UserCircle, Heart, Package,
  Users2, Network, BarChart3, UserCheck, CalendarClock,
  GanttChartSquare, Target, FileEdit, FileText, MessageSquare,
  Trophy, UserCog, CheckCircle, Cpu, ClipboardList,
  Gavel, Scale, Layers, FolderOpen, Wallet, Upload, TrendingUp, Receipt,
  LayoutTemplate, Award, Clock, CalendarCheck
} from 'lucide-react';
import { ZenoLogo } from '../ui/ZenoLogo';
import { useAuthStore } from '../../store/authStore';
import { useApiStore } from '../../store/apiStore';

// Maps old coarse group IDs → individual page IDs (backward compat with old DB data)
const GROUP_TO_PAGES = {
  'pedagogy':     ['students', 'promotions', 'modules', 'projects', 'grades', 'epitech-grading', 'attendance', 'pedagogical-team', 'teachers', 'tig-management', 'class-councils', 'disciplinary-councils', 'pedagogical-analytics'],
  'project-mgmt': ['planning', 'retro-planning', 'team-dashboard', 'planning-templates'],
  'admissions':   ['admissions-pipeline', 'campaigns', 'enrollments', 'interview-slots', 'quiz-management'],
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

// These items are always visible regardless of team membership
const UNRESTRICTED_IDS = new Set(['dashboard', 'messages']);

// Module configuration with paths for URL-based routing
// adminOnly: visible only to admin/director
// All other items need team access (checked via page IDs in team.modules)
const MODULES = [
  {
    id: 'dashboard',
    label: 'Tableau de bord',
    icon: Home,
    path: '/',
  },
  {
    id: 'messages',
    label: 'Messages',
    icon: MessageSquare,
    path: '/messages',
  },
  {
    id: 'academic',
    label: 'Pédagogie',
    icon: GraduationCap,
    children: [
      { id: 'students', label: 'Étudiants', icon: Users, path: '/students' },
      { id: 'promotions', label: 'Promotions', icon: Users2, path: '/promotions' },
      { id: 'modules', label: 'Modules & Cursus', icon: BookOpen, path: '/modules' },
      { id: 'projects', label: 'Projets Étudiants', icon: Target, path: '/projects' },
      { id: 'grades', label: 'Notation', icon: ClipboardCheck, path: '/grades' },
      { id: 'epitech-grading', label: 'Notation Epitech', icon: Cpu, path: '/epitech-grading' },
      { id: 'attendance', label: 'Assiduité', icon: Calendar, path: '/attendance' },
      { id: 'pedagogical-team', label: 'Équipe Pédagogique', icon: UserCheck, path: '/pedagogical-team' },
      { id: 'teachers', label: 'Enseignants / RH', icon: UserCog, path: '/teachers' },
      { id: 'tig-management', label: 'Gestion TIG', icon: ClipboardCheck, path: '/tig-management' },
      { id: 'class-councils', label: 'Conseils de Classe', icon: Scale, path: '/class-councils' },
      { id: 'disciplinary-councils', label: 'Conseils de Discipline', icon: Gavel, path: '/disciplinary-councils' },
    ]
  },
  {
    id: 'project-management-section',
    label: 'Gestion de Projets',
    icon: GanttChartSquare,
    children: [
      { id: 'planning', label: 'Planning', icon: CalendarClock, path: '/planning' },
      { id: 'retro-planning', label: 'Rétro Planning', icon: GanttChartSquare, path: '/retro-planning' },
      { id: 'team-dashboard', label: 'Dashboard Équipe', icon: Target, path: '/team-dashboard' },
      { id: 'planning-templates', label: 'Modèles de Rétro-Planning', icon: LayoutTemplate, path: '/planning-templates' },
    ]
  },
  {
    id: 'admissions-section',
    label: 'Admissions',
    icon: UserCircle,
    children: [
      { id: 'admissions-pipeline', label: 'Pipeline Admissions', icon: UserCircle, path: '/admissions' },
      { id: 'campaigns', label: 'Campagnes', icon: Target, path: '/campaigns' },
      { id: 'enrollments', label: 'Inscriptions', icon: ClipboardCheck, path: '/enrollments' },
      { id: 'interview-slots', label: 'Créneaux d\'entretien', icon: Calendar, path: '/interview-slots' },
      { id: 'quiz-management', label: 'QCM & Tests', icon: ClipboardList, path: '/quiz-management' },
    ]
  },
  {
    id: 'crm-section',
    label: 'CRM & Documents',
    icon: FileText,
    children: [
      { id: 'crm-contacts', label: 'Contacts', icon: Users, path: '/crm' },
      { id: 'templates', label: 'Templates Messages', icon: MessageSquare, path: '/templates' },
      { id: 'documents', label: 'Documents & Templates', icon: FileText, path: '/documents' },
      { id: 'file-explorer', label: 'Explorateur Fichiers', icon: FolderOpen, path: '/file-explorer' },
      { id: 'template-builder', label: 'PDF Template Builder', icon: FileEdit, path: '/template-builder' },
      { id: 'document-validation', label: 'Validation Documents', icon: CheckCircle, path: '/document-validation' },
    ]
  },
  {
    id: 'campus',
    label: 'Vie Campus',
    icon: Building2,
    children: [
      { id: 'events', label: 'Événements', icon: Heart, path: '/events' },
      { id: 'rooms', label: 'Salles', icon: Building2, path: '/rooms' },
      { id: 'buildings', label: 'Bâtiments', icon: Layers, path: '/buildings' },
      { id: 'inventory', label: 'Inventaire', icon: Package, path: '/inventory' },
    ]
  },
  {
    id: 'career',
    label: 'Carrière',
    icon: Briefcase,
    children: [
      { id: 'career-center', label: 'Career Center', icon: Briefcase, path: '/career' },
      { id: 'alumni', label: 'Réseau Alumni', icon: Network, path: '/alumni' },
      { id: 'achievements', label: 'Achievements & Badges', icon: Trophy, path: '/achievements' },
    ]
  },
  {
    id: 'finance-section',
    label: 'Finance',
    icon: DollarSign,
    children: [
      { id: 'finance-dashboard', label: 'Dashboard Finance', icon: TrendingUp, path: '/finance/analytics' },
      { id: 'finance-payments', label: 'Paiements', icon: Wallet, path: '/finance' },
      { id: 'finance-schedule', label: 'Echeancier', icon: Receipt, path: '/finance/schedule' },
      { id: 'finance-import', label: 'Import Donnees', icon: Upload, path: '/finance/import' },
    ]
  },
  {
    id: 'reports-analytics',
    label: 'Rapports',
    icon: BarChart3,
    path: '/reports',
  },
  {
    id: 'pedagogical-analytics',
    label: 'Analytics Pédago',
    icon: BarChart3,
    path: '/pedagogical-analytics',
  },
  {
    id: 'forms-manager',
    label: 'Formulaires',
    icon: FileText,
    adminOnly: true,
    path: '/forms-manager',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: BarChart3,
    adminOnly: true,
    path: '/analytics',
  },
  {
    id: 'settings',
    label: 'Paramètres',
    icon: Settings,
    adminOnly: true,
    path: '/settings',
  },
];

// Student Portal Menu Configuration
const STUDENT_PORTAL_MODULES = [
  { id: 'overview', label: 'Accueil', icon: Home, path: '/student/overview' },
  { id: 'messages', label: 'Messages', icon: MessageSquare, path: '/student/messages' },
  { id: 'modules', label: 'Mes Modules', icon: BookOpen, path: '/student/modules' },
  { id: 'grades', label: 'Mes Notes', icon: Award, path: '/student/grades' },
  { id: 'attendance', label: 'Assiduité', icon: Clock, path: '/student/attendance' },
  { id: 'schedule', label: 'Emploi du temps', icon: CalendarCheck, path: '/student/schedule' },
  { id: 'events', label: 'Événements', icon: Heart, path: '/student/events' },
  { id: 'documents', label: 'Mes Documents', icon: FileText, path: '/student/documents' },
  { id: 'finance', label: 'Paiements', icon: DollarSign, path: '/student/finance' },
];

// Parent Portal Menu Configuration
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

export default function Sidebar({ isOpen, expandedSections, toggleSection, onClose }) {
  const location = useLocation();
  const { user } = useAuthStore();
  const [popupMenu, setPopupMenu] = useState(null); // { moduleId, top }
  const popupRef = useRef(null);

  const allTeams = useApiStore(s => s.teams);

  // Determine which menu to show based on user role
  const isAdmin = user?.role === 'admin' || user?.role === 'director';

  // Get the teams the current user belongs to (objects from store)
  const userTeamObjects = allTeams.filter(t => user?.teams?.includes(t.slug));
  // Flat set of all page IDs the current user can access
  const userModuleIds = new Set(userTeamObjects.flatMap(t => t.modules || []));
  // Effective rights = user.rights + all team.rights
  const effectiveRights = new Set([
    ...(user?.rights || []),
    ...userTeamObjects.flatMap(t => t.rights || []),
  ]);

  // Check if a specific page ID is accessible (team modules, group compat, or shared rights)
  const isPageAccessible = (pageId) => {
    if (userModuleIds.has(pageId)) return true;
    for (const [group, pages] of Object.entries(GROUP_TO_PAGES)) {
      if (userModuleIds.has(group) && pages.includes(pageId)) return true;
    }
    // Shared rights grant access to additional pages
    for (const [right, pages] of Object.entries(RIGHT_TO_PAGES)) {
      if (effectiveRights.has(right) && pages.includes(pageId)) return true;
    }
    return false;
  };

  const isModuleVisible = (mod) => {
    if (isAdmin) return true;
    if (mod.adminOnly) return false;
    if (UNRESTRICTED_IDS.has(mod.id)) return true;
    // Section with children: visible if at least one child is accessible
    if (mod.children) return mod.children.some(child => isPageAccessible(child.id));
    // Direct path item: check its own ID
    return isPageAccessible(mod.id);
  };

  const rawModules = user?.role === 'student' ? STUDENT_PORTAL_MODULES :
                     user?.role === 'parent' ? PARENT_PORTAL_MODULES :
                     MODULES;

  const modules = user?.role === 'student' || user?.role === 'parent'
    ? rawModules
    : rawModules.filter(isModuleVisible).map(mod => {
        // Filter children to only show accessible pages
        if (!mod.children || isAdmin) return mod;
        return { ...mod, children: mod.children.filter(child => isPageAccessible(child.id)) };
      });

  // Close popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        setPopupMenu(null);
      }
    };
    if (popupMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [popupMenu]);

  // Compute effective popup menu (auto-close when sidebar is open)
  const effectivePopupMenu = isOpen ? null : popupMenu;

  // Handle collapsed menu click - show popup
  const handleCollapsedMenuClick = (e, module) => {
    if (!isOpen && module.children) {
      const rect = e.currentTarget.getBoundingClientRect();
      setPopupMenu({
        moduleId: module.id,
        module,
        top: rect.top,
      });
    }
  };

  // Check if a child menu item should be active (exact match or starts with path)
  const isChildActive = (childPath) => {
    const currentPath = location.pathname;
    // Exact match
    if (currentPath === childPath) return true;

    // Special case: /finance should only match /finance exactly or /finance/payments/*
    // Not /finance/import, /finance/schedule, /finance/analytics
    if (childPath === '/finance') {
      return currentPath === '/finance' || currentPath.startsWith('/finance/payments');
    }

    // For other paths, check if current path starts with childPath + '/'
    // This handles sub-routes like /finance/import/schedule matching /finance/import
    if (currentPath.startsWith(childPath + '/')) return true;

    return false;
  };

  // Check if a module or any of its children is active based on current URL
  const isModuleActive = (module) => {
    // For modules with a direct path, check if it matches
    if (module.path) {
      if (module.path === '/') {
        return location.pathname === '/';
      }
      return isChildActive(module.path);
    }
    // For modules with children, check if any child path is active
    if (module.children) {
      return module.children.some(child => isChildActive(child.path));
    }
    return false;
  };

  return (
    <>
      {/* Sidebar - hidden on mobile, shown on desktop */}
      <aside className={`
        hidden lg:flex
        flex-shrink-0 h-full bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] flex-col
        transition-[width] duration-300 ease-in-out
        overflow-hidden
        relative z-40
        ${isOpen ? 'w-64' : 'w-20'}
      `}>
      {/* Logo */}
      <div className={`h-16 flex items-center transition-[padding] duration-300 ${isOpen ? 'px-4' : 'justify-center'}`}>
        <NavLink to="/" className={`flex items-center whitespace-nowrap ${isOpen ? 'gap-3' : ''}`}>
          <ZenoLogo size={isOpen ? 48 : 36} className="flex-shrink-0 transition-all duration-300" />
          {isOpen && (
            <h1 className="font-semibold text-lg text-[var(--text-primary)]">Zeno</h1>
          )}
        </NavLink>
      </div>

      {/* Navigation */}
      <nav className={`flex-1 py-2 space-y-0.5 overflow-x-hidden overflow-y-auto scrollbar-minimal transition-[padding] duration-300 ${isOpen ? 'px-3' : 'px-[18px]'}`}>
        {modules.map(module => {
          const hasActiveChild = module.children ? isModuleActive(module) : false;
          const isExpanded = expandedSections.includes(module.id);
          const isPopupOpen = effectivePopupMenu?.moduleId === module.id;

          return (
            <div key={module.id}>
              {module.children ? (
                <>
                  <button
                    onClick={(e) => isOpen ? toggleSection(module.id) : handleCollapsedMenuClick(e, module)}
                    className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm whitespace-nowrap transition-colors duration-150 ${
                      isExpanded || isPopupOpen
                        ? 'text-[var(--text-primary)] bg-[var(--bg-elevated)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                    }`}
                    title={!isOpen ? module.label : undefined}
                  >
                    <module.icon size={20} strokeWidth={1.75} className="flex-shrink-0" />
                    <span className={`flex-1 text-left font-medium transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}>{module.label}</span>
                    <ChevronDown
                      size={16}
                      className={`flex-shrink-0 text-[var(--text-muted)] transition-all duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'} ${isExpanded ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {/* Children - smooth height animation via grid */}
                  <div className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                    isOpen && isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}>
                    <div className="overflow-hidden">
                      <div className="mt-1 ml-4 pl-4 border-l border-[var(--border-default)] space-y-0.5">
                        {module.children.map(child => {
                          const isActive = isChildActive(child.path);
                          return (
                            <NavLink
                              key={child.id}
                              to={child.path}
                              onClick={() => {
                                if (window.innerWidth < 1024) {
                                  onClose();
                                }
                              }}
                              className={`relative w-full flex items-center gap-3 px-3 py-2 rounded text-sm whitespace-nowrap transition-colors duration-150 ${
                                isActive
                                  ? 'text-[var(--accent-secondary)] font-medium'
                                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                              }`}
                            >
                              {isActive && (
                                <span className="absolute -left-4 top-1/2 -translate-y-1/2 w-4 h-px bg-[var(--accent-secondary)]" />
                              )}
                              <child.icon size={16} strokeWidth={isActive ? 2 : 1.75} className="flex-shrink-0" />
                              <span>{child.label}</span>
                            </NavLink>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
              <NavLink
                to={module.path}
                end={module.path === '/'}
                onClick={() => {
                  if (window.innerWidth < 1024) {
                    onClose();
                  }
                }}
                className={({ isActive }) =>
                  `relative w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm whitespace-nowrap transition-colors duration-150 ${
                    isActive
                      ? 'text-[var(--accent-secondary)] font-medium'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                  }`
                }
                title={!isOpen ? module.label : undefined}
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-[var(--accent-secondary)] rounded-full" />
                    )}
                    <module.icon size={20} strokeWidth={isActive ? 2 : 1.75} className="flex-shrink-0" />
                    <span className={`font-medium transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}>{module.label}</span>
                  </>
                )}
              </NavLink>
            )}
            </div>
          );
        })}
      </nav>
    </aside>

      {/* Collapsed sidebar popup menu */}
      {effectivePopupMenu && (
        <div
          ref={popupRef}
          className="fixed z-50 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg shadow-lg py-2 min-w-[200px]"
          style={{
            left: 80, // sidebar collapsed width
            top: Math.min(effectivePopupMenu.top, window.innerHeight - 300), // prevent overflow
            maxHeight: 'calc(100vh - 100px)',
            overflowY: 'auto',
          }}
        >
          <div className="px-3 py-2 border-b border-[var(--border-subtle)] mb-1">
            <span className="text-sm font-semibold text-[var(--text-primary)]">
              {effectivePopupMenu.module.label}
            </span>
          </div>
          <div className="space-y-0.5 px-1">
            {effectivePopupMenu.module.children.map(child => {
              const isActive = isChildActive(child.path);
              return (
                <NavLink
                  key={child.id}
                  to={child.path}
                  onClick={() => setPopupMenu(null)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded text-sm transition-colors duration-150 ${
                    isActive
                      ? 'text-[var(--accent-primary)] bg-[var(--accent-primary)]/10 font-medium'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <child.icon size={16} strokeWidth={isActive ? 2 : 1.75} />
                  <span>{child.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
