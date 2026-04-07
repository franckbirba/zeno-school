import React from 'react';
import {
  Flex,
  Stack,
  Inline,
  Card,
  Badge,
  IconButton,
  InfoRow,
  Description,
  Title,
  Muted,
  Caption,
  Text,
  EntityLink,
} from '../../../../components/ui';
import {
  BookOpen,
  Clock,
  Users,
  Award,
  Eye,
  Edit2,
  Trash2,
} from 'lucide-react';
import { MODULE_CATEGORIES, SEMESTERS, calculateModuleHours } from './constants';

function ModuleCard({ module, passRate, onView, onEdit, onDelete }) {
  if (!module) return null;

  const moduleCategory = module.category || 'programming';
  const category = MODULE_CATEGORIES.find(c => c.id === moduleCategory);
  const CategoryIcon = category?.icon || BookOpen;

  const statusConfig = {
    active: { label: 'En cours', variant: 'success' },
    upcoming: { label: 'A venir', variant: 'info' },
    completed: { label: 'Termine', variant: 'default' },
  };
  const status = statusConfig[module.status] || statusConfig.upcoming;

  return (
    <Card className="py-4 border-b border-gray-100 group">
      <Flex justify="between" align="start" className="mb-2">
        <Inline gap={3}>
          <Flex className="w-9 h-9 bg-gray-50 rounded-lg">
            <CategoryIcon size={18} strokeWidth={1.5} className="text-gray-600" />
          </Flex>
          <Stack gap={0}>
            <Muted className="font-mono">{module.code}</Muted>
            <EntityLink
              type="module"
              entity={module}
              variant="plain"
              className="font-semibold group-hover:text-[var(--accent-primary)] transition-colors"
            />
          </Stack>
        </Inline>
        <Badge variant={status.variant} dot>{status.label}</Badge>
      </Flex>

      <Description className="mb-3 line-clamp-2">{module.description}</Description>

      <Inline gap={6} className="mb-3">
        <InfoRow icon={Award}>{module.credits || 0} credits</InfoRow>
        <InfoRow icon={Clock}>{calculateModuleHours(module)}h</InfoRow>
        <InfoRow icon={Users}>{module.enrolledStudents || 0}</InfoRow>
      </Inline>

      <Flex justify="between" className="mb-2">
        <Caption>{category?.label || 'N/A'}</Caption>
        <Caption>{SEMESTERS.find(s => s.id === module.semester)?.label || module.semester}</Caption>
      </Flex>

      {module.averageGrade && (
        <Inline gap={2} className="mb-2">
          <Text variant="body" muted>Moyenne:</Text>
          <Text variant="value" className="text-primary-600">{module.averageGrade}/20</Text>
        </Inline>
      )}

      {passRate != null && (
        <Inline gap={2} className="mb-2">
          <Badge variant={passRate >= 50 ? 'success' : 'error'} dot>
            {passRate}% reussite
          </Badge>
        </Inline>
      )}

      <Flex justify="between" className="pt-2">
        <Muted>{module.instructor || 'N/A'}</Muted>
        <Inline gap={1}>
          <IconButton icon={Eye} onClick={() => onView(module)} />
          <IconButton icon={Edit2} onClick={() => onEdit(module)} />
          <IconButton icon={Trash2} variant="danger-ghost" onClick={() => onDelete(module._id || module.id)} />
        </Inline>
      </Flex>
    </Card>
  );
}

export default ModuleCard;
