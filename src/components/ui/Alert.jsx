import React from 'react';

/**
 * Alert - Terminal-style alert notification (matches Pencil alert_notification)
 * Uses [!] text icon for authentic terminal aesthetic
 */
export function Alert({
  children,
  variant = 'info',
  title,
  dismissible = false,
  onDismiss,
  className = ''
}) {
  const variants = {
    success: { icon: '[✓]', color: 'text-[var(--accent-primary)]', border: 'border-[var(--accent-primary)]' },
    warning: { icon: '[!]', color: 'text-[var(--accent-warning)]', border: 'border-[var(--accent-warning)]' },
    error: { icon: '[x]', color: 'text-[var(--accent-error)]', border: 'border-[var(--accent-error)]' },
    info: { icon: '[i]', color: 'text-[var(--accent-info)]', border: 'border-[var(--accent-info)]' }
  };

  const { icon, color, border } = variants[variant];

  return (
    <div className={`flex items-center gap-3 p-4 bg-[var(--bg-surface)] border ${border} ${className}`}>
      {/* Terminal-style icon */}
      <span className={`text-sm font-mono font-semibold ${color}`}>{icon}</span>
      <div className="flex-1 min-w-0">
        {title && <p className={`text-[13px] font-mono font-medium ${color}`}>{title}</p>}
        <div className="text-xs font-mono text-[var(--text-secondary)]">{children}</div>
      </div>
      {dismissible && onDismiss && (
        <button
          onClick={onDismiss}
          className="text-base font-mono text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors flex-shrink-0"
        >
          ×
        </button>
      )}
    </div>
  );
}

/**
 * Toast - Terminal-style toast notification (matches Pencil toast_notification)
 * Uses indicator bar and timer for authentic terminal aesthetic
 */
export function Toast({
  message,
  variant = 'info',
  isVisible,
  onClose,
  duration = 3000,
  position = 'bottom-right'
}) {
  const [secondsLeft, setSecondsLeft] = React.useState(Math.ceil(duration / 1000));

  React.useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(onClose, duration);
      const interval = setInterval(() => {
        setSecondsLeft(prev => Math.max(0, prev - 1));
      }, 1000);
      return () => {
        clearTimeout(timer);
        clearInterval(interval);
      };
    }
    setSecondsLeft(Math.ceil(duration / 1000));
  }, [isVisible, duration, onClose]);

  if (!isVisible) return null;

  const positions = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'top-center': 'top-4 left-1/2 -translate-x-1/2',
    'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2'
  };

  const variantColors = {
    success: 'bg-[var(--accent-primary)]',
    warning: 'bg-[var(--accent-warning)]',
    error: 'bg-[var(--accent-error)]',
    info: 'bg-[var(--accent-info)]'
  };

  const variantIcons = {
    success: '✓',
    warning: '!',
    error: '×',
    info: 'i'
  };

  return (
    <div className={`fixed ${positions[position]} z-50`}>
      <div className="flex items-center gap-3 p-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded">
        {/* Indicator bar - matches Pencil toast_indicator */}
        <div className={`w-1 h-full rounded ${variantColors[variant]} self-stretch`} />
        <span className="text-[13px] font-mono text-[var(--text-primary)]">
          {variantIcons[variant]} {message}
        </span>
        {/* Timer - matches Pencil toast_timer */}
        <span className="text-[11px] font-mono text-[var(--text-muted)]">{secondsLeft}s</span>
      </div>
    </div>
  );
}

export function useToast() {
  const [toast, setToast] = React.useState({
    isVisible: false,
    message: '',
    variant: 'info'
  });

  const showToast = React.useCallback((message, variant = 'info') => {
    setToast({ isVisible: true, message, variant });
  }, []);

  const hideToast = React.useCallback(() => {
    setToast(prev => ({ ...prev, isVisible: false }));
  }, []);

  return {
    toast,
    showToast,
    hideToast,
    toastProps: {
      ...toast,
      onClose: hideToast
    }
  };
}
