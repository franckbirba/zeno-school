import React from 'react';

/**
 * Table - Minimal table container
 */
export function Table({ children, className = '' }) {
  return (
    <div className={`border border-[var(--border-subtle)] rounded overflow-hidden ${className}`}>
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
    <thead className="bg-[var(--bg-surface)]">
      {children}
    </thead>
  );
}

/**
 * TableBody - Table body with divided rows
 */
export function TableBody({ children }) {
  return (
    <tbody className="divide-y divide-[var(--border-subtle)]">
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
      className={`${onClick ? 'cursor-pointer hover:bg-[var(--bg-surface)]' : ''} ${selected ? 'bg-[rgba(34,197,94,0.05)]' : ''} transition-colors ${className}`}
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
        className={`py-2.5 px-3 text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wide ${alignClass} cursor-pointer hover:text-[var(--text-secondary)] select-none ${className}`}
        onClick={onSort}
      >
        <span className="inline-flex items-center gap-1">
          {children}
          {sorted === 'asc' && <span className="text-[var(--text-muted)]">↑</span>}
          {sorted === 'desc' && <span className="text-[var(--text-muted)]">↓</span>}
        </span>
      </th>
    );
  }

  return (
    <th className={`py-2.5 px-3 text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wide ${alignClass} ${className}`}>
      {children}
    </th>
  );
}

/**
 * TableCell - Table data cell
 */
export function TableCell({ children, align = 'left', muted = false, className = '' }) {
  const alignClass = align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';
  const textClass = muted ? 'text-[var(--text-tertiary)]' : 'text-[var(--text-primary)]';

  return (
    <td className={`py-2.5 px-3 text-sm ${alignClass} ${textClass} ${className}`}>
      {children}
    </td>
  );
}

/**
 * SimpleTable - Borderless table for simple data display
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
    <div className={`flex items-baseline justify-between py-2 border-b border-[var(--border-subtle)] last:border-0 ${className}`}>
      <dt className="text-xs text-[var(--text-tertiary)]">{label}</dt>
      <dd className="text-sm font-medium text-[var(--text-primary)]">{value}</dd>
    </div>
  );
}
