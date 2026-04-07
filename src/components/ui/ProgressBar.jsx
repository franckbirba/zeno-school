import React from 'react';

export function ProgressBar({
  value,
  max = 100,
  size = 'md', // sm, md, lg
  color = 'primary', // primary, success, warning, danger, info
  showLabel = false,
  label,
  className = ''
}) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  const sizes = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3'
  };

  const colors = {
    primary: 'bg-[var(--accent-primary)]',
    success: 'bg-[var(--accent-primary)]',
    warning: 'bg-[var(--accent-warning)]',
    danger: 'bg-[var(--accent-error)]',
    info: 'bg-[var(--accent-info)]'
  };

  // Dynamic color based on percentage
  const getAutoColor = () => {
    if (percentage >= 80) return 'bg-[var(--accent-primary)]';
    if (percentage >= 50) return 'bg-[var(--accent-warning)]';
    return 'bg-[var(--accent-error)]';
  };

  const barColor = color === 'auto' ? getAutoColor() : colors[color];

  return (
    <div className={className}>
      {showLabel && (
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-base text-[var(--text-secondary)]">{label}</span>
          <span className="text-lg font-bold text-[var(--text-primary)]">{Math.round(percentage)}%</span>
        </div>
      )}
      <div className={`w-full bg-[var(--bg-elevated)] rounded-full overflow-hidden ${sizes[size]}`}>
        <div
          className={`${barColor} ${sizes[size]} rounded-full transition-all duration-300`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export function CircularProgress({
  value,
  max = 100,
  size = 60,
  strokeWidth = 4,
  color = 'primary',
  showValue = true,
  className = ''
}) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  const colors = {
    primary: 'text-[var(--accent-primary)]',
    success: 'text-[var(--accent-primary)]',
    warning: 'text-[var(--accent-warning)]',
    danger: 'text-[var(--accent-error)]',
    info: 'text-[var(--accent-info)]'
  };

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          className="text-[var(--bg-elevated)]"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`${colors[color]} transition-all duration-300`}
        />
      </svg>
      {showValue && (
        <span className="absolute text-sm font-medium text-[var(--text-primary)]">
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  );
}
