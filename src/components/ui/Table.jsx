import React from 'react';

/**
 * Table - Ethereal Campus: no explicit borders, tonal layering
 */
export function Table({ children, className = '' }) {
  return (
    <div className={`bg-[var(--bg-card)] rounded-xl shadow-[0_10px_40px_-10px_rgba(25,28,30,0.06)] overflow-hidden ${className}`}>
      <table className="w-full">
        {children}
      </table>
    </div>
  );
}

/**
 * TableHead - Uses surface bg shift instead of border
 */
export function TableHead({ children }) {
  return (
    <thead className="bg-[var(--bg-surface)]">
      {children}
    </thead>
  );
}

/**
 * TableBody - "Vertical Breath": bg shift on hover, no divider lines
 */
export function TableBody({ children }) {
  return (
    <tbody>
      {children}
    </tbody>
  );
}

/**
 * TableRow - Hover uses surface_container bg shift
 */
export function TableRow({ children, onClick, selected = false, className = '' }) {
  return (
    <tr
      className={`${onClick ? 'cursor-pointer hover:bg-[var(--accent-container)]/5' : ''} ${selected ? 'bg-[var(--accent-container)]/10' : ''} transition-colors duration-200 ${className}`}
      onClick={onClick}
    >
      {children}
    </tr>
  );
}

/**
 * TableHeader - Column header cell
 */
export function TableHeader({ children, align = 'left', sortable = false, sorted = null, onSort, className = '' }) {
  const alignClass = align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';

  if (sortable) {
    return (
      <th
        className={`py-5 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest ${alignClass} cursor-pointer hover:text-slate-700 select-none ${className}`}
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
    <th className={`py-5 px-6 text-xs font-bold text-slate-500 uppercase tracking-widest ${alignClass} ${className}`}>
      {children}
    </th>
  );
}

/**
 * TableCell - Data cell
 */
export function TableCell({ children, align = 'left', muted = false, className = '' }) {
  const alignClass = align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';
  const textClass = muted ? 'text-[var(--text-tertiary)]' : 'text-[var(--text-primary)]';

  return (
    <td className={`py-5 px-6 text-sm ${alignClass} ${textClass} ${className}`}>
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
    <div className={`flex items-baseline justify-between py-2.5 ${className}`}>
      <dt className="text-xs text-[var(--text-tertiary)]">{label}</dt>
      <dd className="text-sm font-medium text-[var(--text-primary)]">{value}</dd>
    </div>
  );
}
