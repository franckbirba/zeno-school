import React from 'react';

/**
 * Kanban - Kanban board container
 */
export function Kanban({ children, className = '' }) {
  return (
    <div className={`flex gap-4 overflow-x-auto pb-4 h-[calc(100vh-220px)] ${className}`}>
      {children}
    </div>
  );
}

/**
 * KanbanColumn - Single column in Kanban board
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
    gray: 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]',
    blue: 'bg-[rgba(59,130,246,0.1)] text-[var(--accent-info)]',
    green: 'bg-[rgba(34,197,94,0.1)] text-[var(--accent-primary)]',
    orange: 'bg-[rgba(245,158,11,0.1)] text-[var(--accent-warning)]',
    red: 'bg-[rgba(239,68,68,0.1)] text-[var(--accent-error)]',
    purple: 'bg-[rgba(139,92,246,0.1)] text-violet-500',
    amber: 'bg-[rgba(245,158,11,0.1)] text-[var(--accent-warning)]',
    primary: 'bg-[rgba(34,197,94,0.1)] text-[var(--accent-primary)]',
  };

  return (
    <div
      className={`flex-shrink-0 w-72 flex flex-col ${className}`}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-[var(--text-primary)]">{title}</span>
          <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${colorMap[color] || colorMap.gray}`}>
            {count}
          </span>
        </div>
        {actions && (
          <div className="flex items-center gap-1">
            {actions}
          </div>
        )}
      </div>

      {/* Column Content — scrolls independently */}
      <div className="flex-1 space-y-2 min-h-0 overflow-y-auto pr-1">
        {children}
      </div>
    </div>
  );
}

/**
 * KanbanCard - Individual card in Kanban column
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
        bg-[var(--bg-base)] border rounded p-3 transition-all
        ${selected ? 'border-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]' : 'border-[var(--border-subtle)]'}
        ${onClick ? 'cursor-pointer hover:border-[var(--border-default)] hover:shadow-sm' : ''}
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
      <span className="text-sm font-medium text-[var(--text-primary)] line-clamp-2">{title}</span>
      {badge}
    </div>
  );
}

/**
 * KanbanCardBody - Card body content
 */
export function KanbanCardBody({ children, className = '' }) {
  return (
    <div className={`mt-2 space-y-1 ${className}`}>
      {children}
    </div>
  );
}

/**
 * KanbanCardFooter - Card footer with meta info
 */
export function KanbanCardFooter({ children, className = '' }) {
  return (
    <div className={`mt-3 pt-2 border-t border-[var(--border-subtle)] flex items-center gap-2 text-xs text-[var(--text-muted)] ${className}`}>
      {children}
    </div>
  );
}

/**
 * KanbanCardMeta - Small meta info row
 */
export function KanbanCardMeta({ icon: Icon, children, className = '' }) {
  return (
    <div className={`flex items-center gap-1.5 text-xs text-[var(--text-muted)] ${className}`}>
      {Icon && <Icon size={12} strokeWidth={1.5} className="text-[var(--text-muted)]" />}
      {children}
    </div>
  );
}
