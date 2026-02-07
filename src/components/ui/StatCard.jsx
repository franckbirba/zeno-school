import React from 'react';

const colorClasses = {
  blue: 'text-primary-600',
  green: 'text-emerald-600',
  purple: 'text-violet-600',
  orange: 'text-amber-600',
  red: 'text-red-600',
  gray: 'text-gray-400',
};

export function StatCard({ icon: Icon, label, value, subValue, color = 'gray', className = '' }) {
  return (
    <div className={`py-2 ${className}`}>
      <div className="flex items-start gap-3">
        {Icon && (
          <Icon size={16} strokeWidth={1.5} className={`mt-0.5 ${colorClasses[color]}`} />
        )}
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
          <p className="text-xl font-semibold text-gray-900 tabular-nums mt-0.5">{value}</p>
          {subValue && <p className="text-xs text-gray-400 mt-0.5">{subValue}</p>}
        </div>
      </div>
    </div>
  );
}
