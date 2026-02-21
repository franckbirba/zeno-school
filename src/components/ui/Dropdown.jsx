import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, MoreVertical } from 'lucide-react';

export function Dropdown({
  trigger,
  children,
  align = 'left', // left, right
  className = ''
}) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  // Compute position from trigger element
  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const menuWidth = 180; // min-w-[180px]
    setPos({
      top: rect.bottom + 4,
      left: align === 'right' ? rect.right - menuWidth : rect.left,
    });
  }, [align]);

  // Update position when opening
  useEffect(() => {
    if (isOpen) updatePosition();
  }, [isOpen, updatePosition]);

  // Close on outside click or scroll
  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(event) {
      if (
        triggerRef.current && !triggerRef.current.contains(event.target) &&
        menuRef.current && !menuRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }
    function handleScroll() { setIsOpen(false); }

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [isOpen]);

  return (
    <div className={`relative ${className}`} ref={triggerRef}>
      <div onClick={() => setIsOpen(!isOpen)}>
        {trigger}
      </div>
      {isOpen && createPortal(
        <div
          ref={menuRef}
          className="fixed bg-[var(--bg-base)] rounded border border-[var(--border-subtle)] shadow-lg py-1 min-w-[180px] z-[9999]"
          style={{ top: pos.top, left: pos.left }}
        >
          {React.Children.map(children, child =>
            React.isValidElement(child)
              ? React.cloneElement(child, { onClose: () => setIsOpen(false) })
              : child
          )}
        </div>,
        document.body
      )}
    </div>
  );
}

export function DropdownItem({
  children,
  icon: Icon,
  onClick,
  onClose,
  variant = 'default', // default, danger
  disabled = false,
  className = ''
}) {
  const handleClick = () => {
    if (disabled) return;
    onClick?.();
    onClose?.();
  };

  const variants = {
    default: 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]',
    danger: 'text-[var(--accent-error)] hover:bg-[rgba(239,68,68,0.1)]'
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`w-full flex items-center gap-3 px-4 py-2 text-sm text-left transition-colors ${variants[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      {Icon && <Icon size={16} strokeWidth={1.5} />}
      {children}
    </button>
  );
}

export function DropdownDivider() {
  return <div className="my-1 border-t border-[var(--border-subtle)]" />;
}

// Actions dropdown with three dots
export function ActionsDropdown({
  children,
  align = 'right',
  className = ''
}) {
  return (
    <Dropdown
      align={align}
      className={className}
      trigger={
        <button className="p-2 hover:bg-[var(--bg-elevated)] rounded transition-colors">
          <MoreVertical size={16} strokeWidth={1.5} className="text-[var(--text-muted)]" />
        </button>
      }
    >
      {children}
    </Dropdown>
  );
}

// Select dropdown for forms
export function SelectDropdown({
  value,
  options,
  onChange,
  placeholder = 'Selectionner...',
  className = ''
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded text-left hover:border-[var(--border-strong)] transition-colors"
      >
        <span className={selectedOption ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}>
          {selectedOption?.label || placeholder}
        </span>
        <ChevronDown size={16} strokeWidth={1.5} className={`text-[var(--text-muted)] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="absolute left-0 right-0 mt-2 bg-[var(--bg-base)] rounded border border-[var(--border-subtle)] shadow-lg py-1 max-h-60 overflow-auto z-50">
          {options.map(option => (
            <button
              key={option.value}
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
              className={`w-full px-4 py-2 text-sm text-left transition-colors ${
                option.value === value
                  ? 'bg-[rgba(34,197,94,0.1)] text-[var(--accent-primary)]'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
