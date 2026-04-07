import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Menu, Search, Bell, Settings, User, HelpCircle, LogOut, ChevronDown, FlaskConical, RotateCcw, ChevronRight, Monitor, MoreHorizontal } from 'lucide-react';
import { useNavigate, useLocation, Link, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useAppStore } from '../../store/appStore';
import { useApiStore } from '../../store/apiStore';
import { useDatasetUIStore } from '../../store/datasetUIStore';
import { ZENO_APPS } from './Sidebar';

// ── DEV: Role Switcher constants ─────────────────────────────────────────────
const _TEAM_SLUG_TO_ROLE = { pedagogy: 'pedagogy', admission: 'admissions', finance: 'daf' };
const _ROLE_REDIRECT = { student: '/student', parent: '/parent-portal', candidate: '/candidate', partner: '/partner-portal', alumni: '/alumni-portal' };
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
  { devId: 'partner',   role: 'partner',   teams: [], label: 'Partenaire', description: 'Partner Portal',  color: '#6366F1' },
  { devId: 'alumni',    role: 'alumni',    teams: [], label: 'Alumni',     description: 'Alumni Portal',   color: '#0891B2' },
];
function _ColorDot({ color }) {
  return <span style={{ width: 7, height: 7, backgroundColor: color, flexShrink: 0 }} className="rounded-full inline-block" />;
}
import { Breadcrumb, ResultsCount, TabList, TabItem, Button } from '../ui';
import { ZenoLogo } from '../ui/ZenoLogo';
import { VIEW_ICONS } from '../dataset/constants';
import * as Icons from 'lucide-react';

