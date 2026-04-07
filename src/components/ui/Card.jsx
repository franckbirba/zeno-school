import React from 'react';

export function Card({
  children,
  className = '',
  hover = false,
  bordered = false,
  flat = false,
  onClick,
  // Drag and drop support
  draggable,
  onDragStart,
  onDragOver,
  onDragEnter,
  onDragLeave,
  onDrop,
  onDragEnd,
  ...rest
}) {
  // Ethereal Campus: cards are white surfaces that "pop" against bg-base
  // No explicit borders — depth via tonal layering + ambient shadow
  const baseClasses = flat
    ? 'rounded-2xl p-4 md:p-6'
    : 'bg-[var(--bg-card)] rounded-2xl p-4 md:p-6 shadow-ambient';
  const hoverClasses = hover
    ? 'hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 cursor-pointer'
    : 'transition-colors duration-200';

  return (
    <div
      className={`${baseClasses} ${hoverClasses} ${className}`}
      onClick={onClick}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnter={onDragEnter}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onDragEnd={onDragEnd}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return (
    <div className={`mb-4 ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '' }) {
  return (
    <h3 className={`text-base font-semibold font-display tracking-tight text-[var(--text-primary)] ${className}`}>
      {children}
    </h3>
  );
}

export function CardDescription({ children, className = '' }) {
  return (
    <p className={`text-sm text-[var(--text-tertiary)] mt-1 ${className}`}>
      {children}
    </p>
  );
}

export function CardContent({ children, className = '' }) {
  return (
    <div className={className}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '' }) {
  return (
    <div className={`mt-4 pt-4 flex items-center gap-2 ${className}`}>
      {children}
    </div>
  );
}
