import React from 'react';

/**
 * Page - Main page wrapper with consistent spacing
 * All pages MUST be wrapped in this component
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Page content
 * @param {string} props.className - Additional CSS classes
 */
export function Page({ children, className = '' }) {
  return (
    <div className={`space-y-6 ${className}`}>
      {children}
    </div>
  );
}

/**
 * PageSection - Section within a page with optional separator
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Section content
 * @param {boolean} props.bordered - Add top border
 * @param {string} props.className - Additional CSS classes
 */
export function PageSection({ children, bordered = false, className = '' }) {
  return (
    <div className={`py-4 ${bordered ? 'border-t border-gray-100' : ''} ${className}`}>
      {children}
    </div>
  );
}

/**
 * PageContent - Main content area with optional max-width
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Content
 * @param {boolean} props.centered - Center content with max-width
 * @param {string} props.className - Additional CSS classes
 */
export function PageContent({ children, centered = false, className = '' }) {
  return (
    <div className={`${centered ? 'max-w-4xl mx-auto' : ''} ${className}`}>
      {children}
    </div>
  );
}
