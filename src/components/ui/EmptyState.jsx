import React from 'react';
import { Button } from './Button';

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  actionLabel,
  actionIcon,
  className = ''
}) {
  return (
    <div className={`bg-gray-50 rounded-2xl p-12 text-center ${className}`}>
      {Icon && (
        <Icon className="mx-auto text-gray-300 mb-4" size={48} strokeWidth={1.75} />
      )}
      <h3 className="heading-3 text-gray-900 mb-2">{title}</h3>
      {description && (
        <p className="text-gray-500 mb-4">{description}</p>
      )}
      {action && (
        <Button onClick={action} icon={actionIcon}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
