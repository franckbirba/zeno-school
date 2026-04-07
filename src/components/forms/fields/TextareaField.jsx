import React from 'react';
import { Textarea } from '../../ui';

export default function TextareaField({ field, value, onChange, error, disabled }) {
  return (
    <Textarea
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={field.placeholder}
      rows={field.rows || 4}
      maxLength={field.validation?.maxLength}
      disabled={disabled}
      error={error}
    />
  );
}
