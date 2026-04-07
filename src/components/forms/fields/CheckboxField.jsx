import React from 'react';
import { CheckboxGroup } from '../../ui';

export default function CheckboxField({ field, value, onChange, error, disabled }) {
  const options = (field.options || []).map(opt =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );

  return (
    <CheckboxGroup
      options={options.map(opt => ({ ...opt, disabled }))}
      value={Array.isArray(value) ? value : []}
      onChange={onChange}
    />
  );
}
