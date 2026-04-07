import React from 'react';
import { Minus, Plus } from 'lucide-react';

/**
 * NumberInput - Terminal-style number input with increment/decrement
 */
export function NumberInput({
  value = 0,
  onChange,
  min,
  max,
  step = 1,
  label,
  disabled = false,
  className = ''
}) {
  const handleIncrement = () => {
    if (disabled) return;
    const newValue = (value || 0) + step;
    if (max === undefined || newValue <= max) {
      onChange?.(newValue);
    }
  };

  const handleDecrement = () => {
    if (disabled) return;
    const newValue = (value || 0) - step;
    if (min === undefined || newValue >= min) {
      onChange?.(newValue);
    }
  };

  const handleChange = (e) => {
    const newValue = parseFloat(e.target.value) || 0;
    if ((min === undefined || newValue >= min) && (max === undefined || newValue <= max)) {
      onChange?.(newValue);
    }
  };

  return (
    <div className={`${className}`}>
      {label && (
        <label className="block text-sm text-[var(--text-tertiary)] font-mono mb-2">{label}</label>
      )}
      <div
        className={`
          flex items-center justify-between gap-3 h-12 px-4 rounded-xl
          bg-[var(--bg-elevated)] border border-[var(--border-subtle)]
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <span className="text-[var(--accent-primary)] font-mono text-base">#</span>
        <input
          type="number"
          value={value}
          onChange={handleChange}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          className="flex-1 bg-transparent text-base font-mono text-[var(--text-primary)] font-medium focus:outline-none w-12 text-center"
        />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDecrement}
            disabled={disabled || (min !== undefined && value <= min)}
            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-secondary)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Minus size={18} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={handleIncrement}
            disabled={disabled || (max !== undefined && value >= max)}
            className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-secondary)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Plus size={18} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
