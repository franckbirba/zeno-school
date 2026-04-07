import { useState, useCallback } from 'react';
import {
  Stack,
  Flex,
  Button,
  IconButton,
  Input,
  Badge,
  Heading,
  MiniDatasetSection,
} from '../../../../../components/ui';
import { Plus, Trash2, Edit, Check, X, GripVertical } from 'lucide-react';
import { TaskItem } from './TaskItem';

/**
 * PhaseSection - Section collapsible pour une phase avec ses tâches
 */
export function PhaseSection({
  phase,
  phaseIndex,
  isExpanded,
  onToggle,
  onUpdate,
  onDelete,
}) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState(phase.name);
  const [editedColor, setEditedColor] = useState(phase.color);
  const [editedStartOffset, setEditedStartOffset] = useState(phase.startOffset || 'J+0');

  const handleSaveName = useCallback(() => {
    onUpdate({ name: editedName, color: editedColor, startOffset: editedStartOffset });
    setIsEditingName(false);
  }, [editedName, editedColor, editedStartOffset, onUpdate]);

  const handleCancelEdit = useCallback(() => {
    setEditedName(phase.name);
    setEditedColor(phase.color);
    setEditedStartOffset(phase.startOffset || 'J+0');
    setIsEditingName(false);
  }, [phase.name, phase.color, phase.startOffset]);

  const handleAddTask = useCallback(() => {
    const newTask = {
      title: 'Nouvelle Tâche',
      description: '',
      lead: 'Pédago',
      startOffset: 'J+0',
      durationValue: 7,
      durationUnit: 'days',
      priority: 'medium',
      tags: [],
      dependencies: [],
    };
    onUpdate({
      tasks: [...phase.tasks, newTask],
    });
  }, [phase.tasks, onUpdate]);

  const handleUpdateTask = useCallback((taskIndex, updates) => {
    const updatedTasks = [...phase.tasks];
    updatedTasks[taskIndex] = {
      ...updatedTasks[taskIndex],
      ...updates,
    };
    onUpdate({ tasks: updatedTasks });
  }, [phase.tasks, onUpdate]);

  const handleDeleteTask = useCallback((taskIndex) => {
    const updatedTasks = phase.tasks.filter((_, i) => i !== taskIndex);
    onUpdate({ tasks: updatedTasks });
  }, [phase.tasks, onUpdate]);

  const handleReorderTasks = useCallback((dragIndex, dropIndex) => {
    const updatedTasks = [...phase.tasks];
    const [removed] = updatedTasks.splice(dragIndex, 1);
    updatedTasks.splice(dropIndex, 0, removed);
    onUpdate({ tasks: updatedTasks });
  }, [phase.tasks, onUpdate]);

  return (
    <div className="bg-white border border-[var(--border-default)] rounded overflow-hidden">
      {/* Phase Header */}
      <div
        className={`px-4 py-3 border-b border-[var(--border-default)] cursor-pointer transition-colors ${isExpanded ? 'bg-[var(--bg-surface)]' : 'hover:bg-[var(--bg-surface)]'
          }`}
        onClick={() => !isEditingName && onToggle()}
      >
        {isEditingName ? (
          <Stack gap={2} onClick={(e) => e.stopPropagation()}>
            <Flex gap={2} align="center">
              <Input
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                className="flex-1 text-sm font-medium"
                placeholder="Nom de la phase"
                autoFocus
              />
              <div className="relative w-20">
                <input
                  type="color"
                  value={editedColor}
                  onChange={(e) => setEditedColor(e.target.value)}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <div
                  className="h-8 rounded border border-[var(--border-default)] flex items-center justify-center cursor-pointer"
                  style={{ backgroundColor: editedColor }}
                >
                  <div className="w-4 h-4 rounded-full bg-white/30 backdrop-blur-sm" />
                </div>
              </div>
            </Flex>
            <Flex gap={2} align="center">
              <span className="text-xs text-[var(--text-secondary)] font-mono whitespace-nowrap">Démarre à:</span>
              <Input
                value={editedStartOffset}
                onChange={(e) => setEditedStartOffset(e.target.value)}
                className="w-24 text-sm font-mono"
                placeholder="J+0"
              />
              <Flex gap={1} className="ml-auto">
                <IconButton
                  icon={Check}
                  variant="ghost"
                  size="sm"
                  onClick={handleSaveName}
                />
                <IconButton
                  icon={X}
                  variant="ghost"
                  size="sm"
                  onClick={handleCancelEdit}
                />
              </Flex>
            </Flex>
          </Stack>
        ) : (
          <Flex justify="between" align="center">
            <Flex gap={2} align="center">
              <span className={`text-xs font-mono ${isExpanded ? 'text-[var(--accent-primary)]' : 'text-[var(--text-tertiary)]'}`}>
                {isExpanded ? '▼' : '▶'}
              </span>
              <div
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: phase.color }}
              />
              <Heading level={3} className="text-sm font-medium font-mono text-[var(--text-primary)]">
                {phase.name}
              </Heading>
              <span className="text-xs font-mono text-[var(--text-muted)]">
                ({phase.tasks.length})
              </span>
              {phase.startOffset && (
                <Badge variant="neutral" className="text-xs font-mono">
                  Début: {phase.startOffset}
                </Badge>
              )}
            </Flex>

            <Flex gap={1} onClick={(e) => e.stopPropagation()}>
              <IconButton
                icon={Edit}
                variant="ghost"
                size="sm"
                onClick={() => setIsEditingName(true)}
              />
              <IconButton
                icon={Trash2}
                variant="danger-ghost"
                size="sm"
                onClick={onDelete}
              />
            </Flex>
          </Flex>
        )}
      </div>

      {/* Tasks List */}
      {isExpanded && (
        <div className="p-4">
          {phase.tasks.length === 0 ? (
            <div className="text-center py-8 text-[var(--text-secondary)]">
              <p className="text-sm font-mono mb-3">Aucune tâche dans cette phase</p>
              <Button
                variant="primary-solid"
                icon={Plus}
                onClick={handleAddTask}
                size="sm"
              >
                Ajouter la première tâche
              </Button>
            </div>
          ) : (
            <Stack gap={2}>
              {phase.tasks.map((task, taskIndex) => (
                <TaskItem
                  key={taskIndex}
                  task={task}
                  taskIndex={taskIndex}
                  onUpdate={(updates) => handleUpdateTask(taskIndex, updates)}
                  onDelete={() => handleDeleteTask(taskIndex)}
                />
              ))}

              {/* Add Task Button */}
              <button
                onClick={handleAddTask}
                className="w-full py-2.5 rounded border border-dashed border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors flex items-center justify-center gap-2 font-mono text-sm font-medium"
              >
                <Plus size={18} />
                Ajouter une tâche
              </button>
            </Stack>
          )}
        </div>
      )}
    </div>
  );
}
