import React from 'react';

const BAR_COLORS = [
  'bg-[var(--dash-blue)]',
  'bg-[var(--dash-emerald)]',
  'bg-[var(--dash-coral)]',
  'bg-[var(--dash-violet)]',
  'bg-[var(--dash-amber)]',
  'bg-[var(--dash-sky)]',
  'bg-[var(--dash-orange)]',
  'bg-[var(--dash-rose)]',
];

/**
 * BarChart - Terminal-style horizontal bar chart (matches Pencil bar_chart_component)
 * Uses // comments for subtitle
 */
export function BarChart({
  data = [],
  title,
  subtitle,
  maxValue,
  className = ''
}) {
  const max = maxValue || Math.max(...data.map(d => d.value), 1);

  return (
    <div className={`bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded p-5 ${className}`}>
      {/* Header - matches Pencil chart_header */}
      {(title || subtitle) && (
        <div className="flex items-center justify-between mb-4">
          {title && (
            <span className="text-lg font-bold font-display text-[var(--text-primary)]">{title}</span>
          )}
          {subtitle && (
            <span className="text-sm text-[var(--text-tertiary)]">// {subtitle}</span>
          )}
        </div>
      )}

      {/* Chart content - matches Pencil chart_content */}
      <div className="space-y-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-3">
            <span className="text-sm text-[var(--text-tertiary)] w-32 text-right truncate shrink-0" title={item.label}>
              {item.label}
            </span>
            <div className="flex-1 h-4 bg-[var(--bg-elevated)] rounded overflow-hidden">
              <div
                className={`h-full rounded transition-all duration-500 ${item.color || BAR_COLORS[index % BAR_COLORS.length]}`}
                style={{ width: `${(item.value / max) * 100}%` }}
              />
            </div>
            <span className="text-sm text-[var(--text-secondary)] w-10 text-right tabular-nums">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * VerticalBarChart - Terminal-style vertical bar chart (matches Pencil vertical_bar_chart)
 */
export function VerticalBarChart({
  data = [],
  title,
  height = 160,
  className = ''
}) {
  const max = Math.max(...data.map(d => d.value), 1);

  return (
    <div className={`bg-white rounded-2xl p-6 ${className}`}>
      {/* Title - matches Pencil vert_title */}
      {title && (
        <span className="block text-[13px] font-mono font-medium text-[var(--text-primary)] mb-3">{title}</span>
      )}

      {/* Bars - matches Pencil vert_bars */}
      <div className="flex items-end justify-around gap-2" style={{ height }}>
        {data.map((item, index) => (
          <div key={index} className="flex flex-col items-center gap-1 flex-1">
            <span className="text-sm text-[var(--text-secondary)] tabular-nums">{item.value}</span>
            <div
              className={`w-6 rounded-t transition-all duration-500 ${item.color || BAR_COLORS[index % BAR_COLORS.length]}`}
              style={{ height: `${Math.max(4, (item.value / max) * (height - 50))}px` }}
            />
            <span className="text-[10px] font-mono text-[var(--text-tertiary)]">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * LineChart - Ethereal Campus line chart (CSS-sized, proper aspect ratio)
 */
export function LineChart({
  data = [],
  title,
  height = 280,
  className = ''
}) {
  const max = Math.max(...data.map(d => d.value));
  const min = Math.min(...data.map(d => d.value));
  const range = max - min || 1;
  const chartHeight = height - 80;
  const vbWidth = Math.max(data.length * 20, 800);
  const padding = { left: 60, right: 20, top: 10, bottom: 0 };
  const innerWidth = vbWidth - padding.left - padding.right;

  const points = data.map((item, index) => ({
    x: padding.left + (data.length > 1 ? (index / (data.length - 1)) * innerWidth : innerWidth / 2),
    y: padding.top + chartHeight - ((item.value - min) / range) * chartHeight,
    ...item
  }));

  const pathD = points.reduce((acc, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;
    return `${acc} L ${point.x} ${point.y}`;
  }, '');

  // Pick ~6 evenly spaced labels for x-axis
  const labelStep = Math.max(1, Math.floor(data.length / 6));

  return (
    <div className={`bg-white rounded-2xl p-6 ${className}`}>
      {title && (
        <h3 className="text-lg font-bold font-display text-[var(--text-primary)] mb-5">{title}</h3>
      )}

      <svg
        width="100%"
        height={height}
        viewBox={`0 0 ${vbWidth} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        className="overflow-visible"
      >
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
          const y = padding.top + ratio * chartHeight;
          const val = Math.round(max - ratio * range);
          return (
            <g key={i}>
              <line x1={padding.left} y1={y} x2={vbWidth - padding.right} y2={y} stroke="var(--border-subtle)" strokeWidth={0.5} strokeDasharray={i > 0 && i < 4 ? '4 4' : 'none'} />
              <text x={padding.left - 8} y={y + 4} textAnchor="end" className="text-xs" fill="var(--text-tertiary)">{val.toLocaleString('fr-FR')}</text>
            </g>
          );
        })}

        {/* Area fill */}
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.12" />
            <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {points.length > 1 && (
          <path
            d={`${pathD} L ${points[points.length - 1].x} ${padding.top + chartHeight} L ${points[0].x} ${padding.top + chartHeight} Z`}
            fill="url(#areaGrad)"
          />
        )}

        {/* Line */}
        <path d={pathD} fill="none" stroke="var(--accent-primary)" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />

        {/* Points */}
        {points.map((point, index) => (
          <circle key={index} cx={point.x} cy={point.y} r={3.5} fill="var(--accent-primary)" stroke="white" strokeWidth={2} />
        ))}

        {/* X-axis labels */}
        {data.map((item, index) => {
          if (index % labelStep !== 0 && index !== data.length - 1) return null;
          return (
            <text key={index} x={points[index]?.x} y={height - 10} textAnchor="middle" className="text-xs" fill="var(--text-tertiary)">
              {item.label}
            </text>
          );
        })}
      </svg>

    </div>
  );
}

/**
 * ScatterPlot - Terminal-style ASCII scatter plot
 */
export function ScatterPlot({
  data = [],
  title,
  xLabel,
  yLabel,
  className = ''
}) {
  return (
    <div className={`bg-white rounded-2xl p-6 ${className}`}>
      {/* Title */}
      {title && (
        <span className="block text-lg font-bold font-display text-[var(--text-primary)] mb-3">{title}</span>
      )}

      {/* ASCII-style plot */}
      <div className="bg-[var(--bg-elevated)] rounded p-2">
        {yLabel && (
          <span className="text-sm text-[var(--text-tertiary)] block mb-1">↑ {yLabel}</span>
        )}
        <div className="font-mono text-xs text-[var(--text-secondary)] leading-tight">
          <div>│     ○       •</div>
          <div>│   •     ○</div>
          <div>│ ○   •   •</div>
          <div>│•  ○    •  ○</div>
          <div>└──────────────→</div>
        </div>
        {xLabel && (
          <span className="text-sm text-[var(--text-tertiary)] block text-right mt-1">{xLabel}</span>
        )}
      </div>
    </div>
  );
}

// Dashboard palette — vivid, distinct, readable on white backgrounds
const CHART_PALETTE = [
  '#3B82F6', // blue
  '#10B981', // emerald
  '#F97066', // coral
  '#8B5CF6', // violet
  '#F59E0B', // amber
  '#06B6D4', // cyan
  '#F43F5E', // rose
  '#3A675C', // teal (brand)
];

/**
 * DonutChart - Ethereal Campus donut chart
 */
export function DonutChart({
  data = [],
  title,
  size = 160,
  className = ''
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = size / 2 - 14;
  const circumference = 2 * Math.PI * radius;

  let currentOffset = 0;

  return (
    <div className={`bg-white rounded-2xl p-6 ${className}`}>
      {title && (
        <h3 className="text-lg font-bold font-display text-[var(--text-primary)] mb-5">{title}</h3>
      )}

      <div className="flex items-center gap-8">
        {/* Donut */}
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
          {data.map((item, index) => {
            const percentage = total > 0 ? item.value / total : 0;
            const strokeDasharray = `${percentage * circumference} ${circumference}`;
            const strokeDashoffset = -currentOffset;
            currentOffset += percentage * circumference;
            const color = item.color || CHART_PALETTE[index % CHART_PALETTE.length];

            return (
              <circle
                key={index}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={color}
                strokeWidth={20}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            );
          })}
          {/* Center total */}
          <text x={size / 2} y={size / 2 - 6} textAnchor="middle" className="text-2xl font-bold font-display" fill="var(--text-primary)">
            {total > 1000 ? `${(total / 1000).toFixed(0)}k` : total}
          </text>
          <text x={size / 2} y={size / 2 + 14} textAnchor="middle" className="text-sm" fill="var(--text-tertiary)">
            total
          </text>
        </svg>

        {/* Legend */}
        <div className="space-y-3 flex-1">
          {data.map((item, index) => {
            const color = item.color || CHART_PALETTE[index % CHART_PALETTE.length];
            const percentage = total > 0 ? ((item.value / total) * 100).toFixed(1) : 0;
            return (
              <div key={index} className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <span className="text-base text-[var(--text-primary)] flex-1">{item.label}</span>
                <span className="text-base font-bold font-mono text-[var(--text-primary)]">
                  {item.value > 1000 ? `${(item.value / 1000).toFixed(1)}k` : item.value.toLocaleString('fr-FR')}
                </span>
                <span className="text-sm text-[var(--text-tertiary)] w-12 text-right">{percentage}%</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * SparkLine - Mini inline chart
 */
export function SparkLine({
  data = [],
  width = 100,
  height = 24,
  color = 'var(--accent-primary)',
  className = ''
}) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;

  const points = data.map((value, index) => ({
    x: (index / (data.length - 1)) * width,
    y: height - ((value - min) / range) * height
  }));

  const pathD = points.reduce((acc, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;
    return `${acc} L ${point.x} ${point.y}`;
  }, '');

  return (
    <svg width={width} height={height} className={className}>
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
