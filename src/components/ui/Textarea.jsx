import React from 'react';

/**
 * Textarea - Multiline text input (iPad-first sizing)
 */
export function Textarea({
  value,
  onChange,
  label,
  placeholder = 'Saisissez votre texte...',
  rows = 4,
  maxLength,
  disabled = false,
  required = false,
  error,
  className = ''
}) {
  const handleChange = (e) => {
    onChange?.(e.target.value);
  };

  return (
    <div className={`${className}`}>
      {label && (
        <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
          {label}
          {required && <span className="text-[var(--accent-error)] ml-1">*</span>}
        </label>
      )}
      <textarea
        value={value || ''}
        onChange={handleChange}
        placeholder={placeholder}
        rows={rows}
        maxLength={maxLength}
        disabled={disabled}
        required={required}
        className={`
          w-full rounded-xl px-4 py-3.5 text-base resize-none
          bg-[var(--bg-base)] border
          ${error ? 'border-[var(--accent-error)]' : 'border-[var(--border-primary)]'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          text-[var(--text-primary)] placeholder:text-[var(--text-muted)]
          focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/20 focus:border-[var(--accent-primary)]
          transition-all duration-200
        `}
      />
      <div className="flex items-center justify-between mt-1.5">
        {error && (
          <span className="text-sm text-[var(--accent-error)]">{error}</span>
        )}
        {maxLength && (
          <span className="text-sm text-[var(--text-muted)] ml-auto tabular-nums">
            {(value || '').length}/{maxLength}
          </span>
        )}
      </div>
    </div>
  );
}
