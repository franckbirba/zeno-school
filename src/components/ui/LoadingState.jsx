import React from 'react';
import { Loader2 } from 'lucide-react';

export function LoadingState({ message = 'Chargement...', className = '' }) {
  return (
    <div className={`flex items-center justify-center h-96 ${className}`}>
      <div className="text-center">
        <Loader2 className="animate-spin h-10 w-10 text-[var(--accent-primary)] mx-auto mb-4" />
        <p className="text-sm text-[var(--text-muted)]">{message}</p>
      </div>
    </div>
  );
}

export function LoadingSpinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-10 w-10',
  };

  return (
    <Loader2 className={`animate-spin text-[var(--accent-primary)] ${sizes[size]} ${className}`} />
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
