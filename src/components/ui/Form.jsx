import React from 'react';
import { Search } from 'lucide-react';

export function FormField({ label, required, error, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-xs text-[var(--text-secondary)] mb-1.5">
          {label} {required && <span className="text-[var(--accent-error)]">*</span>}
        </label>
      )}
      {children}
      {error && <p className="text-xs text-[var(--accent-error)] mt-1">{error}</p>}
    </div>
  );
}

export function Input({ className = '', leftIcon, rightIcon, ...props }) {
  return (
    <input
      className={`w-full px-3 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-default)] rounded placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-elevated)] focus:outline-none transition-colors ${className}`}
      {...props}
    />
  );
}

export function SearchInput({ value, onChange, placeholder = 'Rechercher...', className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full pl-9 pr-3 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-default)] rounded placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-elevated)] focus:outline-none transition-colors"
      />
    </div>
  );
}

export function Select({ children, options, onChange, className = '', fullWidth = false, ...props }) {
  // Support both children (native <option> elements) and options array
  const renderOptions = options ? options.map((opt, idx) => (
    <option key={opt.value ?? idx} value={opt.value}>
      {opt.label}
    </option>
  )) : children;

  // When using options prop, onChange receives value directly; otherwise native event
  const handleChange = onChange
    ? (options
        ? (e) => onChange(e.target.value)
        : onChange)
    : undefined;

  return (
    <select
      className={`${fullWidth ? 'w-full' : ''} px-3 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-default)] rounded focus:border-[var(--accent-primary)] focus:bg-[var(--bg-elevated)] focus:outline-none transition-colors appearance-none cursor-pointer ${className}`}
      style={{
        backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23737373' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
        backgroundSize: '1rem',
        backgroundPosition: 'right 0.5rem center',
        backgroundRepeat: 'no-repeat',
        paddingRight: '2rem'
      }}
      onChange={handleChange}
      {...props}
    >
      {renderOptions}
    </select>
  );
}

export function Textarea({ className = '', ...props }) {
  return (
    <textarea
      className={`w-full px-3 py-2 text-sm text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-default)] rounded placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-elevated)] focus:outline-none transition-colors resize-none ${className}`}
      {...props}
    />
  );
}

export function Checkbox({ label, className = '', ...props }) {
  return (
    <label className={`flex items-center gap-2 text-sm text-[var(--text-secondary)] cursor-pointer ${className}`}>
      <input
        type="checkbox"
        className="w-4 h-4 rounded border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--accent-primary)] focus:ring-0 focus:ring-offset-0 checked:bg-[var(--accent-primary)] checked:border-[var(--accent-primary)]"
        {...props}
      />
      {label}
    </label>
  );
}
