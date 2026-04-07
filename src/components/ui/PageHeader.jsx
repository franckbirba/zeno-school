import React from 'react';
import { ChevronLeft } from 'lucide-react';

/**
 * PageHeader — Stitch: text-4xl font-extrabold, count badge rounded-full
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
    <div className={`flex flex-col md:flex-row justify-between items-start md:items-end gap-6 ${className}`}>
      <div className="flex items-start gap-3">
        {backAction && (
          <button
            onClick={backAction}
            className="p-2 rounded-full text-slate-500 hover:bg-slate-100 transition-all duration-200"
          >
            <ChevronLeft size={24} strokeWidth={2} />
          </button>
        )}
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl md:text-3xl font-extrabold font-display tracking-tight text-[var(--text-primary)]">{title}</h1>
            {badge && (
              <span className="px-3 py-1 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] text-sm font-bold rounded-full">{badge}</span>
            )}
          </div>
          {subtitle && (
            <div className="text-sm text-[var(--text-secondary)] font-medium">{subtitle}</div>
          )}
        </div>
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2 md:gap-3">
          {actions}
        </div>
      )}
    </div>
  );
}

/**
 * SectionHeader — Stitch: text-2xl font-black, no borders
 */
export function SectionHeader({ title, subtitle, actions, className = '' }) {
  return (
    <div className={`flex items-end justify-between ${className}`}>
      <div>
        <h2 className="text-xl font-bold font-display tracking-tight text-[var(--text-primary)]">{title}</h2>
        {subtitle && <p className="text-sm text-slate-500 font-medium mt-0.5">{subtitle}</p>}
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
    <h3 className={`text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ${className}`}>
      {children}
    </h3>
  );
}
