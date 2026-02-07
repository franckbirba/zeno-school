import React from 'react';

export function Card({ children, className = '', hover = false, bordered = false, onClick }) {
  return (
    <div
      className={`${bordered ? 'border border-gray-100 rounded-lg p-4' : ''} ${hover ? 'hover:bg-gray-50 transition-colors cursor-pointer' : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return (
    <div className={`mb-3 ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '' }) {
  return (
    <h3 className={`text-base font-medium text-gray-900 ${className}`}>
      {children}
    </h3>
  );
}

export function CardDescription({ children, className = '' }) {
  return (
    <p className={`text-sm text-gray-500 mt-0.5 ${className}`}>
      {children}
    </p>
  );
}

export function CardContent({ children, className = '' }) {
  return (
    <div className={className}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className = '' }) {
  return (
    <div className={`mt-3 pt-3 border-t border-gray-100 flex items-center gap-2 ${className}`}>
      {children}
    </div>
  );
}
