import React from 'react';

/**
 * EmptyState - Display when no data is available
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  actionLabel,
  actionIcon: ActionIcon,
  className = ''
}) {
  return (
    <div className={`py-12 text-center ${className}`}>
      {Icon && (
        <Icon className="mx-auto text-[var(--text-muted)] mb-4" size={40} strokeWidth={1.5} />
      )}
      <h3 className="text-sm font-medium text-[var(--text-primary)] mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-[var(--text-muted)] mb-4">{description}</p>
      )}
      {action && actionLabel && (
        <button
          onClick={action}
          className="text-sm text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1.5"
        >
          {ActionIcon && <ActionIcon size={14} strokeWidth={1.5} />}
          {actionLabel}
        </button>
      )}
    </div>
  );
}

/**
 * NoResults - Simplified empty state for search results
 */
export function NoResults({ query, onClear, className = '' }) {
  return (
    <div className={`py-8 text-center ${className}`}>
      <p className="text-sm text-[var(--text-muted)] mb-2">
        {query ? `Aucun resultat pour "${query}"` : 'Aucun resultat'}
      </p>
      {onClear && (
        <button
          onClick={onClear}
          className="text-sm text-[var(--accent-primary)] hover:underline"
        >
          Effacer la recherche
        </button>
      )}
    </div>
  );
}

/**
 * LoadingPlaceholder - Skeleton loading state
 */
export function LoadingPlaceholder({ lines = 3, className = '' }) {
  return (
    <div className={`py-8 space-y-3 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-4 bg-[var(--bg-elevated)] rounded animate-pulse"
          style={{ width: `${Math.max(40, 100 - i * 15)}%` }}
        />
      ))}
    </div>
  );
}
