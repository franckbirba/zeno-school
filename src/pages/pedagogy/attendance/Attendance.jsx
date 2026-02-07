import React, { useState, useMemo, useEffect } from 'react';
import {
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, Check, X, Clock,
  AlertTriangle, CheckCircle, Download, BarChart3, FileText, Save, Users
} from 'lucide-react';
import {
  Page,
  PageHeader,
  PageSection,
  SectionHeader,
  StatsGrid,
  StatCard,
  FilterBar,
  FilterSelect,
  DataList,
  Tabs,
  Tab,
  TabPanel,
  Stack,
  Flex,
  Grid,
  Inline,
  Button,
  Avatar,
  EmptyState,
  LoadingState,
  Center,
  Muted,
  Title,
  Text,
  Heading,
  Caption,
  Small,
  Strong
} from '../../../components/ui';
import { useApiStore } from '../../../store/apiStore';

const STATUS_CONFIG = {
  P: { label: 'Present', color: 'bg-emerald-500', bgLight: 'bg-emerald-500/10', text: 'text-emerald-600', icon: Check },
  A: { label: 'Absent', color: 'bg-red-500', bgLight: 'bg-red-500/10', text: 'text-red-600', icon: X },
  R: { label: 'Retard', color: 'bg-amber-500', bgLight: 'bg-amber-500/10', text: 'text-amber-600', icon: Clock },
  J: { label: 'Justifie', color: 'bg-blue-500', bgLight: 'bg-blue-500/10', text: 'text-blue-600', icon: FileText },
};

function StatusButton({ status, active, onClick, size = 'normal' }) {
  const config = STATUS_CONFIG[status];
  const sizeClasses = size === 'small' ? 'w-7 h-7 text-xs' : 'w-10 h-10 text-sm';

  return (
    <button
      onClick={onClick}
      className={`${sizeClasses} rounded-lg font-medium transition-all flex items-center justify-center ${
        active
          ? `${config.color} text-white`
          : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
      }`}
    >
      {status}
    </button>
  );
}

function CalendarCell({ status, day, isToday, isWeekend, onClick }) {
  const config = STATUS_CONFIG[status];

  if (isWeekend) {
    return (
      <Center className="w-7 h-7 rounded-lg bg-gray-50">
        <Muted>-</Muted>
      </Center>
    );
  }

  return (
    <button
      onClick={onClick}
      className={`w-7 h-7 rounded-lg font-medium text-xs transition-all hover:opacity-80 ${
        isToday ? 'ring-1 ring-primary-500 ring-offset-1' : ''
      } ${!status || status === '-' ? 'bg-gray-50 text-gray-300' : `${config?.color || 'bg-gray-200'} text-white`}`}
    >
      {!status || status === '-' ? day : status}
    </button>
  );
}

function StudentAttendanceItem({ student, date, currentStatus, onStatusChange }) {
  const stats = useMemo(() => {
    const result = { P: 0, A: 0, J: 0, R: 0 };
    student.attendanceRecords?.forEach(r => {
      if (result[r.status] !== undefined) result[r.status]++;
    });
    const total = result.P + result.A + result.J + result.R;
    result.rate = total > 0 ? Math.round((result.P / total) * 100) : 0;
    return result;
  }, [student.attendanceRecords]);

  const rowBgClass = currentStatus === 'A' ? 'bg-red-500/5' :
    currentStatus === 'R' ? 'bg-amber-500/5' : '';

  return (
    <Flex justify="between" className={`py-3 px-4 ${rowBgClass}`}>
      <Flex gap={3} className="flex-1 min-w-0">
        <Avatar
          firstName={student.firstName}
          lastName={student.lastName}
          size="sm"
          shape="square"
        />
        <Stack gap={0}>
          <Title>{student.firstName} {student.lastName}</Title>
          <Muted>{student.matricule}</Muted>
        </Stack>
      </Flex>

      <Flex gap={4}>
        <Stack gap={0} className="hidden md:flex text-center px-4">
          <Strong className={`text-base tabular-nums ${stats.rate >= 80 ? 'text-emerald-600' : stats.rate >= 60 ? 'text-amber-600' : 'text-red-600'}`}>
            {stats.rate}%
          </Strong>
          <Muted>presence</Muted>
        </Stack>

        <Inline gap={1}>
          {['P', 'R', 'A', 'J'].map(status => (
            <StatusButton
              key={status}
              status={status}
              active={currentStatus === status}
              onClick={() => onStatusChange(student.id, date, status)}
            />
          ))}
        </Inline>
      </Flex>
    </Flex>
  );
}

