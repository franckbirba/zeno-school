import React, { useState, useCallback, useMemo } from 'react';
import { HexColorPicker, HexColorInput } from 'react-colorful';
import { ChevronDown, Pipette } from 'lucide-react';
import { COLOR_PALETTE, getColorHex, getClosestTailwindColor } from '../../config/colors';

/**
 * ColorPicker - Full color picker using react-colorful
 *
 * Supports both hex values and Tailwind class names.
 * When a hex value is selected, it finds the closest Tailwind color.
 *
 * @param {string} value - Current color (Tailwind class like 'bg-blue-500' or hex like '#3b82f6')
 * @param {function} onChange - Callback when color is selected (receives Tailwind class)
 * @param {boolean} showHexInput - Show hex input field
 * @param {string} className - Additional CSS classes
 */
export function ColorPicker({ value, onChange, showHexInput = true, className = '' }) {
  const [isOpen, setIsOpen] = useState(false);

  // Convert value to hex for the picker
  const hexValue = useMemo(() => {
    if (!value) return '#3b82f6'; // Default blue
    if (value.startsWith('#')) return value;
    return getColorHex(value) || '#3b82f6';
  }, [value]);

  // Handle color change from picker
  const handleColorChange = useCallback((hex) => {
    // Find closest Tailwind color and return the class
    const tailwindClass = getClosestTailwindColor(hex);
    onChange(tailwindClass);
  }, [onChange]);

  // Get display label
  const getDisplayLabel = () => {
    if (!value) return 'Selectionnez une couleur';
    if (value.startsWith('bg-')) {
      const match = value.match(/^bg-(\w+)-(\d+)$/);
      if (match) {
        return `${match[1].charAt(0).toUpperCase() + match[1].slice(1)} ${match[2]}`;
      }
    }
    return hexValue;
  };

  return (
    <div className={`relative ${className}`}>
      {/* Trigger button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded border border-[var(--border-default)] bg-[var(--bg-base)] hover:border-[var(--border-strong)] transition-colors"
      >
        <span
          className="w-6 h-6 rounded-md border border-black/10"
          style={{ backgroundColor: hexValue }}
        />
        <span className="flex-1 text-left text-sm text-[var(--text-primary)]">
          {getDisplayLabel()}
        </span>
        <ChevronDown
          size={16}
          className={`text-[var(--text-muted)] transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Dropdown panel */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Color picker panel */}
          <div className="absolute z-50 mt-1 left-0 bg-[var(--bg-base)] border border-[var(--border-default)] rounded-lg shadow-lg p-4">
            <div className="space-y-3">
              {/* react-colorful picker */}
              <HexColorPicker
                color={hexValue}
                onChange={handleColorChange}
                style={{ width: '220px', height: '160px' }}
              />

              {/* Hex input */}
              {showHexInput && (
                <div className="flex items-center gap-2">
                  <Pipette size={14} className="text-[var(--text-muted)]" />
                  <HexColorInput
                    color={hexValue}
                    onChange={handleColorChange}
                    prefixed
                    className="flex-1 px-2 py-1.5 text-sm font-mono bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded"
                  />
                </div>
              )}

              {/* Quick palette with common colors */}
              <div className="pt-2 border-t border-[var(--border-subtle)]">
                <div className="text-xs text-[var(--text-muted)] mb-2">Couleurs rapides</div>
                <div className="flex flex-wrap gap-1">
                  {QUICK_COLORS.map((colorClass) => {
                    const hex = COLOR_PALETTE[colorClass];
                    const isSelected = value === colorClass;

                    return (
                      <button
                        key={colorClass}
                        type="button"
                        onClick={() => {
                          onChange(colorClass);
                          setIsOpen(false);
                        }}
                        className={`
                          w-6 h-6 rounded transition-all
                          hover:scale-110 hover:z-10
                          ${isSelected ? 'ring-2 ring-[var(--text-primary)] ring-offset-1' : 'border border-black/10'}
                        `}
                        style={{ backgroundColor: hex }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Quick color palette - subset of most useful colors
 */
const QUICK_COLORS = [
  'bg-red-500',
  'bg-orange-500',
  'bg-amber-500',
  'bg-yellow-500',
  'bg-lime-500',
  'bg-green-500',
  'bg-emerald-500',
  'bg-teal-500',
  'bg-cyan-500',
  'bg-sky-500',
  'bg-blue-500',
  'bg-indigo-500',
  'bg-violet-500',
  'bg-purple-500',
  'bg-fuchsia-500',
  'bg-pink-500',
  'bg-rose-500',
  'bg-slate-500',
  'bg-gray-500',
  'bg-zinc-500',
];

/**
 * ColorPickerInline - An inline color picker (no dropdown)
 * Good for forms where the picker should always be visible
 */
export function ColorPickerInline({ value, onChange, className = '' }) {
  const hexValue = useMemo(() => {
    if (!value) return '#3b82f6';
    if (value.startsWith('#')) return value;
    return getColorHex(value) || '#3b82f6';
  }, [value]);

  const handleColorChange = useCallback((hex) => {
    const tailwindClass = getClosestTailwindColor(hex);
    onChange(tailwindClass);
  }, [onChange]);

  return (
    <div className={`space-y-3 ${className}`}>
      <HexColorPicker
        color={hexValue}
        onChange={handleColorChange}
        style={{ width: '100%', height: '180px' }}
      />
      <div className="flex items-center gap-2">
        <Pipette size={14} className="text-[var(--text-muted)]" />
        <HexColorInput
          color={hexValue}
          onChange={handleColorChange}
          prefixed
          className="flex-1 px-2 py-1.5 text-sm font-mono bg-[var(--bg-secondary)] border border-[var(--border-default)] rounded"
        />
        <span
          className="w-8 h-8 rounded-md border border-black/10"
          style={{ backgroundColor: hexValue }}
        />
      </div>
    </div>
  );
}

/**
 * ColorSwatch - A simple color display (read-only)
 */
export function ColorSwatch({ color, size = 'md', className = '' }) {
  const hex = color?.startsWith('#') ? color : getColorHex(color);

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-10 h-10',
  };

  return (
    <span
      className={`inline-block rounded-md border border-black/10 ${sizeClasses[size]} ${className}`}
      style={{ backgroundColor: hex || 'var(--text-muted)' }}
    />
  );
}

export default ColorPicker;
