import React, { useState, useRef, useEffect } from 'react';
import { Search, X, ChevronDown, Check } from 'lucide-react';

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
        className="w-full md:w-64 pl-10 pr-8 py-2.5 text-sm text-[var(--text-primary)] bg-[var(--bg-surface)] border-none rounded-full placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20 transition-all"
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
 * FilterSelect - Custom dropdown for filter selectors (no native select)
 */
export function FilterSelect({
  value,
  onChange,
  options = [],
  placeholder,
  label,
  className = ''
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  // Find the selected option's label for the trigger
  const selectedOption = options.find(o => o.value === value);
  const displayLabel = selectedOption ? selectedOption.label : placeholder;

  return (
    <div className={`relative ${className}`} ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-2.5 px-6 py-3 text-base font-semibold bg-white border rounded-full transition-all cursor-pointer ${
          open
            ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-primary)]/20'
            : 'border-slate-200 hover:border-slate-300'
        }`}
      >
        <span className={selectedOption ? 'text-[var(--text-primary)]' : 'text-slate-400'}>{displayLabel}</span>
        <ChevronDown size={18} strokeWidth={2} className={`text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-2 min-w-full w-max bg-white rounded-xl shadow-xl border border-slate-200 z-50 max-h-80 overflow-y-auto py-2">
            {options.map(opt => {
              const isActive = String(opt.value) === String(value);
              return (
                <button
                  key={opt.value ?? `__empty_${opt.label}`}
                  onClick={() => { onChange(opt.value); setOpen(false); }}
                  className={`w-full flex items-center justify-between gap-4 px-6 py-4 text-left text-lg transition-colors ${
                    isActive
                      ? 'text-[var(--accent-primary)] font-semibold bg-emerald-50'
                      : 'text-[var(--text-primary)] hover:bg-slate-50'
                  }`}
                >
                  <span>{opt.label}</span>
                  {isActive && <Check size={20} strokeWidth={2.5} className="text-[var(--accent-primary)] flex-shrink-0" />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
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
          className="inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold bg-[var(--accent-container)]/30 text-[var(--accent-primary)] rounded-full"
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
