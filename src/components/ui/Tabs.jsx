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
  // Separate Tab buttons from TabPanel content
  const tabs = [];
  const panels = [];

  React.Children.forEach(children, (child, index) => {
    if (!React.isValidElement(child)) return;
    const key = child.key ?? index;
    if (child.type === TabPanel) {
      panels.push(React.cloneElement(child, { key, activeValue: value }));
    } else if (child.type === Tab) {
      tabs.push(React.cloneElement(child, {
        key,
        active: child.props.value === value,
        onClick: () => onChange(child.props.value),
      }));
    }
  });

  return (
    <>
      <div className={`flex gap-1 overflow-x-auto scrollbar-hide ${className}`}>
        {tabs}
      </div>
      {panels}
    </>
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
      className={`flex items-center gap-2 px-3 md:px-5 py-3 md:py-3.5 text-sm md:text-base font-medium border-b-2 transition-all duration-200 whitespace-nowrap ${
        active
          ? 'border-[var(--accent-primary)] text-[var(--text-primary)]'
          : 'border-transparent text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
      } ${className}`}
    >
      {Icon && <Icon size={18} strokeWidth={1.5} />}
      {children}
      {count !== undefined && (
        <span className={`ml-1.5 px-2 py-0.5 text-xs rounded-full ${
          active ? 'bg-[var(--accent-container)] text-[var(--accent-on-container)]' : 'bg-[var(--bg-surface-high)] text-[var(--text-muted)]'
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
 * TabList - Pill-style tabs (Stitch chip pattern)
 */
export function TabList({ children, value, onChange, className = '' }) {
  return (
    <div className={`inline-flex bg-[var(--bg-surface-high)] rounded-full p-1.5 ${className}`}>
      {React.Children.map(children, child => {
        if (!React.isValidElement(child)) return null;
        return React.cloneElement(child, {
          active: child.props.value === value,
          onClick: () => onChange ? onChange(child.props.value) : child.props.onClick?.(),
          variant: 'pill',
        });
      })}
    </div>
  );
}

/**
 * TabItem - Pill-style tab for TabList (Stitch chip active states)
 */
export function TabItem({
  children,
  value,
  icon: Icon,
  active = false,
  onClick,
  variant = 'pill',
  title,
  count,
  className = ''
}) {
  if (variant === 'pill') {
    return (
      <button
        onClick={onClick}
        title={title}
        className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-full transition-all duration-200 ${
          active
            ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)] shadow-sm'
            : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:bg-[var(--bg-surface-highest)]'
        } ${className}`}
      >
        {Icon ? <Icon size={20} strokeWidth={1.75} /> : children}
        {count !== undefined && count > 0 && (
          <span className={`ml-0.5 px-1.5 py-0.5 text-xs font-mono rounded-full leading-none ${
            active
              ? 'bg-white/20 text-[var(--text-on-accent)]'
              : 'bg-[var(--bg-surface-highest)] text-[var(--text-secondary)]'
          }`}>
            {count}
          </span>
        )}
      </button>
    );
  }

  return (
    <Tab value={value} active={active} onClick={onClick} className={className}>
      {children}
    </Tab>
  );
}
