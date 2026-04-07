import React from 'react';
import { FileDropzone } from '../../ui';

export default function FileField({ field, value, onChange, error, disabled }) {
  return (
    <FileDropzone
      value={value || null}
      onChange={onChange}
      accept={field.accept}
      multiple={field.multiple || false}
      disabled={disabled}
    />
  );
}
