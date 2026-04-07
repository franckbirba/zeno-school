import React from 'react';
import { Avatar, Badge, Flex, Stack, Muted, EntityLink, ProgressBar } from '../../ui';
import { getColorHex } from '../../../config/colors';

/**
 * Registry of cell renderer functions
 * Each renderer takes (value, row, config) and returns a React element
 */
export const CELL_RENDERERS = {
  /**
   * Avatar with text (name + subtitle)
   */
  avatarText: (value, row, config) => {
    const firstName = row[config.firstNameField || 'firstName'];
    const lastName = row[config.lastNameField || 'lastName'];
    const subtitle = row[config.subtitleField];

    return (
      <Flex gap={5}>
        <Avatar firstName={firstName} lastName={lastName} size="2xl" />
        <Stack gap={1}>
          <span className="text-2xl font-bold text-[var(--text-primary)]">
            {firstName} {lastName}
          </span>
          {subtitle && <span className="text-base text-slate-600">{subtitle}</span>}
        </Stack>
      </Flex>
    );
  },

  /**
   * Status badge with configurable variants
   */
  statusBadge: (value, row, config) => {
    // Handle undefined/null values
    if (value === undefined || value === null || value === '') {
      return <span className="text-[var(--text-muted)]">—</span>;
    }
    const statusConfig = config?.[value] || { label: value, variant: 'default' };
    return (
      <Badge variant={statusConfig.variant} dot size="lg">
        {statusConfig.label}
      </Badge>
    );
  },

  /**
   * Entity link for deep-linking
   */
  entityLink: (value, row, config) => {
    const entityId = row[config.idField];
    if (!entityId) return <span>{value || '—'}</span>;

    return (
      <EntityLink
        type={config.entityType}
        id={entityId}
        label={value}
        variant="subtle"
      />
    );
  },

  /**
   * Badges for array values (tags/categories)
   */
  badges: (value, row, config) => {
    // Handle undefined/null/empty values
    if (!value || (Array.isArray(value) && value.length === 0)) {
      return <span className="text-[var(--text-muted)]">{config?.emptyText || '—'}</span>;
    }

    const items = Array.isArray(value) ? value : [value];
    const variant = config?.variant || 'default';

    return (
      <Flex gap={1} wrap>
        {items.map((item, idx) => (
          <Badge key={idx} variant={variant} size="sm">
            {item}
          </Badge>
        ))}
      </Flex>
    );
  },

  /**
   * Percentage with color coding
   */
  percent: (value) => {
    if (value === null || value === undefined) return '—';

    const color = value >= 90
      ? 'bg-[var(--accent-primary)]'
      : value >= 70
        ? 'bg-orange-400'
        : 'bg-red-400';

    const textColor = value >= 90
      ? 'text-[var(--accent-primary)]'
      : value >= 70
        ? 'text-orange-500'
        : 'text-red-500';

    return (
      <div className="flex items-center gap-4">
        <div className="w-36 h-3.5 bg-slate-100 rounded-full overflow-hidden">
          <div className={`h-full ${color} rounded-full`} style={{ width: `${Math.min(value, 100)}%` }} />
        </div>
        <span className={`text-lg font-bold ${textColor}`}>{value}%</span>
      </div>
    );
  },

  /**
   * Decimal number with configurable precision
   */
  decimal: (value, row, config) => {
    if (value === null || value === undefined) return '—';
    const decimals = config?.decimals || 2;
    return <span className="text-2xl font-bold text-[var(--accent-primary)]">{Number(value).toFixed(decimals)}</span>;
  },

  /**
   * Credits display (current/total)
   */
  credits: (value, row, config) => {
    const current = row[config.currentField || 'credits'] || 0;
    const total = row[config.totalField || 'totalCredits'] || 180;
    return <span className="text-lg font-semibold text-slate-600">{current}/{total}</span>;
  },

  /**
   * Hours display with 'h' suffix
   * Handles both number and object types
   */
  hours: (value) => {
    if (value === null || value === undefined) return '—';
    // Handle object with total property or nested hours structure
    if (typeof value === 'object') {
      const total = value.total || value.hours || 0;
      return `${total}h`;
    }
    return `${value}h`;
  },

  /**
   * Count with optional unit
   */
  count: (value, row, config) => {
    if (value === null || value === undefined) return '0';
    const unit = config?.unit || '';
    return `${value}${unit ? ` ${unit}` : ''}`;
  },

  /**
   * Date formatting
   */
  date: (value) => {
    if (!value) return '—';
    try {
      return new Date(value).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return value;
    }
  },

  /**
   * Date and time formatting
   */
  datetime: (value) => {
    if (!value) return '—';
    try {
      return new Date(value).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return value;
    }
  },

  /**
   * Module info (name + code)
   */
  moduleInfo: (value, row, config) => {
    const name = row[config.nameField || 'name'];
    const code = row[config.codeField || 'code'];

    return (
      <Stack gap={1}>
        <span className="text-xl font-bold tracking-tight text-[var(--text-primary)]">{name}</span>
        {code && <span className="text-base text-slate-500 font-mono">{code}</span>}
      </Stack>
    );
  },

  /**
   * Promotion name display
   */
  promotionName: (value, row) => {
    return (
      <Stack gap={1}>
        <span className="text-xl font-bold tracking-tight text-[var(--text-primary)]">{row.name}</span>
        {row.code && <span className="text-base text-slate-500">{row.code}</span>}
      </Stack>
    );
  },

  /**
   * Cursus info display with color
   * Uses the cursus's own color field
   */
  cursusInfo: (value, row, config) => {
    const name = row[config?.nameField || 'name'];
    const colorClass = row[config?.colorField || 'color'];
    const color = getColorHex(colorClass);

    return (
      <span className="text-xl font-bold" style={{ color }}>
        {name}
      </span>
    );
  },

  /**
   * Category badge
   */
  categoryBadge: (value) => {
    const categoryColors = {
      core: 'info',
      technical: 'purple',
      'soft-skills': 'warning',
      project: 'success',
      elective: 'default',
    };
    const variant = categoryColors[value] || 'default';
    return <Badge variant={variant}>{value}</Badge>;
  },

  /**
   * Cursus badge with dynamic color from cursus.color field
   * The color field stores Tailwind classes like 'bg-blue-500'
   */
  cursusBadge: (value, row, config) => {
    const colorClass = row[config?.colorField || 'cursusColor'];
    const label = value || row[config?.labelField || 'cursusName'] || '—';

    if (!label || label === '—') return <span className="text-[var(--text-muted)]">—</span>;

    const color = getColorHex(colorClass);

    return (
      <span className="text-lg font-medium" style={{ color }}>
        {label}
      </span>
    );
  },

  /**
   * Boolean as checkmark or cross
   */
  boolean: (value) => {
    return value ? (
      <span className="text-emerald-600">✓</span>
    ) : (
      <span className="text-[var(--text-muted)]">—</span>
    );
  },

  /**
   * Currency formatting (FCFA)
   */
  currency: (value, row, config) => {
    if (value === null || value === undefined) return '—';
    const currency = config?.currency || 'FCFA';
    const locale = config?.locale || 'fr-FR';

    // Short format (K, M)
    if (config?.short) {
      if (value >= 1000000) return (value / 1000000).toFixed(1) + 'M ' + currency;
      if (value >= 1000) return Math.round(value / 1000) + 'K ' + currency;
    }

    return new Intl.NumberFormat(locale).format(value) + ' ' + currency;
  },

  /**
   * Currency with badge styling
   */
  currencyBadge: (value, row, config) => {
    if (value === null || value === undefined) return '—';
    if (config?.hideIfZero && value === 0) return <Badge variant="success">-</Badge>;

    const currency = config?.currency || 'FCFA';
    const variant = config?.variant || 'default';

    // Short format (K, M)
    let displayValue;
    if (config?.short) {
      if (value >= 1000000) displayValue = (value / 1000000).toFixed(1) + 'M';
      else if (value >= 1000) displayValue = Math.round(value / 1000) + 'K';
      else displayValue = value.toString();
    } else {
      displayValue = new Intl.NumberFormat(config?.locale || 'fr-FR').format(value);
    }

    return (
      <Badge variant={variant}>
        {displayValue} {currency}
      </Badge>
    );
  },

  /**
   * Progress bar renderer
   */
  progressBar: (value, row, config) => {
    const currentValue = row[config?.valueField || 'value'] || 0;
    const maxValue = row[config?.maxField || 'max'] || 100;
    const percent = maxValue > 0 ? Math.round((currentValue / maxValue) * 100) : 0;

    // Auto color based on percentage
    let color = 'primary';
    if (percent >= 100) color = 'success';
    else if (percent >= 60) color = 'warning';
    else if (percent < 40) color = 'danger';

    return (
      <Stack gap={1} className="w-24">
        {config?.showPercent && (
          <Flex justify="between">
            <Muted className="text-xs">{percent}%</Muted>
          </Flex>
        )}
        <ProgressBar
          value={currentValue}
          max={maxValue}
          color={color}
          size="sm"
        />
      </Stack>
    );
  },

  /**
   * Email with mailto link
   */
  email: (value) => {
    if (!value) return '—';
    return (
      <a
        href={`mailto:${value}`}
        className="text-[var(--accent-primary)] hover:underline"
        onClick={(e) => e.stopPropagation()}
      >
        {value}
      </a>
    );
  },

  /**
   * Phone with tel link (handles numbers and scientific notation strings)
   */
  phone: (value) => {
    if (!value) return '—';
    // Format phone to avoid scientific notation (e.g., 2.29E+13, "2,29E+13")
    let formatted;
    if (typeof value === 'number') {
      formatted = value.toLocaleString('en-US', { useGrouping: false });
    } else {
      const str = String(value);
      // Check if it's a string in scientific notation
      if (/[eE][+-]?\d+/.test(str)) {
        const normalized = str.replace(',', '.');
        const num = parseFloat(normalized);
        formatted = !isNaN(num) ? num.toLocaleString('en-US', { useGrouping: false }) : str;
      } else {
        formatted = str;
      }
    }
    return (
      <a
        href={`tel:${formatted.replace(/\s/g, '')}`}
        className="text-[var(--accent-primary)] hover:underline"
        onClick={(e) => e.stopPropagation()}
      >
        {formatted}
      </a>
    );
  },
};

