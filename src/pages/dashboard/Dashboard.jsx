import React, { useEffect } from 'react';
import {
  Users, GraduationCap, Calendar, TrendingUp,
  ArrowRight, AlertCircle, ChevronRight
} from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import { useAppStore } from '../../store/appStore';
import { useAuthStore } from '../../store/authStore';
import {
  Page,
  PageHeader,
  SectionHeader,
  StatsGrid,
  StatCard,
  Grid,
  Flex,
  Stack,
  Inline,
  Divider,
  Card,
  CardContent,
  DataList,
  EmptyState,
  Button,
  ProgressBar,
  Text,
  Caption,
  Small,
  EntityLink,
} from '../../components/ui';
import { MyTasksWidget } from '../../components/planning';

function QuickActionItem(props) {
  const { icon: ItemIcon, label, onClick } = props;
  return (
    <Flex
      justify="between"
      align="center"
      className="py-3 border-b border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] transition-all duration-200 cursor-pointer group"
      onClick={onClick}
    >
      <Inline gap={3}>
        <ItemIcon size={18} strokeWidth={1.5} className="text-primary-500" />
        <Text variant="body" className="text-[var(--text-primary)]">{label}</Text>
      </Inline>
      <ChevronRight size={18} strokeWidth={1.5} className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity" />
    </Flex>
  );
}

function PromotionRowContent({ promo, studentCount }) {
  const attendanceRate = promo.attendanceRate || 0;
  return (
    <Flex justify="between" align="center" className="py-3 px-4">
      <Inline gap={3}>
        <GraduationCap size={18} strokeWidth={1.5} className="text-primary-500" />
        <Stack gap={0}>
          <Text variant="value">{promo.name}</Text>
          <Caption>{promo.program}</Caption>
        </Stack>
      </Inline>
      <Inline gap={6}>
        <Stack gap={0} className="text-right">
          <Small className="font-medium text-[var(--text-primary)]">{studentCount}</Small>
          <Caption>etudiants</Caption>
        </Stack>
        <Stack gap={1} className="text-right w-16">
          <Small className="font-medium text-[var(--text-primary)]">{attendanceRate}%</Small>
          <ProgressBar value={attendanceRate} size="sm" color="primary" />
        </Stack>
        <ChevronRight size={18} strokeWidth={1.5} className="text-[var(--text-muted)]" />
      </Inline>
    </Flex>
  );
}

function AlertItemContent({ student }) {
  const issues = [];
  if (student.attendanceRate < 80) issues.push(`${student.attendanceRate}% presence`);
  if (student.gpa < 2.5) issues.push(`GPA ${student.gpa}`);

  return (
    <Flex justify="between" align="center" className="py-3 px-4">
      <Inline gap={3}>
        <Flex align="center" justify="center" className="w-7 h-7 rounded-xl bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-secondary)]">
          {student.firstName[0]}{student.lastName[0]}
        </Flex>
        <Stack gap={0}>
          <EntityLink type="student" id={student._id || student.id} label={`${student.firstName} ${student.lastName}`} variant="plain" className="font-medium" />
          <EntityLink type="promotion" id={student.promotionId} label={student.promoName} variant="subtle" />
        </Stack>
      </Inline>
      <Small className="text-red-500">{issues.join(' / ')}</Small>
    </Flex>
  );
}

