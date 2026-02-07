import React from 'react';
import { ChevronLeft } from 'lucide-react';

/**
 * PageHeader - Consistent page title and actions header
 *
 * @param {Object} props
 * @param {string} props.title - Page title
 * @param {string} props.subtitle - Optional subtitle/description
 * @param {React.ReactNode} props.actions - Action buttons/links
 * @param {Function} props.backAction - Optional back button callback
 * @param {string} props.badge - Optional badge text next to title
 * @param {string} props.className - Additional CSS classes
 */
export function PageHeader({
  title,
  subtitle,
  actions,
  backAction,
  badge,
  className = ''
}) {
  return (
    <div className={`flex items-start justify-between ${className}`}>
      <div className="flex items-start gap-3">
        {backAction && (
          <button
            onClick={backAction}
            className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors mt-0.5"
          >
            <ChevronLeft size={16} strokeWidth={1.5} />
          </button>
        )}
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
            {badge && (
              <span className="text-xs text-gray-500 font-normal">{badge}</span>
            )}
          </div>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}

/**
 * SectionHeader - Header for page sections
 * Smaller than PageHeader, for content sections
 */
export function SectionHeader({ title, subtitle, actions, className = '' }) {
  return (
    <div className={`flex items-center justify-between py-3 border-b border-gray-100 ${className}`}>
      <div>
        <h2 className="text-sm font-medium text-gray-900">{title}</h2>
        {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      {actions && (
        <div className="flex items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}

/**
 * SubHeader - Minimal section divider with label
 */
export function SubHeader({ children, className = '' }) {
  return (
    <h3 className={`text-xs text-gray-400 uppercase tracking-wide font-medium mb-3 ${className}`}>
      {children}
    </h3>
  );
}
