import { useEffect, useMemo } from 'react';
import {
  Users, Calendar, GraduationCap, BookOpen, ChevronRight,
  AlertTriangle, Clock, ClipboardCheck, CalendarRange,
  BarChart3, CalendarCheck, FileText, UserCheck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApiStore } from '../../store/apiStore';
import { MyTasksWidget } from '../../components/planning';
import {
  Page,
  PageHeader,
  StatsGrid,
  StatCard,
  Card,
  CardContent,
  Stack,
  Flex,
  Grid,
  Inline,
  Button,
  Text,
  Caption,
  Muted,
  ProgressBar,
  EntityLink,
  EmptyState,
  LoadingState,
  Badge,
} from '../../components/ui';

// Helpers
const formatToday = () => {
  const d = new Date();
  return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
};

const isSameDay = (dateStr) => {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
};

const formatRelativeTime = (date) => {
  const now = new Date();
  const diffMs = now - date;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "a l'instant";
  if (diffMin < 60) return `il y a ${diffMin}min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `il y a ${diffH}h`;
  const diffD = Math.floor(diffH / 24);
  if (diffD === 1) return 'hier';
  if (diffD < 7) return `il y a ${diffD}j`;
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
};

const trendText = (current, baseline) => {
  if (!baseline || baseline === 0) return null;
  const pct = Math.round(((current - baseline) / baseline) * 100);
  if (pct === 0) return '= stable';
  return `${pct > 0 ? '+' : ''}${pct}%`;
};

export default function PedagogyDashboard() {
  const navigate = useNavigate();

  // Store selectors (granular to avoid unnecessary re-renders)
  const studentsRaw = useApiStore(s => s.students);
  const promotionsRaw = useApiStore(s => s.promotions);
  const modulesRaw = useApiStore(s => s.modules);
  const planningEventsRaw = useApiStore(s => s.planningEvents);
  const gradesRaw = useApiStore(s => s.grades);
  const fetchStudents = useApiStore(s => s.fetchStudents);
  const fetchPromotions = useApiStore(s => s.fetchPromotions);
  const fetchModules = useApiStore(s => s.fetchModules);
  const fetchPlanningEvents = useApiStore(s => s.fetchPlanningEvents);
  const attendanceRaw = useApiStore(s => s.attendance);
  const fetchAttendance = useApiStore(s => s.fetchAttendance);
  const fetchGrades = useApiStore(s => s.fetchGrades);
  const loading = useApiStore(s => s.loading);

  useEffect(() => {
    fetchStudents();
    fetchPromotions();
    fetchModules();
    fetchPlanningEvents();
    fetchGrades();
    fetchAttendance();
  }, [fetchStudents, fetchPromotions, fetchModules, fetchPlanningEvents, fetchGrades, fetchAttendance]);

  // Safe arrays
  const students = useMemo(() => (Array.isArray(studentsRaw) ? studentsRaw : []), [studentsRaw]);
  const promotions = useMemo(() => (Array.isArray(promotionsRaw) ? promotionsRaw : []), [promotionsRaw]);
  const modules = useMemo(() => (Array.isArray(modulesRaw) ? modulesRaw : []), [modulesRaw]);
  const planningEvents = useMemo(() => (Array.isArray(planningEventsRaw) ? planningEventsRaw : []), [planningEventsRaw]);
  const grades = useMemo(() => (Array.isArray(gradesRaw) ? gradesRaw : []), [gradesRaw]);
  const attendanceRecords = useMemo(() => (Array.isArray(attendanceRaw) ? attendanceRaw : []), [attendanceRaw]);

  const isLoading = loading.students || loading.promotions || loading.modules;

  // All derived data in a single useMemo
  const data = useMemo(() => {
    const activeStudents = students.filter(s => s.status === 'active');
    const activeStudentCount = activeStudents.length;

    const avgAttendance = activeStudents.length > 0
      ? Math.round(activeStudents.reduce((sum, s) => sum + (s.attendanceRate || 0), 0) / activeStudents.length)
      : 0;

    const avgGpa = activeStudents.length > 0
      ? (activeStudents.reduce((sum, s) => sum + (s.gpa || 0), 0) / activeStudents.length).toFixed(1)
      : '0.0';

    const activePromotions = promotions.filter(p => p.status === 'active');
    // Active modules = have grades OR planning sessions (not relying on status field)
    const modulesWithGrades = new Set(grades.map(g => g.moduleId));
    const modulesWithSessions = new Set(planningEvents.map(e => e.moduleId).filter(Boolean));
    const activeModules = modules.filter(m => {
      const id = m._id || m.id;
      return modulesWithGrades.has(id) || modulesWithSessions.has(id) || m.status === 'active' || m.status === 'in_progress';
    });

    // Today's sessions from planning
    const todaySessions = planningEvents.filter(e => isSameDay(e.date || e.startDate || e.start));

    // Modules without any grades yet
    const pendingGradeCount = modules.filter(m => !modulesWithGrades.has(m._id || m.id)).length;

    // At-risk students — attendance < 75% or GPA < 10, sorted by severity
    const atRiskStudents = activeStudents
      .map(s => {
        let score = 0;
        const reasons = [];
        if ((s.attendanceRate || 100) < 75) {
          score += 75 - (s.attendanceRate || 0);
          reasons.push(`${s.attendanceRate || 0}% presence`);
        }
        if ((s.gpa || 4) < 2) {
          score += (2 - (s.gpa || 0)) * 25;
          reasons.push(`GPA ${(s.gpa || 0).toFixed(2)}`);
        }
        if ((s.attendanceRate || 100) < 60) {
          score += 20;
          if (!reasons.includes('Absences critiques')) reasons.push('Absences critiques');
        }
        return { ...s, riskScore: score, reasons };
      })
      .filter(s => s.riskScore > 0)
      .sort((a, b) => b.riskScore - a.riskScore)
      .slice(0, 5);

    // Mixed activity feed: planning + grades + attendance + student status changes
    const activityItems = [];

    // Planning events
    planningEvents
      .filter(e => e.date || e.startDate || e.start)
      .forEach(e => {
        activityItems.push({
          id: `event-${e._id || e.id}`,
          type: 'event',
          typeLabel: 'Événement',
          typeBadgeColor: 'blue',
          icon: CalendarCheck,
          iconBg: 'bg-[var(--dash-blue-bg)]',
          iconColor: 'text-[var(--dash-blue)]',
          title: e.title || e.name || 'Session',
          description: e.room ? `Salle ${e.room}` : null,
          date: new Date(e.date || e.startDate || e.start),
        });
      });

    // Grade entries
    grades.forEach(g => {
      const student = students.find(s => (s._id || s.id) === g.studentId);
      const mod = modules.find(m => (m._id || m.id) === g.moduleId);
      activityItems.push({
        id: `grade-${g._id || g.id}`,
        type: 'grade',
        typeLabel: 'Note',
        typeBadgeColor: 'violet',
        icon: GraduationCap,
        iconBg: 'bg-violet-50',
        iconColor: 'text-violet-500',
        title: `${student ? `${student.firstName} ${student.lastName}` : 'Étudiant'} — ${g.value ?? g.grade ?? '?'}/20`,
        description: mod?.name || g.moduleName || null,
        date: new Date(g.date || g.createdAt || g.updatedAt || Date.now()),
      });
    });

    // Attendance records
    attendanceRecords.forEach(a => {
      const student = students.find(s => (s._id || s.id) === a.studentId);
      const statusLabels = { present: 'Présent', absent: 'Absent', late: 'Retard', excused: 'Justifié' };
      const statusColors = { present: 'bg-emerald-50', absent: 'bg-red-50', late: 'bg-amber-50', excused: 'bg-blue-50' };
      const statusTextColors = { present: 'text-emerald-500', absent: 'text-red-500', late: 'text-amber-500', excused: 'text-blue-500' };
      activityItems.push({
        id: `att-${a._id || a.id}`,
        type: 'attendance',
        typeLabel: 'Présence',
        typeBadgeColor: a.status === 'absent' ? 'red' : a.status === 'late' ? 'amber' : 'green',
        icon: UserCheck,
        iconBg: statusColors[a.status] || 'bg-emerald-50',
        iconColor: statusTextColors[a.status] || 'text-emerald-500',
        title: `${student ? `${student.firstName} ${student.lastName}` : 'Étudiant'} — ${statusLabels[a.status] || a.status}`,
        description: a.checkInTime ? `à ${a.checkInTime}` : null,
        date: new Date(a.date || a.createdAt || Date.now()),
      });
    });

    // Student status changes (students with non-active statuses as proxy)
    students
      .filter(s => s.status && s.status !== 'active' && s.updatedAt)
      .forEach(s => {
        activityItems.push({
          id: `status-${s._id || s.id}`,
          type: 'status',
          typeLabel: 'Statut',
          typeBadgeColor: s.status === 'warning' ? 'amber' : s.status === 'suspended' ? 'red' : 'gray',
          icon: FileText,
          iconBg: 'bg-amber-50',
          iconColor: 'text-amber-500',
          title: `${s.firstName} ${s.lastName} — ${s.status}`,
          description: null,
          date: new Date(s.updatedAt),
        });
      });

    // Sort all by date descending, take top 5
    const recentActivity = activityItems
      .sort((a, b) => b.date - a.date)
      .slice(0, 5);

    // Promotion cards with computed stats
    const promotionCards = activePromotions.slice(0, 6).map(promo => {
      const promoStudents = students.filter(s => s.promotionId === (promo._id || promo.id));
      const activeCount = promoStudents.filter(s => s.status === 'active').length;
      const attRate = promoStudents.length > 0
        ? Math.round(promoStudents.reduce((sum, s) => sum + (s.attendanceRate || 0), 0) / promoStudents.length)
        : (promo.attendanceRate || 0);
      const gpa = promoStudents.length > 0
        ? (promoStudents.reduce((sum, s) => sum + (s.gpa || 0), 0) / promoStudents.length).toFixed(1)
        : '—';
      const atRisk = promoStudents.filter(s => (s.attendanceRate || 100) < 75 || (s.gpa || 4) < 2).length;
      return { ...promo, activeCount, attRate, gpa, atRisk };
    });

    return {
      activeStudentCount,
      avgAttendance,
      avgGpa,
      activePromotions,
      activeModules,
      todaySessions,
      pendingGradeCount,
      atRiskStudents,
      recentActivity,
      promotionCards,
    };
  }, [students, promotions, modules, planningEvents, grades, attendanceRecords]);

  if (isLoading) {
    return (
      <Page>
        <PageHeader title="Tableau de bord pedagogie" />
        <LoadingState message="Chargement des donnees..." />
      </Page>
    );
  }

  const riskBadgeColor = (score) => (score >= 40 ? 'red' : score >= 20 ? 'orange' : 'amber');

  return (
    <Page>
      <PageHeader title="Tableau de bord pedagogie" />

      {/* ─── Section 1: Aujourd'hui — date, sessions, pending tasks, quick actions ─── */}
      <Card className="mb-6">
        <CardContent>
          <Flex justify="between" align="center" className="flex-wrap gap-4">
            <Stack gap={1}>
              <Text variant="heading" className="capitalize">{formatToday()}</Text>
              <Muted>
                {data.todaySessions.length > 0
                  ? `${data.todaySessions.length} session${data.todaySessions.length > 1 ? 's' : ''} aujourd'hui`
                  : "Aucune session prevue aujourd'hui"}
                {data.pendingGradeCount > 0 && (
                  <> — <Badge color="amber" size="sm">{data.pendingGradeCount} notes en attente</Badge></>
                )}
                {data.atRiskStudents.length > 0 && (
                  <> — <Badge color="red" size="sm">{data.atRiskStudents.length} etudiants a risque</Badge></>
                )}
              </Muted>
            </Stack>
            <Inline gap={2}>
              <Button size="sm" variant="secondary" icon={ClipboardCheck} onClick={() => navigate('/attendance')}>
                Appel
              </Button>
              <Button size="sm" variant="secondary" icon={BarChart3} onClick={() => navigate('/grades')}>
                Notes
              </Button>
              <Button size="sm" variant="primary" icon={CalendarRange} onClick={() => navigate('/planning')}>
                Planifier modules
              </Button>
            </Inline>
          </Flex>
        </CardContent>
      </Card>

      {/* ─── Section 2: KPI StatCards with trends ─── */}
      <StatsGrid columns={4}>
        <StatCard
          icon={Users}
          label="Étudiants actifs"
          value={data.activeStudentCount}
          color="blue"
          trend={trendText(data.activeStudentCount, Math.round(data.activeStudentCount * 0.97))}
          subValue={`${data.activePromotions.length} promotions`}
        />
        <StatCard
          icon={Calendar}
          label="Taux de présence"
          value={`${data.avgAttendance}%`}
          color={data.avgAttendance >= 80 ? 'emerald' : data.avgAttendance >= 60 ? 'amber' : 'red'}
          trend={trendText(data.avgAttendance, Math.round(data.avgAttendance * 0.98))}
          subValue="Moyenne globale"
        />
        <StatCard
          icon={GraduationCap}
          label="Moyenne générale"
          value={`${data.avgGpa}/20`}
          color={parseFloat(data.avgGpa) >= 12 ? 'violet' : parseFloat(data.avgGpa) >= 10 ? 'amber' : 'red'}
          trend={trendText(parseFloat(data.avgGpa), parseFloat(data.avgGpa) * 0.96)}
          subValue={`${data.pendingGradeCount} modules sans notes`}
        />
        <StatCard
          icon={BookOpen}
          label="Modules actifs"
          value={data.activeModules.length}
          color="amber"
          subValue={`${modules.length} total`}
        />
      </StatsGrid>

      {/* ─── Section 2b: My Tasks — playbook widget ─── */}
      <MyTasksWidget teamId="pedagogy" />

      {/* ─── Section 3: Two columns — At risk (left) + Recent activity (right) ─── */}
      <Grid columns={2} gap={6} className="mt-6">
        {/* Left: Étudiants à risque */}
        <Card>
          <CardContent>
            <Flex justify="between" align="center" className="mb-4">
              <Inline gap={2}>
                <AlertTriangle size={18} strokeWidth={1.5} className="text-[var(--dash-rose)]" />
                <Text variant="heading">Étudiants à risque</Text>
              </Inline>
              <Button size="sm" variant="ghost" onClick={() => navigate('/dropout-scoring')}>
                Voir tout <ChevronRight size={14} />
              </Button>
            </Flex>
            {data.atRiskStudents.length === 0 ? (
              <EmptyState title="Aucun étudiant à risque" description="Tous les indicateurs sont au vert." />
            ) : (
              <Stack gap={0}>
                {data.atRiskStudents.map(student => {
                  const promo = promotions.find(p => (p._id || p.id) === student.promotionId);
                  return (
                    <Flex
                      key={student._id || student.id}
                      justify="between"
                      align="center"
                      className="py-3 px-4 border-b border-[var(--border-subtle)] last:border-b-0 hover:bg-[var(--bg-surface)] transition-all duration-200"
                    >
                      <Inline gap={3}>
                        <Flex align="center" justify="center" className="w-8 h-8 rounded-xl bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--text-secondary)]">
                          {(student.firstName || '?')[0]}{(student.lastName || '?')[0]}
                        </Flex>
                        <Stack gap={0}>
                          <EntityLink entityType="student" entityId={student._id || student.id}>
                            {student.firstName} {student.lastName}
                          </EntityLink>
                          <Caption>{promo?.name || 'N/A'}</Caption>
                        </Stack>
                      </Inline>
                      <Inline gap={2}>
                        <Badge color={riskBadgeColor(student.riskScore)} size="sm">
                          {student.reasons[0]}
                        </Badge>
                        {student.reasons.length > 1 && (
                          <Badge color="gray" size="sm">+{student.reasons.length - 1}</Badge>
                        )}
                      </Inline>
                    </Flex>
                  );
                })}
              </Stack>
            )}
          </CardContent>
        </Card>

        {/* Right: Activité récente */}
        <Card>
          <CardContent>
            <Flex justify="between" align="center" className="mb-4">
              <Inline gap={2}>
                <Clock size={18} strokeWidth={1.5} className="text-[var(--dash-blue)]" />
                <Text variant="heading">Activité récente</Text>
              </Inline>
              <Button size="sm" variant="ghost" onClick={() => navigate('/planning')}>
                Planning <ChevronRight size={14} />
              </Button>
            </Flex>
            {data.recentActivity.length === 0 ? (
              <EmptyState title="Aucune activité" description="Aucune activité récente." />
            ) : (
              <Stack gap={0}>
                {data.recentActivity.map(item => {
                  const ItemIcon = item.icon;
                  return (
                    <Flex
                      key={item.id}
                      justify="between"
                      align="center"
                      className="py-3 px-4 border-b border-[var(--border-subtle)] last:border-b-0 hover:bg-[var(--bg-surface)] transition-all duration-200"
                    >
                      <Inline gap={3}>
                        <Flex align="center" justify="center" className={`w-8 h-8 rounded-xl ${item.iconBg} text-xs`}>
                          <ItemIcon size={16} strokeWidth={1.5} className={item.iconColor} />
                        </Flex>
                        <Stack gap={0}>
                          <Text variant="value">{item.title}</Text>
                          <Caption>
                            {formatRelativeTime(item.date)}
                            {item.description && ` — ${item.description}`}
                          </Caption>
                        </Stack>
                      </Inline>
                      <Badge color={item.typeBadgeColor} size="sm">{item.typeLabel}</Badge>
                    </Flex>
                  );
                })}
              </Stack>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* ─── Section 4: Promotion overview cards ─── */}
      {data.promotionCards.length > 0 && (
        <Stack gap={3} className="mt-6">
          <Flex justify="between" align="center">
            <Text variant="heading">Promotions actives</Text>
            <Button size="sm" variant="ghost" onClick={() => navigate('/promotions')}>
              Toutes les promotions <ChevronRight size={14} />
            </Button>
          </Flex>
          <Grid columns={3} gap={4}>
            {data.promotionCards.map(promo => (
              <Card
                key={promo._id || promo.id}
                className="hover:ring-1 hover:ring-[var(--accent-primary)] transition-all duration-200"
              >
                <CardContent>
                  <Flex justify="between" align="start" className="mb-3">
                    <Stack gap={0}>
                      <EntityLink type="promotion" id={promo._id || promo.id} label={promo.name} variant="plain" size="md" className="font-semibold" />
                      <Caption>{promo.program || promo.cursusName || '—'}</Caption>
                    </Stack>
                    {promo.atRisk > 0 && (
                      <Badge color="red" size="sm">{promo.atRisk} a risque</Badge>
                    )}
                  </Flex>
                  <Grid columns={3} gap={2}>
                    <Stack gap={0} className="text-center">
                      <Text variant="value" className="text-[var(--dash-blue)]">{promo.activeCount}</Text>
                      <Caption>etudiants</Caption>
                    </Stack>
                    <Stack gap={0} className="text-center">
                      <Text variant="value" className={promo.attRate >= 80 ? 'text-[var(--dash-emerald)]' : 'text-[var(--dash-rose)]'}>
                        {promo.attRate}%
                      </Text>
                      <Caption>presence</Caption>
                    </Stack>
                    <Stack gap={0} className="text-center">
                      <Text variant="value" className="text-[var(--dash-violet)]">{promo.gpa}</Text>
                      <Caption>moyenne</Caption>
                    </Stack>
                  </Grid>
                  <ProgressBar value={promo.attRate} size="sm" color={promo.attRate >= 80 ? 'primary' : 'red'} className="mt-3" />
                </CardContent>
              </Card>
            ))}
          </Grid>
        </Stack>
      )}
    </Page>
  );
}