export default function Dashboard() {
  const user = useAuthStore(s => s.user);
  const getUserTeams = useAuthStore(s => s.getUserTeams);
  const hasTeam = useAuthStore(s => s.hasTeam);
  const students = useApiStore(s => s.students);
  const promotions = useApiStore(s => s.promotions);
  const fetchStudents = useApiStore(s => s.fetchStudents);
  const fetchPromotions = useApiStore(s => s.fetchPromotions);
  const setActiveModule = useAppStore(s => s.setActiveModule);
  const userTeams = getUserTeams();

  useEffect(() => {
    fetchStudents();
    fetchPromotions();
  }, [fetchStudents, fetchPromotions]);

  // Computed stats
  const totalStudents = students.length;
  const activeStudents = students.filter(s => s.status === 'active').length;
  const avgAttendance = students.length > 0
    ? Math.round(students.reduce((sum, s) => sum + (s.attendanceRate || 0), 0) / students.length)
    : 0;
  const studentsAtRisk = students.filter(s => s.attendanceRate < 80 || s.gpa < 2.5);

  // Team-based quick actions
  const quickActions = [];
  if (hasTeam('admission')) {
    quickActions.push({ label: 'Nouvelle admission', icon: Users, onClick: () => setActiveModule('admissions') });
  }
  if (hasTeam('pedagogy')) {
    quickActions.push({ label: 'Saisir les notes', icon: GraduationCap, onClick: () => setActiveModule('grades') });
    quickActions.push({ label: 'Pointer la presence', icon: Calendar, onClick: () => setActiveModule('attendance') });
  }
  if (hasTeam('career')) {
    quickActions.push({ label: 'Offres d\'emploi', icon: TrendingUp, onClick: () => setActiveModule('career-center') });
  }
  if (hasTeam('campus')) {
    quickActions.push({ label: 'Nouvel evenement', icon: Calendar, onClick: () => setActiveModule('events') });
  }

  // Prepare promotions data for DataList
  const promotionsData = promotions.slice(0, 4).map(promo => ({
    ...promo,
    studentCount: students.filter(s => s.promotionId === (promo._id || promo.id)).length
  }));

  return (
    <Page className="max-w-6xl mx-auto">
      {/* Header */}
      <PageHeader
        title={`Bonjour, ${user?.firstName || 'Utilisateur'}`}
        subtitle="Voici l'etat de votre campus aujourd'hui"
        className="pt-2"
      />

      {/* Metrics - Team-based visibility */}
      <StatsGrid columns={4} className="py-4">
        {(hasTeam('pedagogy') || hasTeam('admission')) && (
          <StatCard
            icon={Users}
            label="Etudiants actifs"
            value={activeStudents}
            subValue={`sur ${totalStudents} inscrits`}
            color="blue"
          />
        )}
        {hasTeam('pedagogy') && (
          <>
            <StatCard
              icon={TrendingUp}
              label="Taux de presence"
              value={`${avgAttendance}%`}
              trend={avgAttendance >= 85 ? '+2%' : '-3%'}
              color={avgAttendance >= 85 ? 'emerald' : 'coral'}
            />
            <StatCard
              icon={GraduationCap}
              label="Promotions"
              value={promotions.length}
              subValue="actives"
              color="violet"
            />
            <StatCard
              icon={AlertCircle}
              label="A surveiller"
              value={studentsAtRisk.length}
              subValue="etudiants"
              color="coral"
            />
          </>
        )}
        {hasTeam('admission') && !hasTeam('pedagogy') && (
          <StatCard
            icon={Users}
            label="Candidats"
            value="--"
            subValue="en cours"
            color="amber"
          />
        )}
        {hasTeam('career') && (
          <StatCard
            icon={TrendingUp}
            label="Offres actives"
            value="--"
            subValue="offres d'emploi"
            color="emerald"
          />
        )}
        {hasTeam('campus') && (
          <StatCard
            icon={Calendar}
            label="Evenements"
            value="--"
            subValue="a venir"
            color="sky"
          />
        )}
      </StatsGrid>

      <Divider />

      <MyTasksWidget teamId="direction" />

      <Grid columns={3} gap={8}>
        {/* Left column - Promotions & Alerts */}
        <Stack gap={8} className="col-span-2">
          {/* Promotions Section - Pedagogy team only */}
          {hasTeam('pedagogy') && (
          <Card>
            <SectionHeader
              title="Promotions"
              actions={
                <Button
                  variant="ghost"
                  size="sm"
                  icon={ArrowRight}
                  iconPosition="right"
                  onClick={() => setActiveModule('promotions')}
                >
                  Tout voir
                </Button>
              }
              className="mb-4"
            />
            <CardContent>
              {promotions.length > 0 ? (
                <DataList
                  data={promotionsData}
                  pageSize={4}
                  renderItem={(promo) => (
                    <Card
                      key={promo._id || promo.id}
                      hover
                      onClick={() => setActiveModule('promotions')}
                    >
                      <PromotionRowContent
                        promo={promo}
                        studentCount={promo.studentCount}
                      />
                    </Card>
                  )}
                  emptyIcon={GraduationCap}
                  emptyMessage="Aucune promotion"
                />
              ) : (
                <EmptyState
                  icon={GraduationCap}
                  title="Aucune promotion"
                  action={() => setActiveModule('promotions')}
                  actionLabel="Creer une promotion"
                />
              )}
            </CardContent>
          </Card>

          )}

          {/* Alerts Section - Pedagogy team only */}
          {hasTeam('pedagogy') && studentsAtRisk.length > 0 && (
            <Card>
              <SectionHeader
                title="Etudiants a surveiller"
                subtitle={`${studentsAtRisk.length} etudiants`}
                className="mb-4"
              />
              <CardContent>
                <DataList
                  data={studentsAtRisk}
                  pageSize={4}
                  renderItem={(student) => (
                    <AlertItemContent key={student._id || student.id} student={student} />
                  )}
                  emptyIcon={AlertCircle}
                  emptyMessage="Aucun etudiant a surveiller"
                />
                {studentsAtRisk.length > 4 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setActiveModule('students')}
                    className="mt-4"
                  >
                    Voir les {studentsAtRisk.length - 4} autres
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </Stack>

        {/* Right column - Quick Actions */}
        {quickActions.length > 0 && (
          <Card>
            <SectionHeader title="Actions rapides" className="mb-4" />
            <CardContent>
              <Stack gap={0}>
                {quickActions.map((action, i) => (
                  <QuickActionItem key={i} {...action} />
                ))}
              </Stack>
            </CardContent>
          </Card>
        )}
      </Grid>
    </Page>
  );
}
