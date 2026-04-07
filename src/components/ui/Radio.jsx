import React from 'react';

/**
 * Radio - Terminal-style radio button component
 */
export function Radio({
  checked = false,
  onChange,
  label,
  value,
  name,
  disabled = false,
  className = ''
}) {
  return (
    <label className={`inline-flex items-center gap-2 cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}>
      <div
        className={`
          w-4 h-4 rounded-full flex items-center justify-center transition-colors
          ${checked
            ? 'border-[var(--accent-primary)] border-2'
            : 'bg-[var(--bg-elevated)] border border-[var(--border-default)]'
          }
        `}
        onClick={(e) => {
          if (!disabled) {
            e.preventDefault();
            onChange?.(value);
          }
        }}
      >
        {checked && (
          <div className="w-2 h-2 rounded-full bg-[var(--accent-primary)]" />
        )}
      </div>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange?.(value)}
        disabled={disabled}
        className="sr-only"
      />
      {label && (
        <span className={`text-sm font-mono ${checked ? 'text-[var(--text-primary)] font-medium' : 'text-[var(--text-secondary)]'}`}>
          {label}
        </span>
      )}
    </label>
  );
}

/**
 * RadioGroup - Group of radio buttons
 */
export function RadioGroup({
  options = [],
  value,
  onChange,
  name,
  label,
  direction = 'vertical',
  className = ''
}) {
  return (
    <div className={`${className}`}>
      {label && (
        <span className="block text-xs text-[var(--text-tertiary)] font-mono mb-2">// {label}</span>
      )}
      <div className={`${direction === 'horizontal' ? 'flex flex-wrap gap-4' : 'space-y-2'}`}>
        {options.map((option) => (
          <Radio
            key={option.value}
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={onChange}
            label={option.label}
            disabled={option.disabled}
          />
        ))}
      </div>
    </div>
  );
}
