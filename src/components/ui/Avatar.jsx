import React from 'react';

const sizes = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-7 h-7 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-14 h-14 text-lg',
  '2xl': 'w-16 h-16 text-xl',
};

const shapes = {
  circle: 'rounded-full',
  square: 'rounded',
};

// 30 distinct avatar colors with good contrast for white text
const avatarColors = [
  '#E53935', // Red
  '#D81B60', // Pink
  '#8E24AA', // Purple
  '#5E35B1', // Deep Purple
  '#3949AB', // Indigo
  '#1E88E5', // Blue
  '#039BE5', // Light Blue
  '#00ACC1', // Cyan
  '#00897B', // Teal
  '#43A047', // Green
  '#7CB342', // Light Green
  '#C0CA33', // Lime
  '#FDD835', // Yellow
  '#FFB300', // Amber
  '#FB8C00', // Orange
  '#F4511E', // Deep Orange
  '#6D4C41', // Brown
  '#757575', // Grey
  '#546E7A', // Blue Grey
  '#AB47BC', // Light Purple
  '#7E57C2', // Medium Purple
  '#5C6BC0', // Light Indigo
  '#42A5F5', // Sky Blue
  '#26A69A', // Medium Teal
  '#66BB6A', // Medium Green
  '#9CCC65', // Grass Green
  '#FFCA28', // Gold
  '#FFA726', // Light Orange
  '#EC407A', // Rose
  '#26C6DA', // Aqua
];

// Simple hash function to get consistent color for a name
function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

// Get consistent color based on name
function getAvatarColor(firstName, lastName, initials) {
  const name = firstName && lastName
    ? `${firstName}${lastName}`
    : firstName || initials || '?';
  const index = hashCode(name) % avatarColors.length;
  return avatarColors[index];
}

// Generate a DiceBear avatar URL from a name seed
function generateAvatarUrl(firstName, lastName) {
  const seed = encodeURIComponent(`${firstName || ''}${lastName || ''}`);
  return `https://api.dicebear.com/9.x/lorelei/svg?seed=${seed}&size=128`;
}

export function Avatar({
  src,
  alt,
  initials,
  firstName,
  lastName,
  size = 'md',
  shape = 'circle',
  generated = false,
  className = ''
}) {
  // Generate initials from firstName/lastName if not provided
  const displayInitials = initials ||
    (firstName && lastName ? `${firstName[0]}${lastName[0]}` :
     firstName ? firstName[0] : '?');

  // Get consistent color based on name
  const bgColor = getAvatarColor(firstName, lastName, initials);

  // Use provided src, or generate a DiceBear avatar when `generated` prop is true
  const imgSrc = src || (generated && firstName ? generateAvatarUrl(firstName, lastName) : null);

  if (imgSrc) {
    return (
      <img
        src={imgSrc}
        alt={alt || `${firstName} ${lastName}`}
        className={`${sizes[size]} ${shapes[shape]} object-cover flex-shrink-0 bg-[var(--bg-base)] ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizes[size]} ${shapes[shape]} flex items-center justify-center font-semibold text-white flex-shrink-0 ${className}`}
      style={{ backgroundColor: bgColor }}
    >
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
