/**
 * Student Portal - Grades Page
 */

import React from 'react';
import { Award } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { useApiStore } from '../../../store/apiStore';
import {
  Page,
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  DataTable,
  EmptyState,
  Badge
} from '../../../components/ui';

export default function StudentGrades() {
  const { user } = useAuthStore();
  const { students, modules, grades } = useApiStore();

  const student = students.find(s => s.id === user?.studentId || s._id === user?.studentId) || students[0];
  const studentGrades = grades.filter(g => g.studentId === student?.id || g.studentId === student?._id);

  const gradesWithModules = studentGrades.map(grade => {
    const module = modules.find(m => m.id === grade.moduleId || m._id === grade.moduleId);
    // Normalize grade field (could be 'grade' or 'score')
    const gradeValue = grade.grade || grade.score || grade.percentage || 0;
    return {
      ...grade,
      grade: gradeValue,
      moduleName: module?.name || grade.moduleName || 'Module inconnu',
      moduleCode: module?.code || grade.moduleCode || '-',
    };
  });

  const columns = [
    {
      key: 'moduleCode',
      label: 'Code',
      width: '15%',
    },
    {
      key: 'moduleName',
      label: 'Module',
      width: '40%',
    },
    {
      key: 'grade',
      label: 'Note',
      width: '15%',
      align: 'center',
      render: (value) => (
        <Badge variant={value >= 10 ? 'success' : 'danger'}>
          {value}/20
        </Badge>
      ),
    },
    {
      key: 'date',
      label: 'Date',
      width: '15%',
      render: (value) => value ? new Date(value).toLocaleDateString('fr-FR') : '-',
    },
    {
      key: 'status',
      label: 'Statut',
      width: '15%',
      align: 'center',
      render: (value, row) => (
        <Badge variant={row.grade >= 10 ? 'success' : 'danger'}>
          {row.grade >= 10 ? 'Validé' : 'Non validé'}
        </Badge>
      ),
    },
  ];

  return (
    <Page>
      <PageHeader
        title="Mes Notes"
        subtitle={`${studentGrades.length} note(s) enregistrée(s)`}
      />

      <Card>
        <CardHeader>
          <CardTitle>Historique des notes</CardTitle>
        </CardHeader>
        <CardContent>
          {gradesWithModules.length === 0 ? (
            <EmptyState
              icon={Award}
              title="Aucune note"
              description="Vous n'avez pas encore de notes enregistrées"
              compact
            />
          ) : (
            <DataTable
              data={gradesWithModules}
              columns={columns}
            />
          )}
        </CardContent>
      </Card>
    </Page>
  );
}
