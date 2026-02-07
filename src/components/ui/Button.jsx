import React from 'react';
import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'text-primary-600 hover:text-primary-700 hover:bg-primary-50 rounded-lg',
  'primary-solid': 'bg-gray-900 text-white hover:bg-gray-800 rounded-lg',
  secondary: 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg',
  ghost: 'text-gray-500 hover:text-gray-900',
  danger: 'text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg',
  'danger-ghost': 'text-red-500 hover:text-red-600',
};

const sizes = {
  sm: 'px-2 py-1 text-sm gap-1',
  md: 'px-3 py-1.5 gap-1.5',
  lg: 'px-4 py-2 gap-2',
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
      className={`inline-flex items-center justify-center font-medium transition-all duration-100 ${variants[variant]} ${sizes[size]} ${isDisabled ? 'opacity-40 cursor-not-allowed' : ''} ${className}`}
      disabled={isDisabled}
      {...props}
    >
      {loading ? (
        <Loader2 size={14} className="animate-spin" />
      ) : (
        Icon && iconPosition === 'left' && <Icon size={14} strokeWidth={1.5} />
      )}
      {children}
      {!loading && Icon && iconPosition === 'right' && <Icon size={14} strokeWidth={1.5} />}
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
    sm: 'p-1',
    md: 'p-1.5',
    lg: 'p-2',
  };

  return (
    <button
      className={`${variants[variant]} ${sizeClasses[size]} rounded-md transition-colors ${className}`}
      {...props}
    >
      <Icon size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} strokeWidth={1.5} />
    </button>
  );
}
