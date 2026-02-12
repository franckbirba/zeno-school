import React from 'react';

/**
 * Tab component conventions:
 *
 * TabList + TabItem  = compact pill-toggle for view mode switching
 *                      (icon-only, used in headers — e.g. Dataset view switcher)
 *
 * Tabs + Tab + TabPanel = underline-style content navigation
 *                         (with labels, used in page body — e.g. detail page sections)
 */

/**
 * Tabs - Underline-style tab navigation
 */
export function Tabs({ children, value, onChange, className = '' }) {
  return (
    <div className={`flex gap-1 border-b border-[var(--border-subtle)] ${className}`}>
      {React.Children.map(children, child => {
        if (!React.isValidElement(child)) return null;
        return React.cloneElement(child, {
          active: child.props.value === value,
          onClick: () => onChange(child.props.value),
        });
      })}
    </div>
  );
}

/**
 * Tab - Individual tab button with underline active state
 */
export function Tab({
  children,
  value,
  icon: Icon,
  active = false,
  onClick,
  count,
  className = ''
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
        active
          ? 'border-[var(--accent-primary)] text-[var(--text-primary)]'
          : 'border-transparent text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
      } ${className}`}
    >
      {Icon && <Icon size={14} strokeWidth={1.5} />}
      {children}
      {count !== undefined && (
        <span className={`ml-1.5 px-1.5 py-0.5 text-xs rounded ${
          active ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)]' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
        }`}>
          {count}
        </span>
      )}
    </button>
  );
}

/**
 * TabPanel - Container for tab content
 */
export function TabPanel({ children, value, activeValue, className = '' }) {
  if (value !== activeValue) return null;

  return (
    <div className={`py-4 ${className}`}>
      {children}
    </div>
  );
}

/**
 * TabList - Alternative pill-style tabs
 */
export function TabList({ children, value, onChange, className = '' }) {
  return (
    <div className={`inline-flex bg-[var(--bg-elevated)] rounded p-0.5 ${className}`}>
      {React.Children.map(children, child => {
        if (!React.isValidElement(child)) return null;
        return React.cloneElement(child, {
          active: child.props.value === value,
          onClick: () => onChange(child.props.value),
          variant: 'pill',
        });
      })}
    </div>
  );
}

/**
 * TabItem - Pill-style tab for TabList
 */
export function TabItem({
  children,
  value,
  icon: Icon,
  active = false,
  onClick,
  variant = 'pill',
  title,
  className = ''
}) {
  if (variant === 'pill') {
    return (
      <button
        onClick={onClick}
        title={title}
        className={`px-2.5 py-1.5 text-sm font-medium rounded transition-colors ${
          active
            ? 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
            : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
        } ${className}`}
      >
        {Icon ? <Icon size={16} strokeWidth={1.75} /> : children}
      </button>
    );
  }

  return (
    <Tab value={value} active={active} onClick={onClick} className={className}>
      {children}
    </Tab>
  );
}
