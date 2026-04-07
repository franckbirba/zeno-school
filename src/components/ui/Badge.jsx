import React from 'react';

const variants = {
  default: 'text-[var(--text-secondary)] bg-[var(--bg-surface-high)]',
  success: 'text-[var(--accent-primary)] bg-[var(--accent-container)]',
  warning: 'text-[var(--accent-warning)] bg-[#FFDBC7]',
  error: 'text-[var(--accent-error)] bg-[#FFDAD6]',
  info: 'text-[var(--accent-info)] bg-[var(--bg-surface-high)]',
  primary: 'text-[var(--accent-on-container)] bg-[var(--accent-container)]',
  purple: 'text-violet-700 bg-violet-50',
};

const sizes = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-xs px-2.5 py-1',
  lg: 'text-base px-5 py-2',
};

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  className = ''
}) {
  return (
    <span className={`inline-flex items-center font-medium rounded-full ${variants[variant]} ${sizes[size]} ${className}`}>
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

  return <Badge variant={config.variant}>{config.label}</Badge>;
}
