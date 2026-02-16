import React, { useEffect } from 'react';
import { useEntityDetail } from '../../../hooks';
import {
  FolderTree,
  BookOpen,
  Clock,
  Award,
  Users,
  Edit2,
  Plus,
  GripVertical,
  Eye,
  Trash2,
  Copy,
  Target,
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import {
  Page,
  PageHeader,
  Stack,
  Flex,
  Inline,
  Card,
  CardContent,
  StatsGrid,
  StatCard,
  Badge,
  Button,
  IconButton,
  Title,
  Muted,
  Text,
  Description,
  EmptyState,
  LoadingState,
  Alert,
  EntityLink,
  MiniDatasetSection,
  Toast,
  useToast,
  ConfirmDialog,
  useConfirmDialog,
} from '../../../components/ui';
import {
  MODULE_CATEGORIES,
  SEMESTERS,
  ICON_MAP,
  calculateModuleHours,
} from './components/constants';
import { formatDuration } from '../../../utils/format';
import { getColorHex } from '../../../config/colors';

// Get hex color from Tailwind class (uses centralized color palette)
function getCursusColor(colorClass) {
  const hex = getColorHex(colorClass);
  return hex.startsWith('var(') ? null : hex;
}

export default function CursusDetail() {
  const { entity: currentCursus, loading, id: cursusId, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'cursus',
    fetchAction: 'fetchCursus',
  });
  const { toastProps, showToast } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();
  const { modules, fetchModules, updateModule: apiUpdateModule, deleteModule: apiDeleteModule } = useApiStore();

  useEffect(() => {
    if (modules.length === 0) fetchModules();
  }, [modules.length, fetchModules]);

  const cursusModules = modules
    .filter(m => m.cursusId === cursusId)
    .sort((a, b) => (a.moduleOrder ?? 999) - (b.moduleOrder ?? 999));

  const handleDeleteModule = (id) => {
    showConfirm({
      title: 'Supprimer',
      message: 'Etes-vous sur de vouloir supprimer ce module ?',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await apiDeleteModule(id);
        } catch (error) {
          console.error('Error deleting module:', error);
          showToast(`Erreur: ${error.message}`, 'error');
        }
      }
    });
  };

  const handleModuleDrop = async (dragIndex, dropIndex) => {
    if (dragIndex === dropIndex) return;

    const minIndex = Math.min(dragIndex, dropIndex);
    const maxIndex = Math.max(dragIndex, dropIndex);

    const reorderedModules = [...cursusModules];
    const draggedModule = reorderedModules[dragIndex];
    reorderedModules.splice(dragIndex, 1);
    reorderedModules.splice(dropIndex, 0, draggedModule);

    const modulesToUpdate = reorderedModules
      .slice(minIndex, maxIndex + 1)
      .map((mod, i) => ({ ...mod, moduleOrder: minIndex + i }));

    try {
      await Promise.all(
        modulesToUpdate.map((mod) =>
          apiUpdateModule(mod._id || mod.id, { ...mod, moduleOrder: mod.moduleOrder })
        )
      );
      await fetchModules();
    } catch (err) {
      console.error('Error reordering modules:', err);
      await fetchModules();
    }
  };

  if (loading) {
    return (
      <Page>
        <LoadingState message="Chargement du cursus..." />
      </Page>
    );
  }

  if (!currentCursus) {
    return (
      <Page>
        <EmptyState
          title="Cursus introuvable"
          description="Ce cursus n'existe pas ou a ete supprime."
          action={() => navigate('/modules')}
          actionLabel="Retour aux cursus"
        />
      </Page>
    );
  }

  const CursusIcon = ICON_MAP[currentCursus.icon] || FolderTree;
  const cursusColor = getCursusColor(currentCursus.color);

  const stats = {
    modules: cursusModules.length,
    totalCredits: cursusModules.reduce((sum, m) => sum + (Number(m.credits) || 0), 0),
    totalHours: cursusModules.reduce((sum, m) => sum + calculateModuleHours(m), 0),
    active: cursusModules.filter(m => m.status === 'active').length,
  };

  const renderModule = (module, index) => {
    const category = MODULE_CATEGORIES.find(c => c.id === module.category);
    const CategoryIcon = category?.icon || BookOpen;
    const semester = SEMESTERS.find(s => s.id === module.semester);

    return (
      <Flex gap={4} align="center">
        <Flex className="flex-shrink-0 text-[var(--text-secondary)] cursor-grab active:cursor-grabbing">
          <GripVertical size={14} />
        </Flex>

        <Flex className="w-8 h-8 rounded-lg bg-[var(--bg-secondary)] text-[var(--text-secondary)] text-xs font-mono flex-shrink-0 items-center justify-center">
          #{index + 1}
        </Flex>

        <Flex className={`w-8 h-8 rounded-lg flex-shrink-0 items-center justify-center ${category?.color || 'bg-[var(--bg-secondary)]'}`}>
          <CategoryIcon size={14} className="text-white" />
        </Flex>

        <Stack gap={1} className="flex-1 min-w-0">
          <Flex gap={2} align="center">
            <Title className="truncate text-sm">{module.name}</Title>
            <Muted className="font-mono text-xs">{module.code}</Muted>
            {module.status === 'active' && <Badge variant="success" dot>En cours</Badge>}
          </Flex>
          <Inline gap={4}>
            {semester && <Muted className="text-xs">{semester.label}</Muted>}
            <Muted className="text-xs">{module.credits} credits</Muted>
            <Muted className="text-xs">{calculateModuleHours(module)}h</Muted>
            {module.phases?.length > 0 && <Muted className="text-xs">{module.phases.length} phase(s)</Muted>}
          </Inline>
        </Stack>

        <Inline gap={1} className="flex-shrink-0">
          <IconButton
            icon={Eye}
            onClick={() => navigate(`/modules/${module._id || module.id}`)}
            title="Voir details"
          />
          <IconButton
            icon={Edit2}
            onClick={() => navigate(`/modules/${module._id || module.id}/edit`)}
            title="Modifier"
          />
          <IconButton
            icon={Trash2}
            variant="danger-ghost"
            onClick={() => handleDeleteModule(module._id || module.id)}
            title="Supprimer"
          />
        </Inline>
      </Flex>
    );
  };

  return (
    <Page>
      <PageHeader
        title={
          <Text style={{ color: cursusColor || undefined }}>
            {currentCursus.name}
          </Text>
        }
        subtitle={
          <Inline gap={2}>
            <Badge variant="info">{currentCursus.level}</Badge>
            <Text>-</Text>
            <Text>{formatDuration(currentCursus.durationMonths, currentCursus.duration)}</Text>
          </Inline>
        }
        backAction={() => navigate('/modules')}
        actions={
          <Flex gap={2}>
            <Button
              variant="secondary"
              icon={Edit2}
              onClick={() => navigate(`/cursus/${cursusId}/edit`)}
            >
              Modifier
            </Button>
            <Button
              variant="primary-solid"
              icon={Plus}
              onClick={() => navigate(`/modules/new?cursusId=${cursusId}`)}
            >
              Nouveau module
            </Button>
          </Flex>
        }
      />

      {/* Stats */}
      <StatsGrid columns={4} className="mt-4">
        <StatCard
          icon={BookOpen}
          label="Modules"
          value={stats.modules}
          color="blue"
        />
        <StatCard
          icon={Award}
          label="Credits ECTS"
          value={stats.totalCredits}
          color="purple"
        />
        <StatCard
          icon={Clock}
          label="Volume horaire"
          value={`${stats.totalHours}h`}
          color="orange"
        />
        <StatCard
          icon={Users}
          label="En cours"
          value={stats.active}
          color="green"
        />
      </StatsGrid>

      {/* Description */}
      {currentCursus.description && (
        <Card className="mt-4">
          <CardContent>
            <Stack gap={2}>
              <Title className="text-sm">Description</Title>
              <Description>{currentCursus.description}</Description>
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* Competencies */}
      {currentCursus.competencies?.length > 0 && (
        <Card className="mt-4">
          <CardContent>
            <Stack gap={3}>
              <Flex gap={2} align="center">
                <Target size={14} strokeWidth={1.5} className="text-[var(--text-secondary)]" />
                <Title className="text-sm">Referentiel de competences ({currentCursus.competencies.length})</Title>
              </Flex>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {currentCursus.competencies.map((comp) => {
                  const targetingModules = cursusModules.filter(m =>
                    m.competencyTargets?.some(ct => String(ct.competencyId) === String(comp._id))
                  );
                  return (
                    <Flex key={comp._id} gap={3} align="center" className="p-2 rounded-lg bg-[var(--bg-secondary)]">
                      <Badge variant="default" className="font-mono text-xs">{comp.code}</Badge>
                      <Stack gap={0} className="flex-1 min-w-0">
                        <Title className="text-sm truncate">{comp.name}</Title>
                        <Muted className="text-xs">
                          Seuil: {comp.validationThreshold ?? 10}/20
                          {targetingModules.length > 0 && ` · ${targetingModules.length} module${targetingModules.length > 1 ? 's' : ''}`}
                        </Muted>
                      </Stack>
                      <Badge variant={comp.category === 'technique' ? 'info' : comp.category === 'soft-skills' ? 'warning' : 'default'}>
                        {comp.category || 'technique'}
                      </Badge>
                    </Flex>
                  );
                })}
              </div>
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* Modules list */}
      <div className="mt-6">
        <Alert variant="info" title="Ordre de demarrage" className="mb-4">
          Glissez-deposez les modules pour definir leur ordre de demarrage dans le planning. Les modules peuvent se chevaucher mais commenceront dans cet ordre.
        </Alert>

        <MiniDatasetSection
          title={`Modules du cursus (${cursusModules.length})`}
          icon={BookOpen}
          emptyTitle="Aucun module dans ce cursus"
          emptyDescription="Ajoutez des modules pour structurer votre programme de formation."
          data={cursusModules}
          renderItem={renderModule}
          addPath={`/modules/new?cursusId=${cursusId}`}
          addLabel="Ajouter"
          draggable
          onReorder={handleModuleDrop}
        />
      </div>
      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </Page>
  );
}
