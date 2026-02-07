import React from 'react';

/**
 * Table - Minimal table container
 * Uses border instead of background for definition
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Table content (TableHead, TableBody)
 * @param {string} props.className - Additional CSS classes
 */
export function Table({ children, className = '' }) {
  return (
    <div className={`border border-gray-100 rounded-lg overflow-hidden ${className}`}>
      <table className="w-full">
        {children}
      </table>
    </div>
  );
}

/**
 * TableHead - Table header section
 */
export function TableHead({ children }) {
  return (
    <thead className="bg-gray-50">
      {children}
    </thead>
  );
}

/**
 * TableBody - Table body with divided rows
 */
export function TableBody({ children }) {
  return (
    <tbody className="divide-y divide-gray-100">
      {children}
    </tbody>
  );
}

/**
 * TableRow - Clickable table row with hover state
 */
export function TableRow({ children, onClick, selected = false, className = '' }) {
  return (
    <tr
      className={`${onClick ? 'cursor-pointer hover:bg-gray-50' : ''} ${selected ? 'bg-primary-50' : ''} transition-colors ${className}`}
      onClick={onClick}
    >
      {children}
    </tr>
  );
}

/**
 * TableHeader - Table column header cell
 */
export function TableHeader({ children, align = 'left', sortable = false, sorted = null, onSort, className = '' }) {
  const alignClass = align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';

  if (sortable) {
    return (
      <th
        className={`py-2.5 px-3 text-xs font-medium text-gray-500 uppercase tracking-wide ${alignClass} cursor-pointer hover:text-gray-700 select-none ${className}`}
        onClick={onSort}
      >
        <span className="inline-flex items-center gap-1">
          {children}
          {sorted === 'asc' && <span className="text-gray-400">↑</span>}
          {sorted === 'desc' && <span className="text-gray-400">↓</span>}
        </span>
      </th>
    );
  }

  return (
    <th className={`py-2.5 px-3 text-xs font-medium text-gray-500 uppercase tracking-wide ${alignClass} ${className}`}>
      {children}
    </th>
  );
}

/**
 * TableCell - Table data cell
 */
export function TableCell({ children, align = 'left', muted = false, className = '' }) {
  const alignClass = align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';
  const textClass = muted ? 'text-gray-500' : 'text-gray-900';

  return (
    <td className={`py-2.5 px-3 text-sm ${alignClass} ${textClass} ${className}`}>
      {children}
    </td>
  );
}

/**
 * SimpleTable - Borderless table for simple data display
 * Use within cards or modals
 */
export function SimpleTable({ children, className = '' }) {
  return (
    <table className={`w-full ${className}`}>
      {children}
    </table>
  );
}

/**
 * DataList - Key-value list display
 * Alternative to table for simple metadata
 */
export function DataList({ children, className = '' }) {
  return (
    <dl className={`space-y-3 ${className}`}>
      {children}
    </dl>
  );
}

export function DataListItem({ label, value, className = '' }) {
  return (
    <div className={`flex items-baseline justify-between py-2 border-b border-gray-100 last:border-0 ${className}`}>
      <dt className="text-xs text-gray-500">{label}</dt>
      <dd className="text-sm font-medium text-gray-900">{value}</dd>
    </div>
  );
}
