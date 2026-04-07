/**
 * Student Portal - Modules Page
 */

import React from 'react';
import { BookOpen } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { useApiStore } from '../../../store/apiStore';
import {
  Page,
  PageHeader,
  Grid,
  Card,
  CardContent,
  EmptyState,
  Badge,
  Stack,
  Flex,
  Text,
  Muted,
  ProgressBar
} from '../../../components/ui';

export default function StudentModules() {
  const { user } = useAuthStore();
  const { students, modules, grades } = useApiStore();

  const student = students.find(s => s.id === user?.studentId || s._id === user?.studentId) || students[0];
  const studentGrades = grades.filter(g => g.studentId === student?.id || g.studentId === student?._id);
  const studentModules = modules.filter(m =>
    m.students?.includes(student?.id) || m.students?.includes(student?._id)
  );

  return (
    <Page>
      <PageHeader
        title="Mes Modules"
        subtitle={`${studentModules.length} module(s) actif(s)`}
      />

      {studentModules.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Aucun module"
          description="Vous n'êtes inscrit à aucun module pour le moment"
        />
      ) : (
        <Grid cols={3}>
          {studentModules.map(module => {
            const moduleGrade = studentGrades.find(g => g.moduleId === module.id || g.moduleId === module._id);
            const gradeValue = moduleGrade ? (moduleGrade.grade || moduleGrade.score || moduleGrade.percentage || 0) : 0;
            return (
              <Card key={module.id || module._id}>
                <CardContent>
                  <Stack gap={3}>
                    <Stack gap={1}>
                      <Flex justify="between" align="start">
                        <Text variant="value">{module.name}</Text>
                        {moduleGrade && (
                          <Badge variant="primary">{gradeValue}/20</Badge>
                        )}
                      </Flex>
                      <Muted>{module.code}</Muted>
                    </Stack>

                    {module.description && (
                      <Text className="text-sm line-clamp-2">{module.description}</Text>
                    )}

                    <Flex justify="between" align="center">
                      {module.credits && (
                        <Badge variant="outline">{module.credits} ECTS</Badge>
                      )}
                      {module.semester && (
                        <Muted className="text-xs">{module.semester}</Muted>
                      )}
                    </Flex>

                    {moduleGrade && (
                      <ProgressBar
                        value={gradeValue}
                        max={20}
                        variant={gradeValue >= 10 ? 'success' : 'danger'}
                      />
                    )}
                  </Stack>
                </CardContent>
              </Card>
            );
          })}
        </Grid>
      )}
    </Page>
  );
}
