import React, { useState } from 'react';
import { Bold, Italic, Code, List, ListOrdered, Link as LinkIcon } from 'lucide-react';

/**
 * RichTextEditor - Terminal-style rich text editor (basic)
 */
export function RichTextEditor({
  value = '',
  onChange,
  label,
  placeholder = 'enter_text...',
  minHeight = 200,
  showWordCount = true,
  className = ''
}) {
  const [selection, setSelection] = useState({ start: 0, end: 0 });

  const tools = [
    { icon: Bold, label: 'bold', prefix: '**', suffix: '**' },
    { icon: Italic, label: 'italic', prefix: '_', suffix: '_' },
    { icon: Code, label: 'code', prefix: '`', suffix: '`' },
    { type: 'divider' },
    { icon: List, label: 'list', prefix: '- ', suffix: '' },
    { icon: ListOrdered, label: 'ordered', prefix: '1. ', suffix: '' },
    { icon: LinkIcon, label: 'link', prefix: '[', suffix: '](url)' },
  ];

  const applyFormat = (prefix, suffix) => {
    const textarea = document.getElementById('rich-editor-textarea');
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    const newText = value.substring(0, start) + prefix + selectedText + suffix + value.substring(end);

    onChange?.(newText);

    // Restore cursor position
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, end + prefix.length);
    }, 0);
  };

  const getWordCount = () => {
    return value.trim().split(/\s+/).filter(Boolean).length;
  };

  return (
    <div className={`bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded overflow-hidden ${className}`}>
      {label && (
        <div className="px-4 py-2 border-b border-[var(--border-subtle)]">
          <span className="text-xs text-[var(--text-tertiary)] font-mono">{label}</span>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex items-center gap-1 px-3 py-2 bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)]">
        {tools.map((tool, index) => {
          if (tool.type === 'divider') {
            return <div key={index} className="w-px h-5 bg-[var(--border-subtle)] mx-2" />;
          }
          const Icon = tool.icon;
          return (
            <button
              key={index}
              type="button"
              onClick={() => applyFormat(tool.prefix, tool.suffix)}
              title={tool.label}
              className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] rounded transition-colors"
            >
              <Icon size={14} strokeWidth={1.5} />
            </button>
          );
        })}
      </div>

      {/* Editor area */}
      <div className="relative" style={{ minHeight }}>
        <textarea
          id="rich-editor-textarea"
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          className="w-full h-full p-4 bg-transparent text-sm font-mono text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none resize-none"
          style={{ minHeight }}
        />
      </div>

      {/* Status bar */}
      {showWordCount && (
        <div className="flex items-center justify-between px-3 py-2 bg-[var(--bg-elevated)] border-t border-[var(--border-subtle)]">
          <span className="text-xs font-mono text-[var(--text-tertiary)]">
            words: {getWordCount()}
          </span>
          <span className="text-xs font-mono text-[var(--text-tertiary)]">
            mode: markdown
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * CodeEditor - Simple code editor with syntax hints
 */
export function CodeEditor({
  value = '',
  onChange,
  language = 'javascript',
  label,
  minHeight = 200,
  showLineNumbers = true,
  className = ''
}) {
  const lines = value.split('\n');

  return (
    <div className={`bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded overflow-hidden ${className}`}>
      {label && (
        <div className="px-4 py-2 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <span className="text-xs text-[var(--text-tertiary)] font-mono">{label}</span>
          <span className="text-xs text-[var(--accent-primary)] font-mono">{language}</span>
        </div>
      )}

      <div className="relative flex" style={{ minHeight }}>
        {/* Line numbers */}
        {showLineNumbers && (
          <div className="flex-shrink-0 bg-[var(--bg-elevated)] px-3 py-4 border-r border-[var(--border-subtle)] select-none">
            {lines.map((_, index) => (
              <div key={index} className="text-xs font-mono text-[var(--text-muted)] text-right leading-5">
                {index + 1}
              </div>
            ))}
          </div>
        )}

        {/* Code area */}
        <textarea
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          className="flex-1 p-4 bg-transparent text-sm font-mono text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none resize-none leading-5"
          style={{ minHeight }}
          spellCheck={false}
        />
      </div>
    </div>
  );
}
