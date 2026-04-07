/**
 * Centralized Color Palette for Cursus and Promotions
 *
 * This file provides a rich palette of ~100 colors for visual distinction.
 * Colors are stored as Tailwind class names (bg-*-*) and mapped to hex values.
 *
 * Usage:
 * - Cursus stores color as a Tailwind class (e.g., 'bg-violet-500')
 * - Promotions inherit their color from their cursus
 * - Use getColorHex() to convert class to hex for inline styles
 * - Use getRandomColor() when creating a new cursus without a specified color
 */

// Complete color palette with Tailwind classes and hex values
// Organized by hue for visual grouping
export const COLOR_PALETTE = {
  // Reds
  'bg-red-300': '#fca5a5',
  'bg-red-400': '#f87171',
  'bg-red-500': '#ef4444',
  'bg-red-600': '#dc2626',
  'bg-red-700': '#b91c1c',

  // Roses
  'bg-rose-300': '#fda4af',
  'bg-rose-400': '#fb7185',
  'bg-rose-500': '#f43f5e',
  'bg-rose-600': '#e11d48',
  'bg-rose-700': '#be123c',

  // Pinks
  'bg-pink-300': '#f9a8d4',
  'bg-pink-400': '#f472b6',
  'bg-pink-500': '#ec4899',
  'bg-pink-600': '#db2777',
  'bg-pink-700': '#be185d',

  // Fuchsias
  'bg-fuchsia-300': '#f0abfc',
  'bg-fuchsia-400': '#e879f9',
  'bg-fuchsia-500': '#d946ef',
  'bg-fuchsia-600': '#c026d3',
  'bg-fuchsia-700': '#a21caf',

  // Purples
  'bg-purple-300': '#d8b4fe',
  'bg-purple-400': '#c084fc',
  'bg-purple-500': '#a855f7',
  'bg-purple-600': '#9333ea',
  'bg-purple-700': '#7e22ce',

  // Violets
  'bg-violet-300': '#c4b5fd',
  'bg-violet-400': '#a78bfa',
  'bg-violet-500': '#8b5cf6',
  'bg-violet-600': '#7c3aed',
  'bg-violet-700': '#6d28d9',

  // Indigos
  'bg-indigo-300': '#a5b4fc',
  'bg-indigo-400': '#818cf8',
  'bg-indigo-500': '#6366f1',
  'bg-indigo-600': '#4f46e5',
  'bg-indigo-700': '#4338ca',

  // Blues
  'bg-blue-300': '#93c5fd',
  'bg-blue-400': '#60a5fa',
  'bg-blue-500': '#3b82f6',
  'bg-blue-600': '#2563eb',
  'bg-blue-700': '#1d4ed8',

  // Skies
  'bg-sky-300': '#7dd3fc',
  'bg-sky-400': '#38bdf8',
  'bg-sky-500': '#0ea5e9',
  'bg-sky-600': '#0284c7',
  'bg-sky-700': '#0369a1',

  // Cyans
  'bg-cyan-300': '#67e8f9',
  'bg-cyan-400': '#22d3ee',
  'bg-cyan-500': '#06b6d4',
  'bg-cyan-600': '#0891b2',
  'bg-cyan-700': '#0e7490',

  // Teals
  'bg-teal-300': '#5eead4',
  'bg-teal-400': '#2dd4bf',
  'bg-teal-500': '#14b8a6',
  'bg-teal-600': '#0d9488',
  'bg-teal-700': '#0f766e',

  // Emeralds
  'bg-emerald-300': '#6ee7b7',
  'bg-emerald-400': '#34d399',
  'bg-emerald-500': '#10b981',
  'bg-emerald-600': '#059669',
  'bg-emerald-700': '#047857',

  // Greens
  'bg-green-300': '#86efac',
  'bg-green-400': '#4ade80',
  'bg-green-500': '#22c55e',
  'bg-green-600': '#16a34a',
  'bg-green-700': '#15803d',

  // Limes
  'bg-lime-300': '#bef264',
  'bg-lime-400': '#a3e635',
  'bg-lime-500': '#84cc16',
  'bg-lime-600': '#65a30d',
  'bg-lime-700': '#4d7c0f',

  // Yellows
  'bg-yellow-300': '#fde047',
  'bg-yellow-400': '#facc15',
  'bg-yellow-500': '#eab308',
  'bg-yellow-600': '#ca8a04',
  'bg-yellow-700': '#a16207',

  // Ambers
  'bg-amber-300': '#fcd34d',
  'bg-amber-400': '#fbbf24',
  'bg-amber-500': '#f59e0b',
  'bg-amber-600': '#d97706',
  'bg-amber-700': '#b45309',

  // Oranges
  'bg-orange-300': '#fdba74',
  'bg-orange-400': '#fb923c',
  'bg-orange-500': '#f97316',
  'bg-orange-600': '#ea580c',
  'bg-orange-700': '#c2410c',

  // Stones (neutral warm)
  'bg-stone-400': '#a8a29e',
  'bg-stone-500': '#78716c',
  'bg-stone-600': '#57534e',

  // Zincs (neutral cool)
  'bg-zinc-400': '#a1a1aa',
  'bg-zinc-500': '#71717a',
  'bg-zinc-600': '#52525b',

  // Slates (neutral blue)
  'bg-slate-400': '#94a3b8',
  'bg-slate-500': '#64748b',
  'bg-slate-600': '#475569',
};

