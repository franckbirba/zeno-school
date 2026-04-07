import React from 'react';
import { RadioGroup } from '../../ui';

export default function RadioField({ field, value, onChange, error, disabled }) {
  const options = (field.options || []).map(opt =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );

  return (
    <RadioGroup
      name={field.id}
      options={options.map(opt => ({ ...opt, disabled }))}
      value={value || ''}
      onChange={onChange}
      direction={field.layout === 'horizontal' ? 'horizontal' : 'vertical'}
    />
  );
}
