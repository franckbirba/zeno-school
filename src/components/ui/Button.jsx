import React from 'react';
import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'bg-[var(--accent-primary)] text-[var(--text-on-accent)] hover:brightness-95 rounded',
  'primary-solid': 'bg-[var(--accent-primary)] text-[var(--text-on-accent)] hover:brightness-95 rounded',
  secondary: 'bg-transparent text-[var(--text-primary)] border border-[var(--border-default)] hover:bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] rounded',
  ghost: 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]',
  danger: 'bg-[var(--accent-error)] text-white hover:brightness-95 rounded',
  'danger-ghost': 'text-[var(--accent-error)] hover:bg-[rgba(239,68,68,0.1)]',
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
      className={`${variants[variant]} ${sizeClasses[size]} rounded transition-colors ${className}`}
      {...props}
    >
      <Icon size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16} strokeWidth={1.5} />
    </button>
  );
}
