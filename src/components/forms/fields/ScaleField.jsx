import React from 'react';

export default function ScaleField({ field, value, onChange, error, disabled }) {
  const min = field.min ?? 1;
  const max = field.max ?? 10;
  const minLabel = field.minLabel || '';
  const maxLabel = field.maxLabel || '';
  const current = value;

  const steps = [];
  for (let i = min; i <= max; i++) {
    steps.push(i);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1 flex-wrap">
        {steps.map((step) => (
          <button
            key={step}
            type="button"
            disabled={disabled}
            onClick={() => onChange(step)}
            className={`
              w-9 h-9 rounded text-sm font-mono font-medium transition-all
              ${current === step
                ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)]'
                : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
              }
              ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
            `}
          >
            {step}
          </button>
        ))}
      </div>
      {(minLabel || maxLabel) && (
        <div className="flex justify-between text-xs text-[var(--text-muted)] font-mono">
          <span>{minLabel}</span>
          <span>{maxLabel}</span>
        </div>
      )}
    </div>
  );
}
