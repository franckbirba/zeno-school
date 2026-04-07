/**
 * Student Portal - Attendance Page
 */

import React, { useMemo } from 'react';
import { Calendar } from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { useApiStore } from '../../../store/apiStore';
import {
  Page,
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  StatsGrid,
  StatCard,
  DataTable,
  EmptyState,
  Badge
} from '../../../components/ui';

const STATUS_CONFIG = {
  P: { label: 'Présent', variant: 'success' },
  present: { label: 'Présent', variant: 'success' },
  A: { label: 'Absent', variant: 'danger' },
  absent: { label: 'Absent', variant: 'danger' },
  R: { label: 'Retard', variant: 'warning' },
  late: { label: 'Retard', variant: 'warning' },
  J: { label: 'Justifié', variant: 'info' },
  justified: { label: 'Justifié', variant: 'info' },
  excused: { label: 'Justifié', variant: 'info' },
};

export default function StudentAttendance() {
  const { user } = useAuthStore();
  const { students, attendance } = useApiStore();

  const student = students.find(s => s.id === user?.studentId || s._id === user?.studentId) || students[0];
  const studentAttendance = attendance.filter(a => a.studentId === student?.id || a.studentId === student?._id);

  const stats = useMemo(() => {
    const result = { P: 0, A: 0, R: 0, J: 0, total: 0 };
    studentAttendance.forEach(a => {
      const status = a.status;
      // Map status to single letter
      if (status === 'P' || status === 'present') {
        result.P++;
        result.total++;
      } else if (status === 'A' || status === 'absent') {
        result.A++;
        result.total++;
      } else if (status === 'R' || status === 'late') {
        result.R++;
        result.total++;
      } else if (status === 'J' || status === 'justified' || status === 'excused') {
        result.J++;
        result.total++;
      }
    });
    result.rate = result.total > 0 ? Math.round((result.P / result.total) * 100) : 0;
    return result;
  }, [studentAttendance]);

  const columns = [
    {
      key: 'date',
      label: 'Date',
      width: '30%',
      render: (value) => new Date(value).toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }),
    },
    {
      key: 'status',
      label: 'Statut',
      width: '20%',
      align: 'center',
      render: (value) => {
        const config = STATUS_CONFIG[value] || { label: value, variant: 'default' };
        return <Badge variant={config.variant}>{config.label}</Badge>;
      },
    },
    {
      key: 'notes',
      label: 'Notes',
      width: '50%',
      render: (value) => value || '-',
    },
  ];

  return (
    <Page>
      <PageHeader
        title="Mon Assiduité"
        subtitle="Suivi de votre présence aux cours"
      />

      <StatsGrid cols={5}>
        <StatCard
          label="Taux de Présence"
          value={stats.rate}
          suffix="%"
          icon={Calendar}
          variant="primary"
        />
        <StatCard
          label="Présent"
          value={stats.P}
          variant="success"
        />
        <StatCard
          label="Absent"
          value={stats.A}
          variant="danger"
        />
        <StatCard
          label="Retard"
          value={stats.R}
          variant="warning"
        />
        <StatCard
          label="Justifié"
          value={stats.J}
          variant="info"
        />
      </StatsGrid>

      <Card>
        <CardHeader>
          <CardTitle>Historique de présence</CardTitle>
        </CardHeader>
        <CardContent>
          {studentAttendance.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="Aucun enregistrement"
              description="Votre historique de présence est vide"
              compact
            />
          ) : (
            <DataTable
              data={studentAttendance}
              columns={columns}
            />
          )}
        </CardContent>
      </Card>
    </Page>
  );
}
