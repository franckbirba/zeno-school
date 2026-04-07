import React from 'react';
import { DateInput } from '../../ui';

export default function DateField({ field, value, onChange, error, disabled }) {
  return (
    <DateInput
      value={value || ''}
      onChange={onChange}
      disabled={disabled}
      placeholder={field.placeholder}
    />
  );
}
