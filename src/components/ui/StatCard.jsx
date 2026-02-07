import React from 'react';

const colorClasses = {
  primary: 'text-primary-600',
  blue: 'text-primary-600',
  green: 'text-emerald-600',
  emerald: 'text-emerald-600',
  purple: 'text-violet-600',
  violet: 'text-violet-600',
  orange: 'text-amber-600',
  amber: 'text-amber-600',
  red: 'text-red-600',
  gray: 'text-gray-600',
  default: 'text-gray-600',
};

const bgColorClasses = {
  primary: 'bg-primary-600',
  blue: 'bg-primary-600',
  green: 'bg-emerald-600',
  emerald: 'bg-emerald-600',
  purple: 'bg-violet-600',
  violet: 'bg-violet-600',
  orange: 'bg-amber-600',
  amber: 'bg-amber-600',
  red: 'bg-red-600',
  gray: 'bg-gray-600',
};

/**
 * StatCard - Unified stat display component
 *
 * @param {Object} props
 * @param {React.ComponentType} props.icon - Lucide icon component
 * @param {string} props.label - Stat label (displayed in uppercase)
 * @param {string|number} props.value - Main value to display
 * @param {string} props.subValue - Optional secondary value/description
 * @param {string} props.color - Color theme (primary, green, purple, orange, red, gray)
 * @param {boolean} props.highlight - If true, shows as highlighted card with background
 * @param {string} props.trend - Optional trend indicator (+X%, -X%)
 * @param {string} props.className - Additional CSS classes
 */
export function StatCard({
  icon: Icon,
  label,
  value,
  subValue,
  color = 'gray',
  highlight = false,
  trend,
  className = ''
}) {
  const textColor = colorClasses[color] || colorClasses.default;
  const bgColor = bgColorClasses[color] || bgColorClasses.primary;

  // Highlighted variant (colored background)
  if (highlight) {
    return (
      <div className={`${bgColor} text-white rounded-lg p-4 ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {Icon && <Icon size={14} strokeWidth={1.5} className="text-white/80" />}
            <span className="text-xs text-white/80 uppercase tracking-wide">{label}</span>
          </div>
          {trend && (
            <span className="text-xs font-medium text-white/80">{trend}</span>
          )}
        </div>
        <p className="text-2xl font-semibold mt-2 tabular-nums">{value}</p>
        {subValue && <p className="text-xs text-white/70 mt-0.5">{subValue}</p>}
      </div>
    );
  }

  // Default variant (minimal, no background)
  return (
    <div className={`py-3 ${className}`}>
      <div className="flex items-center gap-2 mb-1.5">
        {Icon && <Icon size={14} strokeWidth={1.5} className={textColor} />}
        <span className="text-xs text-gray-400 uppercase tracking-wide">{label}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <p className={`text-xl font-semibold tabular-nums ${color !== 'gray' && color !== 'default' ? textColor : 'text-gray-900'}`}>
          {value}
        </p>
        {trend && (
          <span className={`text-xs font-medium ${trend.startsWith('+') ? 'text-emerald-600' : trend.startsWith('-') ? 'text-red-600' : 'text-gray-500'}`}>
            {trend}
          </span>
        )}
      </div>
      {subValue && <p className="text-xs text-gray-400 mt-0.5">{subValue}</p>}
    </div>
  );
}

/**
 * StatsGrid - Container for stat cards
 * Provides consistent grid layout for stats sections
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - StatCard components
 * @param {number} props.columns - Number of columns (2, 3, 4, 5)
 * @param {string} props.className - Additional CSS classes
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
 * For use in tables, lists, or compact areas
 */
export function StatValue({ value, label, color = 'gray', className = '' }) {
  const textColor = colorClasses[color] || colorClasses.default;

  return (
    <div className={`text-center ${className}`}>
      <p className={`text-lg font-semibold tabular-nums ${textColor}`}>{value}</p>
      {label && <p className="text-xs text-gray-400">{label}</p>}
    </div>
  );
}
