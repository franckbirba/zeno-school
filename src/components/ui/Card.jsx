import React from 'react';

export function Card({
  children,
  className = '',
  hover = false,
  bordered = true,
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
  return (
    <div
      className={`bg-[var(--bg-base)] ${bordered ? 'border border-[var(--border-subtle)] rounded' : ''} ${hover ? 'hover:bg-[var(--bg-surface)] hover:border-[var(--border-default)] transition-colors cursor-pointer' : ''} ${className}`}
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
