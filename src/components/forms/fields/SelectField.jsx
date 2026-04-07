import React from 'react';
import { Select } from '../../ui';

export default function SelectField({ field, value, onChange, error, disabled }) {
  const options = (field.options || []).map(opt =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );

  return (
    <Select
      value={value || ''}
      onChange={(val) => onChange(val)}
      options={[
        { value: '', label: field.placeholder || 'Sélectionner...' },
        ...options,
      ]}
      disabled={disabled}
      fullWidth
      className={error ? 'border-[var(--accent-error)]' : ''}
    />
  );
}
