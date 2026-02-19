import React from 'react';
import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'text-[var(--accent-primary)] font-semibold hover:underline underline-offset-2',
  'primary-solid': 'text-[var(--accent-primary)] font-semibold hover:underline underline-offset-2',
  secondary: 'text-[var(--text-secondary)] font-medium hover:text-[var(--text-primary)]',
  ghost: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
  danger: 'text-[var(--accent-error)] font-semibold hover:underline underline-offset-2',
  'danger-ghost': 'text-[var(--accent-error)] hover:underline underline-offset-2',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm gap-1',
  md: 'px-4 py-2 gap-1.5',
  lg: 'px-5 py-2.5 gap-2',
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
      type="button"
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
      type="button"
      className={`${variants[variant]} ${sizeClasses[size]} rounded transition-colors ${className}`}
      {...props}
    >
      <Icon size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} strokeWidth={1.5} />
    </button>
  );
}
