import React from 'react';

/**
 * Toggle - Terminal-style toggle switch component
 */
export function Toggle({
  checked = false,
  onChange,
  label,
  disabled = false,
  size = 'md',
  className = ''
}) {
  const sizes = {
    sm: { track: 'w-8 h-4', knob: 'w-3 h-3', translate: 'translate-x-4' },
    md: { track: 'w-9 h-5', knob: 'w-3.5 h-3.5', translate: 'translate-x-4' },
    lg: { track: 'w-11 h-6', knob: 'w-4 h-4', translate: 'translate-x-5' },
  };

  const { track, knob, translate } = sizes[size] || sizes.md;

  return (
    <label className={`inline-flex items-center gap-2.5 cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange?.(!checked)}
        className={`
          relative inline-flex items-center rounded-full transition-colors
          ${track}
          ${checked
            ? 'bg-[var(--accent-primary)]'
            : 'bg-[var(--bg-elevated)] border border-[var(--border-default)]'
          }
        `}
      >
        <span
          className={`
            absolute rounded-full transition-transform
            ${knob}
            ${checked
              ? `${translate} bg-[var(--text-on-accent)]`
              : 'translate-x-0.5 bg-[var(--text-muted)]'
            }
          `}
        />
      </button>
      {label && (
        <span className={`text-sm font-mono ${checked ? 'text-[var(--text-primary)] font-medium' : 'text-[var(--text-secondary)]'}`}>
          {label}
        </span>
      )}
    </label>
  );
}

/**
 * ToggleGroup - Group of toggles
 */
export function ToggleGroup({
  options = [],
  values = {},
  onChange,
  label,
  className = ''
}) {
  const handleChange = (key, checked) => {
    onChange?.({ ...values, [key]: checked });
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {label && (
        <span className="block text-xs text-[var(--text-tertiary)] font-mono mb-2">// {label}</span>
      )}
      {options.map((option) => (
        <Toggle
          key={option.value}
          checked={values[option.value] || false}
          onChange={(checked) => handleChange(option.value, checked)}
          label={option.label}
          disabled={option.disabled}
        />
      ))}
    </div>
  );
}
