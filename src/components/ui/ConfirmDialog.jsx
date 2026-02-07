import React from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { Modal, ModalFooter } from './Modal';
import { Button } from './Button';

/**
 * ConfirmDialog - Modal-style confirmation dialog
 */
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
    danger: 'text-[var(--accent-error)] bg-[rgba(239,68,68,0.1)]',
    warning: 'text-[var(--accent-warning)] bg-[rgba(245,158,11,0.1)]',
    info: 'text-[var(--accent-primary)] bg-[rgba(34,197,94,0.1)]'
  };

  const Icon = CustomIcon || icons[variant];

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <div className="p-6 text-center">
        <div className={`w-12 h-12 rounded-full ${iconColors[variant]} flex items-center justify-center mx-auto mb-4`}>
          <Icon size={24} strokeWidth={1.75} />
        </div>
        <h3 className="text-base font-mono font-semibold text-[var(--text-primary)] mb-2">{title}</h3>
        <p className="text-[13px] font-mono text-[var(--text-tertiary)]">{message}</p>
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

/**
 * ConfirmInline - Terminal-style inline confirmation (matches Pencil confirm_inline)
 * Uses [y]es [n]o buttons for authentic terminal aesthetic
 */
export function ConfirmInline({
  message,
  onConfirm,
  onCancel,
  confirmLabel = '[y]es',
  cancelLabel = '[n]o',
  variant = 'default', // default, danger
  className = ''
}) {
  const confirmColors = {
    default: 'bg-[var(--accent-primary)] text-white',
    danger: 'bg-[var(--accent-error)] text-white'
  };

  return (
    <div className={`bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded p-4 ${className}`}>
      <p className="text-[13px] font-mono text-[var(--text-primary)] mb-3">{message}</p>
      <div className="flex items-center gap-2">
        <button
          onClick={onConfirm}
          className={`px-3 py-1.5 text-xs font-mono rounded transition-colors ${confirmColors[variant]}`}
        >
          {confirmLabel}
        </button>
        <button
          onClick={onCancel}
          className="px-3 py-1.5 text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          {cancelLabel}
        </button>
      </div>
    </div>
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
