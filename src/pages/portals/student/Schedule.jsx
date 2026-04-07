/**
 * Student Portal - Schedule Page
 *
 * Shows a weekly timetable with demo data when no API data is available.
 */

import React, { useMemo } from 'react';
import { Clock, MapPin } from 'lucide-react';
import {
  Page,
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Stack,
  Flex,
  Grid,
  Badge,
  Text,
  Muted,
  InfoRow,
  EmptyState,
} from '../../../components/ui';

// Demo timetable when no API sessions are available
const DEMO_SCHEDULE = [
  { id: 1, day: 'Lundi',    startTime: '08:30', endTime: '10:30', module: 'Algorithmique C',      room: 'Salle A1', type: 'cours',  instructor: 'M. Kouassi' },
  { id: 2, day: 'Lundi',    startTime: '11:00', endTime: '13:00', module: 'Web Development',       room: 'Lab B2',   type: 'tp',     instructor: 'Mme Diallo' },
  { id: 3, day: 'Mardi',    startTime: '08:30', endTime: '10:30', module: 'Unix & Shell',          room: 'Lab B1',   type: 'tp',     instructor: 'M. Traore' },
  { id: 4, day: 'Mardi',    startTime: '14:00', endTime: '16:00', module: 'Mathematiques',         room: 'Salle A2', type: 'cours',  instructor: 'Mme Kone' },
  { id: 5, day: 'Mercredi', startTime: '09:00', endTime: '12:00', module: 'Projet Hub',            room: 'Hub',      type: 'projet', instructor: 'M. Bamba' },
  { id: 6, day: 'Mercredi', startTime: '14:00', endTime: '16:00', module: 'Anglais Professionnel', room: 'Salle C1', type: 'cours',  instructor: 'Ms. Johnson' },
  { id: 7, day: 'Jeudi',    startTime: '08:30', endTime: '10:30', module: 'Algorithmique C',      room: 'Lab B1',   type: 'tp',     instructor: 'M. Kouassi' },
  { id: 8, day: 'Jeudi',    startTime: '11:00', endTime: '13:00', module: 'Networking & Security', room: 'Lab B3',   type: 'cours',  instructor: 'M. Yao' },
  { id: 9, day: 'Vendredi', startTime: '08:30', endTime: '12:30', module: 'Projet Hub',            room: 'Hub',      type: 'projet', instructor: 'M. Bamba' },
  { id: 10, day: 'Vendredi', startTime: '14:00', endTime: '16:00', module: 'Soft Skills',          room: 'Salle A1', type: 'atelier', instructor: 'Mme Toure' },
];

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];

const TYPE_VARIANTS = {
  cours:   'primary',
  tp:      'success',
  projet:  'warning',
  atelier: 'info',
};

const TYPE_LABELS = {
  cours:   'Cours',
  tp:      'TP',
  projet:  'Projet',
  atelier: 'Atelier',
};

export default function StudentSchedule() {
  // Demo schedule data — will be replaced by API data when sessions endpoint is available
  const schedule = DEMO_SCHEDULE;

  const scheduleByDay = useMemo(() => {
    const grouped = {};
    DAYS.forEach(day => { grouped[day] = []; });
    schedule.forEach(s => {
      const dayKey = DAYS.find(d => d.toLowerCase() === (s.day || '').toLowerCase()) || s.day;
      if (grouped[dayKey]) {
        grouped[dayKey].push(s);
      }
    });
    // Sort each day by start time
    Object.values(grouped).forEach(daySlots => {
      daySlots.sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
    });
    return grouped;
  }, [schedule]);

  const totalHours = useMemo(() => {
    return schedule.reduce((sum, s) => {
      const [sh, sm] = (s.startTime || '0:0').split(':').map(Number);
      const [eh, em] = (s.endTime || '0:0').split(':').map(Number);
      return sum + (eh - sh) + (em - sm) / 60;
    }, 0);
  }, [schedule]);

  return (
    <Page>
      <PageHeader
        title="Mon Emploi du Temps"
        subtitle={`${schedule.length} sessions cette semaine - ${totalHours.toFixed(0)}h de cours`}
      />

      <Stack gap={3}>
        {DAYS.map(day => {
          const daySlots = scheduleByDay[day] || [];
          if (daySlots.length === 0) return null;

          return (
            <Card key={day}>
              <CardHeader>
                <Flex justify="between" align="center">
                  <CardTitle>{day}</CardTitle>
                  <Muted className="text-xs">{daySlots.length} session(s)</Muted>
                </Flex>
              </CardHeader>
              <CardContent>
                <Stack gap={2}>
                  {daySlots.map(slot => (
                    <Card key={slot.id} variant="bordered">
                      <CardContent>
                        <Flex justify="between" align="start">
                          <Stack gap={1}>
                            <Flex gap={2} align="center">
                              <Text variant="value">{slot.module}</Text>
                              <Badge variant={TYPE_VARIANTS[slot.type] || 'default'}>
                                {TYPE_LABELS[slot.type] || slot.type}
                              </Badge>
                            </Flex>
                            <Flex gap={3}>
                              <InfoRow icon={Clock}>
                                {slot.startTime} - {slot.endTime}
                              </InfoRow>
                              <InfoRow icon={MapPin}>
                                {slot.room}
                              </InfoRow>
                            </Flex>
                            <Muted className="text-xs">{slot.instructor}</Muted>
                          </Stack>
                        </Flex>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          );
        })}
      </Stack>
    </Page>
  );
}