function AttendanceCalendarTable({
  students,
  selectedYear,
  selectedMonth,
  getAttendanceStatus,
  handleStatusChange,
  getDaysInMonth,
  isWeekend
}) {
  const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);

  const dataWithStats = students.map(student => {
    const stats = { P: 0, A: 0, J: 0, R: 0 };
    Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const dateStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const status = getAttendanceStatus(student.id, dateStr);
      if (status && stats[status] !== undefined) stats[status]++;
    });
    return {
      ...student,
      present: stats.P,
      absent: stats.A,
      rate: (stats.P + stats.A) > 0 ? Math.round(stats.P / (stats.P + stats.A) * 100) : 0
    };
  });

  return (
    <DataList
      data={dataWithStats}
      pageSize={20}
      emptyMessage="Aucun etudiant"
      emptyIcon={Users}
      renderItem={(student, index) => {
        const rateClass = student.rate >= 80 ? 'text-emerald-600' : student.rate >= 60 ? 'text-amber-600' : 'text-red-600';

        return (
          <Flex key={student.id || index} className="py-2 px-4 hover:bg-gray-50/50 transition-colors overflow-x-auto">
            <Flex gap={2} className="sticky left-0 bg-white min-w-[180px] z-10">
              <Avatar
                firstName={student.firstName}
                lastName={student.lastName}
                size="xs"
                shape="square"
              />
              <Text variant="value">{student.firstName} {student.lastName}</Text>
            </Flex>
            <Inline gap={1} className="px-2">
              {Array.from({ length: daysInMonth }, (_, i) => {
                const day = i + 1;
                const dateStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const status = getAttendanceStatus(student.id, dateStr);
                const isWknd = isWeekend(selectedYear, selectedMonth, day);
                const isToday = new Date().getDate() === day &&
                               new Date().getMonth() === selectedMonth &&
                               new Date().getFullYear() === selectedYear;
                return (
                  <CalendarCell
                    key={day}
                    status={status}
                    day={day}
                    isToday={isToday}
                    isWeekend={isWknd}
                    onClick={() => !isWknd && handleStatusChange(student.id, dateStr, status === 'P' ? 'A' : 'P')}
                  />
                );
              })}
            </Inline>
            <Inline gap={2} className="ml-auto">
              <Text variant="value" className="text-emerald-600 tabular-nums w-8 text-center">{student.present}</Text>
              <Text variant="value" className="text-red-600 tabular-nums w-8 text-center">{student.absent}</Text>
              <Text variant="value" className={`tabular-nums w-10 text-center ${rateClass}`}>{student.rate}%</Text>
            </Inline>
          </Flex>
        );
      }}
    />
  );
}

