import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, ChevronDown, Home } from 'lucide-react';
import { getRouteFromPath, ROUTES } from '../../config/routes';
import { useAppStore } from '../../store/appStore';
import { useDatasetUIStore } from '../../store/datasetUIStore';
import { useAuthStore } from '../../store/authStore';
import { useApiStore } from '../../store/apiStore';
import { ZENO_APPS } from '../Layout/Sidebar';

// Paths that should not change the active app (e.g. Messages)
const SHARED_PATHS = ['/messages'];

/**
 * Breadcrumb — App selector + page path
 * First item is the current app (dropdown to switch)
 * Remaining items are the page path
 */
export function Breadcrumb({ className = '' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const currentRoute = getRouteFromPath(location.pathname);
  const breadcrumbSuffix = useDatasetUIStore(s => s.breadcrumbSuffix);
  const { user } = useAuthStore();
  const allTeams = useApiStore(s => s.teams);
  const [appMenuOpen, setAppMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const lastAppRef = useRef(null);

  const isAdmin = user?.role === 'admin' || user?.role === 'director';
  const isPortalUser = ['student', 'parent', 'partner', 'alumni'].includes(user?.role);

  // User's available apps
  const userApps = useMemo(() => {
    if (isPortalUser) return [];
    const userTeamSlugs = new Set(
      allTeams.filter(t => user?.teams?.includes(t.slug)).map(t => t.slug)
    );
    if (isAdmin) return ZENO_APPS;
    return ZENO_APPS.filter(app => {
      if (app.adminOnly) return false;
      return app.teamSlugs.some(slug => userTeamSlugs.has(slug));
    });
  }, [isAdmin, isPortalUser, allTeams, user?.teams]);

  // Detect current app from URL — shared pages keep previous app
  const currentApp = useMemo(() => {
    const path = location.pathname;
    // Shared pages (like /messages) should NOT change the active app
    if (SHARED_PATHS.some(sp => path === sp || path.startsWith(sp + '/'))) {
      return lastAppRef.current ? userApps.find(a => a.id === lastAppRef.current) || null : null;
    }
    for (const app of userApps) {
      if (app.pages.some(p => path === p.path || path.startsWith(p.path + '/'))) {
        lastAppRef.current = app.id;
        return app;
      }
    }
    return null;
  }, [location.pathname, userApps]);

  // Close menu on outside click
  useEffect(() => {
    if (!appMenuOpen) return;
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setAppMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [appMenuOpen]);

  // Navigate to app
  const switchToApp = (app) => {
    setAppMenuOpen(false);
    if (app.pages[0]) navigate(app.pages[0].path);
  };

  // Build page breadcrumb items (after the app selector)
  const pageItems = (() => {
    if (!currentRoute || location.pathname === '/') return [];
    const items = [];

    if (currentRoute.breadcrumb) {
      // Skip the first breadcrumb item if it matches the app name (avoid duplication)
      const startIndex = currentRoute.breadcrumb.length > 1 ? 1 : 0;

      for (let i = startIndex; i < currentRoute.breadcrumb.length; i++) {
        const label = currentRoute.breadcrumb[i];
        const isLast = i === currentRoute.breadcrumb.length - 1 && (!breadcrumbSuffix || breadcrumbSuffix.length === 0);

        if (isLast) {
          items.push({ label, current: true });
        } else {
          const matchingRoute = Object.entries(ROUTES).find(([, route]) =>
            route.breadcrumb && route.breadcrumb.length === i + 1 && route.breadcrumb[i] === label
          );
          items.push({ label, path: matchingRoute ? matchingRoute[1].path : null });
        }
      }

      // Append dynamic suffix
      if (breadcrumbSuffix && breadcrumbSuffix.length > 0) {
        // Make last static item a link
        if (items.length > 0) {
          const lastItem = items[items.length - 1];
          lastItem.current = false;
          const basePath = currentRoute.parent ? ROUTES[currentRoute.parent]?.path : currentRoute.path;
          lastItem.path = lastItem.path || basePath;
        }
        breadcrumbSuffix.forEach((suffixItem, i) => {
          items.push({
            label: suffixItem.label,
            path: suffixItem.path || null,
            current: i === breadcrumbSuffix.length - 1,
          });
        });
      }
    }

    return items;
  })();

  return (
    <nav className={`flex items-center ${className}`} aria-label="Breadcrumb">
      <ol className="flex items-center gap-3">
        {/* App selector (only for staff/admin) — show even on dashboard */}
        {!isPortalUser && userApps.length > 0 && (
          <li className="relative" ref={menuRef}>
            <button
              onClick={() => setAppMenuOpen(!appMenuOpen)}
              className="flex items-center gap-2.5 px-5 py-2.5 bg-slate-100 hover:bg-slate-200/70 text-slate-700 font-semibold rounded-xl text-base transition-all duration-200"
            >
              {currentApp ? (
                <currentApp.icon size={20} strokeWidth={1.5} className="text-[var(--accent-primary)]" />
              ) : (
                <Home size={20} strokeWidth={1.5} className="text-[var(--accent-primary)]" />
              )}
              <span>{currentApp ? currentApp.label : 'Accueil'}</span>
              <ChevronDown size={15} strokeWidth={2} className={`text-slate-400 transition-transform ${appMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {appMenuOpen && (
              <div className="absolute left-0 top-full mt-3 w-72 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden z-50">
                {userApps.map(app => (
                  <button
                    key={app.id}
                    onClick={() => switchToApp(app)}
                    className={`w-full flex items-center gap-4 px-5 py-3.5 text-left transition-all duration-200 ${
                      app.id === currentApp?.id
                        ? 'bg-emerald-50 text-[var(--accent-primary)] font-semibold'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <app.icon size={22} strokeWidth={1.5} className="flex-shrink-0" />
                    <div>
                      <p className="text-base font-medium">{app.label}</p>
                      <p className="text-xs text-slate-400">{app.subtitle}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </li>
        )}

        {/* Page path */}
        {pageItems.map((item, index) => (
          <li key={index} className="flex items-center gap-3">
            <ChevronRight size={16} strokeWidth={1.5} className="text-slate-300" />
            {item.current ? (
              <span className="text-[var(--text-primary)] font-bold text-lg">{item.label}</span>
            ) : item.path ? (
              <Link to={item.path} className="text-slate-500 hover:text-[var(--accent-primary)] transition-colors text-base">
                {item.label}
              </Link>
            ) : (
              <span className="text-slate-500 text-base">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * PageBreadcrumb - Simplified breadcrumb for use in page headers
 */
export function PageBreadcrumb({ items = [], className = '', showHome = true }) {
  const setSidebarOpen = useAppStore((state) => state.setSidebarOpen);

  const handleLinkClick = () => {
    if (window.innerWidth < 1024) setSidebarOpen(false);
  };

  if (items.length === 0) {
    return <Breadcrumb className={className} />;
  }

  return (
    <nav className={`flex items-center text-sm ${className}`} aria-label="Breadcrumb">
      <ol className="flex items-center gap-1.5">
        {showHome && (
          <li className="flex items-center gap-1.5">
            <Link to="/" onClick={handleLinkClick} className="text-slate-400 hover:text-[var(--accent-primary)] transition-colors">
              <Home size={15} strokeWidth={1.5} />
            </Link>
          </li>
        )}
        {items.map((item, index) => (
          <li key={index} className="flex items-center gap-1.5">
            {(showHome || index > 0) && <ChevronRight size={14} strokeWidth={1.5} className="text-slate-300" />}
            {item.path ? (
              <Link to={item.path} onClick={handleLinkClick} className="text-slate-500 hover:text-[var(--accent-primary)] transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className="text-[var(--text-primary)] font-semibold">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
