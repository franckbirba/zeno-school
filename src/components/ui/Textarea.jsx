import React from 'react';

/**
 * Textarea - Terminal-style multiline text input
 */
export function Textarea({
  value,
  onChange,
  label,
  placeholder = 'enter_text...',
  rows = 4,
  maxLength,
  disabled = false,
  error,
  className = ''
}) {
  const handleChange = (e) => {
    onChange?.(e.target.value);
  };

  return (
    <div className={`${className}`}>
      {label && (
        <label className="block text-xs text-[var(--text-tertiary)] font-mono mb-1.5">{label}</label>
      )}
      <div
        className={`
          relative rounded overflow-hidden
          bg-[var(--bg-elevated)] border
          ${error ? 'border-[var(--accent-error)]' : 'border-[var(--border-subtle)]'}
          ${disabled ? 'opacity-50' : ''}
        `}
      >
        <div className="absolute top-3 left-3 text-[var(--accent-primary)] font-mono text-sm select-none">
          {'>'}
        </div>
        <textarea
          value={value || ''}
          onChange={handleChange}
          placeholder={placeholder}
          rows={rows}
          maxLength={maxLength}
          disabled={disabled}
          className={`
            w-full bg-transparent pl-7 pr-3 py-3 text-sm font-mono resize-none
            text-[var(--text-primary)] placeholder:text-[var(--text-muted)]
            focus:outline-none
          `}
        />
        {value && (
          <div className="absolute bottom-2 right-3 text-[var(--accent-primary)] font-mono text-sm animate-pulse">
            _
          </div>
        )}
      </div>
      <div className="flex items-center justify-between mt-1">
        {error && (
          <span className="text-xs text-[var(--accent-error)] font-mono">{error}</span>
        )}
        {maxLength && (
          <span className="text-xs text-[var(--text-muted)] font-mono ml-auto">
            {(value || '').length}/{maxLength}
          </span>
        )}
      </div>
    </div>
  );
}
