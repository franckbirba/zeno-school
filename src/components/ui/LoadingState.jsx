import React from 'react';
import { Loader2 } from 'lucide-react';

export function LoadingState({ message = 'Chargement...', className = '' }) {
  return (
    <div className={`flex items-center justify-center h-96 ${className}`}>
      <div className="text-center">
        <Loader2 className="animate-spin h-12 w-12 text-primary-500 mx-auto mb-4" />
        <p className="text-gray-500">{message}</p>
      </div>
    </div>
  );
}

export function LoadingSpinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  };

  return (
    <Loader2 className={`animate-spin text-primary-500 ${sizes[size]} ${className}`} />
  );
}

export function Skeleton({ className = '', ...props }) {
  return (
    <div
      className={`animate-pulse bg-gray-200 rounded-xl ${className}`}
      {...props}
    />
  );
}
