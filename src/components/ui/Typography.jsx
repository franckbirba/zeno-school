import React from 'react';

/**
 * Text - Universal text component with semantic variants
 *
 * Variants follow a strict hierarchy:
 * - h1: Page titles (2xl semibold)
 * - h2: Section headers (xl semibold)
 * - h3: Subsection headers (lg medium)
 * - h4: Card/group headers (base medium)
 * - body: Standard body text (sm normal)
 * - small: Secondary text (xs normal)
 * - label: Form/data labels (xs medium uppercase)
 * - caption: Timestamps, meta (xs normal muted)
 * - value: Data values (sm medium)
 * - stat: Large stat numbers (2xl semibold tabular)
 */
export function Text({
  variant = 'body',
  muted = false,
  color,
  as,
  children,
  className = '',
  ...props
}) {
  const variantStyles = {
    h1: 'text-2xl font-semibold text-gray-900',
    h2: 'text-xl font-semibold text-gray-900',
    h3: 'text-lg font-medium text-gray-900',
    h4: 'text-base font-medium text-gray-900',
    body: 'text-sm text-gray-900',
    small: 'text-xs text-gray-600',
    label: 'text-xs font-medium text-gray-500 uppercase tracking-wide',
    caption: 'text-xs text-gray-400',
    value: 'text-sm font-medium text-gray-900',
    stat: 'text-2xl font-semibold text-gray-900 tabular-nums',
    code: 'text-sm font-mono text-gray-800 bg-gray-100 px-1 py-0.5 rounded',
  };

  const colorStyles = {
    primary: 'text-primary-600',
    success: 'text-emerald-600',
    warning: 'text-amber-600',
    error: 'text-red-600',
    muted: 'text-gray-400',
    secondary: 'text-gray-500',
  };

  // Determine the element to render
  const elementMap = {
    h1: 'h1',
    h2: 'h2',
    h3: 'h3',
    h4: 'h4',
    body: 'p',
    small: 'span',
    label: 'span',
    caption: 'span',
    value: 'span',
    stat: 'span',
    code: 'code',
  };

  const Component = as || elementMap[variant] || 'span';

  let finalStyles = variantStyles[variant] || variantStyles.body;

  // Apply color override
  if (color) {
    finalStyles = finalStyles.replace(/text-gray-\d+/, colorStyles[color] || color);
  }

  // Apply muted modifier
  if (muted) {
    finalStyles = finalStyles.replace(/text-gray-\d+/, 'text-gray-400');
  }

  return (
    <Component className={`${finalStyles} ${className}`} {...props}>
      {children}
    </Component>
  );
}

/**
 * Heading - Semantic heading component
 * Shorthand for Text with heading variants
 */
export function Heading({ level = 2, children, className = '', ...props }) {
  const variant = `h${level}`;
  return (
    <Text variant={variant} className={className} {...props}>
      {children}
    </Text>
  );
}

/**
 * Label - Form/field label
 */
export function Label({ children, required = false, className = '', ...props }) {
  return (
    <Text variant="label" as="label" className={className} {...props}>
      {children}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </Text>
  );
}

/**
 * Caption - Small muted text for timestamps, meta info
 */
export function Caption({ children, className = '', ...props }) {
  return (
    <Text variant="caption" className={className} {...props}>
      {children}
    </Text>
  );
}

/**
 * Small - Secondary smaller text
 */
export function Small({ children, muted = false, className = '', ...props }) {
  return (
    <Text variant="small" muted={muted} className={className} {...props}>
      {children}
    </Text>
  );
}

/**
 * TextLink - Styled link text
 */
export function TextLink({ href, children, external = false, className = '', ...props }) {
  return (
    <a
      href={href}
      className={`text-sm text-primary-600 hover:text-primary-700 hover:underline transition-colors ${className}`}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...props}
    >
      {children}
    </a>
  );
}

/**
 * Code - Inline code text
 */
export function Code({ children, className = '', ...props }) {
  return (
    <Text variant="code" as="code" className={className} {...props}>
      {children}
    </Text>
  );
}

/**
 * Strong - Bold/emphasized text
 */
export function Strong({ children, className = '', ...props }) {
  return (
    <span className={`font-semibold text-gray-900 ${className}`} {...props}>
      {children}
    </span>
  );
}
