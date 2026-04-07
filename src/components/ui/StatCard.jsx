import React from 'react';

const colorClasses = {
  primary: 'text-[var(--accent-primary)]',
  blue: 'text-[var(--dash-blue)]',
  sky: 'text-[var(--dash-sky)]',
  green: 'text-[var(--dash-emerald)]',
  emerald: 'text-[var(--dash-emerald)]',
  purple: 'text-[var(--dash-violet)]',
  violet: 'text-[var(--dash-violet)]',
  coral: 'text-[var(--dash-coral)]',
  orange: 'text-[var(--dash-orange)]',
  amber: 'text-[var(--dash-amber)]',
  red: 'text-[var(--dash-rose)]',
  rose: 'text-[var(--dash-rose)]',
  gray: 'text-[var(--text-secondary)]',
  default: 'text-[var(--text-secondary)]',
};

const bgColorClasses = {
  primary: 'bg-[var(--accent-primary)]',
  blue: 'bg-[var(--dash-blue)]',
  sky: 'bg-[var(--dash-sky)]',
  green: 'bg-[var(--dash-emerald)]',
  emerald: 'bg-[var(--dash-emerald)]',
  purple: 'bg-[var(--dash-violet)]',
  violet: 'bg-[var(--dash-violet)]',
  coral: 'bg-[var(--dash-coral)]',
  orange: 'bg-[var(--dash-orange)]',
  amber: 'bg-[var(--dash-amber)]',
  red: 'bg-[var(--dash-rose)]',
  rose: 'bg-[var(--dash-rose)]',
  gray: 'bg-[var(--bg-elevated)]',
};

const iconBgClasses = {
  primary: 'bg-[var(--accent-container)]',
  blue: 'bg-[var(--dash-blue-bg)]',
  sky: 'bg-[var(--dash-sky-bg)]',
  green: 'bg-[var(--dash-emerald-bg)]',
  emerald: 'bg-[var(--dash-emerald-bg)]',
  purple: 'bg-[var(--dash-violet-bg)]',
  violet: 'bg-[var(--dash-violet-bg)]',
  coral: 'bg-[var(--dash-coral-bg)]',
  orange: 'bg-[var(--dash-orange-bg)]',
  amber: 'bg-[var(--dash-amber-bg)]',
  red: 'bg-[var(--dash-rose-bg)]',
  rose: 'bg-[var(--dash-rose-bg)]',
  gray: 'bg-[var(--bg-surface-high)]',
  default: 'bg-[var(--bg-surface-high)]',
};

const ringColorClasses = {
  primary: 'ring-[var(--accent-primary)]',
  blue: 'ring-[var(--dash-blue)]',
  sky: 'ring-[var(--dash-sky)]',
  green: 'ring-[var(--dash-emerald)]',
  emerald: 'ring-[var(--dash-emerald)]',
  purple: 'ring-[var(--dash-violet)]',
  violet: 'ring-[var(--dash-violet)]',
  coral: 'ring-[var(--dash-coral)]',
  orange: 'ring-[var(--dash-orange)]',
  amber: 'ring-[var(--dash-amber)]',
  red: 'ring-[var(--dash-rose)]',
  rose: 'ring-[var(--dash-rose)]',
  gray: 'ring-[var(--border-default)]',
  default: 'ring-[var(--border-default)]',
};

/**
 * StatCard — Stitch pattern: bg-primary-container/30, w-12 h-12 rounded-full icon, font-black values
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
  const iconBg = iconBgClasses[color] || iconBgClasses.default;
  const ringColor = ringColorClasses[color] || ringColorClasses.default;
  const Tag = onClick ? 'button' : 'div';
  const interactiveClass = onClick ? 'cursor-pointer hover:bg-[var(--accent-container)]/50 duration-300 transition-all' : '';
  const activeClass = active ? `ring-1 ${ringColor}` : '';

  // Highlighted variant (colored background)
  if (highlight) {
    return (
      <Tag type={onClick ? 'button' : undefined} onClick={onClick} className={`${bgColor} text-[var(--text-on-accent)] rounded-xl p-4 md:p-6 text-left ${activeClass} ${interactiveClass} ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {Icon && <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center"><Icon size={20} strokeWidth={1.5} className="text-[var(--text-on-accent)]" /></div>}
            <span className="text-xs font-semibold uppercase tracking-widest opacity-80">{label}</span>
          </div>
          {trend && (
            <span className="text-sm font-bold opacity-80">{trend}</span>
          )}
        </div>
        <p className="text-2xl md:text-3xl font-bold font-display mt-3 tabular-nums">{value}</p>
        {subValue && <p className="text-xs opacity-70 mt-1">{subValue}</p>}
      </Tag>
    );
  }

  // Default variant — Stitch: bg-primary-container/30 with white rounded-full icon
  return (
    <Tag type={onClick ? 'button' : undefined} onClick={onClick} className={`bg-[var(--accent-container)]/30 rounded-xl p-4 md:p-6 text-left group hover:bg-[var(--accent-container)]/50 transition-all duration-300 ${activeClass} ${interactiveClass} ${className}`}>
      <div className="flex items-center gap-5">
        {Icon && <div className={`w-12 h-12 rounded-full ${iconBg} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform`}><Icon size={20} strokeWidth={1.5} className={textColor} /></div>}
        <div>
          <p className={`text-2xl md:text-3xl font-bold font-display tabular-nums ${color !== 'gray' && color !== 'default' ? textColor : 'text-[var(--accent-primary)]'}`}>
            {value}
          </p>
          <p className="text-xs font-semibold text-[var(--accent-on-container)]/70 uppercase tracking-widest">{label}</p>
          {trend && (
            <span className={`text-xs font-bold mt-1 inline-block ${trend.startsWith('+') ? 'text-[var(--accent-primary)]' : trend.startsWith('-') ? 'text-[var(--accent-error)]' : 'text-[var(--text-muted)]'}`}>
              {trend}
            </span>
          )}
        </div>
      </div>
      {subValue && <p className="text-xs text-[var(--text-muted)] mt-2">{subValue}</p>}
    </Tag>
  );
}

/**
 * StatsGrid - Container for stat cards
 */
export function StatsGrid({ children, columns = 4, className = '' }) {
  const gridCols = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-4',
    5: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5',
  };

  return (
    <div className={`grid ${gridCols[columns] || gridCols[4]} gap-6 ${className}`}>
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
      <p className={`text-lg font-black font-display tabular-nums ${textColor}`}>{value}</p>
      {label && <p className="text-xs text-[var(--text-muted)]">{label}</p>}
    </div>
  );
}
