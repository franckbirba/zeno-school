import React from 'react';

const variants = {
  default: 'text-[var(--text-tertiary)] bg-[var(--bg-elevated)]',
  success: 'text-emerald-700 bg-emerald-50',
  warning: 'text-amber-700 bg-amber-50',
  error: 'text-red-700 bg-red-50',
  info: 'text-sky-700 bg-sky-50',
  primary: 'text-violet-700 bg-violet-50',
  purple: 'text-violet-700 bg-violet-50',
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
  className = ''
}) {
  return (
    <span className={`inline-flex items-center font-medium rounded ${variants[variant]} ${sizes[size]} ${className}`}>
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
