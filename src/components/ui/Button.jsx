import React from 'react';
import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'text-[var(--accent-primary)] font-semibold hover:text-[var(--text-on-accent)] hover:bg-[var(--accent-primary)] rounded-full transition-all duration-200',
  'primary-solid': 'bg-[var(--accent-primary)] text-[var(--text-on-accent)] font-semibold hover:bg-[var(--accent-secondary)] rounded-full shadow-ambient hover:shadow-lg transition-all duration-200',
  secondary: 'bg-[var(--accent-container)] text-[var(--accent-on-container)] font-medium hover:bg-[var(--accent-fixed-dim)] rounded-full transition-all duration-200',
  ghost: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] rounded-full transition-all duration-200',
  danger: 'text-[var(--accent-error)] font-semibold hover:bg-[var(--accent-error)]/10 rounded-full transition-all duration-200',
  'danger-ghost': 'text-[var(--accent-error)] hover:bg-[var(--accent-error)]/10 rounded-full transition-all duration-200',
};

const sizes = {
  sm: 'px-4 py-1.5 text-sm gap-1.5',
  md: 'px-5 py-2.5 gap-2',
  lg: 'px-6 py-3 gap-2',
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
      className={`inline-flex items-center justify-center font-medium ${variants[variant]} ${sizes[size]} ${isDisabled ? 'opacity-40 cursor-not-allowed' : ''} ${className}`}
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
    sm: 'p-1.5',
    md: 'p-2',
    lg: 'p-2.5',
  };

  return (
    <button
      type="button"
      className={`${variants[variant]} ${sizeClasses[size]} rounded-full hover:bg-[var(--bg-elevated)] transition-all duration-200 ${className}`}
      {...props}
    >
      <Icon size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} strokeWidth={1.5} />
    </button>
  );
}
