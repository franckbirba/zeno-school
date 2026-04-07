/**
 * Student Portal - Overview Page
 *
 * Dashboard showing student stats, recent modules, grades, attendance
 */

import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Award, Calendar, TrendingUp, ChevronRight } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { useApiStore } from '../../../store/apiStore';
import {
  Page,
  PageHeader,
  Grid,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  StatCard,
  StatsGrid,
  Button,
  EmptyState,
  Badge,
  Stack,
  Flex,
  Inline,
  Muted,
  Text,
  ProgressBar
} from '../../../components/ui';

export default function StudentOverview() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { students, modules, grades, attendance } = useApiStore();

  // Get current student
  const student = students.find(s => s.id === user?.studentId || s._id === user?.studentId) || students[0];

  // Calculate stats
  const studentGrades = grades.filter(g => g.studentId === student?.id || g.studentId === student?._id);
  const studentAttendance = attendance.filter(a => a.studentId === student?.id || a.studentId === student?._id);

  const avgGrade = studentGrades.length > 0
    ? (studentGrades.reduce((sum, g) => sum + (g.grade || g.score || g.percentage || 0), 0) / studentGrades.length).toFixed(2)
    : '0.00';

  const attendanceStats = useMemo(() => {
    const result = { P: 0, total: 0 };
    studentAttendance.forEach(a => {
      if (a.status === 'P' || a.status === 'present') result.P++;
      result.total++;
    });
    result.rate = result.total > 0 ? Math.round((result.P / result.total) * 100) : 0;
    return result;
  }, [studentAttendance]);

  // Recent modules
  const studentModules = modules.filter(m =>
    m.students?.includes(student?.id) || m.students?.includes(student?._id)
  ).slice(0, 6);

  if (!student) {
    return (
      <Page fillHeight>
        <EmptyState
          icon={BookOpen}
          title="Aucune donnée étudiant"
          description="Connectez-vous avec un compte étudiant valide"
        />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title={`Bienvenue, ${student.firstName}`}
        subtitle="Votre tableau de bord étudiant"
      />

      {/* Stats Cards */}
      <StatsGrid cols={4}>
        <StatCard
          label="Moyenne Générale"
          value={avgGrade}
          suffix="/20"
          icon={Award}
          variant="primary"
        />
        <StatCard
          label="Taux de Présence"
          value={attendanceStats.rate}
          suffix="%"
          icon={Calendar}
          variant="success"
        />
        <StatCard
          label="Modules en Cours"
          value={studentModules.length}
          icon={BookOpen}
          variant="info"
        />
        <StatCard
          label="Crédits ECTS"
          value="0"
          suffix="/180"
          icon={TrendingUp}
          variant="warning"
        />
      </StatsGrid>

      {/* Modules Section */}
      <Card>
        <CardHeader>
          <Flex justify="between" align="center">
            <CardTitle>Mes Modules</CardTitle>
            <Button
              variant="ghost"
              icon={ChevronRight}
              onClick={() => navigate('/student/modules')}
            >
              Voir tout
            </Button>
          </Flex>
        </CardHeader>
        <CardContent>
          {studentModules.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="Aucun module"
              description="Vous n'êtes inscrit à aucun module pour le moment"
              compact
            />
          ) : (
            <Grid cols={2}>
              {studentModules.map(module => {
                const moduleGrade = studentGrades.find(g => g.moduleId === module.id || g.moduleId === module._id);
                const gradeValue = moduleGrade ? (moduleGrade.grade || moduleGrade.score || moduleGrade.percentage || 0) : 0;
                return (
                  <Card key={module.id || module._id} variant="bordered">
                    <CardContent>
                      <Stack gap={2}>
                        <Flex justify="between" align="start">
                          <Text variant="value">{module.name}</Text>
                          {moduleGrade && (
                            <Badge variant="primary">{gradeValue}/20</Badge>
                          )}
                        </Flex>
                        <Muted className="text-sm">{module.code}</Muted>
                        {module.credits && (
                          <Inline gap={1}>
                            <Muted className="text-xs">{module.credits} ECTS</Muted>
                          </Inline>
                        )}
                        {moduleGrade && (
                          <ProgressBar
                            value={gradeValue}
                            max={20}
                            variant={gradeValue >= 10 ? 'success' : 'danger'}
                            size="sm"
                          />
                        )}
                      </Stack>
                    </CardContent>
                  </Card>
                );
              })}
            </Grid>
          )}
        </CardContent>
      </Card>
    </Page>
  );
}
