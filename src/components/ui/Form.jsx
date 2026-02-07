import React from 'react';
import { Search } from 'lucide-react';

export function FormField({ label, required, error, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-xs text-gray-500 mb-1">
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
      className={`w-full px-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg placeholder:text-gray-400 focus:bg-gray-100 focus:outline-none transition-colors ${className}`}
      {...props}
    />
  );
}

export function SearchInput({ value, onChange, placeholder = 'Rechercher...', className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full pl-9 pr-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg placeholder:text-gray-400 focus:bg-gray-100 focus:outline-none transition-colors"
      />
    </div>
  );
}

export function Select({ children, className = '', fullWidth = false, ...props }) {
  return (
    <select
      className={`${fullWidth ? 'w-full' : ''} px-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg focus:bg-gray-100 focus:outline-none transition-colors appearance-none cursor-pointer ${className}`}
      style={{
        backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239CA3AF' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
        backgroundSize: '1rem',
        backgroundPosition: 'right 0.5rem center',
        backgroundRepeat: 'no-repeat',
        paddingRight: '2rem'
      }}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({ className = '', ...props }) {
  return (
    <textarea
      className={`w-full px-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg placeholder:text-gray-400 focus:bg-gray-100 focus:outline-none transition-colors resize-none ${className}`}
      {...props}
    />
  );
}

export function Checkbox({ label, className = '', ...props }) {
  return (
    <label className={`flex items-center gap-2 text-sm text-gray-600 cursor-pointer ${className}`}>
      <input
        type="checkbox"
        className="w-4 h-4 rounded border-gray-300 text-gray-900 focus:ring-0 focus:ring-offset-0"
        {...props}
      />
      {label}
    </label>
  );
}
