import React from 'react';
import { Calendar, ChevronDown } from 'lucide-react';

/**
 * DateInput - Terminal-style date input
 */
export function DateInput({
  value,
  onChange,
  label,
  placeholder = 'YYYY-MM-DD',
  disabled = false,
  className = ''
}) {
  const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  };

  return (
    <div className={`${className}`}>
      {label && (
        <label className="block text-xs text-[var(--text-tertiary)] font-mono mb-1.5">{label}</label>
      )}
      <div
        className={`
          flex items-center gap-2 h-9 px-3 rounded
          bg-[var(--bg-elevated)] border border-[var(--border-subtle)]
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <Calendar size={14} strokeWidth={1.5} className="text-[var(--accent-primary)] flex-shrink-0" />
        <input
          type="date"
          value={formatDate(value)}
          onChange={(e) => onChange?.(e.target.value)}
          disabled={disabled}
          className="flex-1 bg-transparent text-sm font-mono text-[var(--text-secondary)] focus:outline-none appearance-none"
          placeholder={placeholder}
        />
        <ChevronDown size={12} strokeWidth={1.5} className="text-[var(--text-muted)] flex-shrink-0" />
      </div>
    </div>
  );
}

/**
 * TimeInput - Terminal-style time input
 */
export function TimeInput({
  value,
  onChange,
  label,
  disabled = false,
  className = ''
}) {
  return (
    <div className={`${className}`}>
      {label && (
        <label className="block text-xs text-[var(--text-tertiary)] font-mono mb-1.5">{label}</label>
      )}
      <div
        className={`
          flex items-center gap-2 h-9 px-3 rounded
          bg-[var(--bg-elevated)] border border-[var(--border-subtle)]
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <span className="text-[var(--accent-primary)] font-mono text-sm">⏱</span>
        <input
          type="time"
          value={value || ''}
          onChange={(e) => onChange?.(e.target.value)}
          disabled={disabled}
          className="flex-1 bg-transparent text-sm font-mono text-[var(--text-secondary)] focus:outline-none appearance-none"
        />
      </div>
    </div>
  );
}

/**
 * DateTimeInput - Combined date and time input
 */
export function DateTimeInput({
  value,
  onChange,
  label,
  disabled = false,
  className = ''
}) {
  return (
    <div className={`${className}`}>
      {label && (
        <label className="block text-xs text-[var(--text-tertiary)] font-mono mb-1.5">{label}</label>
      )}
      <div
        className={`
          flex items-center gap-2 h-9 px-3 rounded
          bg-[var(--bg-elevated)] border border-[var(--border-subtle)]
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <Calendar size={14} strokeWidth={1.5} className="text-[var(--accent-primary)] flex-shrink-0" />
        <input
          type="datetime-local"
          value={value || ''}
          onChange={(e) => onChange?.(e.target.value)}
          disabled={disabled}
          className="flex-1 bg-transparent text-sm font-mono text-[var(--text-secondary)] focus:outline-none appearance-none"
        />
      </div>
    </div>
  );
}
