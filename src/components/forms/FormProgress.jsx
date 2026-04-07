import React from 'react';
import { ProgressBar } from '../ui';

/**
 * FormProgress - Progress bar showing current page / total pages.
 */
export default function FormProgress({ current, total, className = '' }) {
  if (total <= 1) return null;

  const percentage = Math.round((current / total) * 100);

  return (
    <div className={`space-y-1.5 ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono text-[var(--text-muted)]">
          Page {current} / {total}
        </span>
        <span className="text-xs font-mono text-[var(--text-secondary)]">
          {percentage}%
        </span>
      </div>
      <ProgressBar value={current} max={total} size="sm" color="primary" />
    </div>
  );
}
