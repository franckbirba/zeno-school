import React, { useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Download,
  BookOpen, Users, Award,
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { useURLTab } from '../../../hooks/useURLState';
import { Dataset } from '../../../components/dataset/Dataset';
import {
  Page,
  PageHeader,
  DataList,
  Card,
  CardHeader,
  CardContent,
  Stack,
  Flex,
  Inline,
  Button,
  Badge,
  TabList,
  TabItem,
  Avatar,
  Center,
  Muted,
  Title,
  Text,
  Strong,
  EntityLink,
  Toast,
  useToast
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

// ─── Main Grades Page ─────────────────────────────────────

export default function Grades() {
  const navigate = useNavigate();
  const {
    students,
    fetchStudents,
    fetchModules,
    fetchGrades,
    fetchPromotions,
  } = useApiStore();

  const { toastProps, showToast } = useToast();
  const [activeView, setActiveView] = useURLTab('modules');

  // Fetch data for rankings (Dataset fetches its own data independently)
  useEffect(() => {
    fetchStudents();
    fetchModules();
    fetchGrades();
    fetchPromotions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rankings = useMemo(() => {
    return [...students].sort((a, b) => b.gpa - a.gpa);
  }, [students]);

  const handleModuleAction = (action, payload) => {
    if (action === 'openDetail') {
      const moduleId = payload._id || payload.id;
      if (payload.competencyTargets?.length > 0) {
        navigate(`/grades/modules/${moduleId}/competency-entry`);
      } else {
        navigate(`/grades/modules/${moduleId}/entry`);
      }
    }
  };

  const handleStudentAction = (action, payload) => {
    if (action === 'openDetail') {
      const studentId = payload._id || payload.id;
      navigate(`/grades/students/${studentId}`);
    }
  };

  return (
    <Page>
      <PageHeader
        title="Gestion des Notes"
        subtitle="Saisie et consultation des resultats academiques"
        actions={
          <Flex gap={3} align="center">
            <TabList value={activeView} onChange={setActiveView}>
              <TabItem value="modules">
                <Inline gap={1}>
                  <BookOpen size={14} strokeWidth={1.5} />
                  <Text variant="body" className="hidden md:inline">Par Module</Text>
                </Inline>
              </TabItem>
              <TabItem value="students">
                <Inline gap={1}>
                  <Users size={14} strokeWidth={1.5} />
                  <Text variant="body" className="hidden md:inline">Par Etudiant</Text>
                </Inline>
              </TabItem>
              <TabItem value="rankings">
                <Inline gap={1}>
                  <Award size={14} strokeWidth={1.5} />
                  <Text variant="body" className="hidden md:inline">Classement</Text>
                </Inline>
              </TabItem>
            </TabList>
            <Button variant="primary-solid" icon={Download}>
              Exporter
            </Button>
          </Flex>
        }
      />

      {activeView === 'modules' && (
        <Dataset
          configId="gradeModules"
          embedded
          onAction={handleModuleAction}
        />
      )}

      {activeView === 'students' && (
        <Dataset
          configId="gradeStudents"
          embedded
          onAction={handleStudentAction}
        />
      )}

      {activeView === 'rankings' && (
        <Card>
          <CardHeader>
            <Inline gap={2}>
              <Award size={14} strokeWidth={1.5} className="text-amber-500" />
              <Title>Classement General</Title>
            </Inline>
          </CardHeader>
          <CardContent>
            <DataList
              data={rankings}
              pageSize={20}
              emptyMessage="Aucun etudiant"
              emptyIcon={Users}
              renderItem={(student, index) => (
                <Flex key={student.id} gap={4} className="px-2 py-3 hover:bg-gray-50 transition-colors">
                  <Center className={`w-8 h-8 rounded-lg text-sm font-medium ${
                    index === 0 ? 'bg-amber-100 text-amber-600' :
                    index === 1 ? 'bg-gray-100 text-gray-600' :
                    index === 2 ? 'bg-orange-100 text-orange-600' :
                    'bg-gray-50 text-gray-400'
                  }`}>
                    {index + 1}
                  </Center>
                  <Avatar
                    firstName={student.firstName}
                    lastName={student.lastName}
                    size="md"
                    shape="square"
                  />
                  <Stack gap={0} className="flex-1">
                    <EntityLink type="student" entity={student} variant="plain" className="font-medium" />
                    <EntityLink
                      type="promotion"
                      id={student.promotionId}
                      label={student.promoName}
                      variant="subtle"
                    />
                  </Stack>
                  <Stack gap={0} className="text-right">
                    <Strong className="text-lg">{student.gpa.toFixed(2)}</Strong>
                    <Muted className="uppercase tracking-wide">GPA</Muted>
                  </Stack>
                  <Stack gap={0} className="text-right">
                    <Text variant="value">{student.credits}</Text>
                    <Muted className="uppercase tracking-wide">credits</Muted>
                  </Stack>
                </Flex>
              )}
            />
          </CardContent>
        </Card>
      )}

      <Toast {...toastProps} />
    </Page>
  );
}
