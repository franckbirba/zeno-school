import React, { useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Download, Check,
  BookOpen, Award, TrendingUp,
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import {
  Page,
  PageHeader,
  PageBreadcrumb,
  StatsGrid,
  StatCard,
  DataTable,
  Stack,
  Flex,
  Inline,
  Button,
  Badge,
  EmptyState,
  Avatar,
  Muted,
  Title,
  Strong,
  Text,
  EntityLink,
  LoadingState,
} from '../../../components/ui';

// ─── Helpers ──────────────────────────────────────────────

function GradeBadge({ grade, type = 'numeric' }) {
  if (type === 'letter') {
    const variants = {
      A: 'success',
      B: 'info',
      C: 'warning',
      D: 'warning',
      F: 'error',
    };
    return <Badge variant={variants[grade] || 'default'}>{grade}</Badge>;
  }

  const numGrade = parseFloat(grade);
  let variant = 'default';
  if (numGrade >= 16) variant = 'success';
  else if (numGrade >= 14) variant = 'info';
  else if (numGrade >= 12) variant = 'warning';
  else if (numGrade >= 10) variant = 'warning';
  else variant = 'error';

  return <Badge variant={variant}>{numGrade.toFixed(1)}</Badge>;
}

// ─── StudentGradesPage ───────────────────────────────────

export default function StudentGradesPage() {
  const { studentId } = useParams();
  const navigate = useNavigate();

  const {
    students,
    modules,
    grades,
    fetchStudents,
    fetchModules,
    fetchGrades,
  } = useApiStore();

  useEffect(() => {
    if (students.length === 0) fetchStudents();
    if (modules.length === 0) fetchModules();
    if (grades.length === 0) fetchGrades();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const student = useMemo(() => {
    if (!studentId || students.length === 0) return null;
    return students.find(s =>
      String(s._id || s.id) === String(studentId)
    ) || null;
  }, [students, studentId]);

  const studentGrades = useMemo(() => {
    if (!student) return [];
    const sid = student._id || student.id;
    const moduleIds = new Set(modules.map(m => m._id || m.id));
    return grades.filter(g => g.studentId === sid && moduleIds.has(g.moduleId));
  }, [student, grades, modules]);

  const loading = students.length === 0;

  if (loading) {
    return (
      <Page>
        <LoadingState message="Chargement du releve de notes..." />
      </Page>
    );
  }

  if (!student) {
    return (
      <Page>
        <EmptyState
          icon={BookOpen}
          title="Etudiant introuvable"
          description="L'etudiant demande n'existe pas ou a ete supprime."
          action={() => navigate('/grades?tab=students')}
          actionLabel="Retour aux notes"
        />
      </Page>
    );
  }

  const columns = [
    {
      key: 'module',
      label: 'Module',
      render: (_, grade) => {
        const mod = modules.find(m => (m._id || m.id) === grade.moduleId);
        return (
          <Stack gap={0}>
            <EntityLink
              type="module"
              id={grade.moduleId}
              label={mod?.name || 'Module inconnu'}
              variant="plain"
              className="font-medium"
            />
            <Muted>{mod?.code}</Muted>
          </Stack>
        );
      }
    },
    {
      key: 'credits',
      label: 'Credits',
      align: 'center',
      render: (_, grade) => {
        const mod = modules.find(m => (m._id || m.id) === grade.moduleId);
        return mod?.credits || '-';
      }
    },
    {
      key: 'grade',
      label: 'Note',
      align: 'center',
      render: (_, grade) => <GradeBadge grade={grade.grade} />
    },
    {
      key: 'letterGrade',
      label: 'Lettre',
      align: 'center',
      render: (_, grade) => <GradeBadge grade={grade.letterGrade} type="letter" />
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: (_, grade) => (
        <Badge variant={grade.grade >= 10 ? 'success' : 'error'} dot>
          {grade.grade >= 10 ? 'Valide' : 'Non valide'}
        </Badge>
      )
    },
    {
      key: 'competencies',
      label: 'Competences',
      render: (_, grade) => {
        if (!grade.competencyScores || grade.competencyScores.length === 0) {
          return <Muted className="text-xs">--</Muted>;
        }
        return (
          <Inline wrap gap={1}>
            {grade.competencyScores.map(cs => (
              <Badge
                key={cs.competencyId}
                variant={cs.validated ? 'success' : 'error'}
                className="text-[10px]"
              >
                {cs.competencyName}: {cs.score != null ? cs.score.toFixed(1) : '--'}
              </Badge>
            ))}
          </Inline>
        );
      }
    }
  ];

  return (
    <Page>
      <PageBreadcrumb items={[
        { label: 'Notation', path: '/grades' },
        { label: 'Par Etudiant', path: '/grades?tab=students' },
        { label: `${student.firstName} ${student.lastName}` },
      ]} />

      <PageHeader
        title={`${student.firstName} ${student.lastName}`}
        subtitle={
          <Text>{student.matricule} - <EntityLink type="promotion" id={student.promotionId} label={student.promoName} variant="subtle" /></Text>
        }
        backAction={() => navigate('/grades?tab=students')}
        actions={
          <Button variant="primary-solid" icon={Download}>
            Exporter releve
          </Button>
        }
      />

      <Stack gap={4}>
        <Flex gap={3} align="center">
          <Avatar
            firstName={student.firstName}
            lastName={student.lastName}
            size="lg"
            shape="square"
          />
          <Stack gap={0} className="flex-1">
            <Title>{student.firstName} {student.lastName}</Title>
            <Muted>{student.matricule} - {student.promoName}</Muted>
          </Stack>
          <Stack gap={0} className="text-right">
            <Strong className="text-xl">{student.gpa.toFixed(2)}</Strong>
            <Muted className="uppercase tracking-wide">GPA</Muted>
          </Stack>
        </Flex>

        <StatsGrid columns={4}>
          <StatCard icon={BookOpen} label="MODULES" value={studentGrades.length} color="blue" />
          <StatCard icon={Award} label="CREDITS" value={student.credits} color="green" />
          <StatCard icon={Check} label="VALIDES" value={studentGrades.filter(g => g.grade >= 10).length} color="green" />
          <StatCard icon={TrendingUp} label="PROGRESSION" value={`${Math.round((student.credits / student.totalCredits) * 100)}%`} color="purple" />
        </StatsGrid>

        {studentGrades.length > 0 ? (
          <DataTable
            columns={columns}
            data={studentGrades}
            pageSize={10}
            emptyMessage="Aucune note enregistree"
            emptyIcon={BookOpen}
          />
        ) : (
          <EmptyState
            icon={BookOpen}
            title="Aucune note enregistree"
            description="Cet etudiant n'a pas encore de notes."
          />
        )}
      </Stack>
    </Page>
  );
}
