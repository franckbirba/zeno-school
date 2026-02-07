import React from 'react';
import { Text as BaseText } from './Typography';

/**
 * ContentGrid - Grid layout for content inside cards/modals
 */
export function ContentGrid({ children, columns = 2, className = '' }) {
  const colsMap = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-4',
  };

  return (
    <div className={`grid ${colsMap[columns] || colsMap[2]} gap-4 ${className}`}>
      {children}
    </div>
  );
}

/**
 * ContentRow - Horizontal row of content items
 */
export function ContentRow({ children, className = '' }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {children}
    </div>
  );
}

/**
 * LabelValue - Key-value pair display
 */
export function LabelValue({ label, value, horizontal = false, className = '' }) {
  if (horizontal) {
    return (
      <div className={`flex items-baseline justify-between py-2 border-b border-[var(--border-subtle)] last:border-0 ${className}`}>
        <BaseText variant="small" muted>{label}</BaseText>
        <BaseText variant="value">{value}</BaseText>
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      <BaseText variant="small" muted className="block mb-1">{label}</BaseText>
      <BaseText variant="value">{value}</BaseText>
    </div>
  );
}

/**
 * ActionBar - Row of action buttons (typically at bottom of modal/card)
 */
export function ActionBar({ children, align = 'right', className = '' }) {
  const alignMap = {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end',
    between: 'justify-between',
  };

  return (
    <div className={`flex items-center gap-2 ${alignMap[align]} ${className}`}>
      {children}
    </div>
  );
}

/**
 * InfoRow - Icon + text info row
 */
export function InfoRow({ icon: Icon, children, className = '' }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {Icon && <Icon size={14} strokeWidth={1.5} className="text-[var(--text-muted)] flex-shrink-0" />}
      <BaseText variant="small">{children}</BaseText>
    </div>
  );
}

/**
 * Description - Muted description text block
 */
export function Description({ children, className = '' }) {
  return (
    <BaseText variant="body" muted as="p" className={className}>
      {children}
    </BaseText>
  );
}

/**
 * Title - Section title within content
 */
export function Title({ children, className = '' }) {
  return (
    <BaseText variant="h4" as="h3" className={className}>
      {children}
    </BaseText>
  );
}

/**
 * Muted - Muted/secondary text
 */
export function Muted({ children, className = '' }) {
  return (
    <BaseText variant="caption" className={className}>
      {children}
    </BaseText>
  );
}
