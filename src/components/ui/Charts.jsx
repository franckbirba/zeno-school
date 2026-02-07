import React from 'react';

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
            <span className="text-sm font-mono font-medium text-[var(--text-primary)]">{title}</span>
          )}
          {subtitle && (
            <span className="text-xs font-mono text-[var(--text-tertiary)]">// {subtitle}</span>
          )}
        </div>
      )}

      {/* Chart content - matches Pencil chart_content */}
      <div className="space-y-2">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-3">
            <span className="text-xs font-mono text-[var(--text-tertiary)] w-14 text-right truncate">
              {item.label}
            </span>
            <div className="flex-1 h-4 bg-[var(--bg-elevated)] rounded overflow-hidden">
              <div
                className={`h-full rounded transition-all duration-500 ${item.color || 'bg-[var(--accent-primary)]'}`}
                style={{ width: `${(item.value / max) * 100}%` }}
              />
            </div>
            <span className="text-xs font-mono text-[var(--text-secondary)] w-10 text-right tabular-nums">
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
    <div className={`bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded p-4 ${className}`}>
      {/* Title - matches Pencil vert_title */}
      {title && (
        <span className="block text-[13px] font-mono font-medium text-[var(--text-primary)] mb-3">{title}</span>
      )}

      {/* Bars - matches Pencil vert_bars */}
      <div className="flex items-end justify-around gap-2" style={{ height }}>
        {data.map((item, index) => (
          <div key={index} className="flex flex-col items-center gap-1 flex-1">
            <span className="text-xs font-mono text-[var(--text-secondary)] tabular-nums">{item.value}</span>
            <div
              className={`w-6 rounded-t transition-all duration-500 ${item.color || 'bg-[var(--accent-primary)]'}`}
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
 * LineChart - Terminal-style line chart (simplified SVG version)
 */
export function LineChart({
  data = [],
  title,
  height = 150,
  className = ''
}) {
  const max = Math.max(...data.map(d => d.value));
  const min = Math.min(...data.map(d => d.value));
  const range = max - min || 1;
  const chartHeight = height - 50;
  const chartWidth = 300;

  const points = data.map((item, index) => ({
    x: (index / (data.length - 1)) * chartWidth,
    y: chartHeight - ((item.value - min) / range) * chartHeight,
    ...item
  }));

  const pathD = points.reduce((acc, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;
    return `${acc} L ${point.x} ${point.y}`;
  }, '');

  return (
    <div className={`bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded p-4 ${className}`}>
      {/* Title */}
      {title && (
        <span className="block text-sm font-mono font-medium text-[var(--text-primary)] mb-3">{title}</span>
      )}

      {/* Chart */}
      <div className="relative" style={{ height }}>
        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 bottom-6 w-10 flex flex-col justify-between text-right pr-2">
          <span className="text-xs font-mono text-[var(--text-tertiary)]">{max}</span>
          <span className="text-xs font-mono text-[var(--text-tertiary)]">{Math.round((max + min) / 2)}</span>
          <span className="text-xs font-mono text-[var(--text-tertiary)]">{min}</span>
        </div>

        {/* SVG Chart */}
        <svg
          className="absolute left-10 top-0"
          width={chartWidth}
          height={chartHeight + 20}
          viewBox={`0 0 ${chartWidth} ${chartHeight + 20}`}
        >
          {/* Grid lines */}
          {[0, 0.5, 1].map((ratio, i) => (
            <line
              key={i}
              x1={0}
              y1={ratio * chartHeight}
              x2={chartWidth}
              y2={ratio * chartHeight}
              stroke="var(--border-subtle)"
              strokeWidth={0.5}
            />
          ))}

          {/* Line */}
          <path
            d={pathD}
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Points */}
          {points.map((point, index) => (
            <circle
              key={index}
              cx={point.x}
              cy={point.y}
              r={3}
              fill="var(--accent-primary)"
            />
          ))}
        </svg>

        {/* X-axis labels */}
        <div className="absolute left-10 bottom-0 right-0 flex justify-between">
          {data.filter((_, i) => i % Math.ceil(data.length / 5) === 0 || i === data.length - 1).map((item, index) => (
            <span key={index} className="text-xs font-mono text-[var(--text-muted)]">{item.label}</span>
          ))}
        </div>
      </div>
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
    <div className={`bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded p-4 ${className}`}>
      {/* Title */}
      {title && (
        <span className="block text-sm font-mono font-medium text-[var(--text-primary)] mb-3">{title}</span>
      )}

      {/* ASCII-style plot */}
      <div className="bg-[var(--bg-elevated)] rounded p-2">
        {yLabel && (
          <span className="text-xs font-mono text-[var(--text-tertiary)] block mb-1">↑ {yLabel}</span>
        )}
        <div className="font-mono text-xs text-[var(--text-secondary)] leading-tight">
          <div>│     ○       •</div>
          <div>│   •     ○</div>
          <div>│ ○   •   •</div>
          <div>│•  ○    •  ○</div>
          <div>└──────────────→</div>
        </div>
        {xLabel && (
          <span className="text-xs font-mono text-[var(--text-tertiary)] block text-right mt-1">{xLabel}</span>
        )}
      </div>
    </div>
  );
}

/**
 * DonutChart - Terminal-style donut/pie chart
 */
export function DonutChart({
  data = [],
  title,
  size = 120,
  className = ''
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = size / 2 - 10;
  const circumference = 2 * Math.PI * radius;

  let currentOffset = 0;

  return (
    <div className={`bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded p-4 ${className}`}>
      {/* Title */}
      {title && (
        <span className="block text-sm font-mono font-medium text-[var(--text-primary)] mb-3">{title}</span>
      )}

      <div className="flex items-center gap-4">
        {/* Donut */}
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {data.map((item, index) => {
            const percentage = item.value / total;
            const strokeDasharray = `${percentage * circumference} ${circumference}`;
            const strokeDashoffset = -currentOffset;
            currentOffset += percentage * circumference;

            return (
              <circle
                key={index}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={item.color || `hsl(${index * 60}, 60%, 50%)`}
                strokeWidth={16}
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              />
            );
          })}
        </svg>

        {/* Legend */}
        <div className="space-y-2">
          {data.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-sm"
                style={{ backgroundColor: item.color || `hsl(${index * 60}, 60%, 50%)` }}
              />
              <span className="text-xs font-mono text-[var(--text-secondary)]">
                {item.label}: {item.value}
              </span>
            </div>
          ))}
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
