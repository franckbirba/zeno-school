import React from 'react';

const variants = {
  // Status variants
  success: 'bg-emerald-500/10 text-emerald-600',
  warning: 'bg-amber-500/10 text-amber-600',
  error: 'bg-red-500/10 text-red-600',
  info: 'bg-primary-500/10 text-primary-600',

  // Neutral variants
  default: 'bg-gray-500/10 text-gray-600',
  purple: 'bg-violet-500/10 text-violet-600',

  // Solid variants
  'success-solid': 'bg-emerald-500 text-white',
  'warning-solid': 'bg-amber-500 text-white',
  'error-solid': 'bg-red-500 text-white',
  'info-solid': 'bg-primary-500 text-white',
};

const sizes = {
  sm: 'px-1.5 py-0.5 text-xs',
  md: 'px-2 py-0.5 text-xs',
  lg: 'px-3 py-1 text-sm',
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

// Predefined status badges
export function StatusBadge({ status }) {
  const statusConfig = {
    active: { label: 'Actif', variant: 'success' },
    inactive: { label: 'Inactif', variant: 'default' },
    pending: { label: 'En attente', variant: 'warning' },
    warning: { label: 'En alerte', variant: 'warning' },
    suspended: { label: 'Suspendu', variant: 'error' },
    completed: { label: 'Termine', variant: 'info' },
    upcoming: { label: 'A venir', variant: 'info' },
  };

  const config = statusConfig[status] || { label: status, variant: 'default' };

  return <Badge variant={config.variant}>{config.label}</Badge>;
}
