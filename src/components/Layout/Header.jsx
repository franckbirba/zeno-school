import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Menu, Search, Bell, Settings, User, HelpCircle, LogOut, ChevronDown, List, LayoutGrid, Calendar, Columns3 } from 'lucide-react';
import { useNavigate, useLocation, Link, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useAppStore } from '../../store/appStore';
import { useDatasetUIStore } from '../../store/datasetUIStore';
import { Breadcrumb, ResultsCount, TabList, TabItem, Button } from '../ui';
import { ZenoLogo } from '../ui/ZenoLogo';
import * as Icons from 'lucide-react';

// View ID to icon mapping (for dataset view toggle)
const VIEW_ICONS = {
  table: List,
  grid: LayoutGrid,
  calendar: Calendar,
  kanban: Columns3,
};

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
  const { user, logout } = useAuthStore();
  const { notifications, markNotificationRead, getUnreadNotificationsCount } = useAppStore();
  const { config: dsConfig, totalCount, filteredCount, dispatchAction } = useDatasetUIStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileNav, setShowMobileNav] = useState(false);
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
    <header className="h-14 flex-shrink-0 bg-[var(--bg-base)] border-b border-[var(--border-subtle)] flex items-center justify-between px-5 z-30">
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
          <div className="hidden md:flex items-center gap-2">
            {/* Dataset search */}
            <div className="relative">
              <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                placeholder={dsConfig.search?.placeholder || 'Rechercher...'}
                value={dsSearchTerm}
                onChange={(e) => handleDsSearch(e.target.value)}
                className="w-64 pl-9 pr-3 py-1.5 text-sm bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)] transition-colors"
              />
            </div>

            {/* View toggle */}
            {dsConfig.views && dsConfig.views.length > 1 && (
              <TabList value={dsActiveView} onChange={handleDsViewChange}>
                {dsConfig.views.map(view => (
                  <TabItem
                    key={view.id}
                    value={view.id}
                    icon={VIEW_ICONS[view.id]}
                    title={view.label}
                  />
                ))}
              </TabList>
            )}

            {/* Header actions - icon only */}
            {dsConfig.actions?.header?.map(action => {
              const Icon = Icons[action.icon];
              if (!Icon) return null;
              return (
                <button
                  key={action.id}
                  title={action.label}
                  onClick={() => {
                    if (action.navigateTo) navigate(action.navigateTo);
                    else if (action.modal) {
                      dispatchAction('openModal', { modalId: action.modal, data: null });
                    } else if (action.handler) {
                      dispatchAction(action.handler, {});
                    }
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
        ) : (
          <div className="relative hidden md:block">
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
              <div className="fixed inset-0" onClick={() => setShowNotifications(false)} />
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
            }}
            className="flex items-center gap-2 p-1 rounded hover:bg-[var(--bg-elevated)] transition-colors"
          >
            <div className="w-8 h-8 bg-[var(--accent-primary)] rounded flex items-center justify-center text-[var(--text-on-accent)] font-medium text-xs">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
          </button>

          {showUserMenu && (
            <>
              <div className="fixed inset-0" onClick={() => setShowUserMenu(false)} />
              <div className="absolute right-0 top-full mt-2 w-56 bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded shadow-lg overflow-hidden z-50">
                <div className="px-4 py-3 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
                  <p className="text-sm font-medium text-[var(--text-primary)]">{user?.firstName} {user?.lastName}</p>
                  <p className="text-xs text-[var(--text-tertiary)] mt-0.5">{user?.email}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{user?.roleInfo?.label}</p>
                </div>
                <div className="p-1">
                  <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] rounded transition-colors">
                    <User size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                    Mon profil
                  </button>
                  <button
                    onClick={() => {
                      setShowUserMenu(false);
                      navigate('/settings');
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] rounded transition-colors"
                  >
                    <Settings size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                    Paramètres
                  </button>
                  <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] rounded transition-colors">
                    <HelpCircle size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                    Aide
                  </button>
                </div>
                <div className="p-1 border-t border-[var(--border-subtle)]">
                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[var(--accent-error)] hover:bg-[rgba(239,68,68,0.1)] rounded transition-colors"
                  >
                    <LogOut size={16} strokeWidth={1.5} />
                    Déconnexion
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
