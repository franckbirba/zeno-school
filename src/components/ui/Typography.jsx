import React from 'react';

/**
 * Text - Universal text component with semantic variants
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
    h1: 'text-2xl font-semibold text-[var(--text-primary)]',
    h2: 'text-xl font-semibold text-[var(--text-primary)]',
    h3: 'text-lg font-medium text-[var(--text-primary)]',
    h4: 'text-lg font-semibold text-[var(--text-primary)]',
    body: 'text-base text-[var(--text-primary)]',
    small: 'text-sm text-[var(--text-secondary)]',
    label: 'text-sm font-medium text-[var(--text-tertiary)] uppercase tracking-wide',
    caption: 'text-sm text-[var(--text-muted)]',
    value: 'text-base font-medium text-[var(--text-primary)]',
    stat: 'text-2xl font-semibold text-[var(--text-primary)] tabular-nums',
    code: 'text-sm font-mono text-[var(--text-primary)] bg-[var(--bg-elevated)] px-1 py-0.5 rounded',
  };

  const colorStyles = {
    primary: 'text-[var(--accent-primary)]',
    success: 'text-[var(--accent-primary)]',
    warning: 'text-[var(--accent-warning)]',
    error: 'text-[var(--accent-error)]',
    muted: 'text-[var(--text-muted)]',
    secondary: 'text-[var(--text-tertiary)]',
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
  if (color && colorStyles[color]) {
    finalStyles = finalStyles.replace(/text-\[var\(--text-[^\]]+\)\]/, colorStyles[color]);
  }

  // Apply muted modifier
  if (muted) {
    finalStyles = finalStyles.replace(/text-\[var\(--text-[^\]]+\)\]/, 'text-[var(--text-muted)]');
  }

  return (
    <Component className={`${finalStyles} ${className}`} {...props}>
      {children}
    </Component>
  );
}

/**
 * Heading - Semantic heading component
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
      {required && <span className="text-[var(--accent-error)] ml-0.5">*</span>}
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
      className={`text-sm text-[var(--accent-primary)] hover:underline transition-colors ${className}`}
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
    <span className={`font-semibold text-[var(--text-primary)] ${className}`} {...props}>
      {children}
    </span>
  );
}
