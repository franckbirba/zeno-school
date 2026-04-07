import { useMemo } from 'react';
import { useEntityDetail } from '../../hooks/useEntityDetail';
import { useURLTab } from '../../hooks/useURLState';
import { useApiStore } from '../../store/apiStore';
import Dataset from '../../components/dataset/Dataset';
import RetroGanttView from './components/RetroGanttView';
import {
  Page,
  PageHeader,
  Card,
  Stack,
  Flex,
  Tabs,
  Tab,
  TabPanel,
  Badge,
  StatCard,
  StatsGrid,
  Divider,
  LoadingState,
  Text,
  LabelValue,
  Muted,
} from '../../components/ui';
import {
  GanttChartSquare,
  ListTodo,
  Settings,
  CheckCircle2,
  PlayCircle,
  AlertCircle,
  Clock,
  TrendingUp,
  Edit,
  Calendar,
  User,
} from 'lucide-react';

/**
 * RetroProjectDetail - Detail page for a retro-planning project
 *
 * URL: /retro-planning/:id
 * Pattern: useEntityDetail + useURLTab + embedded Dataset for tasks
 */
export default function RetroProjectDetail() {
  const { entity: project, loading, id, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'retroProjects',
    fetchAction: 'fetchRetroProjects',
  });

  const [activeTab, setActiveTab] = useURLTab('taches');
  const updateRetroTask = useApiStore((s) => s.updateRetroTask);
  const deleteRetroTask = useApiStore((s) => s.deleteRetroTask);
  const retroTasks = useApiStore((s) => s.retroTasks);

  // Compute stats for this project's tasks
  const stats = useMemo(() => {
    if (!id || !retroTasks) return null;
    const projectTasks = retroTasks.filter(
      (t) => String(t.projectId) === String(id)
    );
    const total = projectTasks.length;
    if (total === 0) return { total: 0, completed: 0, inProgress: 0, overdue: 0, avgProgress: 0 };

    const completed = projectTasks.filter((t) => t.status === 'terminé').length;
    const inProgress = projectTasks.filter((t) => t.status === 'en cours').length;
    const overdue = projectTasks.filter((t) => t.status === 'en retard').length;
    const avgProgress = Math.round(
      projectTasks.reduce((sum, t) => sum + (t.progress || 0), 0) / total
    );

    return { total, completed, inProgress, overdue, avgProgress };
  }, [id, retroTasks]);

  // Handle Dataset actions (kanban drag-drop, delete)
  const handleAction = async (action, payload) => {
    if (action === 'updateField' && payload) {
      try {
        await updateRetroTask(payload.id, { [payload.field]: payload.value });
      } catch (err) {
        console.error('Error updating task:', err);
      }
    }
    if (action === 'deleteRetroTask' && payload) {
      try {
        await deleteRetroTask(payload._id || payload.id);
      } catch (err) {
        console.error('Error deleting task:', err);
      }
    }
  };

  if (loading || !project) {
    return (
      <Page>
        <LoadingState message="Chargement du projet..." />
      </Page>
    );
  }

  const statusConfig = {
    'en cours': { label: 'En cours', variant: 'info' },
    'terminé': { label: 'Terminé', variant: 'success' },
    'suspendu': { label: 'Suspendu', variant: 'warning' },
  };
  const statusInfo = statusConfig[project.status] || { label: project.status, variant: 'default' };

  return (
    <Page>
      <PageHeader
        title={project.name}
        subtitle={project.description}
        icon={GanttChartSquare}
        backAction={() => navigate(-1)}
        actions={
          <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
        }
      />

      {/* Project info bar */}
      <Flex gap={4} className="mt-3 mb-5 text-base text-[var(--text-secondary)]">
        {project.startDate && (
          <Flex gap={1} align="center">
            <Calendar size={18} strokeWidth={1.5} />
            <span>
              {new Date(project.startDate).toLocaleDateString('fr-FR')}
              {project.endDate && ` - ${new Date(project.endDate).toLocaleDateString('fr-FR')}`}
            </span>
          </Flex>
        )}
        {project.manager && (
          <Flex gap={1} align="center">
            <User size={18} strokeWidth={1.5} />
            <span>{project.manager}</span>
          </Flex>
        )}
      </Flex>

      {/* Stats */}
      {stats && stats.total > 0 && (
        <StatsGrid columns={5} className="mb-5">
          <StatCard icon={ListTodo} label="Total" value={stats.total} color="gray" />
          <StatCard icon={CheckCircle2} label="Terminees" value={stats.completed} color="green" />
          <StatCard icon={PlayCircle} label="En cours" value={stats.inProgress} color="primary" />
          <StatCard icon={AlertCircle} label="En retard" value={stats.overdue} color="red" />
          <StatCard icon={TrendingUp} label="Avancement" value={`${stats.avgProgress}%`} color="primary" />
        </StatsGrid>
      )}

      {/* Tabs */}
      <Card className="mb-5 rounded-2xl">
        <Tabs value={activeTab} onChange={setActiveTab}>
          <Tab value="taches" icon={ListTodo}>Tâches</Tab>
          <Tab value="parametres" icon={Settings}>Paramètres</Tab>
        </Tabs>
      </Card>

      {/* Tab content */}
      <TabPanel value="taches" activeValue={activeTab}>
        <Dataset
          configId="retroTasks"
          parentId={id}
          parentField="projectId"
          embedded
          customViews={{ RetroGanttView }}
          onAction={handleAction}
        />
      </TabPanel>

      <TabPanel value="parametres" activeValue={activeTab}>
        <Card className="rounded-2xl">
          <Stack gap={4} className="p-6">
            <Text className="text-xl font-bold font-display mb-2">Informations du projet</Text>
            <Stack gap={3}>
              <LabelValue label="ID" value={<Muted className="font-mono text-xs">{project._id || project.id}</Muted>} />
              <Divider />
              <LabelValue label="Statut" value={<Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>} />
              <Divider />
              <LabelValue label="Responsable" value={project.manager || '-'} />
              <Divider />
              <LabelValue label="Date de début" value={project.startDate ? new Date(project.startDate).toLocaleDateString('fr-FR') : '-'} />
              <Divider />
              <LabelValue label="Date de fin" value={project.endDate ? new Date(project.endDate).toLocaleDateString('fr-FR') : '-'} />
              {project.color && (
                <>
                  <Divider />
                  <LabelValue
                    label="Couleur"
                    value={
                      <Flex gap={2} align="center">
                        <Flex className="w-4 h-4 rounded" style={{ backgroundColor: project.color }} />
                        <Muted className="font-mono text-xs">{project.color}</Muted>
                      </Flex>
                    }
                  />
                </>
              )}
            </Stack>
          </Stack>
        </Card>
      </TabPanel>
    </Page>
  );
}
