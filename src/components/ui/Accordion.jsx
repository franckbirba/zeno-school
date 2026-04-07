import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';

/**
 * Accordion - Ethereal Campus: tonal layering, no explicit borders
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
    <div className={`bg-[var(--bg-card)] rounded-2xl shadow-ambient overflow-hidden ${className}`}>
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
 * AccordionItem - Single foldable section with tonal shift
 */
export function AccordionItem({
  item,
  isExpanded = false,
  onToggle,
  isLast = false
}) {
  const { title, content, count, icon: Icon } = item;

  return (
    <div>
      <button
        onClick={onToggle}
        className={`
          w-full flex items-center gap-2.5 px-5 py-4 text-left transition-all duration-200
          ${isExpanded ? 'bg-[var(--bg-surface)]' : 'hover:bg-[var(--bg-surface)]'}
        `}
      >
        <ChevronRight
          size={14}
          strokeWidth={1.5}
          className={`transition-transform duration-200 ${isExpanded ? 'rotate-90 text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'}`}
        />
        {Icon && <Icon size={15} strokeWidth={1.5} className={isExpanded ? 'text-[var(--accent-primary)]' : 'text-[var(--text-tertiary)]'} />}
        <span className={`text-sm font-medium ${isExpanded ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'}`}>
          {title}
        </span>
        {count !== undefined && (
          <span className="text-xs text-[var(--text-muted)] ml-auto bg-[var(--bg-surface-high)] px-2 py-0.5 rounded-full">{count}</span>
        )}
      </button>

      {isExpanded && (
        <div className="pl-10 pr-5 pb-4 transition-all duration-300 ease-out">
          {typeof content === 'string' ? (
            <p className="text-sm text-[var(--text-secondary)]">{content}</p>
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
    <div className={`bg-[var(--bg-card)] rounded-2xl shadow-ambient overflow-hidden ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          w-full flex items-center gap-2.5 px-5 py-4 text-left transition-all duration-200
          ${isOpen ? 'bg-[var(--bg-surface)]' : 'hover:bg-[var(--bg-surface)]'}
        `}
      >
        <ChevronRight
          size={14}
          strokeWidth={1.5}
          className={`transition-transform duration-200 ${isOpen ? 'rotate-90 text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'}`}
        />
        <span className={`text-sm font-medium ${isOpen ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'}`}>
          {title}
        </span>
        {count !== undefined && (
          <span className="text-xs text-[var(--text-muted)] ml-auto bg-[var(--bg-surface-high)] px-2 py-0.5 rounded-full">{count}</span>
        )}
      </button>

      {isOpen && (
        <div className="p-5">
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
    <div className={`text-sm ${className}`}>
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
          flex items-center gap-2 py-2 px-3 cursor-pointer rounded-xl
          hover:bg-[var(--bg-surface)] transition-all duration-200
        `}
        style={{ paddingLeft: `${level * 16 + 12}px` }}
        onClick={() => {
          if (hasChildren) {
            setIsOpen(!isOpen);
          }
          onItemClick?.(item);
        }}
      >
        {hasChildren ? (
          <ChevronRight
            size={12}
            strokeWidth={1.5}
            className={`transition-transform duration-200 ${isOpen ? 'rotate-90 text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'}`}
          />
        ) : (
          <span className="w-3" />
        )}
        {item.icon && <item.icon size={14} strokeWidth={1.5} className="text-[var(--text-tertiary)]" />}
        <span className="text-sm text-[var(--text-secondary)]">{item.label}</span>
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
