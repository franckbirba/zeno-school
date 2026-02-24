import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, ChevronDown, Home } from 'lucide-react';
import { getRouteFromPath, ROUTES } from '../../config/routes';
import { useAppStore } from '../../store/appStore';
import { useDatasetUIStore } from '../../store/datasetUIStore';

// Parent modules with their children for contextual navigation
const PARENT_MODULES = {
  'Pédagogie': [
    { label: 'Étudiants', path: '/students' },
    { label: 'Promotions', path: '/promotions' },
    { label: 'Modules & Cursus', path: '/modules' },
    { label: 'Projets', path: '/projects' },
    { label: 'Notation', path: '/grades' },
    { label: 'Notation Epitech', path: '/epitech-grading' },
    { label: 'Assiduité', path: '/attendance' },
    { label: 'Équipe Pédagogique', path: '/pedagogical-team' },
    { label: 'Enseignants', path: '/teachers' },
    { label: 'Planning', path: '/planning' },
    { label: 'Rétro Planning', path: '/retro-planning' },
    { label: 'Gestion TIG', path: '/tig-management' },
    { label: 'Conseils de Classe', path: '/class-councils' },
  ],
  'Admissions': [
    { label: 'Pipeline', path: '/admissions' },
    { label: 'Inscriptions', path: '/enrollments' },
    { label: 'Entretiens', path: '/interview-slots' },
    { label: 'QCM & Tests', path: '/quiz-management' },
    { label: 'Templates', path: '/templates' },
  ],
  'CRM & Documents': [
    { label: 'Contacts', path: '/crm' },
    { label: 'Documents', path: '/documents' },
    { label: 'Explorateur', path: '/file-explorer' },
    { label: 'Template Builder', path: '/template-builder' },
    { label: 'Validation', path: '/document-validation' },
  ],
  'Campus': [
    { label: 'Événements', path: '/events' },
    { label: 'Salles', path: '/rooms' },
    { label: 'Bâtiments', path: '/buildings' },
    { label: 'Inventaire', path: '/inventory' },
  ],
  'Carrière': [
    { label: 'Career Center', path: '/career' },
    { label: 'Alumni', path: '/alumni' },
    { label: 'Achievements', path: '/achievements' },
  ],
  'Finance': [
    { label: 'Dashboard', path: '/finance/analytics' },
    { label: 'Paiements', path: '/finance' },
    { label: 'Échéancier', path: '/finance/schedule' },
    { label: 'Import', path: '/finance/import' },
  ],
};

/**
 * Breadcrumb - Navigation breadcrumb with contextual dropdown menus
 * Parent items show a dropdown of sibling pages for quick navigation
 */
