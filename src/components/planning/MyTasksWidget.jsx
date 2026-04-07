import React, { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle, CheckCircle, Clock, CalendarDays,
  ChevronRight, ListTodo, ArrowRight,
} from 'lucide-react';
import { usePlanningStore } from '../../store/planningStore';
import { useAuthStore } from '../../store/authStore';
import {
  Card,
  CardContent,
  Stack,
  Flex,
  Inline,
  Badge,
  Muted,
  Text,
  Strong,
  Button,
  EmptyState,
} from '../ui';

const STATUS_COLORS = {
  'non démarré': 'default',
  'en cours': 'blue',
  'terminé': 'green',
  'bloqué': 'orange',
  'en retard': 'red',
};

const PRIORITY_DOTS = {
  critical: 'bg-[var(--accent-error)]',
  high: 'bg-[var(--dash-amber)]',
  medium: 'bg-[var(--accent-primary)]',
  low: 'bg-[var(--bg-elevated)]',
};

function TaskRow({ task, showProject, projectMap }) {
  const navigate = useNavigate();
  const isOverdue = task.status !== 'terminé' && new Date(task.endDate) < new Date();
  const daysLeft = Math.ceil((new Date(task.endDate) - new Date()) / 86400000);
  const project = projectMap?.[task.projectId];

  return (
    <Flex
      align="center"
      gap={3}
      className="py-3 px-4 hover:bg-[var(--bg-base)] transition-colors cursor-pointer rounded-xl"
      onClick={() => navigate(`/retro-planning/${task.projectId}?task=${task.id}`)}
    >
      {/* Priority dot */}
      <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${PRIORITY_DOTS[task.priority] || PRIORITY_DOTS.medium}`} />

      {/* Task info */}
      <Stack gap={0} className="flex-1 min-w-0">
        <Text className="text-base font-medium truncate">{task.title}</Text>
        <Flex gap={2} align="center">
          {showProject && project && (
            <Muted className="text-sm truncate">{project.name}</Muted>
          )}
          {task.categoryName && (
            <Badge variant="default" className="text-xs">{task.categoryName}</Badge>
          )}
        </Flex>
      </Stack>

      {/* Progress bar (if in progress) */}
      {task.progress > 0 && task.progress < 100 && (
        <Flex align="center" gap={1} className="flex-shrink-0 w-20">
          <div className="flex-1 h-1.5 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
            <div
              className="h-full bg-[var(--accent-primary)] rounded-full transition-all"
              style={{ width: `${task.progress}%` }}
            />
          </div>
          <Muted className="text-xs tabular-nums">{task.progress}%</Muted>
        </Flex>
      )}

      {/* Time indicator */}
      <Flex className="flex-shrink-0 w-16 justify-end">
        {isOverdue ? (
          <Badge variant="error" className="text-xs">{Math.abs(daysLeft)}j</Badge>
        ) : daysLeft <= 2 ? (
          <Badge variant="warning" className="text-xs">{daysLeft === 0 ? "Auj." : `${daysLeft}j`}</Badge>
        ) : (
          <Muted className="text-sm tabular-nums">{daysLeft}j</Muted>
        )}
      </Flex>
    </Flex>
  );
}

/**
 * MyTasksWidget — Universal dashboard widget for task tracking
 *
 * Shows overdue tasks, today's tasks, and upcoming tasks.
 * Scoped to a team and optionally to the current user.
 *
 * @param {string} teamId - Team scope (e.g., 'pedagogy', 'admissions')
 * @param {string} period - 'today' | 'week' | 'month' (default: 'week')
 * @param {boolean} compact - If true, show minimal version
 */
export default function MyTasksWidget({ teamId, period = 'week', compact = false }) {
  const navigate = useNavigate();
  const { fetchProjects, fetchTasks, projects, tasks, getMyTasks } = usePlanningStore();
  const currentUser = useAuthStore(s => s.user);
  const userId = currentUser?.role || currentUser?.name; // Use role as lead match (matches LEAD_OPTIONS)

  useEffect(() => {
    fetchProjects();
  }, []);

  // Fetch tasks for all team projects
  useEffect(() => {
    const teamProjects = teamId
      ? projects.filter(p => p.teamId === teamId)
      : projects;
    teamProjects.forEach(p => {
      if (p.id) fetchTasks(p.id);
    });
  }, [projects, teamId]);

  const data = useMemo(() => {
    return getMyTasks({ teamId, userId, period });
  }, [tasks, projects, teamId, userId, period]);

  // Build project map for display
  const projectMap = useMemo(() => {
    const map = {};
    projects.forEach(p => { map[p.id] = p; });
    return map;
  }, [projects]);

  const hasAnyTasks = data.overdue.length > 0 || data.todayTasks.length > 0 || data.upcoming.length > 0;

  if (!hasAnyTasks && projects.length === 0) {
    return (
      <Card>
        <CardContent>
          <EmptyState
            icon={ListTodo}
            title="Aucun retro-planning"
            description="Créez un retro-planning pour suivre vos tâches et processus."
            action={() => navigate('/retro-planning/new')}
            actionLabel="Créer un retro-planning"
          />
        </CardContent>
      </Card>
    );
  }

  if (!hasAnyTasks) {
    return (
      <Card>
        <CardContent>
          <Flex justify="between" align="center">
            <Inline gap={2} align="center">
              <CheckCircle size={18} className="text-[var(--accent-primary)]" />
              <Strong className="text-base">Mes tâches</Strong>
              <Muted className="text-sm">— Tout est à jour</Muted>
            </Inline>
            <Button variant="ghost" size="sm" onClick={() => navigate('/retro-planning')}>
              Tout voir <ArrowRight size={14} />
            </Button>
          </Flex>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        {/* Header */}
        <Flex justify="between" align="center" className="mb-4">
          <Inline gap={2} align="center">
            <ListTodo size={20} strokeWidth={1.5} className="text-[var(--accent-primary)]" />
            <Strong className="text-lg">Mes tâches</Strong>
            {data.overdue.length > 0 && (
              <Badge variant="error">{data.overdue.length} en retard</Badge>
            )}
          </Inline>
          <Button variant="ghost" size="sm" onClick={() => navigate('/retro-planning')}>
            Tout voir <ArrowRight size={14} />
          </Button>
        </Flex>

        <Stack gap={4}>
          {/* Overdue tasks — always visible, red alert */}
          {data.overdue.length > 0 && (
            <Stack gap={1}>
              <Inline gap={2} align="center" className="px-4 py-1">
                <AlertTriangle size={14} className="text-[var(--accent-error)]" />
                <Text className="text-sm font-semibold text-[var(--accent-error)] uppercase tracking-wider">
                  En retard ({data.overdue.length})
                </Text>
              </Inline>
              {data.overdue.slice(0, compact ? 3 : 5).map(task => (
                <TaskRow key={task.id || task._id || task.title} task={task} showProject projectMap={projectMap} />
              ))}
              {data.overdue.length > (compact ? 3 : 5) && (
                <Muted className="px-4 text-sm">+{data.overdue.length - (compact ? 3 : 5)} autres</Muted>
              )}
            </Stack>
          )}

          {/* Today's tasks */}
          {data.todayTasks.length > 0 && (
            <Stack gap={1}>
              <Inline gap={2} align="center" className="px-4 py-1">
                <Clock size={14} className="text-[var(--accent-primary)]" />
                <Text className="text-sm font-semibold text-[var(--accent-primary)] uppercase tracking-wider">
                  Aujourd'hui ({data.todayTasks.length})
                </Text>
              </Inline>
              {data.todayTasks.slice(0, compact ? 3 : 8).map(task => (
                <TaskRow key={task.id || task._id || task.title} task={task} showProject projectMap={projectMap} />
              ))}
            </Stack>
          )}

          {/* Upcoming */}
          {data.upcoming.length > 0 && !compact && (
            <Stack gap={1}>
              <Inline gap={2} align="center" className="px-4 py-1">
                <CalendarDays size={14} className="text-[var(--text-muted)]" />
                <Text className="text-sm font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                  À venir ({data.upcoming.length})
                </Text>
              </Inline>
              {data.upcoming.slice(0, 5).map(task => (
                <TaskRow key={task.id || task._id || task.title} task={task} showProject projectMap={projectMap} />
              ))}
              {data.upcoming.length > 5 && (
                <Muted className="px-4 text-sm">+{data.upcoming.length - 5} autres</Muted>
              )}
            </Stack>
          )}

          {/* Progress bar */}
          <Flex align="center" gap={3} className="px-4 pt-2 border-t border-[var(--border-default)]">
            <Text className="text-sm text-[var(--text-secondary)]">Progression globale</Text>
            <div className="flex-1 h-2 bg-[var(--bg-elevated)] rounded-full overflow-hidden">
              <div
                className="h-full bg-[var(--accent-primary)] rounded-full transition-all"
                style={{ width: `${data.progress}%` }}
              />
            </div>
            <Strong className="text-sm tabular-nums">{data.progress}%</Strong>
          </Flex>
        </Stack>
      </CardContent>
    </Card>
  );
}
