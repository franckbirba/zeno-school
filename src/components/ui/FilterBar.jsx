import React from 'react';
import { Search, X } from 'lucide-react';

/**
 * FilterBar - Unified toolbar for search and filters
 */
export function FilterBar({
  children,
  search,
  onSearchChange,
  searchPlaceholder = 'Rechercher...',
  actions,
  className = ''
}) {
  return (
    <div className={`flex flex-col md:flex-row gap-3 items-start md:items-center justify-between py-3 ${className}`}>
      <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
        {onSearchChange !== undefined && (
          <SearchField
            value={search}
            onChange={onSearchChange}
            placeholder={searchPlaceholder}
          />
        )}
        {children}
      </div>
      {actions && (
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          {actions}
        </div>
      )}
    </div>
  );
}

/**
 * SearchField - Standalone search input
 */
export function SearchField({
  value,
  onChange,
  placeholder = 'Rechercher...',
  className = '',
  onClear
}) {
  const handleChange = (e) => {
    if (typeof onChange === 'function') {
      onChange(e.target ? e.target.value : e);
    }
  };

  return (
    <div className={`relative ${className}`}>
      <Search
        size={14}
        strokeWidth={1.5}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
      />
      <input
        type="text"
        value={value || ''}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full md:w-64 pl-9 pr-8 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--border-strong)] transition-colors"
      />
      {value && onClear && (
        <button
          onClick={onClear}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
        >
          <X size={14} strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}

/**
 * FilterSelect - Styled select for filter dropdowns
 */
export function FilterSelect({
  value,
  onChange,
  options = [],
  placeholder,
  className = ''
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`px-3 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded focus:outline-none focus:border-[var(--border-strong)] transition-colors appearance-none cursor-pointer ${className}`}
      style={{
        backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23A3A3A3' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
        backgroundSize: '1rem',
        backgroundPosition: 'right 0.5rem center',
        backgroundRepeat: 'no-repeat',
        paddingRight: '2rem'
      }}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}

/**
 * ResultsCount - Display filtered results count
 */
export function ResultsCount({ count, total, label = 'resultat', className = '' }) {
  const pluralLabel = count !== 1 ? `${label}s` : label;

  return (
    <div className={`text-xs text-[var(--text-muted)] ${className}`}>
      {count} {pluralLabel}
      {total !== undefined && total !== count && ` sur ${total}`}
    </div>
  );
}

/**
 * ActiveFilters - Display active filter chips with remove buttons
 */
export function ActiveFilters({ filters = [], onRemove, onClearAll, className = '' }) {
  if (filters.length === 0) return null;

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {filters.map((filter, index) => (
        <span
          key={index}
          className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-[var(--bg-elevated)] text-[var(--text-secondary)] rounded"
        >
          {filter.label}: {filter.value}
          <button
            onClick={() => onRemove(filter)}
            className="text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
          >
            <X size={12} strokeWidth={1.5} />
          </button>
        </span>
      ))}
      {onClearAll && filters.length > 1 && (
        <button
          onClick={onClearAll}
          className="text-xs text-[var(--accent-primary)] hover:underline"
        >
          Tout effacer
        </button>
      )}
    </div>
  );
}
