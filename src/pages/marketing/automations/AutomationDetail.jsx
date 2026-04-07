import React, { useCallback } from 'react';
import { useEntityDetail } from '../../../hooks/useEntityDetail';
import { useURLTab } from '../../../hooks/useURLState';
import { useApiStore } from '../../../store/apiStore';
import {
  Page, PageHeader, PageBreadcrumb,
  Card, CardContent,
  Button, IconButton,
  Badge, StatusBadge, Text, Strong, Caption, Muted, Heading,
  Stack, Flex, Inline, Grid, Divider,
  Tabs, Tab, TabPanel,
  LoadingState, EmptyState,
  Toggle,
  StatCard, StatsGrid,
  ContentGrid, ContentRow,
  DataTable,
  useToast,
} from '../../../components/ui';
import {
  Edit2, Play, Pause, Zap, Clock, Activity, BarChart3,
  CheckCircle, XCircle, AlertTriangle, Calendar,
} from 'lucide-react';
import WorkflowBuilder from './components/WorkflowBuilder';
import FlowCanvas from './components/FlowCanvas';

const STATUS_MAP = {
  active: { label: 'Active', variant: 'success' },
  paused: { label: 'En pause', variant: 'warning' },
  draft: { label: 'Brouillon', variant: 'default' },
  archived: { label: 'Archivee', variant: 'muted' },
};

// Execution history columns
const executionColumns = [
  { key: 'executedAt', label: 'Date', format: 'dateTime', width: '20%' },
  {
    key: 'status',
    label: 'Statut',
    width: '12%',
    render: (row) => {
      const Icon = row.status === 'success' ? CheckCircle : row.status === 'error' ? XCircle : AlertTriangle;
      const color = row.status === 'success' ? 'text-emerald-600' : row.status === 'error' ? 'text-red-600' : 'text-amber-600';
      return (
        <Inline gap={1} align="center">
          <Icon size={18} className={color} />
          <Text className={color}>{row.status === 'success' ? 'Succes' : row.status === 'error' ? 'Erreur' : 'Partiel'}</Text>
        </Inline>
      );
    },
  },
  { key: 'entityName', label: 'Entite', width: '25%' },
  { key: 'actionsExecuted', label: 'Actions', width: '10%' },
  { key: 'duration', label: 'Duree', width: '10%' },
  {
    key: 'error',
    label: 'Erreur',
    width: '23%',
    render: (row) => row.error ? <Caption className="text-red-600">{row.error}</Caption> : <Muted>--</Muted>,
  },
];

function WorkflowTab({ automation }) {
  const [viewMode, setViewMode] = React.useState('canvas');

  return (
    <Stack gap={4} className="py-4">
      <Flex justify="end" gap={2}>
        <Button
          size="sm"
          variant={viewMode === 'canvas' ? 'primary' : 'ghost'}
          onClick={() => setViewMode('canvas')}
        >
          Canvas
        </Button>
        <Button
          size="sm"
          variant={viewMode === 'list' ? 'primary' : 'ghost'}
          onClick={() => setViewMode('list')}
        >
          Liste
        </Button>
      </Flex>

      {viewMode === 'canvas' ? (
        <FlowCanvas
          trigger={automation.trigger || { type: 'status_change', config: {} }}
          actions={automation.actions || []}
          onActionsChange={() => {}}
          readOnly
        />
      ) : (
        <WorkflowBuilder
          trigger={automation.trigger || { type: 'status_change', config: {} }}
          actions={automation.actions || []}
          onTriggerChange={() => {}}
          onActionsChange={() => {}}
          readOnly
        />
      )}
    </Stack>
  );
}

function ExecutionsTab({ automation }) {
  const executions = automation.executions || [];

  if (executions.length === 0) {
    return (
      <div className="py-6">
        <EmptyState
          icon={Activity}
          title="Aucune execution"
          description="Cette automation n a pas encore ete executee."
        />
      </div>
    );
  }

  return (
    <div className="py-4">
      <DataTable
        columns={executionColumns}
        data={executions}
      />
    </div>
  );
}

function AnalyticsTab({ automation }) {
  const stats = automation.stats || {};

  return (
    <Stack gap={6} className="py-4">
      <StatsGrid>
        <StatCard
          title="Executions totales"
          value={stats.totalExecutions || 0}
          icon={Activity}
        />
        <StatCard
          title="Taux de succes"
          value={`${stats.successRate || 0}%`}
          icon={CheckCircle}
          color="success"
        />
        <StatCard
          title="Entites traitees"
          value={stats.entitiesProcessed || 0}
          icon={Zap}
        />
        <StatCard
          title="Derniere execution"
          value={stats.lastRunAt ? new Date(stats.lastRunAt).toLocaleDateString('fr-FR') : '--'}
          icon={Clock}
        />
      </StatsGrid>

      <Grid cols={2} gap={4}>
        <Card>
          <CardContent>
            <Heading level={4} className="mb-3">Executions par jour (7 derniers jours)</Heading>
            <Muted>Graphique a venir</Muted>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Heading level={4} className="mb-3">Actions les plus executees</Heading>
            <Muted>Graphique a venir</Muted>
          </CardContent>
        </Card>
      </Grid>
    </Stack>
  );
}

export default function AutomationDetail() {
  const { entity: automation, loading, id, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'automations',
    fetchAction: 'fetchAutomations',
  });

  const [tab, setTab] = useURLTab('workflow');
  const updateAutomation = useApiStore(s => s.updateAutomation);
  const { showToast } = useToast();

  const handleToggleStatus = useCallback(async () => {
    if (!automation) return;
    const newStatus = automation.status === 'active' ? 'paused' : 'active';
    try {
      await updateAutomation(id, { status: newStatus });
      showToast(`Automation ${newStatus === 'active' ? 'activee' : 'mise en pause'}`, 'success');
    } catch {
      showToast('Erreur lors de la mise a jour', 'error');
    }
  }, [automation, id, updateAutomation, showToast]);

  if (loading || !automation) {
    return <Page><LoadingState message="Chargement de l automation..." /></Page>;
  }

  const statusInfo = STATUS_MAP[automation.status] || STATUS_MAP.draft;

  return (
    <Page>

      <PageHeader
        title={automation.name}
        subtitle={automation.description}
        backAction={() => navigate(-1)}
        actions={
          <Inline gap={2}>
            <Inline gap={2} align="center">
              <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
              <Button
                variant="secondary"
                icon={automation.status === 'active' ? Pause : Play}
                size="sm"
                onClick={handleToggleStatus}
              >
                {automation.status === 'active' ? 'Pause' : 'Activer'}
              </Button>
            </Inline>
            <Button
              icon={Edit2}
              variant="primary-solid"
              size="sm"
              onClick={() => navigate(`/marketing/automations/${id}/edit`)}
            >
              Modifier
            </Button>
          </Inline>
        }
      />

      <Card>
        <Tabs value={tab} onChange={setTab}>
          <Tab value="workflow" icon={Zap}>Workflow</Tab>
          <Tab value="executions" icon={Activity}>Executions</Tab>
          <Tab value="analytics" icon={BarChart3}>Analytique</Tab>
        </Tabs>
      </Card>

      {tab === 'workflow' && <WorkflowTab automation={automation} />}
      {tab === 'executions' && <ExecutionsTab automation={automation} />}
      {tab === 'analytics' && <AnalyticsTab automation={automation} />}
    </Page>
  );
}
