import React from 'react';

/**
 * Tabs - Underline-style tab navigation
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Tab components
 * @param {string} props.value - Currently active tab value
 * @param {Function} props.onChange - Callback when tab changes
 * @param {string} props.className - Additional CSS classes
 */
export function Tabs({ children, value, onChange, className = '' }) {
  return (
    <div className={`flex gap-1 border-b border-gray-100 ${className}`}>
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
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Tab label
 * @param {string} props.value - Tab identifier
 * @param {React.ComponentType} props.icon - Optional Lucide icon
 * @param {boolean} props.active - Whether tab is active
 * @param {Function} props.onClick - Click handler
 * @param {number} props.count - Optional badge count
 * @param {string} props.className - Additional CSS classes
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
          ? 'border-gray-900 text-gray-900'
          : 'border-transparent text-gray-500 hover:text-gray-700'
      } ${className}`}
    >
      {Icon && <Icon size={14} strokeWidth={1.5} />}
      {children}
      {count !== undefined && (
        <span className={`ml-1.5 px-1.5 py-0.5 text-xs rounded ${
          active ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-500'
        }`}>
          {count}
        </span>
      )}
    </button>
  );
}

/**
 * TabPanel - Container for tab content
 * Only renders when active
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Panel content
 * @param {string} props.value - Panel identifier
 * @param {string} props.activeValue - Currently active tab value
 * @param {string} props.className - Additional CSS classes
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
 * Use for secondary navigation or toggle groups
 */
export function TabList({ children, value, onChange, className = '' }) {
  return (
    <div className={`inline-flex bg-gray-100 rounded-lg p-0.5 ${className}`}>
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
  active = false,
  onClick,
  variant = 'pill',
  className = ''
}) {
  if (variant === 'pill') {
    return (
      <button
        onClick={onClick}
        className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
          active
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-500 hover:text-gray-700'
        } ${className}`}
      >
        {children}
      </button>
    );
  }

  return (
    <Tab value={value} active={active} onClick={onClick} className={className}>
      {children}
    </Tab>
  );
}
