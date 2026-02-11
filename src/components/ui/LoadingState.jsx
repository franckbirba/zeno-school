import React from 'react';
import { ZenoLogo } from './ZenoLogo';

/**
 * LoadingState - Unified loader for the entire app
 * Zeno logo inside a soft circular background with pulse animation
 *
 * @param {string} size - 'sm' (inline/cards), 'md' (default), 'lg' (full page)
 * @param {string} message - Optional loading message
 * @param {boolean} fill - If true, centers in parent via flex (for filling containers)
 */
export function LoadingState({ size = 'md', message, className = '', fill = false }) {
  const config = {
    sm: { logo: 28, circle: 48, gap: 'gap-2', text: 'text-xs', container: 'py-6' },
    md: { logo: 40, circle: 68, gap: 'gap-3', text: 'text-sm', container: 'py-12' },
    lg: { logo: 56, circle: 92, gap: 'gap-4', text: 'text-sm', container: 'py-20' },
  }[size];

  return (
    <div className={`flex items-center justify-center ${fill ? 'flex-1' : config.container} ${className}`}>
      <div className={`flex flex-col items-center ${config.gap}`}>
        <div
          className="rounded-full flex items-center justify-center animate-pulse"
          style={{ width: config.circle, height: config.circle, backgroundColor: 'color-mix(in srgb, var(--accent-secondary) 15%, transparent)' }}
        >
          <ZenoLogo size={config.logo} />
        </div>
        {message && (
          <p className={`${config.text} text-[var(--text-muted)]`}>{message}</p>
        )}
      </div>
    </div>
  );
}

/**
 * LoadingSpinner - Inline spinner (kept for button loading states)
 */
export function LoadingSpinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-10 w-10',
  };

  return (
    <div className={`${sizes[size]} rounded-full bg-[var(--bg-elevated)] animate-pulse ${className}`} />
  );
}

export function Skeleton({ className = '', ...props }) {
  return (
    <div
      className={`animate-pulse bg-[var(--bg-elevated)] rounded ${className}`}
      {...props}
    />
  );
}
