import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { getRouteFromPath, ROUTES } from '../../config/routes';

/**
 * Breadcrumb - Terminal-style navigation breadcrumb
 * Automatically generates breadcrumb from current URL path
 */
export function Breadcrumb({ className = '' }) {
  const location = useLocation();
  const currentRoute = getRouteFromPath(location.pathname);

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
          // Try to find a matching route for this breadcrumb segment
          const matchingRoute = Object.entries(ROUTES).find(([, route]) => {
            return route.breadcrumb &&
                   route.breadcrumb.length === index + 1 &&
                   route.breadcrumb[index] === label;
          });

          if (matchingRoute) {
            items.push({
              label,
              path: matchingRoute[1].path,
            });
          } else {
            items.push({
              label,
              path: null, // Non-clickable
            });
          }
        }
      });

      // Add current page (not a link)
      items.push({
        label: currentRoute.breadcrumb[currentRoute.breadcrumb.length - 1],
        path: null,
        current: true,
      });
    }

    return items;
  };

  const items = getBreadcrumbItems();

  // Don't show breadcrumb on home page
  if (items.length <= 1) {
    return null;
  }

  return (
    <nav className={`flex items-center text-sm font-mono ${className}`} aria-label="Breadcrumb">
      <ol className="flex items-center gap-1">
        {items.map((item, index) => (
          <li key={index} className="flex items-center gap-1">
            {index > 0 && (
              <ChevronRight size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" />
            )}
            {item.current ? (
              <span className="text-[var(--text-primary)] font-medium">
                {item.label}
              </span>
            ) : item.path ? (
              <Link
                to={item.path}
                className="flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors"
              >
                {item.icon && <item.icon size={14} strokeWidth={1.5} />}
                {!item.icon && item.label}
              </Link>
            ) : (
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
export function PageBreadcrumb({ items = [], className = '' }) {
  if (items.length === 0) {
    return <Breadcrumb className={className} />;
  }

  return (
    <nav className={`flex items-center text-sm font-mono ${className}`} aria-label="Breadcrumb">
      <ol className="flex items-center gap-1">
        <li className="flex items-center gap-1">
          <Link
            to="/"
            className="flex items-center text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors"
          >
            <Home size={14} strokeWidth={1.5} />
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={index} className="flex items-center gap-1">
            <ChevronRight size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" />
            {item.path ? (
              <Link
                to={item.path}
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
