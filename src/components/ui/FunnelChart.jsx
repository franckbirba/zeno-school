import React from 'react';

const FUNNEL_COLORS = [
  'bg-[var(--dash-blue)]',
  'bg-[var(--dash-emerald)]',
  'bg-[var(--dash-violet)]',
  'bg-[var(--dash-amber)]',
  'bg-[var(--dash-coral)]',
  'bg-[var(--dash-sky)]',
  'bg-[var(--dash-orange)]',
  'bg-[var(--dash-rose)]',
];

/**
 * FunnelChart — Horizontal decreasing bar chart with conversion rates between steps.
 *
 * @param {Array} data - Array of { label, value, color? }
 * @param {string} title - Optional chart title
 * @param {string} subtitle - Optional subtitle
 * @param {boolean} showRates - Show conversion rates between steps (default true)
 * @param {string} className - Additional classes
 */
export function FunnelChart({
  data = [],
  title,
  subtitle,
  showRates = true,
  className = '',
}) {
  if (!data.length) return null;
  const max = data[0].value || 1;

  return (
    <div className={`bg-white rounded-2xl p-8 ${className}`}>
      {(title || subtitle) && (
        <div className="flex items-center justify-between mb-8">
          {title && (
            <span className="text-xl font-bold font-display text-[var(--text-primary)]">{title}</span>
          )}
          {subtitle && (
            <span className="text-base text-[var(--text-tertiary)]">{subtitle}</span>
          )}
        </div>
      )}

      <div className="space-y-3">
        {data.map((item, i) => {
          const pct = ((item.value / max) * 100).toFixed(1);
          const convRate = i > 0 && data[i - 1].value > 0
            ? ((item.value / data[i - 1].value) * 100).toFixed(0)
            : null;

          return (
            <div key={i}>
              {/* Conversion rate arrow between steps */}
              {showRates && convRate !== null && (
                <div className="flex items-center gap-2 py-1.5 pl-36">
                  <span className="text-base text-[var(--text-muted)]">↓</span>
                  <span className="text-lg font-bold text-[var(--accent-primary)]">
                    {convRate}%
                  </span>
                </div>
              )}

              <div className="flex items-center gap-4">
                <span className="text-lg font-semibold text-[var(--text-tertiary)] w-32 text-right truncate flex-shrink-0">
                  {item.label}
                </span>
                <div className="flex-1 h-9 bg-[var(--bg-elevated)] rounded-xl overflow-hidden">
                  <div
                    className={`h-full rounded-xl flex items-center px-3 transition-all duration-500 ${item.color || FUNNEL_COLORS[i % FUNNEL_COLORS.length]}`}
                    style={{ width: `${Math.max((item.value / max) * 100, 2)}%` }}
                  >
                    {(item.value / max) * 100 > 15 && (
                      <span className="text-base font-bold font-mono text-white truncate">
                        {item.value.toLocaleString('fr-FR')}
                      </span>
                    )}
                  </div>
                </div>
                {(item.value / max) * 100 <= 15 && (
                  <span className="text-base font-bold font-mono text-[var(--text-secondary)] w-16 text-right tabular-nums flex-shrink-0">
                    {item.value.toLocaleString('fr-FR')}
                  </span>
                )}
                <span className="text-base text-[var(--text-tertiary)] w-14 text-right flex-shrink-0">
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