export default function Attendance() {
  const {
    students,
    promotions,
    attendance,
    loading,
    errors,
    fetchStudents,
    fetchPromotions,
    fetchAttendance,
    addAttendance,
    updateAttendance: apiUpdateAttendance,
  } = useApiStore();

  const [activeView, setActiveView] = useState('call');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedPromo, setSelectedPromo] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchStudents();
    fetchPromotions();
    fetchAttendance();
  }, []);

  const filteredStudents = students.filter(s => {
    const matchSearch = `${s.firstName} ${s.lastName} ${s.matricule}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchPromo = selectedPromo === 'all' || s.promotionId === selectedPromo;
    return matchSearch && matchPromo;
  });

  const getAttendanceStatus = (studentId, date) => {
    const record = attendance.find(a => a.studentId === studentId && a.date === date);
    return record?.status || null;
  };

  const todayStats = useMemo(() => {
    const statusMap = { present: 'P', absent: 'A', late: 'R', excused: 'J' };
    const result = { P: 0, A: 0, J: 0, R: 0, total: 0 };
    filteredStudents.forEach(s => {
      const studentId = s._id || s.id;
      const record = attendance.find(a => a.studentId === studentId && new Date(a.date).toISOString().split('T')[0] === selectedDate);
      if (record && record.status) {
        const mappedStatus = statusMap[record.status] || record.status;
        if (result[mappedStatus] !== undefined) {
          result[mappedStatus]++;
          result.total++;
        }
      }
    });
    return result;
  }, [filteredStudents, attendance, selectedDate]);

  const handleStatusChange = async (studentId, date, status) => {
    const statusMap = { P: 'present', A: 'absent', R: 'late', J: 'excused' };
    const apiStatus = statusMap[status] || status;

    const student = students.find(s => (s._id || s.id) === studentId);
    if (!student) return;

    const attendanceData = {
      studentId,
      studentName: `${student.firstName} ${student.lastName}`,
      promotionId: student.promotionId,
      date: new Date(date),
      status: apiStatus,
      checkInTime: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    };

    try {
      const existingRecord = attendance.find(a => a.studentId === studentId && new Date(a.date).toISOString().split('T')[0] === date);

      if (existingRecord) {
        await apiUpdateAttendance(existingRecord._id || existingRecord.id, attendanceData);
      } else {
        await addAttendance(attendanceData);
      }
    } catch (error) {
      console.error('Error updating attendance:', error);
      alert(`Erreur lors de la mise a jour: ${error.message}`);
    }
  };

  const isWeekend = (year, month, day) => {
    const date = new Date(year, month, day);
    return date.getDay() === 0 || date.getDay() === 6;
  };

  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const monthNames = ['Janvier', 'Fevrier', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Aout', 'Septembre', 'Octobre', 'Novembre', 'Decembre'];

  const views = [
    { id: 'call', label: 'Appel', icon: CheckCircle },
    { id: 'calendar', label: 'Calendrier', icon: CalendarIcon },
    { id: 'stats', label: 'Statistiques', icon: BarChart3 },
  ];

  const promotionOptions = [
    { value: 'all', label: 'Toutes les promotions' },
    ...promotions.map(p => ({ value: p.id, label: p.name }))
  ];

  // Loading state
  if (loading.students || loading.attendance || loading.promotions) {
    return (
      <Page>
        <Center className="h-96">
          <Stack gap={4} className="text-center">
            <LoadingState size="lg" />
            <Muted>Chargement des donnees de presence...</Muted>
          </Stack>
        </Center>
      </Page>
    );
  }

  // Error state
  if (errors.students || errors.attendance || errors.promotions) {
    return (
      <Page>
        <Center className="h-96">
          <Stack gap={4} className="text-center">
            <AlertTriangle size={40} strokeWidth={1.5} className="text-red-500 mx-auto" />
            <Stack gap={2}>
              <Title>Erreur de chargement</Title>
              <Muted>{errors.students || errors.attendance || errors.promotions}</Muted>
            </Stack>
            <Button
              variant="primary-solid"
              onClick={() => {
                fetchStudents();
                fetchAttendance();
                fetchPromotions();
              }}
            >
              Reessayer
            </Button>
          </Stack>
        </Center>
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title="Gestion des Absences"
        subtitle="Suivi de l'assiduite des etudiants"
        actions={
          <Inline gap={2}>
            <Tabs value={activeView} onChange={setActiveView}>
              {views.map(view => (
                <Tab key={view.id} value={view.id} icon={view.icon}>
                  <span className="hidden md:inline">{view.label}</span>
                </Tab>
              ))}
            </Tabs>
            <Button variant="primary-solid" icon={Download}>
              Exporter
            </Button>
          </Inline>
        }
      />

      <TabPanel value="call" activeValue={activeView}>
        <Stack gap={4}>
          <PageSection bordered>
            <Flex justify="between" className="mb-4">
              <Stack gap={1}>
                <Muted className="uppercase tracking-wide">Appel du jour</Muted>
                <Title className="text-base">
                  {new Date(selectedDate).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </Title>
              </Stack>
              <Stack gap={0} className="text-right">
                <Strong className="text-2xl tabular-nums">
                  {todayStats.total}/{filteredStudents.length}
                </Strong>
                <Muted>pointes</Muted>
              </Stack>
            </Flex>

            <Grid columns={4} gap={4}>
              {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                <Stack key={key} gap={0} className="py-2">
                  <Muted className="uppercase tracking-wide">{config.label}s</Muted>
                  <Strong className="text-xl tabular-nums mt-0.5">
                    {todayStats[key]}
                  </Strong>
                </Stack>
              ))}
            </Grid>

            {todayStats.total === filteredStudents.length && filteredStudents.length > 0 && (
              <Inline gap={2} className="mt-4 text-sm text-emerald-600">
                <CheckCircle size={14} strokeWidth={1.5} />
                <span>Appel complet</span>
              </Inline>
            )}
          </PageSection>

          <FilterBar
            search={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Rechercher un etudiant..."
          >
            <Inline gap={1}>
              <button
                onClick={() => {
                  const d = new Date(selectedDate);
                  d.setDate(d.getDate() - 1);
                  setSelectedDate(d.toISOString().split('T')[0]);
                }}
                className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ChevronLeft size={14} strokeWidth={1.5} />
              </button>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-2 text-sm bg-gray-50 rounded-lg"
              />
              <button
                onClick={() => {
                  const d = new Date(selectedDate);
                  d.setDate(d.getDate() + 1);
                  setSelectedDate(d.toISOString().split('T')[0]);
                }}
                className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ChevronRight size={14} strokeWidth={1.5} />
              </button>
            </Inline>

            <FilterSelect
              value={selectedPromo}
              onChange={setSelectedPromo}
              options={promotionOptions}
            />
          </FilterBar>

          {filteredStudents.length === 0 ? (
            <EmptyState
              icon={Users}
              title="Aucun etudiant"
              description="Aucun etudiant ne correspond aux criteres de recherche."
            />
          ) : (
            <DataList
              data={filteredStudents}
              pageSize={20}
              emptyMessage="Aucun etudiant"
              emptyIcon={Users}
              renderItem={(student, index) => (
                <StudentAttendanceItem
                  key={student.id || index}
                  student={student}
                  date={selectedDate}
                  currentStatus={getAttendanceStatus(student.id, selectedDate)}
                  onStatusChange={handleStatusChange}
                />
              )}
            />
          )}

          <PageSection bordered>
            <Inline gap={3}>
              <button
                onClick={() => {
                  filteredStudents.forEach(s => {
                    if (!getAttendanceStatus(s.id, selectedDate)) {
                      handleStatusChange(s.id, selectedDate, 'P');
                    }
                  });
                }}
                className="flex items-center gap-1.5 text-sm text-emerald-600 hover:text-emerald-700 font-medium"
              >
                <Check size={14} strokeWidth={1.5} />
                Tous presents
              </button>
              <Button variant="primary-solid" icon={Save}>
                Enregistrer
              </Button>
            </Inline>
          </PageSection>
        </Stack>
      </TabPanel>

      <TabPanel value="calendar" activeValue={activeView}>
        <Stack gap={4}>
          <Flex justify="between">
            <Inline gap={3}>
              <button
                onClick={() => {
                  if (selectedMonth === 0) {
                    setSelectedMonth(11);
                    setSelectedYear(y => y - 1);
                  } else {
                    setSelectedMonth(m => m - 1);
                  }
                }}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ChevronLeft size={14} strokeWidth={1.5} />
              </button>
              <Heading level={3}>
                {monthNames[selectedMonth]} {selectedYear}
              </Heading>
              <button
                onClick={() => {
                  if (selectedMonth === 11) {
                    setSelectedMonth(0);
                    setSelectedYear(y => y + 1);
                  } else {
                    setSelectedMonth(m => m + 1);
                  }
                }}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ChevronRight size={14} strokeWidth={1.5} />
              </button>
            </Inline>
            <Inline gap={2}>
              <FilterSelect
                value={selectedPromo}
                onChange={setSelectedPromo}
                options={promotionOptions}
              />
              <Button variant="secondary" icon={Download}>
                Exporter
              </Button>
            </Inline>
          </Flex>

          <Inline gap={4} className="text-xs py-2 border-b border-gray-100">
            {Object.entries(STATUS_CONFIG).map(([key, config]) => (
              <Inline key={key} gap={1}>
                <span className={`w-5 h-5 rounded-lg ${config.color} text-white text-[10px] flex items-center justify-center font-medium`}>
                  {key}
                </span>
                <Muted>{config.label}</Muted>
              </Inline>
            ))}
          </Inline>

          <AttendanceCalendarTable
            students={filteredStudents}
            selectedYear={selectedYear}
            selectedMonth={selectedMonth}
            getAttendanceStatus={getAttendanceStatus}
            handleStatusChange={handleStatusChange}
            getDaysInMonth={getDaysInMonth}
            isWeekend={isWeekend}
          />
        </Stack>
      </TabPanel>

      <TabPanel value="stats" activeValue={activeView}>
        <Stack gap={6}>
          <StatsGrid columns={4}>
            <StatCard
              icon={CheckCircle}
              label="Taux de presence global"
              value={`${Math.round((todayStats.P / Math.max(todayStats.total, 1)) * 100)}%`}
              color="green"
            />
            <StatCard
              icon={X}
              label="Absences ce mois"
              value={todayStats.A}
              subValue="non justifiees"
              color="red"
            />
            <StatCard
              icon={FileText}
              label="Justifies"
              value={todayStats.J}
              color="blue"
            />
            <StatCard
              icon={Clock}
              label="Retards"
              value={todayStats.R}
              color="orange"
            />
          </StatsGrid>

          {filteredStudents.filter(s => s.attendanceRate < 70).length > 0 && (
            <PageSection bordered>
              <SectionHeader
                title={
                  <Inline gap={2}>
                    <AlertTriangle size={14} strokeWidth={1.5} className="text-red-500" />
                    <span>Alertes Assiduite ({filteredStudents.filter(s => s.attendanceRate < 70).length} etudiants)</span>
                  </Inline>
                }
              />
              <DataList
                data={filteredStudents.filter(s => s.attendanceRate < 70)}
                pageSize={10}
                emptyMessage="Aucune alerte"
                renderItem={(student, index) => (
                  <Flex key={student.id || index} justify="between" className="py-3 px-4">
                    <Inline gap={3}>
                      <Avatar
                        firstName={student.firstName}
                        lastName={student.lastName}
                        size="sm"
                        shape="square"
                      />
                      <Stack gap={0}>
                        <Title>{student.firstName} {student.lastName}</Title>
                        <Muted>{student.matricule}</Muted>
                      </Stack>
                    </Inline>
                    <Inline gap={4}>
                      <Stack gap={0} className="text-right">
                        <Strong className="text-base text-red-600 tabular-nums">
                          {student.attendanceRate}%
                        </Strong>
                        <Muted>presence</Muted>
                      </Stack>
                      <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                        Contacter
                      </button>
                    </Inline>
                  </Flex>
                )}
              />
            </PageSection>
          )}

          <PageSection>
            <SectionHeader
              title={
                <Inline gap={2}>
                  <BarChart3 size={14} strokeWidth={1.5} className="text-primary-600" />
                  <span>Presence quotidienne - {monthNames[selectedMonth]} {selectedYear}</span>
                </Inline>
              }
            />
            <Flex align="end" gap={1} className="h-32">
              {Array.from({ length: Math.min(getDaysInMonth(selectedYear, selectedMonth), 15) }, (_, i) => {
                const day = i + 1;
                const isWknd = isWeekend(selectedYear, selectedMonth, day);
                if (isWknd) return null;

                // Deterministic rate based on day (simulated data)
                const rate = 70 + ((day * 7) % 30);
                return (
                  <Stack key={day} gap={1} className="flex-1 items-center">
                    <Flex
                      className={`w-full rounded-t transition-all ${rate >= 80 ? 'bg-emerald-500' : rate >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                      style={{ height: `${rate}%` }}
                    />
                    <Muted>{day}</Muted>
                  </Stack>
                );
              }).filter(Boolean)}
            </Flex>
            <Center className="mt-3">
              <Muted>Taux de presence par jour</Muted>
            </Center>
          </PageSection>
        </Stack>
      </TabPanel>
    </Page>
  );
}
