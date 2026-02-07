import React from 'react';
import { Search, X } from 'lucide-react';

/**
 * FilterBar - Unified toolbar for search and filters
 * Provides consistent layout for page filtering controls
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Filter controls (Select, etc.)
 * @param {string} props.search - Search value
 * @param {Function} props.onSearchChange - Search change handler
 * @param {string} props.searchPlaceholder - Search input placeholder
 * @param {React.ReactNode} props.actions - Right-side action buttons
 * @param {string} props.className - Additional CSS classes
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
 * Can be used independently or within FilterBar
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
      // Support both direct value and event
      onChange(e.target ? e.target.value : e);
    }
  };

  return (
    <div className={`relative ${className}`}>
      <Search
        size={14}
        strokeWidth={1.5}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
      />
      <input
        type="text"
        value={value || ''}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full md:w-64 pl-9 pr-8 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg placeholder:text-gray-400 focus:bg-gray-100 focus:outline-none transition-colors"
      />
      {value && onClear && (
        <button
          onClick={onClear}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          <X size={14} strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}

/**
 * FilterSelect - Styled select for filter dropdowns
 * Compact, doesn't take full width by default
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
      className={`px-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg focus:bg-gray-100 focus:outline-none transition-colors appearance-none cursor-pointer ${className}`}
      style={{
        backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239CA3AF' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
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
    <div className={`text-xs text-gray-500 ${className}`}>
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
          className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded"
        >
          {filter.label}: {filter.value}
          <button
            onClick={() => onRemove(filter)}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={12} strokeWidth={1.5} />
          </button>
        </span>
      ))}
      {onClearAll && filters.length > 1 && (
        <button
          onClick={onClearAll}
          className="text-xs text-primary-600 hover:text-primary-700"
        >
          Tout effacer
        </button>
      )}
    </div>
  );
}
