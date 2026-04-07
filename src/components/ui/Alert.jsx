import React from 'react';
import { CheckCircle, AlertTriangle, XCircle, Info, X } from 'lucide-react';

/**
 * Alert - Ethereal Campus: soft tonal alerts, no harsh borders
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
    success: { icon: CheckCircle, bg: 'bg-[var(--accent-container)]', text: 'text-[var(--accent-primary)]' },
    warning: { icon: AlertTriangle, bg: 'bg-[#FFDBC7]', text: 'text-[var(--accent-warning)]' },
    error: { icon: XCircle, bg: 'bg-[#FFDAD6]', text: 'text-[var(--accent-error)]' },
    info: { icon: Info, bg: 'bg-[var(--bg-surface-high)]', text: 'text-[var(--accent-info)]' }
  };

  const { icon: IconComp, bg, text } = variants[variant];

  return (
    <div className={`flex items-start gap-3 p-4 ${bg} rounded-2xl ${className}`}>
      <IconComp size={16} strokeWidth={1.5} className={`${text} mt-0.5 flex-shrink-0`} />
      <div className="flex-1 min-w-0">
        {title && <p className={`text-sm font-semibold ${text}`}>{title}</p>}
        <div className="text-sm text-[var(--text-secondary)]">{children}</div>
      </div>
      {dismissible && onDismiss && (
        <button
          onClick={onDismiss}
          className="p-1 rounded-full hover:bg-black/5 text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-all duration-200 flex-shrink-0"
        >
          <X size={14} strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}

/**
 * Toast - Ethereal Campus: floating toast with ambient shadow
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
    success: CheckCircle,
    warning: AlertTriangle,
    error: XCircle,
    info: Info
  };

  const IconComp = variantIcons[variant];

  return (
    <div className={`fixed ${positions[position]} z-50`}>
      <div className="flex items-center gap-3 px-4 py-3 bg-[var(--bg-card)] rounded-2xl shadow-lg animate-slide-up">
        <div className={`w-1.5 h-8 rounded-full ${variantColors[variant]} flex-shrink-0`} />
        <IconComp size={16} strokeWidth={1.5} className="text-[var(--text-tertiary)] flex-shrink-0" />
        <span className="text-sm text-[var(--text-primary)]">{message}</span>
        <span className="text-xs text-[var(--text-muted)] ml-2">{secondsLeft}s</span>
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
