import React from 'react';
import { getFieldComponent } from './fields';
import { AlertCircle } from 'lucide-react';

/**
 * FormField - Wrapper that renders any field by type with label, help text, error, and conditional visibility.
 */
export default function FormField({
  field,
  value,
  onChange,
  error,
  disabled,
  values = {},
  animate = false,
}) {
  // Conditional visibility
  if (!isFieldVisible(field, values)) return null;

  const FieldComponent = getFieldComponent(field.type);

  return (
    <div
      className={`
        space-y-1.5
        ${animate ? 'animate-fade-in' : ''}
      `}
    >
      {/* Label */}
      {field.label && (
        <label className="block text-sm font-medium text-[var(--text-primary)]">
          {field.label}
          {field.validation?.required && (
            <span className="text-[var(--accent-error)] ml-0.5">*</span>
          )}
        </label>
      )}

      {/* Description / help text */}
      {(field.helpText || field.description) && (
        <p className="text-xs text-[var(--text-muted)]">{field.helpText || field.description}</p>
      )}

      {/* Field component */}
      <FieldComponent
        field={field}
        value={value}
        onChange={onChange}
        error={error}
        disabled={disabled}
      />

      {/* Error message */}
      {error && (
        <div className="flex items-center gap-1.5 text-xs text-[var(--accent-error)]">
          <AlertCircle size={12} strokeWidth={2} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

/**
 * Check if a field should be visible based on conditional logic.
 */
export function isFieldVisible(field, values) {
  if (!field.conditions || field.conditions.length === 0) return true;
  return field.conditions.every((cond) => {
    const val = values[cond.fieldId];
    switch (cond.operator) {
      case 'equals':
        return val === cond.value;
      case 'not_equals':
        return val !== cond.value;
      case 'contains':
        return String(val || '').includes(cond.value);
      case 'is_empty':
        return !val || (Array.isArray(val) && val.length === 0);
      case 'is_not_empty':
        return !!val && (!Array.isArray(val) || val.length > 0);
      default:
        return true;
    }
  });
}

/**
 * Validate a single field value against its validation rules.
 */
export function validateField(field, value) {
  const v = field.validation;
  if (!v) return null;
  if (v.required && (!value || (Array.isArray(value) && value.length === 0))) {
    return 'Ce champ est requis';
  }
  if (v.minLength && typeof value === 'string' && value.length < v.minLength) {
    return `Minimum ${v.minLength} caractères`;
  }
  if (v.maxLength && typeof value === 'string' && value.length > v.maxLength) {
    return `Maximum ${v.maxLength} caractères`;
  }
  if (v.min !== undefined && typeof value === 'number' && value < v.min) {
    return `Minimum ${v.min}`;
  }
  if (v.max !== undefined && typeof value === 'number' && value > v.max) {
    return `Maximum ${v.max}`;
  }
  if (v.pattern && typeof value === 'string' && !new RegExp(v.pattern).test(value)) {
    return v.patternMessage || 'Format invalide';
  }
  return null;
}
