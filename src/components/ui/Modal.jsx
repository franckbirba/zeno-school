import React from 'react';
import { createPortal } from 'react-dom';

/**
 * Modal - Terminal-style modal dialog (matches Pencil modal_dialog)
 * Uses [x] text close button for authentic terminal aesthetic
 * Rendered via Portal to ensure proper viewport coverage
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
      className="fixed inset-0 w-screen h-screen bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100]"
      onClick={onClose}
    >
      <div
        className={`bg-[var(--bg-surface)] rounded border border-[var(--border-subtle)] shadow-lg w-full ${sizeClasses[size]} max-h-[90vh] overflow-hidden flex flex-col`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header - matches Pencil modal_header */}
        <div className="px-5 py-4 flex items-center justify-between border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3">
            {typeof title === 'string' ? (
              <h2 className="text-base font-mono font-semibold text-[var(--text-primary)]">{title}</h2>
            ) : (
              title
            )}
            {subtitle && <span className="text-xs font-mono text-[var(--text-tertiary)]">// {subtitle}</span>}
          </div>
          {/* Terminal-style close [x] in red */}
          <button
            onClick={onClose}
            className="text-base font-mono text-[var(--accent-error)] hover:underline underline-offset-2 transition-all"
          >
            [x]
          </button>
        </div>

        {/* Content - matches Pencil modal_content */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {children}
        </div>

        {/* Footer - matches Pencil modal_footer */}
        {footer && (
          <div className="px-5 py-4 border-t border-[var(--border-subtle)] flex items-center justify-end gap-3">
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