// Mobile nav now uses ZENO_APPS imported from Sidebar — no duplicate nav tree needed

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
  const [showActionsMenu, setShowActionsMenu] = useState(false);
  const actionsMenuRef = useRef(null);
  const notificationsRef = useRef(null);
  const userMenuRef = useRef(null);

  // Close all dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (showActionsMenu && actionsMenuRef.current && !actionsMenuRef.current.contains(e.target)) {
        setShowActionsMenu(false);
      }
      if (showNotifications && notificationsRef.current && !notificationsRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (showUserMenu && userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
        setShowDevRoles(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showActionsMenu, showNotifications, showUserMenu]);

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
    <div className="flex-shrink-0 relative z-50">
    <header className="h-14 md:h-[76px] bg-white/70 backdrop-blur-xl flex items-center justify-between px-3 md:px-6 lg:px-10 shadow-[0_10px_40px_-10px_rgba(25,28,30,0.06)]">
      <div className="flex items-center gap-4">
        {/* Mobile: Hamburger + Logo → Nav dropdown */}
        <div className="md:hidden flex items-center gap-1" ref={mobileNavRef}>
          <ZenoLogo size={28} />
          <button
            onClick={() => {
              setShowMobileNav(!showMobileNav);
            }}
            className="p-2 hover:bg-[var(--bg-elevated)] rounded transition-colors"
            aria-label="Menu de navigation"
          >
            <Menu size={20} strokeWidth={1.5} className={`transition-transform ${showMobileNav ? 'rotate-90' : ''} text-[var(--text-secondary)]`} />
          </button>

          {/* Mobile navigation — shows current app pages (mirrors Sidebar) */}
          {showMobileNav && (() => {
            // Determine current app from URL (same logic as Sidebar)
            const isAdmin = user?.role === 'admin' || user?.role === 'director';
            const userTeamSlugs = new Set(
              (allTeams || []).filter(t => (user?.teams || []).includes(t.slug)).map(t => t.slug)
            );
            const userApps = isAdmin
              ? ZENO_APPS
              : ZENO_APPS.filter(app => !app.adminOnly && app.teamSlugs.some(s => userTeamSlugs.has(s)));

            // Find current app from URL
            const currentApp = userApps.find(app =>
              app.pages.some(p => location.pathname === p.path || location.pathname.startsWith(p.path + '/'))
            ) || userApps[0];

            // Shared pages + current app pages
            const sharedPages = [{ id: 'messages', label: 'Messages', icon: Icons.MessageSquare, path: '/messages' }];
            const pages = [...sharedPages, ...(currentApp?.pages || [])];

            return (
              <div className="absolute left-0 top-12 w-64 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl shadow-xl py-2 z-50 max-h-[80vh] overflow-y-auto scrollbar-minimal">
                {/* Current app label */}
                {currentApp && (
                  <div className="px-4 py-1.5 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">
                    {currentApp.label}
                  </div>
                )}

                {pages.map(page => {
                  const PageIcon = page.icon;
                  const active = isPathActive(page.path);
                  return (
                    <Link
                      key={page.id}
                      to={page.path}
                      onClick={() => setShowMobileNav(false)}
                      className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                        active
                          ? 'bg-[#B2E2D4] text-[#191C1E] font-semibold'
                          : 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      {PageIcon && <PageIcon size={18} strokeWidth={active ? 2 : 1.5} className="flex-shrink-0" />}
                      {page.label}
                    </Link>
                  );
                })}
              </div>
            );
          })()}
        </div>

        {/* Breadcrumb navigation */}
        <div className="flex-1 min-w-0">
          <Breadcrumb />
        </div>
      </div>

      <div className="flex items-center gap-3 flex-shrink-0">
        {/* Contextual dataset controls OR generic search */}
        {isDatasetPage ? (
          <>
            {/* Desktop: all dataset controls inline */}
            <div key="dataset-controls" className="hidden md:flex items-center gap-3 animate-slide-in">
              {headerExtra}
              <div className="relative">
                <Search size={18} strokeWidth={1.5} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder={dsConfig.search?.placeholder || 'Rechercher...'}
                  value={dsSearchTerm}
                  onChange={(e) => handleDsSearch(e.target.value)}
                  className="w-44 lg:w-60 xl:w-80 pl-11 pr-5 py-3 text-base bg-slate-100 border-none rounded-full text-[var(--text-primary)] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20 transition-all"
                />
              </div>
              {dsConfig.views && dsConfig.views.length > 1 && (
                <TabList value={dsActiveView} onChange={handleDsViewChange}>
                  {dsConfig.views.map(view => (
                    <TabItem key={view.id} value={view.id} icon={VIEW_ICONS[view.id]} title={view.label} />
                  ))}
                </TabList>
              )}
              {(() => {
                const allActions = (dsConfig.actions?.header || []).filter(action => {
                  if ((action.id === 'import' || action.id === 'export') && !canImportExport) return false;
                  return true;
                });
                // Primary action = first primary-solid/primary variant (usually "Add")
                const primaryAction = allActions.find(a => a.variant === 'primary-solid' || a.variant === 'primary');
                // Secondary actions go into a dropdown
                const secondaryActions = allActions.filter(a => a !== primaryAction);
                const PrimaryIcon = primaryAction ? Icons[primaryAction.icon] : null;

                return (
                  <>
                    {/* Primary action as a real button */}
                    {primaryAction && PrimaryIcon && (
                      <button
                        onClick={() => {
                          if (primaryAction.navigateTo) navigate(primaryAction.navigateTo);
                          else if (primaryAction.modal) dispatchAction('openModal', { modalId: primaryAction.modal, data: null });
                          else if (primaryAction.handler) dispatchAction(primaryAction.handler, {});
                        }}
                        className="flex items-center gap-2.5 px-6 py-3 bg-[var(--accent-primary)] text-white rounded-xl text-base font-semibold hover:opacity-90 transition-all"
                      >
                        <PrimaryIcon size={18} strokeWidth={2} />
                        <span>{primaryAction.label}</span>
                      </button>
                    )}
                    {/* Secondary actions dropdown */}
                    {secondaryActions.length > 0 && (
                      <div className="relative z-[60]" ref={actionsMenuRef}>
                        <button
                          onClick={() => { setShowActionsMenu(!showActionsMenu); setShowNotifications(false); setShowUserMenu(false); }}
                          className="p-3 rounded-xl hover:bg-slate-100 transition-colors text-slate-500"
                          title="Plus d'actions"
                        >
                          <MoreHorizontal size={24} strokeWidth={1.5} />
                        </button>
                        {showActionsMenu && (
                            <div className="absolute left-1/2 -translate-x-1/2 top-full mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-[60]">
                              {secondaryActions.map(action => {
                                const ActionIcon = Icons[action.icon];
                                if (!ActionIcon) return null;
                                return (
                                  <button
                                    key={action.id}
                                    onClick={() => {
                                      setShowActionsMenu(false);
                                      if (action.navigateTo) navigate(action.navigateTo);
                                      else if (action.modal) dispatchAction('openModal', { modalId: action.modal, data: null });
                                      else if (action.handler) dispatchAction(action.handler, {});
                                    }}
                                    className="w-full flex items-center gap-4 px-5 py-3.5 text-left text-base text-[var(--text-primary)] hover:bg-slate-50 transition-colors"
                                  >
                                    <ActionIcon size={20} strokeWidth={1.5} className="text-slate-500" />
                                    <span>{action.label || action.id}</span>
                                  </button>
                                );
                              })}
                            </div>
                        )}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
            {/* Mobile: compact search icon or small input */}
            <div key="dataset-search-mobile" className="relative md:hidden">
              <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                placeholder="Rechercher..."
                value={dsSearchTerm}
                onChange={(e) => handleDsSearch(e.target.value)}
                className="w-32 sm:w-40 pl-9 pr-3 py-1.5 text-sm bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)] transition-colors"
              />
            </div>
          </>
        ) : (
          <div key="generic-search" className="relative hidden md:block animate-slide-in">
            <Search size={16} strokeWidth={1.5} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-40 lg:w-56 xl:w-64 pl-10 pr-4 py-2.5 text-sm bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-full text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)] transition-colors"
            />
          </div>
        )}

        {/* Notifications — never hidden */}
        <div className="relative flex-shrink-0" ref={notificationsRef}>
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
              setShowActionsMenu(false);
            }}
            className="relative p-3 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <Bell size={24} strokeWidth={1.5} className="text-slate-500" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[var(--accent-primary)] rounded-full" />
            )}
          </button>

          {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden z-[60]">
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
          )}
        </div>

        {/* User Menu */}
        <div className="relative ml-2" ref={userMenuRef}>
          <button
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifications(false);
              setShowActionsMenu(false);
              if (showUserMenu) setShowDevRoles(false);
            }}
            className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-slate-100 transition-colors"
          >
            {/* Avatar */}
            <div className="relative w-11 h-11 bg-[var(--accent-primary)] rounded-xl flex items-center justify-center text-[var(--text-on-accent)] font-semibold text-base flex-shrink-0">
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
              <div
                className="absolute right-0 top-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden z-[60]"
                style={{ width: showDevRoles ? '19rem' : '16rem' }}
              >
                {/* Profile header */}
                <div className="px-5 py-4 bg-slate-50 border-b border-slate-100">
                  <p className="text-base font-semibold text-[var(--text-primary)]">{user?.firstName} {user?.lastName}</p>
                  <p className="text-sm text-slate-500 mt-0.5">{user?.email}</p>
                  <p className="text-sm text-slate-400 mt-0.5">{user?.roleInfo?.label}</p>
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
                <div>
                  <button
                    onClick={() => { setShowUserMenu(false); navigate('/profile'); }}
                    className="w-full flex items-center gap-4 px-5 py-3 text-base text-[var(--text-primary)] hover:bg-slate-50 transition-colors"
                  >
                    <User size={20} strokeWidth={1.5} className="text-slate-400" />
                    Mon profil
                  </button>
                  <button
                    onClick={() => { setShowUserMenu(false); navigate('/settings'); }}
                    className="w-full flex items-center gap-4 px-5 py-3 text-base text-[var(--text-primary)] hover:bg-slate-50 transition-colors"
                  >
                    <Settings size={20} strokeWidth={1.5} className="text-slate-400" />
                    Paramètres
                  </button>
                  <button className="w-full flex items-center gap-4 px-5 py-3 text-base text-[var(--text-primary)] hover:bg-slate-50 transition-colors">
                    <HelpCircle size={20} strokeWidth={1.5} className="text-slate-400" />
                    Aide
                  </button>
                </div>

                {/* Theme selector */}
                <div className="py-1 border-t border-slate-100">
                  <div className="px-5 pt-3 pb-1">
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
                      Apparence
                    </span>
                  </div>
                  <div className="flex gap-1.5 px-3 pb-2">
                    {/* Zeno theme */}
                    <button
                      onClick={() => setTheme('zeno')}
                      title="Thème Zeno"
                      className="flex-1 flex flex-col items-center gap-1 p-2 rounded transition-colors"
                      style={{
                        border: `1.5px solid ${(theme || 'zeno') === 'zeno' ? '#ADD8CE' : 'var(--border-default)'}`,
                        backgroundColor: (theme || 'zeno') === 'zeno' ? 'rgba(173,216,206,0.12)' : 'transparent',
                      }}
                    >
                      <div className="flex gap-0.5">
                        <div style={{ width: 10, height: 16, backgroundColor: '#ADD8CE', borderRadius: 1 }} />
                        <div style={{ width: 18, height: 16, backgroundColor: '#FAFBFA', border: '1px solid #E8EDEB', borderRadius: 1 }}>
                          <div style={{ width: 12, height: 2, backgroundColor: '#ADD8CE', borderRadius: 0, margin: '4px auto 0' }} />
                        </div>
                      </div>
                      <span className="text-[10px] font-medium" style={{ color: (theme || 'zeno') === 'zeno' ? '#5a9e8f' : 'var(--text-tertiary)' }}>
                        Zeno
                      </span>
                    </button>

                    {/* Zeno Dark theme — disabled, re-enable later
                    <button
                      onClick={() => setTheme('zeno-dark')}
                      title="Thème Zeno Dark"
                      className="flex-1 flex flex-col items-center gap-1 p-2 rounded transition-colors"
                      style={{
                        border: `1.5px solid ${theme === 'zeno-dark' ? '#ADD8CE' : 'var(--border-default)'}`,
                        backgroundColor: theme === 'zeno-dark' ? 'rgba(173,216,206,0.08)' : 'transparent',
                      }}
                    >
                      <div className="flex gap-0.5">
                        <div style={{ width: 10, height: 16, backgroundColor: '#161c24', borderRadius: 1 }} />
                        <div style={{ width: 18, height: 16, backgroundColor: '#0f1419', border: '1px solid #2a3340', borderRadius: 1 }}>
                          <div style={{ width: 12, height: 2, backgroundColor: '#ADD8CE', borderRadius: 1, margin: '4px auto 0' }} />
                        </div>
                      </div>
                      <span className="text-[10px] font-medium" style={{ color: theme === 'zeno-dark' ? '#7ebfb0' : 'var(--text-tertiary)' }}>
                        Dark
                      </span>
                    </button>
                    */}

                    {/* Epitech theme — disabled, re-enable later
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
                    */}
                  </div>
                </div>
                <div className="border-t border-slate-100">
                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-4 px-5 py-3 text-base text-[var(--accent-error)] hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={20} strokeWidth={1.5} />
                    Déconnexion
                  </button>
                </div>
              </div>
          )}
        </div>
      </div>
    </header>

    {/* Mobile: contextual dataset controls on a second line below header */}
    {isDatasetPage && (
      <div className="md:hidden px-3 py-2 bg-[var(--bg-base)] border-b border-[var(--border-subtle)] animate-slide-in">
        <div className="flex items-center gap-2">
          {/* View switcher — always visible */}
          {dsConfig.views && dsConfig.views.length > 1 && (
            <TabList value={dsActiveView} onChange={handleDsViewChange}>
              {dsConfig.views.map(view => (
                <TabItem key={view.id} value={view.id} icon={VIEW_ICONS[view.id]} title={view.label} />
              ))}
            </TabList>
          )}
          {/* Spacer */}
          <div className="flex-1" />
          {/* Action buttons */}
          <div className="flex items-center gap-1 flex-shrink-0">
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
                  <Icon size={16} strokeWidth={1.5} />
                </button>
              );
            })}
          </div>
        </div>
        {/* Filters row — separate line for extra controls */}
        {headerExtra && (
          <div className="mt-2 overflow-x-auto">
            {headerExtra}
          </div>
        )}
      </div>
    )}
    </div>
  );
}