export function Breadcrumb({ className = '' }) {
  const location = useLocation();
  const currentRoute = getRouteFromPath(location.pathname);
  const breadcrumbSuffix = useDatasetUIStore(s => s.breadcrumbSuffix);
  const [openPopup, setOpenPopup] = useState(null);
  const popupRef = useRef(null);

  // Close popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        setOpenPopup(null);
      }
    };
    if (openPopup) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [openPopup]);

  // Close popup and navigate
  const handleNavClick = () => {
    setOpenPopup(null);
  };

  // Check if path is active - exact match only for dropdown items
  const isPathActive = (path) => {
    if (path === '/') return location.pathname === '/';
    // For /finance, only match exactly /finance (not /finance/import, etc.)
    if (path === '/finance') {
      return location.pathname === '/finance' || location.pathname.startsWith('/finance/payments');
    }
    // Exact match for dropdown items
    return location.pathname === path;
  };

  // Build breadcrumb items from route config
  const getBreadcrumbItems = () => {
    const items = [];

    // Always start with home
    items.push({
      label: 'Accueil',
      path: '/',
      icon: Home,
    });

    if (!currentRoute || location.pathname === '/') {
      return items;
    }

    // Add intermediate breadcrumbs from route config
    if (currentRoute.breadcrumb) {
      currentRoute.breadcrumb.forEach((label, index) => {
        // Skip the last item as it will be the current page (not a link)
        if (index < currentRoute.breadcrumb.length - 1) {
          // Check if this is a parent module with children
          const hasChildren = PARENT_MODULES[label];

          // Try to find a matching route for this breadcrumb segment
          const matchingRoute = Object.entries(ROUTES).find(([, route]) => {
            return route.breadcrumb &&
                   route.breadcrumb.length === index + 1 &&
                   route.breadcrumb[index] === label;
          });

          items.push({
            label,
            path: matchingRoute ? matchingRoute[1].path : null,
            hasChildren: !!hasChildren,
            children: hasChildren || null,
          });
        }
      });

      // Add current page — if there's a breadcrumbSuffix, make it a link back to the base page
      if (breadcrumbSuffix && breadcrumbSuffix.length > 0) {
        // Use parent route's path (e.g. /file-explorer) instead of current route pattern
        // which may contain unresolved params (e.g. /file-explorer/folder/:folderId)
        const basePath = currentRoute.parent
          ? ROUTES[currentRoute.parent]?.path
          : currentRoute.path;
        items.push({
          label: currentRoute.breadcrumb[currentRoute.breadcrumb.length - 1],
          path: basePath || currentRoute.path,
          current: false,
        });

        // Append dynamic suffix items (e.g., folder path chain)
        breadcrumbSuffix.forEach((suffixItem, i) => {
          items.push({
            label: suffixItem.label,
            path: suffixItem.path || null,
            current: i === breadcrumbSuffix.length - 1,
          });
        });
      } else {
        items.push({
          label: currentRoute.breadcrumb[currentRoute.breadcrumb.length - 1],
          path: null,
          current: true,
        });
      }
    }

    return items;
  };

  const items = getBreadcrumbItems();

  return (
    <nav className={`flex items-center text-sm font-mono ${className}`} aria-label="Breadcrumb">
      <ol className="flex items-center gap-1">
        {items.map((item, index) => (
          <li key={index} className="flex items-center gap-1 relative">
            {index > 0 && (
              <ChevronRight size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" />
            )}

            {/* Home page - just show label */}
            {items.length === 1 ? (
              <span className="flex items-center gap-1 text-[var(--text-primary)] font-medium">
                {item.icon && <item.icon size={14} strokeWidth={1.5} />}
                {item.label}
              </span>
            ) : item.current ? (
              /* Current page - not clickable */
              <span className="text-[var(--text-primary)] font-medium">
                {item.label}
              </span>
            ) : item.hasChildren ? (
              /* Parent with children - show dropdown */
              <div className="relative" ref={openPopup === item.label ? popupRef : null}>
                <button
                  onClick={() => setOpenPopup(openPopup === item.label ? null : item.label)}
                  className="flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors"
                >
                  {item.icon && <item.icon size={14} strokeWidth={1.5} />}
                  <span>{item.label}</span>
                  <ChevronDown
                    size={12}
                    strokeWidth={1.5}
                    className={`transition-transform ${openPopup === item.label ? 'rotate-180' : ''}`}
                  />
                </button>

                {/* Dropdown menu */}
                {openPopup === item.label && (
                  <div className="absolute left-0 top-full mt-1 w-48 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg shadow-lg py-1 z-50">
                    {item.children.map((child) => (
                      <Link
                        key={child.path}
                        to={child.path}
                        onClick={handleNavClick}
                        className={`block px-3 py-2 text-sm transition-colors ${
                          isPathActive(child.path)
                            ? 'text-[var(--accent-primary)] bg-[var(--accent-primary)]/10 font-medium'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                        }`}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : item.path ? (
              /* Regular link */
              <Link
                to={item.path}
                onClick={handleNavClick}
                className="flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors"
              >
                {item.icon && <item.icon size={14} strokeWidth={1.5} />}
                {!item.icon && item.label}
              </Link>
            ) : (
              /* Non-clickable text */
              <span className="text-[var(--text-muted)]">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * PageBreadcrumb - Simplified breadcrumb for use in page headers
 * Takes explicit items array for custom breadcrumbs
 */
export function PageBreadcrumb({ items = [], className = '', showHome = true }) {
  const setSidebarOpen = useAppStore((state) => state.setSidebarOpen);

  // Close sidebar on mobile after navigation
  const handleLinkClick = () => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  if (items.length === 0) {
    return <Breadcrumb className={className} />;
  }

  return (
    <nav className={`flex items-center text-sm font-mono ${className}`} aria-label="Breadcrumb">
      <ol className="flex items-center gap-1">
        {showHome && (
          <li className="flex items-center gap-1">
            <Link
              to="/"
              onClick={handleLinkClick}
              className="flex items-center text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors"
            >
              <Home size={14} strokeWidth={1.5} />
            </Link>
          </li>
        )}
        {items.map((item, index) => (
          <li key={index} className="flex items-center gap-1">
            {(showHome || index > 0) && <ChevronRight size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" />}
            {item.path ? (
              <Link
                to={item.path}
                onClick={handleLinkClick}
                className="text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span className="text-[var(--text-primary)] font-medium">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
