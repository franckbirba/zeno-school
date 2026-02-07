import React from 'react';

const variants = {
  default: 'text-[var(--text-tertiary)] bg-[var(--bg-elevated)]',
  success: 'text-[var(--accent-primary)] bg-[rgba(34,197,94,0.1)]',
  warning: 'text-[var(--accent-warning)] bg-[rgba(245,158,11,0.1)]',
  error: 'text-[var(--accent-error)] bg-[rgba(239,68,68,0.1)]',
  info: 'text-[var(--accent-info)] bg-[rgba(59,130,246,0.1)]',
  purple: 'text-violet-400 bg-[rgba(139,92,246,0.1)]',

  // Solid variants for emphasis
  'success-solid': 'bg-[var(--accent-primary)] text-[var(--text-on-accent)] px-2 py-0.5 rounded',
  'warning-solid': 'bg-[var(--accent-warning)] text-[var(--text-on-accent)] px-2 py-0.5 rounded',
  'error-solid': 'bg-[var(--accent-error)] text-white px-2 py-0.5 rounded',
  'info-solid': 'bg-[var(--accent-info)] text-white px-2 py-0.5 rounded',
};

const sizes = {
  sm: 'text-xs px-1.5 py-0.5',
  md: 'text-xs px-2 py-0.5',
  lg: 'text-sm px-2.5 py-1',
};

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  className = ''
}) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-medium rounded-sm ${variants[variant]} ${sizes[size]} ${className}`}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const statusConfig = {
    active: { label: 'Actif', variant: 'success' },
    inactive: { label: 'Inactif', variant: 'default' },
    pending: { label: 'En attente', variant: 'warning' },
    warning: { label: 'En alerte', variant: 'warning' },
    suspended: { label: 'Suspendu', variant: 'error' },
    completed: { label: 'Terminé', variant: 'info' },
    upcoming: { label: 'À venir', variant: 'info' },
  };

  const config = statusConfig[status] || { label: status, variant: 'default' };

  return <Badge variant={config.variant} dot>{config.label}</Badge>;
}
