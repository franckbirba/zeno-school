import React from 'react';

const colorClasses = {
  primary: 'text-[var(--accent-primary)]',
  blue: 'text-[var(--accent-info)]',
  green: 'text-[var(--accent-primary)]',
  emerald: 'text-[var(--accent-primary)]',
  purple: 'text-violet-500',
  violet: 'text-violet-500',
  orange: 'text-[var(--accent-warning)]',
  amber: 'text-[var(--accent-warning)]',
  red: 'text-[var(--accent-error)]',
  gray: 'text-[var(--text-secondary)]',
  default: 'text-[var(--text-secondary)]',
};

const bgColorClasses = {
  primary: 'bg-[var(--accent-primary)]',
  blue: 'bg-[var(--accent-info)]',
  green: 'bg-[var(--accent-primary)]',
  emerald: 'bg-[var(--accent-primary)]',
  purple: 'bg-violet-500',
  violet: 'bg-violet-500',
  orange: 'bg-[var(--accent-warning)]',
  amber: 'bg-[var(--accent-warning)]',
  red: 'bg-[var(--accent-error)]',
  gray: 'bg-[var(--bg-elevated)]',
};

const ringColorClasses = {
  primary: 'ring-[var(--accent-primary)]',
  blue: 'ring-[var(--accent-info)]',
  green: 'ring-[var(--accent-primary)]',
  emerald: 'ring-[var(--accent-primary)]',
  purple: 'ring-violet-500',
  violet: 'ring-violet-500',
  orange: 'ring-[var(--accent-warning)]',
  amber: 'ring-[var(--accent-warning)]',
  red: 'ring-[var(--accent-error)]',
  gray: 'ring-[var(--border-default)]',
  default: 'ring-[var(--border-default)]',
};

/**
 * StatCard - Unified stat display component
 */
export function StatCard({
  icon: Icon,
  label,
  value,
  subValue,
  color = 'gray',
  highlight = false,
  trend,
  onClick,
  active = false,
  className = ''
}) {
  const textColor = colorClasses[color] || colorClasses.default;
  const bgColor = bgColorClasses[color] || bgColorClasses.primary;
  const ringColor = ringColorClasses[color] || ringColorClasses.default;
  const Tag = onClick ? 'button' : 'div';
  const interactiveClass = onClick ? 'cursor-pointer hover:border-[var(--border-default)] transition-all' : '';
  const activeClass = active ? `ring-1 ${ringColor}` : '';

  // Highlighted variant (colored background)
  if (highlight) {
    return (
      <Tag type={onClick ? 'button' : undefined} onClick={onClick} className={`${bgColor} text-[var(--text-on-accent)] rounded p-4 text-left ${activeClass} ${interactiveClass} ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {Icon && <Icon size={14} strokeWidth={1.5} className="opacity-80" />}
            <span className="text-xs opacity-80 uppercase tracking-wide">{label}</span>
          </div>
          {trend && (
            <span className="text-xs font-medium opacity-80">{trend}</span>
          )}
        </div>
        <p className="text-2xl font-semibold mt-2 tabular-nums">{value}</p>
        {subValue && <p className="text-xs opacity-70 mt-0.5">{subValue}</p>}
      </Tag>
    );
  }

  // Default variant - light terminal style card
  return (
    <Tag type={onClick ? 'button' : undefined} onClick={onClick} className={`bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded p-4 text-left ${activeClass} ${interactiveClass} ${className}`}>
      <div className="flex items-center gap-2 mb-2">
        {Icon && <Icon size={14} strokeWidth={1.5} className={textColor} />}
        <span className="text-xs text-[var(--text-tertiary)] uppercase tracking-wide">{label}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <p className={`text-2xl font-semibold tabular-nums ${color !== 'gray' && color !== 'default' ? textColor : 'text-[var(--text-primary)]'}`}>
          {value}
        </p>
        {trend && (
          <span className={`text-xs font-medium ${trend.startsWith('+') ? 'text-[var(--accent-primary)]' : trend.startsWith('-') ? 'text-[var(--accent-error)]' : 'text-[var(--text-muted)]'}`}>
            {trend}
          </span>
        )}
      </div>
      {subValue && <p className="text-xs text-[var(--text-muted)] mt-1">{subValue}</p>}
    </Tag>
  );
}

/**
 * StatsGrid - Container for stat cards
 */
export function StatsGrid({ children, columns = 4, className = '' }) {
  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-4',
    5: 'grid-cols-2 md:grid-cols-5',
  };

  return (
    <div className={`grid ${gridCols[columns] || gridCols[4]} gap-4 ${className}`}>
      {children}
    </div>
  );
}

/**
 * StatValue - Simple inline stat display
 */
export function StatValue({ value, label, color = 'gray', className = '' }) {
  const textColor = colorClasses[color] || colorClasses.default;

  return (
    <div className={`text-center ${className}`}>
      <p className={`text-lg font-semibold tabular-nums ${textColor}`}>{value}</p>
      {label && <p className="text-xs text-[var(--text-muted)]">{label}</p>}
    </div>
  );
}
