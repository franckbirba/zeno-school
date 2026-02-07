import { useState, useMemo } from 'react';
import { usePlanningStore } from '../store/planningStore';
import { LEAD_OPTIONS } from '../data/planningTemplates';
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

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="px-8 py-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Dashboard Equipe</h1>
            <p className="text-sm text-gray-500 mt-1">
              Suivi des taches et charge de travail par equipe
            </p>
          </div>

          {/* Team Selector */}
          <select
            value={selectedTeam}
            onChange={(e) => setSelectedTeam(e.target.value)}
            className="input px-4 py-2.5 text-base font-medium min-w-[200px]"
          >
            {LEAD_OPTIONS.map(team => (
              <option key={team} value={team}>
                {team}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto px-8 pb-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="py-4 border-b border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <ListTodo size={14} strokeWidth={1.5} className="text-primary-600" />
              <span className="text-2xl font-semibold text-gray-900">{teamStats.total}</span>
            </div>
            <h3 className="text-xs text-gray-500">Total</h3>
          </div>

          <div className="py-4 border-b border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <CheckCircle2 size={14} strokeWidth={1.5} className="text-emerald-600" />
              <span className="text-2xl font-semibold text-emerald-600">{teamStats.completed}</span>
            </div>
            <h3 className="text-xs text-gray-500">Terminees</h3>
            <p className="text-xs text-gray-400">{teamStats.completionRate}%</p>
          </div>

          <div className="py-4 border-b border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <PlayCircle size={14} strokeWidth={1.5} className="text-blue-600" />
              <span className="text-2xl font-semibold text-blue-600">{teamStats.inProgress}</span>
            </div>
            <h3 className="text-xs text-gray-500">En Cours</h3>
          </div>

          <div className="py-4 border-b border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <AlertCircle size={14} strokeWidth={1.5} className="text-red-600" />
              <span className="text-2xl font-semibold text-red-600">{teamStats.overdue}</span>
            </div>
            <h3 className="text-xs text-gray-500">En Retard</h3>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Upcoming Tasks */}
          <div className="col-span-2 border border-gray-100 rounded-lg">
            <div className="px-6 py-5 flex items-center justify-between border-b border-gray-100">
              <h2 className="text-sm font-medium text-gray-900">
                Prochaines Taches (7 jours)
              </h2>
              <span className="text-sm text-primary-600 hover:text-primary-700">
                {teamUpcoming.length}
              </span>
            </div>
            <div className="px-6 pb-6 pt-4 max-h-[600px] overflow-y-auto">
              {Object.keys(upcomingByProject).length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <Calendar size={14} strokeWidth={1.5} className="mx-auto mb-3" />
                  <p className="text-sm text-gray-500">Aucune tache a venir</p>
                  <p className="text-xs mt-1">Pas de taches prevues dans les 7 prochains jours</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {Object.entries(upcomingByProject).map(([projectName, tasks]) => (
                    <div key={projectName}>
                      <h3 className="text-sm text-gray-900 mb-3 flex items-center gap-2">
                        <div className="w-1 h-1 bg-primary-500 rounded-full"></div>
                        {projectName} ({tasks.length})
                      </h3>
                      <div className="space-y-2">
                        {tasks.map(task => (
                          <div
                            key={task.id}
                            className="flex items-start gap-4 py-3 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors"
                          >
                            <div
                              className="w-0.5 h-full rounded-full flex-shrink-0"
                              style={{ backgroundColor: task.categoryColor }}
                            ></div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="text-sm text-gray-900 truncate">{task.title}</h4>
                                <span
                                  className="px-1.5 py-0.5 text-xs rounded text-white flex-shrink-0"
                                  style={{ backgroundColor: task.categoryColor }}
                                >
                                  {task.categoryName}
                                </span>
                              </div>
                              {task.description && (
                                <p className="text-xs text-gray-500 mb-2 line-clamp-1">
                                  {task.description}
                                </p>
                              )}
                              <div className="flex items-center gap-4 text-xs text-gray-400">
                                <div className="flex items-center gap-1">
                                  <Calendar size={14} strokeWidth={1.5} />
                                  {new Date(task.startDate).toLocaleDateString('fr-FR')}
                                </div>
                                {task.estimatedHours && (
                                  <div className="flex items-center gap-1">
                                    <Clock size={14} strokeWidth={1.5} />
                                    {task.estimatedHours}h
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Overdue & Workload */}
          <div className="space-y-6">
            {/* Overdue Tasks */}
            <div className="border border-gray-100 rounded-lg">
              <div className="px-6 py-5 flex items-center justify-between border-b border-gray-100">
                <h2 className="text-sm font-medium text-gray-900">En Retard</h2>
                <span className="text-sm text-red-600">
                  {teamOverdue.length}
                </span>
              </div>
              <div className="px-6 pb-6 pt-4 max-h-[300px] overflow-y-auto">
                {teamOverdue.length === 0 ? (
                  <div className="text-center py-8 text-gray-400">
                    <CheckCircle2 size={14} strokeWidth={1.5} className="mx-auto mb-2 text-emerald-400" />
                    <p className="text-xs text-gray-500">Aucune tache en retard</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {teamOverdue.map(task => (
                      <div
                        key={task.id}
                        className="py-3 border-b border-gray-100 last:border-0"
                      >
                        <h4 className="text-sm text-gray-900 mb-1">
                          {task.title}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-red-600">
                          <AlertCircle size={14} strokeWidth={1.5} />
                          {new Date(task.endDate).toLocaleDateString('fr-FR')}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Team Workload Comparison */}
            <div className="border border-gray-100 rounded-lg">
              <div className="px-6 py-5 border-b border-gray-100">
                <h2 className="text-sm font-medium text-gray-900">Charge Globale</h2>
              </div>
              <div className="px-6 pb-6 pt-4">
                <div className="space-y-4">
                  {teamWorkload
                    .sort((a, b) => b.total - a.total)
                    .map(team => {
                      const isCurrentTeam = team.lead === selectedTeam;
                      return (
                        <div key={team.lead}>
                          <div className="flex items-center justify-between mb-1">
                            <span className={`text-xs ${isCurrentTeam ? 'text-primary-600' : 'text-gray-600'}`}>
                              {team.lead}
                            </span>
                            <span className={`text-xs font-medium ${isCurrentTeam ? 'text-primary-600' : 'text-gray-600'}`}>
                              {team.total}
                            </span>
                          </div>
                          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${isCurrentTeam ? 'bg-primary-500' : 'bg-gray-300'}`}
                              style={{
                                width: `${(team.total / Math.max(...teamWorkload.map(t => t.total))) * 100}%`,
                              }}
                            />
                          </div>
                          <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                            <span>{team.inProgress} cours</span>
                            <span>{team.overdue} retard</span>
                            <span>{team.estimatedHours}h</span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
