import React from 'react';
import { ChevronLeft } from 'lucide-react';

/**
 * PageHeader - Consistent page title and actions header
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
            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors mt-0.5"
          >
            <ChevronLeft size={16} strokeWidth={1.5} />
          </button>
        )}
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-semibold text-[var(--text-primary)]">{title}</h1>
            {badge && (
              <span className="text-xs text-[var(--text-muted)] font-normal">{badge}</span>
            )}
          </div>
          {subtitle && (
            <p className="text-sm text-[var(--text-tertiary)] mt-0.5">{subtitle}</p>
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
 */
export function SectionHeader({ title, subtitle, actions, className = '' }) {
  return (
    <div className={`flex items-center justify-between py-3 border-b border-[var(--border-subtle)] ${className}`}>
      <div>
        <h2 className="text-sm font-medium text-[var(--text-primary)]">{title}</h2>
        {subtitle && <p className="text-xs text-[var(--text-muted)] mt-0.5">{subtitle}</p>}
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
    <h3 className={`text-xs text-[var(--text-muted)] uppercase tracking-wide font-medium mb-3 ${className}`}>
      {children}
    </h3>
  );
}
