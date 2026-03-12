import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Menu, Search, Bell, Settings, User, HelpCircle, LogOut, ChevronDown, FlaskConical, RotateCcw, ChevronRight, Monitor } from 'lucide-react';
import { useNavigate, useLocation, Link, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useAppStore } from '../../store/appStore';
import { useApiStore } from '../../store/apiStore';
import { useDatasetUIStore } from '../../store/datasetUIStore';

// ── DEV: Role Switcher constants ─────────────────────────────────────────────
const _TEAM_SLUG_TO_ROLE = { pedagogy: 'pedagogy', admission: 'admissions', finance: 'daf' };
const _ROLE_REDIRECT = { student: '/student', parent: '/parent-portal', candidate: '/candidate' };
const _TEAM_COLOR_HEX = {
  'text-blue-600': '#2563EB', 'text-purple-600': '#9333EA', 'text-green-600': '#16A34A',
  'text-orange-600': '#EA580C', 'text-red-600': '#DC2626', 'text-indigo-600': '#4F46E5',
  'text-teal-600': '#0D9488', 'text-pink-600': '#DB2777', 'text-yellow-600': '#CA8A04',
};
const _SYSTEM_ROLES = [
  { devId: 'admin',    role: 'admin',    teams: null, label: 'Admin / Staff', description: 'Accès complet staff', color: '#8B5CF6' },
  { devId: 'director', role: 'director', teams: null, label: 'Directeur',     description: 'Vue directeur',       color: '#38BDF8' },
  { devId: 'staff',    role: 'staff',    teams: [],   label: 'Staff Général', description: 'Staff sans équipe',   color: '#737373' },
];
const _PORTAL_ROLES = [
  { devId: 'student',   role: 'student',   teams: [], label: 'Étudiant',  description: 'Student Portal',   color: '#10B981' },
  { devId: 'parent',    role: 'parent',    teams: [], label: 'Parent',    description: 'Parent Portal',    color: '#F59E0B' },
  { devId: 'candidate', role: 'candidate', teams: [], label: 'Candidat',  description: 'Candidate Portal', color: '#EF4444' },
];
function _ColorDot({ color }) {
  return <span style={{ width: 7, height: 7, backgroundColor: color, flexShrink: 0 }} className="rounded-full inline-block" />;
}
import { Breadcrumb, ResultsCount, TabList, TabItem, Button } from '../ui';
import { ZenoLogo } from '../ui/ZenoLogo';
import { VIEW_ICONS } from '../dataset/constants';
import * as Icons from 'lucide-react';

// Navigation modules for mobile menu
const MOBILE_NAV_MODULES = [
  { id: 'dashboard', label: 'Tableau de bord', path: '/' },
  {
    id: 'academic', label: 'Pédagogie', children: [
      { id: 'students', label: 'Étudiants', path: '/students' },
      { id: 'promotions', label: 'Promotions', path: '/promotions' },
      { id: 'modules', label: 'Modules & Cursus', path: '/modules' },
      { id: 'grades', label: 'Notation', path: '/grades' },
      { id: 'attendance', label: 'Assiduité', path: '/attendance' },
      { id: 'planning', label: 'Planning', path: '/planning' },
    ]
  },
  {
    id: 'admissions', label: 'Admissions', children: [
      { id: 'pipeline', label: 'Pipeline', path: '/admissions' },
      { id: 'enrollments', label: 'Inscriptions', path: '/enrollments' },
      { id: 'interviews', label: 'Entretiens', path: '/interview-slots' },
    ]
  },
  {
    id: 'campus', label: 'Campus', children: [
      { id: 'events', label: 'Événements', path: '/events' },
      { id: 'rooms', label: 'Salles', path: '/rooms' },
      { id: 'buildings', label: 'Bâtiments', path: '/buildings' },
    ]
  },
  {
    id: 'finance', label: 'Finance', children: [
      { id: 'payments', label: 'Paiements', path: '/finance' },
      { id: 'analytics', label: 'Dashboard', path: '/finance/analytics' },
    ]
  },
  { id: 'settings', label: 'Paramètres', path: '/settings' },
];

