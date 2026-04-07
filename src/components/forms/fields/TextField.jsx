import React from 'react';
import { Input } from '../../ui';

export default function TextField({ field, value, onChange, error, disabled }) {
  const inputType = field.type === 'email' ? 'email'
    : field.type === 'phone' ? 'tel'
    : field.type === 'url' ? 'url'
    : field.type === 'number' ? 'number'
    : 'text';

  return (
    <Input
      type={inputType}
      value={value || ''}
      onChange={(e) => onChange(inputType === 'number' ? Number(e.target.value) : e.target.value)}
      placeholder={field.placeholder}
      disabled={disabled}
      className={error ? 'border-[var(--accent-error)]' : ''}
    />
  );
}
