import React from 'react';
import { Search } from 'lucide-react';

export function FormField({ label, required, error, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

export function Input({ className = '', ...props }) {
  return (
    <input
      className={`input w-full ${className}`}
      {...props}
    />
  );
}

export function SearchInput({ value, onChange, placeholder = 'Rechercher...', className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <Search size={18} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="input w-full pl-10"
      />
    </div>
  );
}

export function Select({ children, className = '', ...props }) {
  return (
    <select className={`input w-full ${className}`} {...props}>
      {children}
    </select>
  );
}

export function Textarea({ className = '', ...props }) {
  return (
    <textarea
      className={`input w-full ${className}`}
      {...props}
    />
  );
}

export function Checkbox({ label, className = '', ...props }) {
  return (
    <label className={`flex items-center gap-2 text-sm text-gray-600 ${className}`}>
      <input
        type="checkbox"
        className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
        {...props}
      />
      {label}
    </label>
  );
}
