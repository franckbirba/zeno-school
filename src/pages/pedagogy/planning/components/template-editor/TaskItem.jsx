import { useState, useCallback } from 'react';
import {
  Stack,
  Flex,
  Badge,
  Button,
  IconButton,
  Input,
  Textarea,
  Select,
  FormField,
  Grid,
  Heading,
} from '../../../../../components/ui';
import { User, Calendar, Clock, Edit, Trash2, Check, X } from 'lucide-react';
import { PRIORITY_OPTIONS, LEAD_OPTIONS } from '../../../../../config/planning';

/**
 * TaskItem - Item de tâche avec édition inline
 */
export function TaskItem({ task, taskIndex, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTask, setEditedTask] = useState(task);

  const handleSave = useCallback(() => {
    onUpdate(editedTask);
    setIsEditing(false);
  }, [editedTask, onUpdate]);

  const handleCancel = useCallback(() => {
    setEditedTask(task);
    setIsEditing(false);
  }, [task]);

  const getPriorityVariant = (priority) => {
    switch (priority) {
      case 'critical':
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'neutral';
      default:
        return 'neutral';
    }
  };

  if (isEditing) {
    return (
      <div className="p-3 rounded border border-[var(--accent-primary)] bg-[var(--accent-primary)]/5">
        <Stack gap={3}>
          <Flex justify="between" align="start">
            <Input
              value={editedTask.title}
              onChange={(e) => setEditedTask({ ...editedTask, title: e.target.value })}
              placeholder="Titre de la tâche"
              className="flex-1 text-sm font-medium font-mono"
              autoFocus
            />
            <Flex gap={1} className="ml-3">
              <IconButton
                icon={Check}
                variant="ghost"
                size="sm"
                onClick={handleSave}
              />
              <IconButton
                icon={X}
                variant="ghost"
                size="sm"
                onClick={handleCancel}
              />
            </Flex>
          </Flex>

          <Textarea
            value={editedTask.description}
            onChange={(e) => setEditedTask({ ...editedTask, description: e.target.value })}
            rows={2}
            placeholder="Description de la tâche"
            className="text-sm font-mono"
          />

          <Grid cols={2} gap={2}>
            <FormField label="Responsable" className="text-xs">
              <Select
                value={editedTask.lead}
                onChange={(e) => setEditedTask({ ...editedTask, lead: e.target.value })}
                className="text-sm font-mono"
              >
                {LEAD_OPTIONS.map(lead => (
                  <option key={lead} value={lead}>{lead}</option>
                ))}
              </Select>
            </FormField>

            <FormField label="Priorité" className="text-xs">
              <Select
                value={editedTask.priority}
                onChange={(e) => setEditedTask({ ...editedTask, priority: e.target.value })}
                className="text-sm font-mono"
              >
                {PRIORITY_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </Select>
            </FormField>
          </Grid>

          <Grid cols={2} gap={2}>
            <FormField label="Début (relatif)" className="text-xs">
              <Input
                value={editedTask.startOffset}
                onChange={(e) => setEditedTask({ ...editedTask, startOffset: e.target.value })}
                placeholder="J+0"
                className="text-sm font-mono"
              />
            </FormField>

            <FormField label="Durée" className="text-xs">
              <Input
                type="number"
                min="1"
                value={editedTask.durationValue || 7}
                onChange={(e) => setEditedTask({ ...editedTask, durationValue: parseInt(e.target.value) || 1 })}
                placeholder="7"
                className="text-sm font-mono"
              />
            </FormField>

            <FormField label="Unité" className="text-xs">
              <Select
                value={editedTask.durationUnit || 'days'}
                onChange={(e) => setEditedTask({ ...editedTask, durationUnit: e.target.value })}
                className="text-sm font-mono"
              >
                <option value="days">Jours</option>
                <option value="weeks">Semaines</option>
                <option value="months">Mois</option>
              </Select>
            </FormField>
          </Grid>

          <Flex justify="end">
            <Button
              variant="danger-ghost"
              size="sm"
              icon={Trash2}
              onClick={onDelete}
            >
              Supprimer
            </Button>
          </Flex>
        </Stack>
      </div>
    );
  }

  return (
    <div className="p-3 rounded border border-[var(--border-default)] bg-white hover:border-[var(--border-strong)] transition-colors group">
      <Flex justify="between" align="start">
        <Stack gap={2} className="flex-1">
          <Heading level={4} className="text-sm font-medium font-mono text-[var(--text-primary)]">
            {task.title}
          </Heading>

          {task.description && (
            <p className="text-xs font-mono text-[var(--text-secondary)] line-clamp-2">
              {task.description}
            </p>
          )}

          <Flex gap={2} wrap className="mt-1">
            <Badge variant="neutral" className="text-xs font-mono">
              <User size={10} className="mr-1" />
              {task.lead}
            </Badge>
            <Badge variant="neutral" className="text-xs font-mono">
              <Calendar size={10} className="mr-1" />
              Début: {task.startOffset || 'J+0'}
            </Badge>
            <Badge variant="neutral" className="text-xs font-mono">
              <Clock size={10} className="mr-1" />
              {task.durationValue || task.estimatedHours || 0}{' '}
              {task.durationUnit === 'days' ? 'j' : task.durationUnit === 'weeks' ? 'sem' : task.durationUnit === 'months' ? 'mois' : 'j'}
            </Badge>
            <Badge variant={getPriorityVariant(task.priority)} className="text-xs font-mono">
              {PRIORITY_OPTIONS.find(p => p.value === task.priority)?.label}
            </Badge>
          </Flex>
        </Stack>

        <IconButton
          icon={Edit}
          variant="ghost"
          size="sm"
          onClick={() => setIsEditing(true)}
          className="opacity-0 group-hover:opacity-100 transition-opacity"
        />
      </Flex>
    </div>
  );
}