// Array of all color classes for iteration
export const COLOR_CLASSES = Object.keys(COLOR_PALETTE);

// Subset of vibrant/distinct colors for auto-assignment (excludes very light/dark variants)
export const DISTINCT_COLORS = [
  'bg-red-500',
  'bg-rose-500',
  'bg-pink-500',
  'bg-fuchsia-500',
  'bg-purple-500',
  'bg-violet-500',
  'bg-indigo-500',
  'bg-blue-500',
  'bg-sky-500',
  'bg-cyan-500',
  'bg-teal-500',
  'bg-emerald-500',
  'bg-green-500',
  'bg-lime-500',
  'bg-yellow-500',
  'bg-amber-500',
  'bg-orange-500',
  // Additional distinct shades
  'bg-red-600',
  'bg-rose-600',
  'bg-pink-600',
  'bg-fuchsia-600',
  'bg-purple-600',
  'bg-violet-600',
  'bg-indigo-600',
  'bg-blue-600',
  'bg-sky-600',
  'bg-cyan-600',
  'bg-teal-600',
  'bg-emerald-600',
  'bg-green-600',
  'bg-lime-600',
  'bg-amber-600',
  'bg-orange-600',
  // Lighter variants
  'bg-red-400',
  'bg-rose-400',
  'bg-pink-400',
  'bg-fuchsia-400',
  'bg-purple-400',
  'bg-violet-400',
  'bg-indigo-400',
  'bg-blue-400',
  'bg-sky-400',
  'bg-cyan-400',
  'bg-teal-400',
  'bg-emerald-400',
  'bg-green-400',
  'bg-lime-400',
  'bg-amber-400',
  'bg-orange-400',
];

/**
 * Get the hex color value for a Tailwind color class
 * @param {string} colorClass - Tailwind class (e.g., 'bg-violet-500')
 * @returns {string} Hex color or default
 */
export function getColorHex(colorClass) {
  return COLOR_PALETTE[colorClass] || 'var(--text-primary)';
}

/**
 * Get a random distinct color from the palette
 * @param {string[]} excludeColors - Colors to exclude (for avoiding duplicates)
 * @returns {string} Tailwind color class
 */
export function getRandomColor(excludeColors = []) {
  const available = DISTINCT_COLORS.filter(c => !excludeColors.includes(c));
  if (available.length === 0) {
    // If all colors are used, allow duplicates
    return DISTINCT_COLORS[Math.floor(Math.random() * DISTINCT_COLORS.length)];
  }
  return available[Math.floor(Math.random() * available.length)];
}

/**
 * Get the next color in sequence based on index
 * Useful for consistent color assignment when creating multiple items
 * @param {number} index - Index to use for color selection
 * @returns {string} Tailwind color class
 */
export function getColorByIndex(index) {
  return DISTINCT_COLORS[index % DISTINCT_COLORS.length];
}

/**
 * Generate a deterministic color from a string (e.g., cursus name)
 * Useful when you want the same name to always get the same color
 * @param {string} str - String to hash
 * @returns {string} Tailwind color class
 */
export function getColorFromString(str) {
  if (!str) return DISTINCT_COLORS[0];

  // Simple hash function
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }

  return DISTINCT_COLORS[Math.abs(hash) % DISTINCT_COLORS.length];
}

/**
 * Check if a color class is valid (exists in our palette)
 * @param {string} colorClass - Tailwind class to validate
 * @returns {boolean} True if valid
 */
export function isValidColor(colorClass) {
  return colorClass in COLOR_PALETTE;
}

/**
 * Convert hex to RGB
 * @param {string} hex - Hex color (e.g., '#3b82f6')
 * @returns {object} { r, g, b }
 */
function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 };
}

/**
 * Calculate color distance (simple Euclidean in RGB space)
 * @param {string} hex1 - First hex color
 * @param {string} hex2 - Second hex color
 * @returns {number} Distance value
 */
function colorDistance(hex1, hex2) {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  return Math.sqrt(
    Math.pow(rgb1.r - rgb2.r, 2) +
    Math.pow(rgb1.g - rgb2.g, 2) +
    Math.pow(rgb1.b - rgb2.b, 2)
  );
}

/**
 * Find the closest Tailwind color class to a given hex value
 * @param {string} hex - Hex color value
 * @returns {string} Closest Tailwind color class
 */
export function getClosestTailwindColor(hex) {
  if (!hex || !hex.startsWith('#')) return 'bg-blue-500';

  let closestClass = 'bg-blue-500';
  let minDistance = Infinity;

  for (const [colorClass, colorHex] of Object.entries(COLOR_PALETTE)) {
    const distance = colorDistance(hex, colorHex);
    if (distance < minDistance) {
      minDistance = distance;
      closestClass = colorClass;
    }
  }

  return closestClass;
}

/**
 * Get color options for a select dropdown
 * @returns {Array} Array of { value, label, hex } objects
 */
export function getColorOptions() {
  return DISTINCT_COLORS.map(colorClass => {
    // Extract color name and shade from class (e.g., 'bg-violet-500' -> 'Violet 500')
    const match = colorClass.match(/^bg-(\w+)-(\d+)$/);
    const label = match
      ? `${match[1].charAt(0).toUpperCase() + match[1].slice(1)} ${match[2]}`
      : colorClass;

    return {
      value: colorClass,
      label,
      hex: COLOR_PALETTE[colorClass],
    };
  });
}

export default COLOR_PALETTE;