export default function Header({ sidebarOpen, setSidebarOpen }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);
  const setDevRole = useAuthStore(s => s.setDevRole);
  const clearDevRole = useAuthStore(s => s.clearDevRole);
  const theme = useAuthStore(s => s.theme);
  const setTheme = useAuthStore(s => s.setTheme);
  const allTeams = useApiStore(s => s.teams);
  const notifications = useAppStore(s => s.notifications);
  const markNotificationRead = useAppStore(s => s.markNotificationRead);
  const getUnreadNotificationsCount = useAppStore(s => s.getUnreadNotificationsCount);
  const dsConfig = useDatasetUIStore(s => s.config);
  const totalCount = useDatasetUIStore(s => s.totalCount);
  const filteredCount = useDatasetUIStore(s => s.filteredCount);
  const dispatchAction = useDatasetUIStore(s => s.dispatchAction);
  const headerExtra = useDatasetUIStore(s => s.headerExtra);
  const canImportExport = useAuthStore(s => {
    const u = s.user;
    if (!u) return false;
    if (u.role === 'director' || u.role === 'admin') return true;
    return u.rights?.includes('import_export') || false;
  });
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showDevRoles, setShowDevRoles] = useState(false);
  const [showMobileNav, setShowMobileNav] = useState(false);

  const isDevEnv = import.meta.env.DEV;
  const isDevMode = user?.__devMode || false;

  // Build dynamic team roles for dev switcher
  const _teamRoles = allTeams.map(team => ({
    devId: `team:${team.slug}`,
    role: _TEAM_SLUG_TO_ROLE[team.slug] || 'staff',
    teams: [team.slug],
    label: team.label,
    description: team.description || `Vue ${team.label}`,
    color: _TEAM_COLOR_HEX[team.color] || '#737373',
  }));

  const _isCurrentEntry = (entry) => {
    if (!user) return false;
    if (entry.role !== user.role) return false;
    if (entry.teams === null) return true;
    if (entry.teams.length === 0 && (!user.teams || user.teams.length === 0)) return true;
    if (entry.teams.length === 1 && user.teams?.length === 1) return entry.teams[0] === user.teams[0];
    return false;
  };

  const _currentEntry = [..._SYSTEM_ROLES, ..._teamRoles, ..._PORTAL_ROLES].find(_isCurrentEntry) || _SYSTEM_ROLES[0];

  const handleDevRoleChange = (entry) => {
    const teamSlugs = entry.teams === null ? allTeams.map(t => t.slug) : (entry.teams || []);
    const rights = entry.teams === null
      ? ['crm', 'projects', 'import_export', 'documents', 'reports']
      : [...new Set(allTeams.filter(t => teamSlugs.includes(t.slug)).flatMap(t => t.rights || []))];
    setDevRole(entry.role, teamSlugs, rights);
    setShowUserMenu(false);
    setShowDevRoles(false);
    // Only redirect for roles with dedicated portals; staff roles stay on current page
    if (_ROLE_REDIRECT[entry.role]) navigate(_ROLE_REDIRECT[entry.role]);
  };

  const handleDevReset = () => {
    clearDevRole();
    setShowUserMenu(false);
    setShowDevRoles(false);
  };
  const [expandedMobileSection, setExpandedMobileSection] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const mobileNavRef = useRef(null);

  const unreadCount = getUnreadNotificationsCount();

  // ============================================================
  // Dataset contextual controls (URL-synced)
  // ============================================================

  const isDatasetPage = !!dsConfig;

  // Read current dataset search from URL
  const dsSearchTerm = searchParams.get('q') || '';

  // Read current dataset view from URL
  const dsDefaultView = dsConfig?.views?.find(v => v.default)?.id || dsConfig?.views?.[0]?.id || 'table';
  const dsActiveView = searchParams.get('view') || dsDefaultView;

  // URL update helper
  const updateSearchParams = useCallback((updates) => {
    const newParams = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === undefined || value === '') {
        newParams.delete(key);
      } else {
        newParams.set(key, String(value));
      }
    }
    // Reset page when search/filter changes
    if (!updates.page) newParams.delete('page');
    setSearchParams(newParams, { replace: true });
  }, [searchParams, setSearchParams]);

  const handleDsSearch = useCallback((value) => {
    updateSearchParams({ q: value || null });
  }, [updateSearchParams]);

  const handleDsViewChange = useCallback((viewId) => {
    updateSearchParams({ view: viewId === dsDefaultView ? null : viewId });
  }, [updateSearchParams, dsDefaultView]);

  // Close mobile nav when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (mobileNavRef.current && !mobileNavRef.current.contains(e.target)) {
        setShowMobileNav(false);
        setExpandedMobileSection(null);
      }
    };
    if (showMobileNav) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showMobileNav]);

  // Check if path is active
  const isPathActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <div className="flex-shrink-0">
    <header className="h-14 bg-[var(--bg-base)] border-b border-[var(--border-subtle)] flex items-center justify-between px-5 z-30">
      <div className="flex items-center gap-4">
        {/* Mobile: Logo + Nav dropdown */}
        <div className="lg:hidden flex items-center gap-2" ref={mobileNavRef}>
          <button
            onClick={() => {
              setShowMobileNav(!showMobileNav);
              if (showMobileNav) setExpandedMobileSection(null);
            }}
            className="flex items-center gap-2 p-1 hover:bg-[var(--bg-elevated)] rounded transition-colors"
          >
            <ZenoLogo size={32} />
            <ChevronDown
              size={16}
              className={`text-[var(--text-muted)] transition-transform ${showMobileNav ? 'rotate-180' : ''}`}
            />
          </button>

          {/* Mobile navigation dropdown */}
          {showMobileNav && (
            <div className="absolute left-4 top-12 w-64 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg shadow-lg py-2 z-50 max-h-[70vh] overflow-y-auto">
              {MOBILE_NAV_MODULES.map(module => (
                <div key={module.id}>
                  {module.children ? (
                    <>
                      <button
                        onClick={() => setExpandedMobileSection(
                          expandedMobileSection === module.id ? null : module.id
                        )}
                        className={`w-full flex items-center justify-between px-4 py-2.5 text-sm transition-colors ${
                          module.children.some(c => isPathActive(c.path))
                            ? 'text-[var(--accent-primary)] font-medium'
                            : 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                        }`}
                      >
                        <span>{module.label}</span>
                        <ChevronDown
                          size={14}
                          className={`text-[var(--text-muted)] transition-transform ${
                            expandedMobileSection === module.id ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {expandedMobileSection === module.id && (
                        <div className="bg-[var(--bg-elevated)] py-1">
                          {module.children.map(child => (
                            <Link
                              key={child.id}
                              to={child.path}
                              onClick={() => {
                                setShowMobileNav(false);
                                setExpandedMobileSection(null);
                              }}
                              className={`block px-6 py-2 text-sm transition-colors ${
                                isPathActive(child.path)
                                  ? 'text-[var(--accent-primary)] font-medium'
                                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                              }`}
                            >
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <Link
                      to={module.path}
                      onClick={() => {
                        setShowMobileNav(false);
                        setExpandedMobileSection(null);
                      }}
                      className={`block px-4 py-2.5 text-sm transition-colors ${
                        isPathActive(module.path)
                          ? 'text-[var(--accent-primary)] font-medium'
                          : 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      {module.label}
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Desktop: Burger button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="hidden lg:block p-2 hover:bg-[var(--bg-elevated)] rounded transition-colors"
        >
          <Menu size={18} strokeWidth={1.5} className="text-[var(--text-secondary)]" />
        </button>

        {/* Breadcrumb navigation - always visible */}
        <div className="flex-1 min-w-0">
          <Breadcrumb />
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Contextual dataset controls OR generic search */}
        {isDatasetPage ? (
          <>
            {/* Desktop: all dataset controls inline */}
            <div key="dataset-controls" className="hidden md:flex items-center gap-2 animate-slide-in">
              {headerExtra}
              <div className="relative">
                <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input
                  type="text"
                  placeholder={dsConfig.search?.placeholder || 'Rechercher...'}
                  value={dsSearchTerm}
                  onChange={(e) => handleDsSearch(e.target.value)}
                  className="w-40 lg:w-64 pl-9 pr-3 py-1.5 text-sm bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)] transition-colors"
                />
              </div>
              {dsConfig.views && dsConfig.views.length > 1 && (
                <TabList value={dsActiveView} onChange={handleDsViewChange}>
                  {dsConfig.views.map(view => (
                    <TabItem key={view.id} value={view.id} icon={VIEW_ICONS[view.id]} title={view.label} />
                  ))}
                </TabList>
              )}
              {dsConfig.actions?.header?.filter(action => {
                if ((action.id === 'import' || action.id === 'export') && !canImportExport) return false;
                return true;
              }).map(action => {
                const Icon = Icons[action.icon];
                if (!Icon) return null;
                return (
                  <button
                    key={action.id}
                    title={action.label}
                    onClick={() => {
                      if (action.navigateTo) navigate(action.navigateTo);
                      else if (action.modal) dispatchAction('openModal', { modalId: action.modal, data: null });
                      else if (action.handler) dispatchAction(action.handler, {});
                    }}
                    className={`p-2 rounded transition-colors ${
                      action.variant === 'primary-solid' || action.variant === 'primary'
                        ? 'text-[var(--accent-secondary)] hover:bg-[var(--bg-elevated)]'
                        : 'hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <Icon size={action.variant === 'primary-solid' || action.variant === 'primary' ? 20 : 16} strokeWidth={action.variant === 'primary-solid' || action.variant === 'primary' ? 2 : 1.5} />
                  </button>
                );
              })}
            </div>
            {/* Mobile: just the search bar stays in the header */}
            <div key="dataset-search-mobile" className="relative md:hidden">
              <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                placeholder={dsConfig.search?.placeholder || 'Rechercher...'}
                value={dsSearchTerm}
                onChange={(e) => handleDsSearch(e.target.value)}
                className="w-40 pl-9 pr-3 py-1.5 text-sm bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)] transition-colors"
              />
            </div>
          </>
        ) : (
          <div key="generic-search" className="relative hidden md:block animate-slide-in">
            <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-56 pl-9 pr-3 py-1.5 text-sm bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)] transition-colors"
            />
          </div>
        )}

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
            }}
            className="relative p-2 hover:bg-[var(--bg-elevated)] rounded transition-colors"
          >
            <Bell size={18} strokeWidth={1.5} className="text-[var(--text-secondary)]" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[var(--accent-primary)] rounded-full" />
            )}
          </button>

          {showNotifications && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
              <div className="absolute right-0 top-full mt-2 w-80 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded shadow-lg overflow-hidden z-50">
                <div className="px-4 py-3 flex items-center justify-between border-b border-[var(--border-subtle)]">
                  <h3 className="text-sm font-medium text-[var(--text-primary)]">Notifications</h3>
                  {unreadCount > 0 && (
                    <span className="text-xs text-[var(--accent-primary)] font-medium">
                      {unreadCount} nouvelles
                    </span>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto scrollbar-minimal">
                  {notifications.length > 0 ? (
                    notifications.map(notif => (
                      <div
                        key={notif.id}
                        onClick={() => markNotificationRead(notif.id)}
                        className={`px-4 py-3 hover:bg-[var(--bg-elevated)] cursor-pointer transition-colors border-b border-[var(--border-subtle)] last:border-0 ${
                          !notif.read ? 'bg-[var(--bg-surface)]' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-1.5 h-1.5 rounded-full mt-1.5 ${
                            notif.type === 'alert' ? 'bg-[var(--accent-error)]' :
                            notif.type === 'warning' ? 'bg-[var(--accent-warning)]' :
                            notif.type === 'success' ? 'bg-[var(--accent-primary)]' :
                            'bg-[var(--accent-info)]'
                          }`} />
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm ${!notif.read ? 'font-medium text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>
                              {notif.message}
                            </p>
                            <p className="text-xs text-[var(--text-muted)] mt-1">Il y a {notif.time}</p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-10 text-center text-sm text-[var(--text-muted)]">
                      Aucune notification
                    </div>
                  )}
                </div>
                {notifications.length > 0 && (
                  <div className="px-4 py-2 text-center border-t border-[var(--border-subtle)]">
                    <button className="text-xs text-[var(--accent-primary)] font-medium hover:underline">
                      Voir tout
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* User Menu */}
        <div className="relative ml-1">
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifications(false);
              if (showUserMenu) setShowDevRoles(false);
            }}
            className="flex items-center gap-1.5 p-1 rounded hover:bg-[var(--bg-elevated)] transition-colors"
          >
            {/* Avatar */}
            <div className="relative w-7 h-7 bg-[var(--accent-primary)] rounded flex items-center justify-center text-[var(--text-on-accent)] font-medium text-xs flex-shrink-0">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
              {/* DEV mode indicator dot on avatar — only when role has been switched */}
              {isDevMode && (
                <span
                  className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-[var(--bg-base)] flex items-center justify-center"
                  style={{ backgroundColor: _currentEntry?.color || '#737373' }}
                />
              )}
            </div>
            {/* Show current role name only when actively using a switched role */}
            {isDevMode && (
              <span className="hidden sm:block text-xs max-w-[80px] truncate" style={{ color: 'var(--text-secondary)' }}>
                {_currentEntry?.label || user?.role}
              </span>
            )}
            <ChevronDown size={11} strokeWidth={2} style={{ color: 'var(--text-muted)', transform: showUserMenu ? 'rotate(180deg)' : 'none', transition: 'transform 120ms' }} />
          </button>

          {showUserMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => { setShowUserMenu(false); setShowDevRoles(false); }} />
              <div
                className="absolute right-0 top-full mt-2 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded shadow-lg overflow-hidden z-50"
                style={{ width: showDevRoles ? '17rem' : '14rem' }}
              >
                {/* Profile header */}
                <div className="px-4 py-3 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
                  <p className="text-sm font-medium text-[var(--text-primary)]">{user?.firstName} {user?.lastName}</p>
                  <p className="text-xs text-[var(--text-tertiary)] mt-0.5">{user?.email}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{user?.roleInfo?.label}</p>
                </div>

                {/* ── DEV: Switch Role section ─────────────────────── */}
                {(isDevEnv || user?.__devMode || ['admin', 'director'].includes(user?.role)) && (
                  <div style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    {/* Toggle row */}
                    <button
                      onClick={() => setShowDevRoles(v => !v)}
                      className="w-full flex items-center gap-2.5 px-3 py-2 transition-colors"
                      style={{ backgroundColor: showDevRoles ? 'var(--bg-elevated)' : undefined }}
                      onMouseEnter={e => { if (!showDevRoles) e.currentTarget.style.backgroundColor = 'var(--bg-surface)'; }}
                      onMouseLeave={e => { if (!showDevRoles) e.currentTarget.style.backgroundColor = ''; }}
                    >
                      <FlaskConical size={14} strokeWidth={1.5} style={{ color: 'var(--accent-warning)', flexShrink: 0 }} />
                      <span className="flex-1 text-xs text-left" style={{ color: 'var(--text-secondary)' }}>Switch Role</span>
                      <_ColorDot color={_currentEntry?.color || '#737373'} />
                      <span className="text-[10px] truncate max-w-[72px]" style={{ color: 'var(--text-tertiary)' }}>{_currentEntry?.label}</span>
                      <ChevronRight
                        size={11} strokeWidth={2}
                        style={{ color: 'var(--text-muted)', transform: showDevRoles ? 'rotate(90deg)' : 'none', transition: 'transform 120ms', flexShrink: 0 }}
                      />
                    </button>

                    {/* Expanded role list */}
                    {showDevRoles && (
                      <div style={{ borderTop: '1px solid var(--border-subtle)' }}>
                        {/* Section renderer */}
                        {[
                          { title: 'Système', entries: _SYSTEM_ROLES },
                          ...(_teamRoles.length > 0 ? [{ title: 'Équipes', entries: _teamRoles }] : []),
                          { title: 'Portails', entries: _PORTAL_ROLES },
                        ].map(({ title, entries }, si) => (
                          <div key={title}>
                            {si > 0 && <div style={{ borderTop: '1px solid var(--border-subtle)', margin: '2px 0' }} />}
                            <div className="px-3 pt-2 pb-0.5">
                              <span className="text-[9px] font-semibold uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>{title}</span>
                            </div>
                            {entries.map(entry => {
                              const isCurrent = _isCurrentEntry(entry);
                              return (
                                <button
                                  key={entry.devId}
                                  onClick={() => handleDevRoleChange(entry)}
                                  disabled={isCurrent}
                                  className="w-full flex items-center gap-2 px-3 py-1.5 text-left transition-colors"
                                  style={{ backgroundColor: isCurrent ? 'var(--bg-elevated)' : undefined, cursor: isCurrent ? 'default' : 'pointer' }}
                                  onMouseEnter={e => { if (!isCurrent) e.currentTarget.style.backgroundColor = 'var(--bg-surface)'; }}
                                  onMouseLeave={e => { if (!isCurrent) e.currentTarget.style.backgroundColor = ''; }}
                                >
                                  <_ColorDot color={entry.color} />
                                  <span className="text-xs flex-1 truncate" style={{ color: isCurrent ? 'var(--accent-primary)' : 'var(--text-primary)' }}>
                                    {entry.label}
                                  </span>
                                  {isCurrent && (
                                    <span className="text-[9px] font-semibold uppercase px-1 py-px rounded-sm flex-shrink-0"
                                      style={{ color: 'var(--accent-primary)', backgroundColor: 'rgba(139,92,246,0.1)' }}>
                                      actuel
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        ))}
                        {/* Reset */}
                        {isDevMode && (
                          <div style={{ borderTop: '1px solid var(--border-subtle)' }} className="px-3 py-1.5">
                            <button onClick={handleDevReset} className="flex items-center gap-1.5 text-xs transition-opacity hover:opacity-70"
                              style={{ color: 'var(--accent-error)' }}>
                              <RotateCcw size={10} strokeWidth={2} />
                              Réinitialiser le rôle d'origine
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Nav items */}
                <div className="p-1">
                  <button
                    onClick={() => { setShowUserMenu(false); navigate('/profile'); }}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] rounded transition-colors"
                  >
                    <User size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                    Mon profil
                  </button>
                  <button
                    onClick={() => { setShowUserMenu(false); navigate('/settings'); }}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] rounded transition-colors"
                  >
                    <Settings size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                    Paramètres
                  </button>
                  <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] rounded transition-colors">
                    <HelpCircle size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                    Aide
                  </button>
                </div>

                {/* Theme selector */}
                <div className="p-1 border-t border-[var(--border-subtle)]">
                  <div className="px-3 pt-1.5 pb-1">
                    <span className="text-[9px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                      Apparence
                    </span>
                  </div>
                  <div className="flex gap-1.5 px-3 pb-2">
                    {/* Zeno theme */}
                    <button
                      onClick={() => setTheme('zeno')}
                      title="Thème Zeno (terminal)"
                      className="flex-1 flex flex-col items-center gap-1 p-2 rounded transition-colors"
                      style={{
                        border: `1.5px solid ${(theme || 'zeno') === 'zeno' ? '#8B5CF6' : 'var(--border-default)'}`,
                        backgroundColor: (theme || 'zeno') === 'zeno' ? 'rgba(139,92,246,0.08)' : 'transparent',
                      }}
                    >
                      <div className="flex gap-0.5">
                        <div style={{ width: 10, height: 16, backgroundColor: '#171717', borderRadius: 1 }} />
                        <div style={{ width: 18, height: 16, backgroundColor: '#FAFAFA', border: '1px solid #E5E5E5', borderRadius: 1 }}>
                          <div style={{ width: 12, height: 2, backgroundColor: '#8B5CF6', borderRadius: 0, margin: '4px auto 0' }} />
                        </div>
                      </div>
                      <span className="text-[10px] font-medium" style={{ color: (theme || 'zeno') === 'zeno' ? '#8B5CF6' : 'var(--text-tertiary)' }}>
                        Zeno
                      </span>
                    </button>

                    {/* Epitech theme */}
                    <button
                      onClick={() => setTheme('epitech')}
                      title="Thème Epitech"
                      className="flex-1 flex flex-col items-center gap-1 p-2 rounded transition-colors"
                      style={{
                        border: `1.5px solid ${theme === 'epitech' ? '#0066CC' : 'var(--border-default)'}`,
                        backgroundColor: theme === 'epitech' ? 'rgba(0,102,204,0.08)' : 'transparent',
                      }}
                    >
                      <div className="flex gap-0.5">
                        <div style={{ width: 10, height: 16, backgroundColor: '#0A1628' }} />
                        <div style={{ width: 18, height: 16, backgroundColor: '#FFFFFF', border: '1px solid #C8D0E0' }}>
                          <div style={{ width: 12, height: 2, backgroundColor: '#0066CC', margin: '4px auto 0' }} />
                        </div>
                      </div>
                      <span className="text-[10px] font-medium" style={{ color: theme === 'epitech' ? '#0066CC' : 'var(--text-tertiary)' }}>
                        Epitech
                      </span>
                    </button>
                  </div>
                </div>
                <div className="p-1 border-t border-[var(--border-subtle)]">
                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--accent-error)] hover:bg-[rgba(239,68,68,0.1)] rounded transition-colors"
                  >
                    <LogOut size={14} strokeWidth={1.5} />
                    Déconnexion
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>

    {/* Mobile: contextual dataset controls on a second line below header */}
    {isDatasetPage && (
      <div className="md:hidden flex flex-wrap items-center gap-2 px-4 py-2 bg-[var(--bg-base)] border-b border-[var(--border-subtle)] animate-slide-in">
        <div className="flex-shrink min-w-0">{headerExtra}</div>
        {dsConfig.views && dsConfig.views.length > 1 && (
          <TabList value={dsActiveView} onChange={handleDsViewChange}>
            {dsConfig.views.map(view => (
              <TabItem key={view.id} value={view.id} icon={VIEW_ICONS[view.id]} title={view.label} />
            ))}
          </TabList>
        )}
        <div className="flex items-center gap-1 ml-auto flex-shrink-0">
          {dsConfig.actions?.header?.filter(action => {
            if ((action.id === 'import' || action.id === 'export') && !canImportExport) return false;
            return true;
          }).map(action => {
            const Icon = Icons[action.icon];
            if (!Icon) return null;
            return (
              <button
                key={action.id}
                title={action.label}
                onClick={() => {
                  if (action.navigateTo) navigate(action.navigateTo);
                  else if (action.modal) dispatchAction('openModal', { modalId: action.modal, data: null });
                  else if (action.handler) dispatchAction(action.handler, {});
                }}
                className={`p-1.5 rounded transition-colors ${
                  action.variant === 'primary-solid' || action.variant === 'primary'
                    ? 'text-[var(--accent-secondary)] hover:bg-[var(--bg-elevated)]'
                    : 'hover:bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
                }`}
              >
                <Icon size={action.variant === 'primary-solid' || action.variant === 'primary' ? 18 : 16} strokeWidth={action.variant === 'primary-solid' || action.variant === 'primary' ? 2 : 1.5} />
              </button>
            );
          })}
        </div>
      </div>
    )}
    </div>
  );
}
