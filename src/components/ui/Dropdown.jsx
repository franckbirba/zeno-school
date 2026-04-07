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
          className="fixed bg-[var(--bg-card)] rounded-2xl shadow-lg py-1.5 min-w-[180px] z-[9999]"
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
    default: 'text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-all duration-200',
    danger: 'text-[var(--accent-error)] hover:bg-[var(--accent-error)]/10 transition-all duration-200'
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
  return <div className="my-1.5 mx-3 h-px bg-[var(--bg-surface-high)]" />;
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
        <button className="p-2 hover:bg-[var(--bg-surface-high)] rounded-full transition-all duration-200">
          <MoreVertical size={16} strokeWidth={1.5} className="text-[var(--text-tertiary)]" />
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
        className="w-full flex items-center justify-between gap-2 px-4 py-2.5 bg-[var(--bg-surface-highest)] rounded-xl text-left hover:bg-[var(--bg-surface-high)] transition-all duration-200"
      >
        <span className={selectedOption ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}>
          {selectedOption?.label || placeholder}
        </span>
        <ChevronDown size={16} strokeWidth={1.5} className={`text-[var(--text-muted)] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && (
        <div className="absolute left-0 right-0 mt-2 bg-[var(--bg-card)] rounded-2xl shadow-lg py-1.5 max-h-60 overflow-auto z-50">
          {options.map(option => (
            <button
              key={option.value}
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
              className={`w-full px-4 py-2.5 text-sm text-left transition-all duration-200 rounded-lg mx-1 ${
                option.value === value
                  ? 'bg-[var(--accent-container)] text-[var(--accent-on-container)]'
                  : 'text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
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
