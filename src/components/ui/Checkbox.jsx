import React from 'react';
import { Check } from 'lucide-react';

/**
 * Checkbox - Terminal-style checkbox component
 */
export function Checkbox({
  checked = false,
  onChange,
  label,
  disabled = false,
  className = ''
}) {
  return (
    <label className={`inline-flex items-center gap-2 cursor-pointer ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}>
      <div
        className={`
          w-4 h-4 rounded-sm flex items-center justify-center transition-colors
          ${checked
            ? 'bg-[var(--accent-primary)]'
            : 'bg-[var(--bg-elevated)] border border-[var(--border-default)]'
          }
        `}
        onClick={(e) => {
          if (!disabled) {
            e.preventDefault();
            onChange?.(!checked);
          }
        }}
      >
        {checked && (
          <Check size={10} strokeWidth={3} className="text-[var(--text-on-accent)]" />
        )}
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange?.(e.target.checked)}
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
 * CheckboxGroup - Group of checkboxes
 */
export function CheckboxGroup({
  options = [],
  value = [],
  onChange,
  label,
  className = ''
}) {
  const handleChange = (optionValue, checked) => {
    if (checked) {
      onChange?.([...value, optionValue]);
    } else {
      onChange?.(value.filter(v => v !== optionValue));
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <span className="block text-xs text-[var(--text-tertiary)] font-mono mb-2">// {label}</span>
      )}
      {options.map((option) => (
        <Checkbox
          key={option.value}
          checked={value.includes(option.value)}
          onChange={(checked) => handleChange(option.value, checked)}
          label={option.label}
          disabled={option.disabled}
        />
      ))}
    </div>
  );
}
