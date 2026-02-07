import React from 'react';
import { CheckCircle, AlertTriangle, XCircle, Info, X } from 'lucide-react';

export function Alert({
  children,
  variant = 'info', // success, warning, error, info
  title,
  dismissible = false,
  onDismiss,
  icon: CustomIcon,
  className = ''
}) {
  const variants = {
    success: {
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
      text: 'text-emerald-700',
      icon: CheckCircle
    },
    warning: {
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
      text: 'text-amber-700',
      icon: AlertTriangle
    },
    error: {
      bg: 'bg-red-500/10',
      border: 'border-red-500/20',
      text: 'text-red-700',
      icon: XCircle
    },
    info: {
      bg: 'bg-primary-500/10',
      border: 'border-primary-500/20',
      text: 'text-primary-700',
      icon: Info
    }
  };

  const { bg, border, text, icon: DefaultIcon } = variants[variant];
  const Icon = CustomIcon || DefaultIcon;

  return (
    <div className={`${bg} ${border} border rounded-xl p-4 ${className}`}>
      <div className="flex gap-3">
        <Icon size={20} strokeWidth={1.75} className={`${text} flex-shrink-0 mt-0.5`} />
        <div className="flex-1">
          {title && <p className={`font-medium ${text} mb-1`}>{title}</p>}
          <div className={`text-sm ${text} opacity-90`}>{children}</div>
        </div>
        {dismissible && onDismiss && (
          <button
            onClick={onDismiss}
            className={`${text} hover:opacity-70 transition-opacity flex-shrink-0`}
          >
            <X size={16} strokeWidth={1.75} />
          </button>
        )}
      </div>
    </div>
  );
}

// Toast notification component
export function Toast({
  message,
  variant = 'info',
  isVisible,
  onClose,
  duration = 3000,
  position = 'bottom-right'
}) {
  React.useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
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

  const variants = {
    success: 'bg-emerald-600 text-white',
    warning: 'bg-amber-600 text-white',
    error: 'bg-red-600 text-white',
    info: 'bg-gray-800 text-white'
  };

  const icons = {
    success: CheckCircle,
    warning: AlertTriangle,
    error: XCircle,
    info: Info
  };

  const Icon = icons[variant];

  return (
    <div className={`fixed ${positions[position]} z-50 animate-in fade-in slide-in-from-bottom-2`}>
      <div className={`${variants[variant]} px-4 py-3 rounded-xl shadow-lg flex items-center gap-3`}>
        <Icon size={18} strokeWidth={1.75} />
        <span className="text-sm font-medium">{message}</span>
        <button onClick={onClose} className="hover:opacity-70 transition-opacity">
          <X size={16} strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}

// Hook for managing toast state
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
