import { useState, useCallback } from 'react';
import {
  Stack,
  Flex,
  Button,
  Badge,
  EmptyState,
  Accordion,
  AccordionItem,
} from '../../../../../components/ui';
import { Plus, User, Calendar, Clock, Layers } from 'lucide-react';
import { PhaseSection } from './PhaseSection';
import { PRIORITY_OPTIONS } from '../../../../../config/planning';

/**
 * TemplateDetail - Vue détaillée d'un template avec phases et tâches
 */
export function TemplateDetail({ template, onUpdate }) {
  const [expandedPhases, setExpandedPhases] = useState(
    template.categories.map((_, i) => i) // Expand all by default
  );

  const handleAddPhase = useCallback(() => {
    const newPhase = {
      name: 'Nouvelle Phase',
      color: '#8B5CF6',
      tasks: [],
    };
    onUpdate({
      ...template,
      categories: [...template.categories, newPhase],
    });
  }, [template, onUpdate]);

  const handleUpdatePhase = useCallback((phaseIndex, updates) => {
    const updatedCategories = [...template.categories];
    updatedCategories[phaseIndex] = {
      ...updatedCategories[phaseIndex],
      ...updates,
    };
    onUpdate({
      ...template,
      categories: updatedCategories,
    });
  }, [template, onUpdate]);

  const handleDeletePhase = useCallback((phaseIndex) => {
    const updatedCategories = template.categories.filter((_, i) => i !== phaseIndex);
    onUpdate({
      ...template,
      categories: updatedCategories,
    });
  }, [template, onUpdate]);

  const handleReorderPhases = useCallback((dragIndex, dropIndex) => {
    const updatedCategories = [...template.categories];
    const [removed] = updatedCategories.splice(dragIndex, 1);
    updatedCategories.splice(dropIndex, 0, removed);
    onUpdate({
      ...template,
      categories: updatedCategories,
    });
  }, [template, onUpdate]);

  const togglePhase = useCallback((index) => {
    setExpandedPhases(prev =>
      prev.includes(index)
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  }, []);

  if (template.categories.length === 0) {
    return (
      <EmptyState
        icon={Layers}
        title="Aucune phase définie"
        description="Ajoutez des phases pour structurer votre modèle"
        action={handleAddPhase}
        actionLabel="Ajouter une phase"
        actionIcon={Plus}
      />
    );
  }

  return (
    <Stack gap={3}>
      {template.categories.map((category, phaseIndex) => (
        <PhaseSection
          key={phaseIndex}
          phase={category}
          phaseIndex={phaseIndex}
          isExpanded={expandedPhases.includes(phaseIndex)}
          onToggle={() => togglePhase(phaseIndex)}
          onUpdate={(updates) => handleUpdatePhase(phaseIndex, updates)}
          onDelete={() => handleDeletePhase(phaseIndex)}
        />
      ))}

      {/* Add Phase Button */}
      <button
        onClick={handleAddPhase}
        className="w-full py-3 rounded border-2 border-dashed border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors flex items-center justify-center gap-2 font-mono text-sm font-medium"
      >
        <Plus size={16} />
        Ajouter une phase
      </button>
    </Stack>
  );
}
