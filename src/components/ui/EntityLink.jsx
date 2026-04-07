import React from 'react';
import { Link } from 'react-router-dom';
import * as Icons from 'lucide-react';
import {
  ENTITY_TYPES,
  getEntityPath,
  getEntityLabel,
  getEntityIcon,
} from '../../config/entities';

/**
 * EntityLink - Generic component for deep-linking to any entity's detail page
 *
 * Renders any entity reference as a clickable link, enabling navigation
 * from anywhere in the app to the entity's detail page.
 *
 * @example
 * // Using entity object (auto-extracts label)
 * <EntityLink type="student" entity={student} />
 *
 * // Using id and label separately
 * <EntityLink type="promotion" id={student.promotionId} label={student.promoName} />
 *
 * // With icon
 * <EntityLink type="module" entity={module} showIcon />
 *
 * // Badge style
 * <EntityLink type="student" entity={student} variant="badge" />
 *
 * // Subtle (muted color, highlights on hover)
 * <EntityLink type="promotion" id="123" label="PGE 2024" variant="subtle" />
 */
export function EntityLink({
  type,
  id,
  label,
  entity,
  children,
  showIcon = false,
  variant = 'default', // 'default' | 'badge' | 'subtle' | 'plain'
  size = 'sm', // 'sm' | 'md'
  className = '',
  style,
  onClick,
  stopPropagation = true,
}) {
  const config = ENTITY_TYPES[type];

  // Resolve entity ID (support both id and _id)
  const entityId = id || entity?.id || entity?._id;

  // Resolve display label
  const displayLabel = label || (entity ? getEntityLabel(type, entity) : '');

  // Content to render (children take precedence over label)
  const content = children || displayLabel;

  // Get navigation path
  const path = getEntityPath(type, entityId);

  // Handle unknown entity types gracefully
  if (!config) {
    return <span className={className}>{content || '—'}</span>;
  }

  // If no ID, render as plain text
  if (!entityId) {
    return <span className={className}>{content || '—'}</span>;
  }

  // Get icon component if needed
  const iconName = showIcon ? getEntityIcon(type) : null;
  const IconComponent = iconName && Icons[iconName] ? Icons[iconName] : null;

  // Style variants
  const baseStyles = 'transition-colors cursor-pointer';
  const variantStyles = {
    default: 'text-[var(--accent-primary)] hover:underline',
    badge: 'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--accent-primary)] border border-[var(--border-subtle)]',
    subtle: 'text-[var(--text-muted)] hover:text-[var(--accent-primary)]',
    plain: 'text-[var(--text-primary)] hover:text-[var(--accent-primary)]',
  };

  const sizeStyles = {
    sm: 'text-xs',
    md: 'text-sm',
  };

  const handleClick = (e) => {
    // Stop propagation to prevent parent handlers (like row click) from firing
    e.stopPropagation();

    if (onClick) {
      onClick(e, { type, id: entityId, entity, path });
    }
    // Let the Link component handle navigation naturally
  };

  // Use React Router's Link for proper SPA navigation
  return (
    <Link
      to={path}
      onClick={handleClick}
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      style={style}
    >
      {IconComponent && (
        <IconComponent
          size={size === 'sm' ? 12 : 14}
          strokeWidth={1.5}
          className="flex-shrink-0"
        />
      )}
      {children || <span className={variant === 'badge' ? 'truncate' : ''}>{displayLabel}</span>}
    </Link>
  );
}

/**
 * EntityBadge - Badge-styled variant of EntityLink
 * Convenience wrapper for common use case
 */
export function EntityBadge({
  type,
  id,
  label,
  entity,
  showIcon = true,
  className = '',
  ...props
}) {
  return (
    <EntityLink
      type={type}
      id={id}
      label={label}
      entity={entity}
      variant="badge"
      showIcon={showIcon}
      className={className}
      {...props}
    />
  );
}

/**
 * EntityText - Plain text styled link that looks like regular text until hovered
 * Useful for inline references in paragraphs
 */
export function EntityText({
  type,
  id,
  label,
  entity,
  className = '',
  ...props
}) {
  return (
    <EntityLink
      type={type}
      id={id}
      label={label}
      entity={entity}
      variant="plain"
      className={className}
      {...props}
    />
  );
}
