import React from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { Modal, ModalFooter } from './Modal';
import { Button } from './Button';

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirmer',
  message,
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  variant = 'danger', // danger, warning, info
  icon: CustomIcon,
  loading = false
}) {
  if (!isOpen) return null;

  const icons = {
    danger: Trash2,
    warning: AlertTriangle,
    info: AlertTriangle
  };

  const iconColors = {
    danger: 'text-red-500 bg-red-500/10',
    warning: 'text-amber-500 bg-amber-500/10',
    info: 'text-primary-500 bg-primary-500/10'
  };

  const Icon = CustomIcon || icons[variant];

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <div className="p-6 text-center">
        <div className={`w-12 h-12 rounded-full ${iconColors[variant]} flex items-center justify-center mx-auto mb-4`}>
          <Icon size={24} strokeWidth={1.75} />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-500">{message}</p>
      </div>
      <ModalFooter>
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button
          variant={variant === 'danger' ? 'danger' : 'primary'}
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? 'Chargement...' : confirmLabel}
        </Button>
      </ModalFooter>
    </Modal>
  );
}

// Hook for managing confirm dialog state
export function useConfirmDialog() {
  const [state, setState] = React.useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    variant: 'danger'
  });

  const confirm = React.useCallback(({ title, message, onConfirm, variant = 'danger' }) => {
    setState({
      isOpen: true,
      title,
      message,
      onConfirm,
      variant
    });
  }, []);

  const close = React.useCallback(() => {
    setState(prev => ({ ...prev, isOpen: false }));
  }, []);

  const handleConfirm = React.useCallback(() => {
    state.onConfirm();
    close();
  }, [state.onConfirm, close]);

  return {
    dialogProps: {
      isOpen: state.isOpen,
      onClose: close,
      onConfirm: handleConfirm,
      title: state.title,
      message: state.message,
      variant: state.variant
    },
    confirm,
    close
  };
}
