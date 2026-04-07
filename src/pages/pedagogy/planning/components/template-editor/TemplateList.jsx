import { Flex, Badge, Heading } from '../../../../../components/ui';
import { Layers, Clock } from 'lucide-react';

/**
 * TemplateList - Item de template dans la sidebar
 */
export function TemplateList({ template, isSelected, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`
        w-full text-left p-3 rounded transition-all font-mono
        border border-[var(--border-default)]
        ${isSelected
          ? 'bg-[var(--accent-primary)]/5 border-[var(--accent-primary)] shadow-sm'
          : 'bg-white hover:bg-[var(--bg-elevated)] hover:border-[var(--border-strong)]'
        }
      `}
    >
      <Flex justify="between" align="start" className="mb-2">
        <Heading level={3} className={`text-sm font-medium line-clamp-1 ${isSelected ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'}`}>
          {template.name || 'Sans nom'}
        </Heading>
        <div
          className="w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1"
          style={{ backgroundColor: template.color || '#8B5CF6' }}
        />
      </Flex>

      {template.description && (
        <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mb-2">
          {template.description}
        </p>
      )}

      <Flex gap={2} className="text-xs">
        <Badge variant="neutral" className="text-xs font-mono">
          <Layers size={10} className="mr-1" />
          {template.categories?.length || 0}
        </Badge>
        <Badge variant="neutral" className="text-xs font-mono">
          <Clock size={10} className="mr-1" />
          {template.duration || 'Non défini'}
        </Badge>
      </Flex>
    </button>
  );
}
