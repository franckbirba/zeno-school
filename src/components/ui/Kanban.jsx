import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Kanban — Stitch: clean columns, generous spacing
 */
export function Kanban({ children, className = '' }) {
  const columns = React.Children.toArray(children);
  const [mobileIndex, setMobileIndex] = useState(0);

  return (
    <>
      {/* Mobile: single column with nav */}
      <div className={`lg:hidden flex flex-col h-[calc(100vh-180px)] ${className}`}>
        {/* Stage tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-3 flex-shrink-0">
          {columns.map((col, i) => (
            <button
              key={i}
              onClick={() => setMobileIndex(i)}
              className={`flex-shrink-0 px-5 py-2 rounded-full text-sm font-semibold transition-colors ${
                i === mobileIndex
                  ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)]'
                  : 'bg-[var(--bg-surface-high)] text-slate-600'
              }`}
            >
              {col.props?.title || `Col ${i + 1}`}
              {col.props?.count != null && (
                <span className="ml-1.5 opacity-70">{col.props.count}</span>
              )}
            </button>
          ))}
        </div>
        {/* Single column content */}
        <div className="flex-1 min-h-0">
          {columns[mobileIndex] && React.cloneElement(columns[mobileIndex], { className: 'w-full h-full' })}
        </div>
        {/* Bottom nav arrows */}
        <div className="flex items-center justify-between pt-3 flex-shrink-0">
          <button
            onClick={() => setMobileIndex(Math.max(0, mobileIndex - 1))}
            disabled={mobileIndex === 0}
            className="flex items-center gap-1 text-xs text-slate-400 disabled:opacity-30 px-2 py-1"
          >
            <ChevronLeft size={14} /> Precedent
          </button>
          <span className="text-xs text-slate-400">
            {mobileIndex + 1} / {columns.length}
          </span>
          <button
            onClick={() => setMobileIndex(Math.min(columns.length - 1, mobileIndex + 1))}
            disabled={mobileIndex === columns.length - 1}
            className="flex items-center gap-1 text-xs text-slate-400 disabled:opacity-30 px-2 py-1"
          >
            Suivant <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Desktop: fill available space */}
      <div className={`hidden lg:flex gap-8 pb-8 h-[calc(100vh-200px)] ${className}`}>
        {children}
      </div>
    </>
  );
}

/**
 * KanbanColumn — Stitch: min-w-[320px], uppercase tracking-wide headers
 */
export function KanbanColumn({
  title,
  count,
  color = 'gray',
  children,
  actions,
  onDragOver,
  onDrop,
  className = ''
}) {
  const colorMap = {
    gray: 'bg-[var(--bg-surface-highest)] text-[var(--text-secondary)]',
    blue: 'bg-blue-100 text-blue-700',
    green: 'bg-[var(--accent-container)] text-[var(--accent-primary)]',
    orange: 'bg-amber-100 text-amber-700',
    red: 'bg-red-100 text-red-700',
    purple: 'bg-violet-100 text-violet-700',
    amber: 'bg-amber-100 text-amber-700',
    primary: 'bg-[var(--accent-container)] text-[var(--accent-primary)]',
  };

  return (
    <div
      className={`flex-shrink-0 w-full lg:flex-1 lg:min-w-0 flex flex-col ${className}`}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between mb-6 px-1">
        <div className="flex items-center gap-4">
          <h3 className="font-display font-bold text-base text-[var(--text-primary)] uppercase tracking-widest">{title}</h3>
          <span className={`text-sm font-bold px-3.5 py-1 rounded-full ${colorMap[color] || colorMap.gray}`}>
            {count}
          </span>
        </div>
        {actions && (
          <div className="flex items-center gap-1">
            {actions}
          </div>
        )}
      </div>

      {/* Column Content */}
      <div className="flex-1 space-y-5 min-h-0 overflow-y-auto pr-0.5 scrollbar-minimal">
        {children}
      </div>
    </div>
  );
}

/**
 * KanbanCard — Spacious, zoomed-in cards. Less content, more breathing room.
 */
export function KanbanCard({
  children,
  onClick,
  selected = false,
  draggable = false,
  onDragStart,
  className = ''
}) {
  return (
    <div
      className={`
        bg-[var(--bg-card)] rounded-2xl px-7 py-7 shadow-[0_2px_12px_-4px_rgba(25,28,30,0.08)] group
        border border-[var(--border-subtle)]
        ${selected ? 'ring-2 ring-[var(--accent-primary)]' : ''}
        ${onClick ? 'cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_8px_30px_-8px_rgba(25,28,30,0.12)] transition-all duration-200 active:scale-[0.995]' : 'transition-all duration-200'}
        ${className}
      `}
      onClick={onClick}
      draggable={draggable}
      onDragStart={onDragStart}
    >
      {children}
    </div>
  );
}

/**
 * KanbanCardHeader - Card header with title and badge
 */
export function KanbanCardHeader({ title, badge, className = '' }) {
  return (
    <div className={`flex items-start justify-between gap-2 ${className}`}>
      <span className="font-display font-bold text-sm text-[var(--text-primary)] leading-tight">{title}</span>
      {badge}
    </div>
  );
}

export function KanbanCardBody({ children, className = '' }) {
  return (
    <div className={`mt-2 space-y-1.5 ${className}`}>
      {children}
    </div>
  );
}

export function KanbanCardFooter({ children, className = '' }) {
  return (
    <div className={`mt-4 pt-4 border-t border-[var(--border-default)] flex items-center gap-2 text-xs text-[var(--text-muted)] ${className}`}>
      {children}
    </div>
  );
}

export function KanbanCardMeta({ icon: Icon, children, className = '' }) {
  return (
    <div className={`flex items-center gap-1.5 text-xs text-[var(--text-muted)] ${className}`}>
      {Icon && <Icon size={12} strokeWidth={1.5} className="text-[var(--text-muted)]" />}
      {children}
    </div>
  );
}
