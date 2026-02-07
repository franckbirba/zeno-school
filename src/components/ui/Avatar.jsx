import React from 'react';

const sizes = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-7 h-7 text-xs',
  md: 'w-9 h-9 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-xl',
};

const shapes = {
  circle: 'rounded-full',
  square: 'rounded',
};

export function Avatar({
  src,
  alt,
  initials,
  firstName,
  lastName,
  size = 'md',
  shape = 'circle',
  className = ''
}) {
  // Generate initials from firstName/lastName if not provided
  const displayInitials = initials ||
    (firstName && lastName ? `${firstName[0]}${lastName[0]}` :
     firstName ? firstName[0] : '?');

  if (src) {
    return (
      <img
        src={src}
        alt={alt || `${firstName} ${lastName}`}
        className={`${sizes[size]} ${shapes[shape]} object-cover ${className}`}
      />
    );
  }

  return (
    <div className={`${sizes[size]} ${shapes[shape]} bg-[var(--accent-primary)] flex items-center justify-center text-[var(--text-on-accent)] font-medium ${className}`}>
      {displayInitials.toUpperCase()}
    </div>
  );
}

export function AvatarGroup({ children, max = 4, size = 'sm' }) {
  const childrenArray = React.Children.toArray(children);
  const visible = childrenArray.slice(0, max);
  const remaining = childrenArray.length - max;

  return (
    <div className="flex -space-x-2">
      {visible.map((child, i) => (
        <div key={i} className="ring-2 ring-[var(--bg-base)] rounded-full">
          {React.cloneElement(child, { size })}
        </div>
      ))}
      {remaining > 0 && (
        <div className={`${sizes[size]} rounded-full bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--text-secondary)] font-medium ring-2 ring-[var(--bg-base)]`}>
          +{remaining}
        </div>
      )}
    </div>
  );
}
