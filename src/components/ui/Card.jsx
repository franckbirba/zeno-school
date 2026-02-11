import React from 'react';

export function Card({
  children,
  className = '',
  hover = false,
  bordered = false,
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
  // Build class list based on props
  const baseClasses = 'bg-white rounded-lg p-5';
  const borderClasses = bordered ? 'border border-gray-200' : 'shadow-sm';
  const hoverClasses = hover
    ? bordered
      ? 'hover:border-gray-300 hover:shadow-md transition-all cursor-pointer'
      : 'hover:shadow-md transition-all cursor-pointer'
    : '';

  return (
    <div
      className={`${baseClasses} ${borderClasses} ${hoverClasses} ${className}`}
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
    <div className={`mb-3 ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '' }) {
  return (
    <h3 className={`text-base font-medium text-[var(--text-primary)] ${className}`}>
      {children}
    </h3>
  );
}

export function CardDescription({ children, className = '' }) {
  return (
    <p className={`text-sm text-[var(--text-tertiary)] mt-0.5 ${className}`}>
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
    <div className={`mt-3 pt-3 border-t border-[var(--border-subtle)] flex items-center gap-2 ${className}`}>
      {children}
    </div>
  );
}
