import React from 'react';
import { Calendar, CheckCircle, Clock, AlertTriangle, CalendarClock, ArrowRight } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, Stack, Flex, Inline, Grid, Button, Badge, Heading, Muted, Small, Strong } from '../../components/ui';
import { formatShortCurrency } from './useFinancialData';

export default function ProjectionSummary({ installmentStats, currentAcademicYear, students, onNavigate }) {
  return (
    <Card className="mb-6 border-violet-200 bg-gradient-to-r from-violet-50/50 to-blue-50/50">
      <Flex justify="between" className="px-5 py-4 border-b border-violet-100">
        <Flex gap={3} align="center">
          <CalendarClock size={20} className="text-violet-600" />
          <Stack gap={0}>
            <Heading level={4}>Projection vs Reel - {currentAcademicYear.label}</Heading>
            <Muted className="text-xs">Echeancier planifie vs paiements recus</Muted>
          </Stack>
        </Flex>
        <Button variant="ghost" size="sm" onClick={() => onNavigate('/finance/schedule')}>
          Voir echeancier <ArrowRight size={14} className="ml-1" />
        </Button>
      </Flex>
      <Grid columns={4} gap={4} className="p-5">
        <Card className="border-violet-100">
          <CardContent className="p-4">
            <Stack gap={1}>
              <Inline gap={2} className="text-violet-600">
                <Calendar size={14} />
                <Small className="font-medium">Projection</Small>
              </Inline>
              <Strong className="text-2xl">{formatShortCurrency(installmentStats.totalAmount)}</Strong>
              <Muted className="text-xs">{installmentStats.total} echeances planifiees</Muted>
            </Stack>
          </CardContent>
        </Card>

        <Card className="border-emerald-100">
          <CardContent className="p-4">
            <Stack gap={1}>
              <Inline gap={2} className="text-emerald-600">
                <CheckCircle size={14} />
                <Small className="font-medium">Collecte</Small>
              </Inline>
              <Strong className="text-2xl">{formatShortCurrency(installmentStats.byStatusAmount.paid)}</Strong>
              <Muted className="text-xs">{installmentStats.byStatus.paid} echeances payees</Muted>
            </Stack>
          </CardContent>
        </Card>

        <Card className="border-blue-100">
          <CardContent className="p-4">
            <Stack gap={1}>
              <Inline gap={2} className="text-blue-600">
                <Clock size={14} />
                <Small className="font-medium">En attente</Small>
              </Inline>
              <Strong className="text-2xl">{formatShortCurrency(installmentStats.byStatusAmount.pending)}</Strong>
              <Muted className="text-xs">{installmentStats.byStatus.pending} echeances a venir</Muted>
            </Stack>
          </CardContent>
        </Card>

        <Card className="border-red-100">
          <CardContent className="p-4">
            <Stack gap={1}>
              <Inline gap={2} className="text-red-600">
                <AlertTriangle size={14} />
                <Small className="font-medium">En retard</Small>
              </Inline>
              <Strong className="text-2xl">{formatShortCurrency(installmentStats.byStatusAmount.late)}</Strong>
              <Muted className="text-xs">{installmentStats.overdue.length} echeances en retard</Muted>
            </Stack>
          </CardContent>
        </Card>
      </Grid>

      {/* Overdue + Upcoming */}
      {(installmentStats.overdue.length > 0 || installmentStats.upcoming.length > 0) && (
        <Grid columns={2} gap={4} className="px-5 pb-5">
          {installmentStats.overdue.length > 0 && (
            <Card className="border-red-200 bg-red-50/50">
              <CardHeader className="py-3">
                <Flex justify="between" align="center">
                  <Inline gap={2}>
                    <AlertTriangle size={14} className="text-red-600" />
                    <CardTitle className="text-red-700">Echeances en retard ({installmentStats.overdue.length})</CardTitle>
                  </Inline>
                </Flex>
              </CardHeader>
              <CardContent className="max-h-40 overflow-y-auto">
                <Stack gap={2}>
                  {installmentStats.overdue.slice(0, 5).map((inst, i) => {
                    const student = students.find(s => String(s._id || s.id) === String(inst.studentId?._id || inst.studentId));
                    const daysLate = Math.ceil((new Date() - new Date(inst.dueDate)) / (1000 * 60 * 60 * 24));
                    return (
                      <Flex key={inst._id || i} justify="between" align="center" className="py-1 border-b border-red-100">
                        <Stack gap={0}>
                          <Small className="font-medium">
                            {student ? `${student.firstName} ${student.lastName}` : 'Etudiant'}
                          </Small>
                          <Muted className="text-xs">
                            Echeance #{inst.installmentNumber} - {new Date(inst.dueDate).toLocaleDateString('fr-FR')}
                          </Muted>
                        </Stack>
                        <Inline gap={2}>
                          <Badge variant="error">{daysLate}j retard</Badge>
                          <Strong className="text-red-600">{formatShortCurrency(inst.amount)}</Strong>
                        </Inline>
                      </Flex>
                    );
                  })}
                  {installmentStats.overdue.length > 5 && (
                    <Muted className="text-center text-xs">
                      + {installmentStats.overdue.length - 5} autres echeances en retard
                    </Muted>
                  )}
                </Stack>
              </CardContent>
            </Card>
          )}

          {installmentStats.upcoming.length > 0 && (
            <Card className="border-blue-200 bg-blue-50/50">
              <CardHeader className="py-3">
                <Flex justify="between" align="center">
                  <Inline gap={2}>
                    <Clock size={14} className="text-blue-600" />
                    <CardTitle className="text-blue-700">Prochaines echeances ({installmentStats.upcoming.length})</CardTitle>
                  </Inline>
                </Flex>
              </CardHeader>
              <CardContent className="max-h-40 overflow-y-auto">
                <Stack gap={2}>
                  {installmentStats.upcoming.slice(0, 5).map((inst, i) => {
                    const student = students.find(s => String(s._id || s.id) === String(inst.studentId?._id || inst.studentId));
                    return (
                      <Flex key={inst._id || i} justify="between" align="center" className="py-1 border-b border-blue-100">
                        <Stack gap={0}>
                          <Small className="font-medium">
                            {student ? `${student.firstName} ${student.lastName}` : 'Etudiant'}
                          </Small>
                          <Muted className="text-xs">
                            Echeance #{inst.installmentNumber} - {new Date(inst.dueDate).toLocaleDateString('fr-FR')}
                          </Muted>
                        </Stack>
                        <Inline gap={2}>
                          <Badge variant="info">{inst.daysUntil}j</Badge>
                          <Strong className="text-blue-600">{formatShortCurrency(inst.amount)}</Strong>
                        </Inline>
                      </Flex>
                    );
                  })}
                  {installmentStats.upcoming.length > 5 && (
                    <Muted className="text-center text-xs">
                      + {installmentStats.upcoming.length - 5} autres echeances a venir
                    </Muted>
                  )}
                </Stack>
              </CardContent>
            </Card>
          )}
        </Grid>
      )}
    </Card>
  );
}
