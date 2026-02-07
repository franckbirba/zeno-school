import React from 'react';

const colorClasses = {
  blue: 'bg-primary-500/10 text-primary-600',
  green: 'bg-emerald-500/10 text-emerald-600',
  purple: 'bg-violet-500/10 text-violet-600',
  orange: 'bg-amber-500/10 text-amber-600',
  red: 'bg-red-500/10 text-red-600',
  gray: 'bg-gray-500/10 text-gray-600',
};

export function StatCard({ icon: Icon, label, value, subValue, color = 'blue', className = '' }) {
  return (
    <div className={`bg-gray-50 rounded-2xl p-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-semibold text-gray-900 mt-1">{value}</p>
          {subValue && <p className="text-xs text-gray-500 mt-1">{subValue}</p>}
        </div>
        {Icon && (
          <div className={`w-12 h-12 ${colorClasses[color]} rounded-xl flex items-center justify-center`}>
            <Icon size={20} strokeWidth={1.75} />
          </div>
        )}
      </div>
    </div>
  );
}
