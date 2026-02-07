import { useState, useMemo } from 'react';
import { usePlanningStore } from '../../../store/planningStore';
import { LEAD_OPTIONS } from '../../../data/planningTemplates';
import {
  Page,
  PageHeader,
  Grid,
  Stack,
  Flex,
  Inline,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  StatCard,
  StatsGrid,
  EmptyState,
  Select,
  ProgressBar,
  Badge,
  Text,
  Caption,
  Small,
} from '../../../components/ui';
import {
  Users,
  Clock,
  AlertCircle,
  CheckCircle2,
  PlayCircle,
  TrendingUp,
  Calendar,
  ListTodo,
  BarChart3,
  Target,
} from 'lucide-react';

export default function TeamDashboard() {
  const {
    tasks,
    projects,
    getTasksByLead,
    getOverdueTasks,
    getUpcomingTasks,
    getTeamWorkload,
  } = usePlanningStore();

  const [selectedTeam, setSelectedTeam] = useState(LEAD_OPTIONS[0]);

  // Team workload data
  const teamWorkload = useMemo(() => getTeamWorkload(), [tasks]);

  // Current team stats
  const teamTasks = useMemo(() => getTasksByLead(selectedTeam), [selectedTeam, tasks]);
  const teamOverdue = useMemo(
    () => getOverdueTasks().filter(t => t.lead === selectedTeam),
    [selectedTeam, tasks]
  );
  const teamUpcoming = useMemo(
    () => getUpcomingTasks(7).filter(t => t.lead === selectedTeam),
    [selectedTeam, tasks]
  );

  const teamStats = useMemo(() => {
    const total = teamTasks.length;
    if (total === 0) {
      return {
        total: 0,
        completed: 0,
        inProgress: 0,
        notStarted: 0,
        overdue: 0,
        completionRate: 0,
        estimatedHours: 0,
      };
    }

    const completed = teamTasks.filter(t => t.status === 'termine').length;
    const inProgress = teamTasks.filter(t => t.status === 'en cours').length;
    const notStarted = teamTasks.filter(t => t.status === 'non demarre').length;
    const overdue = teamTasks.filter(t => t.status === 'en retard').length;
    const estimatedHours = teamTasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0);

    return {
      total,
      completed,
      inProgress,
      notStarted,
      overdue,
      completionRate: Math.round((completed / total) * 100),
      estimatedHours,
    };
  }, [teamTasks]);

  // Group upcoming tasks by project
  const upcomingByProject = useMemo(() => {
    return teamUpcoming.reduce((acc, task) => {
      const project = projects.find(p => p.id === task.projectId);
      const projectName = project?.name || 'Sans projet';

      if (!acc[projectName]) {
        acc[projectName] = [];
      }
      acc[projectName].push(task);
      return acc;
    }, {});
  }, [teamUpcoming, projects]);

  const maxWorkload = Math.max(...teamWorkload.map(t => t.total), 1);

  return (
    <Page>
      <PageHeader
        title="Dashboard Equipe"
        subtitle="Suivi des taches et charge de travail par equipe"
        actions={
          <Select
            value={selectedTeam}
            onChange={(e) => setSelectedTeam(e.target.value)}
          >
            {LEAD_OPTIONS.map(team => (
              <option key={team} value={team}>{team}</option>
            ))}
          </Select>
        }
      />

      <StatsGrid columns={4}>
        <StatCard icon={ListTodo} label="Total Taches" value={teamStats.total} color="primary" />
        <StatCard icon={CheckCircle2} label="Terminees" value={teamStats.completed} color="green" subValue={`${teamStats.completionRate}% de reussite`} />
        <StatCard icon={PlayCircle} label="En Cours" value={teamStats.inProgress} color="blue" />
        <StatCard icon={AlertCircle} label="En Retard" value={teamStats.overdue} color="red" />
      </StatsGrid>

      <Grid columns={3} gap={6}>
        <Card bordered className="col-span-2">
          <CardHeader>
            <Flex justify="between">
              <CardTitle>Prochaines Taches (7 jours)</CardTitle>
              <Badge variant="info">{teamUpcoming.length}</Badge>
            </Flex>
          </CardHeader>
          <CardContent className="max-h-[600px] overflow-y-auto">
            {Object.keys(upcomingByProject).length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="Aucune tache a venir"
                description="Pas de taches prevues dans les 7 prochains jours"
              />
            ) : (
              <Stack gap={6}>
                {Object.entries(upcomingByProject).map(([projectName, projectTasks]) => (
                  <Stack key={projectName} gap={2}>
                    <Inline gap={2}>
                      <span className="w-1 h-1 bg-primary-500 rounded-full" />
                      <Text variant="body">
                        {projectName} ({projectTasks.length})
                      </Text>
                    </Inline>
                    <Stack gap={2}>
                      {projectTasks.map(task => (
                        <Card key={task.id} hover className="py-3 border-b border-gray-100 last:border-0">
                          <Flex align="start" gap={4}>
                            <span
                              className="w-0.5 h-full rounded-full flex-shrink-0"
                              style={{ backgroundColor: task.categoryColor }}
                            />
                            <Stack gap={1} className="flex-1 min-w-0">
                              <Inline gap={2}>
                                <Text variant="body" className="truncate">{task.title}</Text>
                                <Badge
                                  className="flex-shrink-0 px-1.5 py-0.5 rounded text-white"
                                  style={{ backgroundColor: task.categoryColor }}
                                >
                                  {task.categoryName}
                                </Badge>
                              </Inline>
                              {task.description && (
                                <Small muted className="line-clamp-1">
                                  {task.description}
                                </Small>
                              )}
                              <Inline gap={4}>
                                <Inline gap={1}>
                                  <Calendar size={14} strokeWidth={1.5} className="text-gray-400" />
                                  <Caption>
                                    {new Date(task.startDate).toLocaleDateString('fr-FR')}
                                  </Caption>
                                </Inline>
                                {task.estimatedHours && (
                                  <Inline gap={1}>
                                    <Clock size={14} strokeWidth={1.5} className="text-gray-400" />
                                    <Caption>
                                      {task.estimatedHours}h
                                    </Caption>
                                  </Inline>
                                )}
                              </Inline>
                            </Stack>
                          </Flex>
                        </Card>
                      ))}
                    </Stack>
                  </Stack>
                ))}
              </Stack>
            )}
          </CardContent>
        </Card>

        <Stack gap={6}>
          <Card bordered>
            <CardHeader>
              <Flex justify="between">
                <CardTitle>En Retard</CardTitle>
                <Badge variant="error">{teamOverdue.length}</Badge>
              </Flex>
            </CardHeader>
            <CardContent className="max-h-[300px] overflow-y-auto">
              {teamOverdue.length === 0 ? (
                <EmptyState
                  icon={CheckCircle2}
                  title="Aucune tache en retard"
                  className="py-8"
                />
              ) : (
                <Stack gap={2}>
                  {teamOverdue.map(task => (
                    <Card key={task.id} className="py-3 border-b border-gray-100 last:border-0">
                      <Stack gap={1}>
                        <Text variant="body">{task.title}</Text>
                        <Inline gap={2}>
                          <AlertCircle size={14} strokeWidth={1.5} className="text-red-600" />
                          <Caption color="error">
                            {new Date(task.endDate).toLocaleDateString('fr-FR')}
                          </Caption>
                        </Inline>
                      </Stack>
                    </Card>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>

          <Card bordered>
            <CardHeader>
              <CardTitle>Charge Globale</CardTitle>
            </CardHeader>
            <CardContent>
              <Stack gap={4}>
                {teamWorkload
                  .sort((a, b) => b.total - a.total)
                  .map(team => {
                    const isCurrentTeam = team.lead === selectedTeam;
                    return (
                      <Stack key={team.lead} gap={1}>
                        <Flex justify="between">
                          <Caption className={isCurrentTeam ? 'text-primary-600' : 'text-gray-600'}>
                            {team.lead}
                          </Caption>
                          <Text variant="value" className={isCurrentTeam ? 'text-primary-600' : 'text-gray-600'}>
                            {team.total}
                          </Text>
                        </Flex>
                        <ProgressBar
                          value={team.total}
                          max={maxWorkload}
                          size="sm"
                          color={isCurrentTeam ? 'primary' : 'default'}
                          className={!isCurrentTeam ? '[&_div]:bg-gray-300' : ''}
                        />
                        <Inline gap={3}>
                          <Caption>{team.inProgress} cours</Caption>
                          <Caption>{team.overdue} retard</Caption>
                          <Caption>{team.estimatedHours}h</Caption>
                        </Inline>
                      </Stack>
                    );
                  })}
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Grid>
    </Page>
  );
}
