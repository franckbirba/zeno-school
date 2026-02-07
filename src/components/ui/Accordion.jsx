import React, { useState } from 'react';

/**
 * Accordion - Terminal-style foldable list (matches Pencil foldable_list)
 * Uses ▶/▼ text arrows for authentic terminal aesthetic
 */
export function Accordion({
  items = [],
  allowMultiple = false,
  defaultExpanded = [],
  className = ''
}) {
  const [expanded, setExpanded] = useState(new Set(defaultExpanded));

  const toggle = (id) => {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        if (!allowMultiple) {
          next.clear();
        }
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className={`bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded overflow-hidden ${className}`}>
      {items.map((item, index) => (
        <AccordionItem
          key={item.id || index}
          item={item}
          isExpanded={expanded.has(item.id || index)}
          onToggle={() => toggle(item.id || index)}
          isLast={index === items.length - 1}
        />
      ))}
    </div>
  );
}

/**
 * AccordionItem - Single foldable section (matches Pencil collapsed_section/expanded_section)
 */
export function AccordionItem({
  item,
  isExpanded = false,
  onToggle,
  isLast = false
}) {
  const { title, content, count, icon: Icon } = item;

  return (
    <div className={!isLast ? '' : ''}>
      {/* Header - matches Pencil section_header */}
      <button
        onClick={onToggle}
        className={`
          w-full flex items-center gap-2 px-4 py-4 text-left transition-colors
          ${isExpanded ? 'bg-[var(--bg-elevated)]' : 'hover:bg-[var(--bg-elevated)]'}
          ${!isLast || isExpanded ? 'border-b border-[var(--border-subtle)]' : ''}
        `}
      >
        {/* Terminal-style arrow (▶/▼) */}
        <span className={`text-[10px] font-mono ${isExpanded ? 'text-[var(--accent-primary)]' : 'text-[var(--text-tertiary)]'}`}>
          {isExpanded ? '▼' : '▶'}
        </span>
        {Icon && <Icon size={14} strokeWidth={1.5} className={isExpanded ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'} />}
        <span className={`text-[13px] font-mono font-medium ${isExpanded ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'}`}>
          {title}
        </span>
        {count !== undefined && (
          <span className="text-xs font-mono text-[var(--text-muted)] ml-auto">({count})</span>
        )}
      </button>

      {/* Content - indented like Pencil */}
      {isExpanded && (
        <div className="pl-8 py-2">
          {typeof content === 'string' ? (
            <p className="text-[13px] font-mono text-[var(--text-secondary)]">{content}</p>
          ) : (
            content
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Collapsible - Single collapsible section (standalone)
 * Matches Pencil collapsed_section/expanded_section style
 */
export function Collapsible({
  title,
  children,
  defaultOpen = false,
  count,
  className = ''
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className={`bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded overflow-hidden ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          w-full flex items-center gap-2 px-4 py-4 text-left transition-colors
          ${isOpen ? 'bg-[var(--bg-elevated)] border-b border-[var(--border-subtle)]' : 'hover:bg-[var(--bg-elevated)]'}
        `}
      >
        {/* Terminal-style arrow */}
        <span className={`text-[10px] font-mono ${isOpen ? 'text-[var(--accent-primary)]' : 'text-[var(--text-tertiary)]'}`}>
          {isOpen ? '▼' : '▶'}
        </span>
        <span className={`text-[13px] font-mono font-medium ${isOpen ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'}`}>
          {title}
        </span>
        {count !== undefined && (
          <span className="text-xs font-mono text-[var(--text-muted)] ml-auto">({count})</span>
        )}
      </button>

      {isOpen && (
        <div className="p-4">
          {children}
        </div>
      )}
    </div>
  );
}

/**
 * TreeView - Nested tree structure
 */
export function TreeView({
  items = [],
  onItemClick,
  className = ''
}) {
  return (
    <div className={`font-mono text-sm ${className}`}>
      {items.map((item, index) => (
        <TreeItem key={item.id || index} item={item} onItemClick={onItemClick} level={0} />
      ))}
    </div>
  );
}

function TreeItem({ item, onItemClick, level = 0 }) {
  const [isOpen, setIsOpen] = useState(item.defaultOpen || false);
  const hasChildren = item.children && item.children.length > 0;

  return (
    <div>
      <div
        className={`
          flex items-center gap-2 py-1.5 px-2 cursor-pointer rounded
          hover:bg-[var(--bg-elevated)] transition-colors
        `}
        style={{ paddingLeft: `${level * 16 + 8}px` }}
        onClick={() => {
          if (hasChildren) {
            setIsOpen(!isOpen);
          }
          onItemClick?.(item);
        }}
      >
        {/* Terminal-style arrow */}
        {hasChildren ? (
          <span className={`text-[10px] font-mono ${isOpen ? 'text-[var(--accent-primary)]' : 'text-[var(--text-tertiary)]'}`}>
            {isOpen ? '▼' : '▶'}
          </span>
        ) : (
          <span className="w-3" />
        )}
        {item.icon && <item.icon size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" />}
        <span className="text-[13px] font-mono text-[var(--text-secondary)]">{item.label}</span>
      </div>

      {hasChildren && isOpen && (
        <div>
          {item.children.map((child, index) => (
            <TreeItem key={child.id || index} item={child} onItemClick={onItemClick} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}
