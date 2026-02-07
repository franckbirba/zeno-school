import React from 'react';

const variants = {
  default: 'text-gray-500',
  success: 'text-emerald-600',
  warning: 'text-amber-600',
  error: 'text-red-600',
  info: 'text-primary-600',
  purple: 'text-violet-600',

  // Solid variants for emphasis
  'success-solid': 'bg-emerald-600 text-white px-2 py-0.5 rounded',
  'warning-solid': 'bg-amber-600 text-white px-2 py-0.5 rounded',
  'error-solid': 'bg-red-600 text-white px-2 py-0.5 rounded',
  'info-solid': 'bg-primary-600 text-white px-2 py-0.5 rounded',
};

const sizes = {
  sm: 'text-xs',
  md: 'text-xs',
  lg: 'text-sm',
};

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  className = ''
}) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-medium ${variants[variant]} ${sizes[size]} ${className}`}>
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
    completed: { label: 'Termine', variant: 'info' },
    upcoming: { label: 'A venir', variant: 'info' },
  };

  const config = statusConfig[status] || { label: status, variant: 'default' };

  return <Badge variant={config.variant} dot>{config.label}</Badge>;
}
