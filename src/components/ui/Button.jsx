import React from 'react';
import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'text-gray-600 hover:bg-gray-100 rounded-xl transition-colors',
  danger: 'bg-red-500 text-white hover:bg-red-600 rounded-xl transition-colors',
  'danger-ghost': 'text-red-600 hover:bg-red-500/10 rounded-xl transition-colors',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2',
  lg: 'px-6 py-2.5',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-medium ${variants[variant]} ${sizes[size]} ${isDisabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      disabled={isDisabled}
      {...props}
    >
      {loading ? (
        <Loader2 size={18} className="animate-spin" />
      ) : (
        Icon && iconPosition === 'left' && <Icon size={18} strokeWidth={1.75} />
      )}
      {children}
      {!loading && Icon && iconPosition === 'right' && <Icon size={18} strokeWidth={1.75} />}
    </button>
  );
}

export function IconButton({
  icon: Icon,
  variant = 'ghost',
  size = 'md',
  className = '',
  ...props
}) {
  const sizeClasses = {
    sm: 'p-1.5',
    md: 'p-2',
    lg: 'p-3',
  };

  return (
    <button
      className={`${variants[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      <Icon size={size === 'sm' ? 16 : size === 'lg' ? 24 : 18} strokeWidth={1.75} />
    </button>
  );
}
