import React from 'react';
import {
  Flex,
  Stack,
  Inline,
  Modal,
  ContentGrid,
  LabelValue,
  ActionBar,
  InfoRow,
  Description,
  Title,
  Muted,
  Button,
  Strong,
} from '../../../../components/ui';
import {
  BookOpen,
  Clock,
  Users,
  Award,
  CheckCircle,
  BarChart3,
  FileText,
} from 'lucide-react';
import { MODULE_CATEGORIES, SEMESTERS, calculateModuleHours } from './constants';

function ModuleDetailModal({ module, onClose }) {
  if (!module) return null;

  const category = MODULE_CATEGORIES.find(c => c.id === module.category);
  const CategoryIcon = category?.icon || BookOpen;

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={module.name}
      subtitle={`${module.code} - ${category?.label || 'N/A'} - ${SEMESTERS.find(s => s.id === module.semester)?.label || module.semester}`}
      size="lg"
      footer={
        <ActionBar>
          <Button variant="ghost" icon={FileText}>Voir les notes</Button>
          <Button variant="primary-solid" onClick={onClose}>Fermer</Button>
        </ActionBar>
      }
    >
      <Stack gap={5}>
        <Flex gap={8}>
          <Stack gap={1}>
            <InfoRow icon={Award}>
              <Muted className="uppercase tracking-wide">Credits</Muted>
            </InfoRow>
            <Strong className="text-lg">{module.credits || 0}</Strong>
          </Stack>
          <Stack gap={1}>
            <InfoRow icon={Clock}>
              <Muted className="uppercase tracking-wide">Heures</Muted>
            </InfoRow>
            <Strong className="text-lg">{calculateModuleHours(module)}h</Strong>
          </Stack>
          <Stack gap={1}>
            <InfoRow icon={Users}>
              <Muted className="uppercase tracking-wide">Inscrits</Muted>
            </InfoRow>
            <Strong className="text-lg">{module.enrolledStudents || 0}</Strong>
          </Stack>
          <Stack gap={1}>
            <InfoRow icon={BarChart3}>
              <Muted className="uppercase tracking-wide">Moyenne</Muted>
            </InfoRow>
            <Strong className="text-lg">{module.averageGrade || '-'}</Strong>
          </Stack>
        </Flex>

        <Stack gap={1}>
          <Title>Description</Title>
          <Description>{module.description || 'Aucune description'}</Description>
        </Stack>

        {module.objectives && module.objectives.length > 0 && (
          <Stack gap={2}>
            <Title>Objectifs pedagogiques</Title>
            <Stack gap={1.5}>
              {module.objectives.map((obj, i) => (
                <Inline key={i} gap={2} align="start">
                  <CheckCircle size={14} strokeWidth={1.5} className="text-green-500 mt-0.5 flex-shrink-0" />
                  <Description>{obj}</Description>
                </Inline>
              ))}
            </Stack>
          </Stack>
        )}

        <ContentGrid columns={2}>
          <LabelValue label="Responsable" value={module.instructor || 'N/A'} />
          <LabelValue
            label="Promotions"
            value={
              module.promotions && module.promotions.length > 0
                ? module.promotions.join(', ')
                : 'Aucune'
            }
          />
        </ContentGrid>
      </Stack>
    </Modal>
  );
}

export default ModuleDetailModal;
