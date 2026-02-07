import React from 'react';

export function Tabs({ children, value, onChange, className = '' }) {
  return (
    <div className={`flex gap-1 ${className}`}>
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

export function Tab({
  children,
  value,
  icon: Icon,
  active = false,
  onClick,
  className = ''
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-3 text-sm font-medium rounded-t-xl transition-colors ${
        active
          ? 'bg-gray-50 text-primary-600'
          : 'text-gray-500 hover:text-gray-700'
      } ${className}`}
    >
      {Icon && <Icon size={16} strokeWidth={1.75} />}
      {children}
    </button>
  );
}

export function TabPanel({ children, value, activeValue, className = '' }) {
  if (value !== activeValue) return null;

  return (
    <div className={`p-6 bg-gray-50 ${className}`}>
      {children}
    </div>
  );
}
