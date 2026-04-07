import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';

/**
 * FormTimer - Quiz timer component with countdown.
 * @param {number} duration - Total time in seconds
 * @param {function} onExpire - Callback when timer reaches 0
 * @param {boolean} paused - Pause the timer
 */
export default function FormTimer({ duration, onExpire, paused = false, className = '' }) {
  const [remaining, setRemaining] = useState(duration);
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;
  const intervalRef = useRef(null);

  useEffect(() => {
    setRemaining(duration);
  }, [duration]);

  useEffect(() => {
    if (paused || remaining <= 0) {
      clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          onExpireRef.current?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [paused, remaining > 0]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const isLow = remaining <= 60;
  const isCritical = remaining <= 30;
  const percentage = (remaining / duration) * 100;

  const formatTime = useCallback(() => {
    const m = String(minutes).padStart(2, '0');
    const s = String(seconds).padStart(2, '0');
    return `${m}:${s}`;
  }, [minutes, seconds]);

  return (
    <div
      className={`
        flex items-center gap-2 px-3 py-2 rounded
        ${isCritical
          ? 'bg-[rgba(239,68,68,0.1)] border border-[var(--accent-error)]'
          : isLow
            ? 'bg-[rgba(245,158,11,0.1)] border border-[var(--accent-warning)]'
            : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)]'
        }
        ${className}
      `}
    >
      {isCritical ? (
        <AlertTriangle size={16} strokeWidth={1.5} className="text-[var(--accent-error)] animate-pulse" />
      ) : (
        <Clock size={16} strokeWidth={1.5} className={isLow ? 'text-[var(--accent-warning)]' : 'text-[var(--accent-primary)]'} />
      )}
      <span
        className={`
          text-sm font-mono font-medium tabular-nums
          ${isCritical ? 'text-[var(--accent-error)]' : isLow ? 'text-[var(--accent-warning)]' : 'text-[var(--text-primary)]'}
        `}
      >
        {formatTime()}
      </span>
      {/* Mini progress bar */}
      <div className="flex-1 h-1 bg-[var(--bg-surface)] rounded-full overflow-hidden ml-1">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${
            isCritical ? 'bg-[var(--accent-error)]' : isLow ? 'bg-[var(--accent-warning)]' : 'bg-[var(--accent-primary)]'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
