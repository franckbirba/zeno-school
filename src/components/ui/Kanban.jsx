import React from 'react';

/**
 * Kanban - Kanban board container
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - KanbanColumn components
 * @param {string} props.className - Additional CSS classes
 */
export function Kanban({ children, className = '' }) {
  return (
    <div className={`flex gap-4 overflow-x-auto pb-4 ${className}`}>
      {children}
    </div>
  );
}

/**
 * KanbanColumn - Single column in Kanban board
 *
 * @param {Object} props
 * @param {string} props.title - Column title
 * @param {number} props.count - Number of items
 * @param {string} props.color - Color theme (gray, blue, green, orange, red, purple)
 * @param {React.ReactNode} props.children - KanbanCard components
 * @param {React.ReactNode} props.actions - Header action buttons
 * @param {string} props.className - Additional CSS classes
 */
export function KanbanColumn({
  title,
  count,
  color = 'gray',
  children,
  actions,
  className = ''
}) {
  const colorMap = {
    gray: 'bg-gray-100 text-gray-600',
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-emerald-100 text-emerald-600',
    orange: 'bg-orange-100 text-orange-600',
    red: 'bg-red-100 text-red-600',
    purple: 'bg-purple-100 text-purple-600',
    amber: 'bg-amber-100 text-amber-600',
    primary: 'bg-primary-100 text-primary-600',
  };

  return (
    <div className={`flex-shrink-0 w-72 flex flex-col ${className}`}>
      {/* Column Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900">{title}</span>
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

      {/* Column Content */}
      <div className="flex-1 space-y-2 min-h-[200px]">
        {children}
      </div>
    </div>
  );
}

/**
 * KanbanCard - Individual card in Kanban column
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Card content
 * @param {Function} props.onClick - Click handler
 * @param {boolean} props.selected - Selected state
 * @param {string} props.className - Additional CSS classes
 */
export function KanbanCard({
  children,
  onClick,
  selected = false,
  className = ''
}) {
  return (
    <div
      className={`
        bg-white border rounded-lg p-3 transition-all
        ${selected ? 'border-primary-500 ring-1 ring-primary-500' : 'border-gray-100'}
        ${onClick ? 'cursor-pointer hover:border-gray-200 hover:shadow-sm' : ''}
        ${className}
      `}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

/**
 * KanbanCardHeader - Card header with title and badge
 *
 * @param {Object} props
 * @param {string} props.title - Card title
 * @param {React.ReactNode} props.badge - Optional badge
 * @param {string} props.className - Additional CSS classes
 */
export function KanbanCardHeader({ title, badge, className = '' }) {
  return (
    <div className={`flex items-start justify-between gap-2 ${className}`}>
      <span className="text-sm font-medium text-gray-900 line-clamp-2">{title}</span>
      {badge}
    </div>
  );
}

/**
 * KanbanCardBody - Card body content
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Body content
 * @param {string} props.className - Additional CSS classes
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
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Footer content
 * @param {string} props.className - Additional CSS classes
 */
export function KanbanCardFooter({ children, className = '' }) {
  return (
    <div className={`mt-3 pt-2 border-t border-gray-100 flex items-center gap-2 text-xs text-gray-500 ${className}`}>
      {children}
    </div>
  );
}

/**
 * KanbanCardMeta - Small meta info row
 *
 * @param {Object} props
 * @param {React.ComponentType} props.icon - Lucide icon
 * @param {React.ReactNode} props.children - Text content
 * @param {string} props.className - Additional CSS classes
 */
export function KanbanCardMeta({ icon: Icon, children, className = '' }) {
  return (
    <div className={`flex items-center gap-1.5 text-xs text-gray-500 ${className}`}>
      {Icon && <Icon size={12} strokeWidth={1.5} className="text-gray-400" />}
      {children}
    </div>
  );
}
