import React from 'react';
import { Search } from 'lucide-react';

export function FormField({ label, required, error, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">
          {label} {required && <span className="text-[var(--accent-error)]">*</span>}
        </label>
      )}
      {children}
      {error && <p className="text-sm text-[var(--accent-error)] mt-1.5">{error}</p>}
    </div>
  );
}

export function Input({ className = '', leftIcon, rightIcon, ...props }) {
  return (
    <input
      className={`w-full px-4 py-3.5 text-base text-[var(--text-primary)] bg-[var(--bg-base)] rounded-xl placeholder:text-[var(--text-muted)] focus:bg-[var(--bg-card)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-fixed-dim)] transition-all duration-200 ${className}`}
      {...props}
    />
  );
}

export function SearchInput({ value, onChange, placeholder = 'Rechercher...', className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <Search size={16} strokeWidth={1.5} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full pl-11 pr-4 py-3.5 text-base text-[var(--text-primary)] bg-[var(--bg-base)] rounded-xl placeholder:text-[var(--text-muted)] focus:bg-[var(--bg-card)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-fixed-dim)] transition-all duration-200"
      />
    </div>
  );
}

export function Select({ children, options, onChange, className = '', fullWidth = false, ...props }) {
  // Support both children (native <option> elements) and options array
  const renderOptions = options ? options.map((opt, idx) => (
    <option key={`${opt.value}-${idx}`} value={opt.value}>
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
      className={`${fullWidth ? 'w-full' : ''} px-4 py-3.5 text-base text-[var(--text-primary)] bg-[var(--bg-base)] rounded-xl focus:bg-[var(--bg-card)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-fixed-dim)] transition-all duration-200 appearance-none cursor-pointer ${className}`}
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
      className={`w-full px-4 py-3.5 text-base text-[var(--text-primary)] bg-[var(--bg-base)] rounded-xl placeholder:text-[var(--text-muted)] focus:bg-[var(--bg-card)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-fixed-dim)] transition-all duration-200 resize-none ${className}`}
      {...props}
    />
  );
}

export function Checkbox({ label, className = '', ...props }) {
  return (
    <label className={`flex items-center gap-3 text-base text-[var(--text-secondary)] cursor-pointer py-1 ${className}`}>
      <input
        type="checkbox"
        className="w-5 h-5 rounded-md bg-[var(--bg-base)] text-[var(--accent-primary)] focus:ring-0 focus:ring-offset-0 checked:bg-[var(--accent-primary)]"
        {...props}
      />
      {label}
    </label>
  );
}
