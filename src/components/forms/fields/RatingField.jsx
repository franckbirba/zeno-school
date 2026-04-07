import React from 'react';
import { Star } from 'lucide-react';

export default function RatingField({ field, value, onChange, error, disabled }) {
  const maxStars = field.max || 5;
  const current = value || 0;

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: maxStars }, (_, i) => {
        const starValue = i + 1;
        const filled = starValue <= current;
        return (
          <button
            key={starValue}
            type="button"
            disabled={disabled}
            onClick={() => onChange(starValue === current ? 0 : starValue)}
            className={`
              p-0.5 rounded transition-colors
              ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:scale-110'}
            `}
          >
            <Star
              size={24}
              strokeWidth={1.5}
              className={filled
                ? 'fill-[var(--accent-warning)] text-[var(--accent-warning)]'
                : 'text-[var(--border-default)]'
              }
            />
          </button>
        );
      })}
      {current > 0 && (
        <span className="ml-2 text-sm font-mono text-[var(--text-secondary)]">
          {current}/{maxStars}
        </span>
      )}
    </div>
  );
}
