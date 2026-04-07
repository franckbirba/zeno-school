import React from 'react';
import { Button } from './Button';

/**
 * EmptyState - Ethereal Campus: soft, inviting empty states
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  actionLabel,
  actionIcon: ActionIcon,
  secondaryAction,
  secondaryLabel,
  secondaryIcon: SecondaryIcon,
  className = ''
}) {
  return (
    <div className={`py-20 text-center ${className}`}>
      {Icon && (
        <div className="mx-auto w-20 h-20 rounded-2xl bg-[var(--accent-container)] flex items-center justify-center mb-6">
          <Icon className="text-[var(--accent-primary)]" size={32} strokeWidth={1.5} />
        </div>
      )}
      <h3 className="text-2xl font-bold font-display tracking-tight text-[var(--text-primary)] mb-2">{title}</h3>
      {description && (
        <p className="text-base text-[var(--text-secondary)] mb-8 max-w-md mx-auto">{description}</p>
      )}
      {action && actionLabel && (
        <div className="flex items-center justify-center gap-3">
          <Button
            onClick={action}
            variant="primary-solid"
            size="lg"
            icon={ActionIcon}
          >
            {actionLabel}
          </Button>
          {secondaryAction && secondaryLabel && (
            <Button
              onClick={secondaryAction}
              variant="secondary"
              size="lg"
              icon={SecondaryIcon}
            >
              {secondaryLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * NoResults - Simplified empty state for search results
 */
export function NoResults({ query, onClear, className = '' }) {
  return (
    <div className={`py-12 text-center ${className}`}>
      <p className="text-base text-[var(--text-secondary)] mb-4">
        {query ? `Aucun resultat pour "${query}"` : 'Aucun resultat'}
      </p>
      {onClear && (
        <Button
          onClick={onClear}
          variant="ghost"
        >
          Effacer la recherche
        </Button>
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
          className="h-4 bg-[var(--bg-surface-high)] rounded-full animate-pulse"
          style={{ width: `${Math.max(40, 100 - i * 15)}%` }}
        />
      ))}
    </div>
  );
}
