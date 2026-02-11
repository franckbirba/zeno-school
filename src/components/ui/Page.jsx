import React from 'react';

/**
 * Page - Main page wrapper with consistent spacing
 * All pages MUST be wrapped in this component
 *
 * @param {boolean} fillHeight - If true, page fills available height exactly
 *                               (for Dataset pages with pagination - no scroll needed)
 */
export function Page({ children, className = '', fillHeight = false }) {
  if (fillHeight) {
    // Fill available height exactly - used for paginated datasets
    // No scroll needed since pagination controls the content amount
    return (
      <div className={`flex flex-col h-full min-h-0 ${className}`}>
        {children}
      </div>
    );
  }

  // Regular pages - content flows naturally, main handles scrolling
  return (
    <div className={`space-y-6 ${className}`}>
      {children}
    </div>
  );
}

/**
 * PageSection - Section within a page with optional separator
 */
export function PageSection({ children, bordered = false, className = '' }) {
  return (
    <div className={`py-4 ${bordered ? 'border-t border-[var(--border-subtle)]' : ''} ${className}`}>
      {children}
    </div>
  );
}

/**
 * PageContent - Main content area with optional max-width
 */
export function PageContent({ children, centered = false, className = '' }) {
  return (
    <div className={`${centered ? 'max-w-4xl mx-auto' : ''} ${className}`}>
      {children}
    </div>
  );
}
