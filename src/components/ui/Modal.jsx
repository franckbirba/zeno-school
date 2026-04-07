import React from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/**
 * Modal - Ethereal Campus: rounded, ambient shadow, glassmorphic overlay
 */
export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  size = 'md',
  footer
}) {
  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-lg',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl',
    full: 'max-w-[80vw] h-[85vh]',
  };

  const modalContent = (
    <div
      className="fixed inset-0 w-screen h-screen bg-black/20 backdrop-blur-sm flex items-center justify-center z-[100]"
      onClick={onClose}
    >
      <div
        className={`bg-[var(--bg-card)] rounded-3xl shadow-xl animate-scale-in w-full ${sizeClasses[size]} max-h-[90vh] overflow-hidden flex flex-col`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {typeof title === 'string' ? (
              <h2 className="text-base font-semibold font-display tracking-tight text-[var(--text-primary)]">{title}</h2>
            ) : (
              title
            )}
            {subtitle && <span className="text-xs text-[var(--text-tertiary)]">{subtitle}</span>}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[var(--bg-surface-high)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] transition-all duration-200"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="px-6 py-4 bg-[var(--bg-surface)] flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}

export function ModalFooter({ children, className = '' }) {
  return (
    <div className={`flex items-center justify-end gap-2 ${className}`}>
      {children}
    </div>
  );
}
