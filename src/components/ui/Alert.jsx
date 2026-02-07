import React from 'react';
import { CheckCircle, AlertTriangle, XCircle, Info, X } from 'lucide-react';

export function Alert({
  children,
  variant = 'info',
  title,
  dismissible = false,
  onDismiss,
  icon: CustomIcon,
  className = ''
}) {
  const variants = {
    success: { text: 'text-emerald-600', icon: CheckCircle },
    warning: { text: 'text-amber-600', icon: AlertTriangle },
    error: { text: 'text-red-600', icon: XCircle },
    info: { text: 'text-gray-600', icon: Info }
  };

  const { text, icon: DefaultIcon } = variants[variant];
  const Icon = CustomIcon || DefaultIcon;

  return (
    <div className={`flex gap-2 py-2 ${className}`}>
      <Icon size={16} strokeWidth={1.5} className={`${text} flex-shrink-0 mt-0.5`} />
      <div className="flex-1 min-w-0">
        {title && <p className={`text-sm font-medium ${text}`}>{title}</p>}
        <div className="text-sm text-gray-600">{children}</div>
      </div>
      {dismissible && onDismiss && (
        <button
          onClick={onDismiss}
          className="text-gray-400 hover:text-gray-600 transition-colors flex-shrink-0"
        >
          <X size={14} strokeWidth={1.5} />
        </button>
      )}
    </div>
  );
}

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

  const variantStyles = {
    success: 'text-emerald-600',
    warning: 'text-amber-600',
    error: 'text-red-600',
    info: 'text-gray-900'
  };

  const icons = {
    success: CheckCircle,
    warning: AlertTriangle,
    error: XCircle,
    info: Info
  };

  const Icon = icons[variant];

  return (
    <div className={`fixed ${positions[position]} z-50`}>
      <div className="bg-white border border-gray-100 shadow-lg rounded-lg px-4 py-3 flex items-center gap-3">
        <Icon size={16} strokeWidth={1.5} className={variantStyles[variant]} />
        <span className="text-sm text-gray-900">{message}</span>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
          <X size={14} strokeWidth={1.5} />
        </button>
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
