import React, { useRef } from 'react';
import { Upload, X, File } from 'lucide-react';

/**
 * FileInput - Terminal-style file input
 */
export function FileInput({
  value,
  onChange,
  label,
  accept,
  multiple = false,
  disabled = false,
  placeholder = 'choose_file...',
  className = ''
}) {
  const inputRef = useRef(null);

  const handleClick = () => {
    if (!disabled) {
      inputRef.current?.click();
    }
  };

  const handleChange = (e) => {
    const files = Array.from(e.target.files || []);
    onChange?.(multiple ? files : files[0]);
  };

  const getFileName = () => {
    if (!value) return null;
    if (Array.isArray(value)) {
      return value.length > 0 ? `${value.length} files selected` : null;
    }
    return value.name;
  };

  const fileName = getFileName();

  return (
    <div className={`${className}`}>
      {label && (
        <label className="block text-xs text-[var(--text-tertiary)] font-mono mb-1.5">{label}</label>
      )}
      <div
        onClick={handleClick}
        className={`
          flex items-center gap-2 h-9 px-3 rounded cursor-pointer
          bg-[var(--bg-elevated)] border border-[var(--border-subtle)]
          hover:border-[var(--border-default)] transition-colors
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <Upload size={14} strokeWidth={1.5} className="text-[var(--accent-primary)] flex-shrink-0" />
        <span className={`flex-1 text-sm font-mono truncate ${fileName ? 'text-[var(--text-secondary)]' : 'text-[var(--text-muted)]'}`}>
          {fileName || placeholder}
        </span>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleChange}
          disabled={disabled}
          className="sr-only"
        />
      </div>
    </div>
  );
}

/**
 * FileDropzone - Drag and drop file upload area
 */
export function FileDropzone({
  value,
  onChange,
  label,
  accept,
  multiple = false,
  disabled = false,
  className = ''
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (!disabled) {
      const files = Array.from(e.dataTransfer.files);
      onChange?.(multiple ? files : files[0]);
    }
  };

  const handleChange = (e) => {
    const files = Array.from(e.target.files || []);
    onChange?.(multiple ? files : files[0]);
  };

  const files = value ? (Array.isArray(value) ? value : [value]) : [];

  return (
    <div className={`${className}`}>
      {label && (
        <label className="block text-xs text-[var(--text-tertiary)] font-mono mb-1.5">{label}</label>
      )}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`
          flex flex-col items-center justify-center p-6 rounded cursor-pointer
          border-2 border-dashed transition-colors
          ${isDragging
            ? 'border-[var(--accent-primary)] bg-[rgba(34,197,94,0.05)]'
            : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'hover:border-[var(--border-default)]'}
        `}
      >
        <Upload size={24} strokeWidth={1.5} className="text-[var(--accent-primary)] mb-2" />
        <p className="text-sm font-mono text-[var(--text-secondary)]">
          drag_and_drop or <span className="text-[var(--accent-primary)]">browse</span>
        </p>
        <p className="text-xs font-mono text-[var(--text-muted)] mt-1">
          {accept || 'any file type'}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleChange}
          disabled={disabled}
          className="sr-only"
        />
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="mt-2 space-y-1">
          {files.map((file, index) => (
            <div
              key={index}
              className="flex items-center gap-2 px-3 py-2 bg-[var(--bg-surface)] rounded text-sm"
            >
              <File size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" />
              <span className="flex-1 font-mono text-[var(--text-secondary)] truncate">{file.name}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (multiple) {
                    onChange?.(files.filter((_, i) => i !== index));
                  } else {
                    onChange?.(null);
                  }
                }}
                className="text-[var(--text-muted)] hover:text-[var(--accent-error)]"
              >
                <X size={14} strokeWidth={1.5} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