/**
 * Get a cell renderer by name
 * @param {string} name - Renderer name
 * @returns {function|null} Renderer function or null
 */
export function getCellRenderer(name) {
  return CELL_RENDERERS[name] || null;
}

/**
 * Resolve column render function from config
 * @param {object} column - Column configuration
 * @param {object} datasetConfig - Dataset configuration
 * @returns {function} Render function for the column
 */
export function resolveColumnRenderer(column, datasetConfig) {
  // Helper to wrap content with EntityLink if link config exists
  const wrapWithLink = (content, row) => {
    if (!column.link) return content;
    const entityId = row[column.link.idField];
    if (!entityId) return content;

    return (
      <EntityLink
        type={column.link.entityType}
        id={entityId}
        variant="subtle"
      >
        {content}
      </EntityLink>
    );
  };

  // Helper: resolve the display value (supports computeValue for derived columns)
  const resolveValue = (value, row) =>
    column.computeValue ? column.computeValue(row) : value;

  // If column has a named renderer
  if (column.render && typeof column.render === 'string') {
    const renderer = getCellRenderer(column.render);
    if (renderer) {
      return (value, row) => {
        const rendered = renderer(resolveValue(value, row), row, column.renderConfig || {});
        return wrapWithLink(rendered, row);
      };
    }
  }

  // If column has a custom render function
  if (column.render && typeof column.render === 'function') {
    return (value, row) => {
      const rendered = column.render(resolveValue(value, row), row);
      return wrapWithLink(rendered, row);
    };
  }

  // If column has a link config only, render as EntityLink with label
  if (column.link) {
    return (value, row) => {
      const entityId = row[column.link.idField];
      if (!entityId) return <span>{value || '—'}</span>;

      return (
        <EntityLink
          type={column.link.entityType}
          id={entityId}
          label={value}
          variant="subtle"
        />
      );
    };
  }

  // If column has a format function
  if (column.format && typeof column.format === 'function') {
    return column.format;
  }

  // If column has a format string
  if (column.format && typeof column.format === 'string') {
    const [formatType, param] = column.format.split(':');
    switch (formatType) {
      case 'decimal':
        return (value) => {
          if (value === null || value === undefined) return '—';
          return <span className="font-medium">{Number(value).toFixed(parseInt(param) || 2)}</span>;
        };
      case 'percent':
        return CELL_RENDERERS.percent;
      case 'date':
        return CELL_RENDERERS.date;
      case 'datetime':
        return CELL_RENDERERS.datetime;
      case 'currency':
        return CELL_RENDERERS.currency;
      default:
        break;
    }
  }

  // Default: return value as-is (with computeValue support)
  return (value, row) => resolveValue(value, row) ?? '—';
}
