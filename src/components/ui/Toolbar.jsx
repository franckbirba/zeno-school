import React from 'react';

export function Toolbar({ children, className = '' }) {
  return (
    <div className={`flex flex-col md:flex-row gap-4 items-center justify-between ${className}`}>
      {children}
    </div>
  );
}

export function ToolbarLeft({ children, className = '' }) {
  return (
    <div className={`flex items-center gap-3 w-full md:w-auto ${className}`}>
      {children}
    </div>
  );
}

export function ToolbarRight({ children, className = '' }) {
  return (
    <div className={`flex items-center gap-3 w-full md:w-auto ${className}`}>
      {children}
    </div>
  );
}
