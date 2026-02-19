import React, { useState, useMemo, useEffect } from 'react';
import {
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, Check, X, Clock,
  AlertTriangle, CheckCircle, Download, Upload, BarChart3, FileText, Save, Users
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useURLTab, useURLSearch, useURLFilter, useURLState } from '../../../hooks/useURLState';
import {
  Page,
  PageHeader,
  PageSection,
  SectionHeader,
  StatsGrid,
  StatCard,
  FilterBar,
  FilterSelect,
  Select,
  DataList,
  Tabs,
  Tab,
  TabPanel,
  Stack,
  Flex,
  Grid,
  Inline,
  Button,
  IconButton,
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
  Strong,
  EntityLink,
  Toast,
  useToast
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
    <Button
      variant="ghost"
      onClick={onClick}
      className={`${sizeClasses} rounded-lg font-medium transition-all flex items-center justify-center !p-0 ${
        active
          ? `${config.color} text-white`
          : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
      }`}
    >
      {status}
    </Button>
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
    <Button
      variant="ghost"
      onClick={onClick}
      className={`w-7 h-7 rounded-lg font-medium text-xs transition-all hover:opacity-80 !p-0 ${
        isToday ? 'ring-1 ring-primary-500 ring-offset-1' : ''
      } ${!status || status === '-' ? 'bg-gray-50 text-gray-300' : `${config?.color || 'bg-gray-200'} text-white`}`}
    >
      {!status || status === '-' ? day : status}
    </Button>
  );
}

function StudentAttendanceItem({ student, date, currentStatus, onStatusChange }) {
  const studentId = student._id || student.id;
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
          <EntityLink type="student" entity={student} variant="plain" className="font-medium" />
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
              onClick={() => onStatusChange(studentId, date, status)}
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
    const studentId = student._id || student.id;
    const stats = { P: 0, A: 0, J: 0, R: 0 };
    Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const dateStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const status = getAttendanceStatus(studentId, dateStr);
      if (status && stats[status] !== undefined) stats[status]++;
    });
    return {
      ...student,
      _studentId: studentId,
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
        const studentId = student._studentId;
        const rateClass = student.rate >= 80 ? 'text-emerald-600' : student.rate >= 60 ? 'text-amber-600' : 'text-red-600';

        return (
          <Flex key={studentId || index} className="py-2 px-4 hover:bg-gray-50/50 transition-colors overflow-x-auto">
            <Flex gap={2} className="sticky left-0 bg-white min-w-[180px] z-10">
              <Avatar
                firstName={student.firstName}
                lastName={student.lastName}
                size="xs"
                shape="square"
              />
              <EntityLink type="student" entity={student} variant="plain" size="sm" />
            </Flex>
            <Inline gap={1} className="px-2">
              {Array.from({ length: daysInMonth }, (_, i) => {
                const day = i + 1;
                const dateStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const status = getAttendanceStatus(studentId, dateStr);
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
                    onClick={() => !isWknd && handleStatusChange(studentId, dateStr, status === 'P' ? 'A' : 'P')}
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
  const navigate = useNavigate();

  const [activeView, setActiveView] = useURLTab('call');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedPromo, setSelectedPromo] = useURLFilter('promo', '');
  const [searchTerm, setSearchTerm] = useURLSearch();
  const [selectedMonth, setSelectedMonth] = useURLState('month', new Date().getMonth(), { parse: Number, serialize: String });
  const [selectedYear, setSelectedYear] = useURLState('year', new Date().getFullYear(), { parse: Number, serialize: String });
  const [statsPeriod, setStatsPeriod] = useURLState('period', 'month');
  const { toastProps, showToast } = useToast();
  const [statsWeek, setStatsWeek] = useState(() => {
    // Get current week number
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    const diff = now - start;
    const oneWeek = 604800000; // milliseconds in a week
    return Math.ceil((diff + start.getDay() * 86400000) / oneWeek);
  });

  useEffect(() => {
    fetchStudents();
    fetchPromotions();
    fetchAttendance();
  }, []);

  const filteredStudents = students.filter(s => {
    // Require promotion selection for call and calendar views
    if (!selectedPromo && activeView !== 'stats') return false;
    const matchSearch = `${s.firstName} ${s.lastName} ${s.matricule}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchPromo = activeView === 'stats'
      ? (!selectedPromo || s.promotionId === selectedPromo)
      : (s.promotionId === selectedPromo);
    return matchSearch && matchPromo;
  });

  const getAttendanceStatus = (studentId, date) => {
    const record = attendance.find(a => {
      const matchId = a.studentId === studentId;
      const recordDate = new Date(a.date).toISOString().split('T')[0];
      return matchId && recordDate === date;
    });
    // Map API status to display status
    const statusMap = { present: 'P', absent: 'A', late: 'R', excused: 'J' };
    return record?.status ? (statusMap[record.status] || record.status) : null;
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
      showToast(`Erreur lors de la mise a jour: ${error.message}`, 'error');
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

  // Helper to get date range based on period
  const getStatsPeriodRange = useMemo(() => {
    const now = new Date();
    let start, end;

    if (statsPeriod === 'week') {
      // Calculate week start (Monday) and end (Sunday)
      const dayOfWeek = now.getDay() || 7; // Sunday = 7
      start = new Date(selectedYear, 0, 1 + (statsWeek - 1) * 7 - (new Date(selectedYear, 0, 1).getDay() || 7) + 1);
      end = new Date(start);
      end.setDate(start.getDate() + 6);
    } else if (statsPeriod === 'month') {
      start = new Date(selectedYear, selectedMonth, 1);
      end = new Date(selectedYear, selectedMonth + 1, 0);
    } else { // year
      start = new Date(selectedYear, 0, 1);
      end = new Date(selectedYear, 11, 31);
    }

    return { start, end };
  }, [statsPeriod, selectedYear, selectedMonth, statsWeek]);

  // Period stats calculation
  const periodStats = useMemo(() => {
    const statusMap = { present: 'P', absent: 'A', late: 'R', excused: 'J' };
    const result = { P: 0, A: 0, J: 0, R: 0, total: 0 };
    const { start, end } = getStatsPeriodRange;

    filteredStudents.forEach(s => {
      const studentId = s._id || s.id;
      attendance.forEach(a => {
        if (a.studentId !== studentId) return;
        const recordDate = new Date(a.date);
        if (recordDate >= start && recordDate <= end) {
          const mappedStatus = statusMap[a.status] || a.status;
          if (result[mappedStatus] !== undefined) {
            result[mappedStatus]++;
            result.total++;
          }
        }
      });
    });

    return result;
  }, [filteredStudents, attendance, getStatsPeriodRange]);

  // Period options
  const periodOptions = [
    { value: 'week', label: 'Semaine' },
    { value: 'month', label: 'Mois' },
    { value: 'year', label: 'Annee' },
  ];

  // Week options (1-52)
  const weekOptions = Array.from({ length: 52 }, (_, i) => ({
    value: i + 1,
    label: `Semaine ${i + 1}`
  }));

  // Year options (current year and 2 previous)
  const yearOptions = [
    { value: selectedYear - 2, label: String(selectedYear - 2) },
    { value: selectedYear - 1, label: String(selectedYear - 1) },
    { value: new Date().getFullYear(), label: String(new Date().getFullYear()) },
  ];

  const views = [
    { id: 'call', label: 'Appel', icon: CheckCircle },
    { id: 'calendar', label: 'Calendrier', icon: CalendarIcon },
    { id: 'stats', label: 'Statistiques', icon: BarChart3 },
  ];

  // Different options for stats view (allows all) vs call/calendar (requires selection)
  const promotionOptions = activeView === 'stats'
    ? [
        { value: '', label: 'Toutes les promotions' },
        ...promotions.map(p => ({ value: p._id || p.id, label: p.name }))
      ]
    : [
        { value: '', label: 'Selectionner une promotion' },
        ...promotions.map(p => ({ value: p._id || p.id, label: p.name }))
      ];

  // Loading state
  if (loading.students || loading.attendance || loading.promotions) {
    return (
      <Page>
        <LoadingState size="lg" message="Chargement des donnees de presence..." />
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
                  <Text className="hidden md:inline">{view.label}</Text>
                </Tab>
              ))}
            </Tabs>
            <Button variant="secondary" icon={Upload} onClick={() => navigate('/attendance/import')}>
              Importer
            </Button>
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
                <Text>Appel complet</Text>
              </Inline>
            )}
          </PageSection>

          <FilterBar
            search={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Rechercher un etudiant..."
          >
            <Inline gap={1}>
              <IconButton
                icon={ChevronLeft}
                variant="ghost"
                size="sm"
                onClick={() => {
                  const d = new Date(selectedDate);
                  d.setDate(d.getDate() - 1);
                  setSelectedDate(d.toISOString().split('T')[0]);
                }}
              />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-2 text-sm bg-gray-50 rounded-lg"
              />
              <IconButton
                icon={ChevronRight}
                variant="ghost"
                size="sm"
                onClick={() => {
                  const d = new Date(selectedDate);
                  d.setDate(d.getDate() + 1);
                  setSelectedDate(d.toISOString().split('T')[0]);
                }}
              />
            </Inline>

            <FilterSelect
              value={selectedPromo}
              onChange={setSelectedPromo}
              options={promotionOptions}
            />
          </FilterBar>

          {!selectedPromo ? (
            <EmptyState
              icon={Users}
              title="Selectionnez une promotion"
              description="Veuillez selectionner une promotion pour faire l'appel."
            />
          ) : filteredStudents.length === 0 ? (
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
              renderItem={(student, index) => {
                const studentId = student._id || student.id;
                return (
                  <StudentAttendanceItem
                    key={studentId || index}
                    student={student}
                    date={selectedDate}
                    currentStatus={getAttendanceStatus(studentId, selectedDate)}
                    onStatusChange={handleStatusChange}
                  />
                );
              }}
            />
          )}

          <PageSection bordered>
            <Inline gap={3}>
              <Button
                variant="ghost"
                size="sm"
                icon={Check}
                onClick={() => {
                  filteredStudents.forEach(s => {
                    const sId = s._id || s.id;
                    if (!getAttendanceStatus(sId, selectedDate)) {
                      handleStatusChange(sId, selectedDate, 'P');
                    }
                  });
                }}
                className="text-emerald-600 hover:text-emerald-700"
              >
                Tous presents
              </Button>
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
              <IconButton
                icon={ChevronLeft}
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (selectedMonth === 0) {
                    setSelectedMonth(11);
                    setSelectedYear(selectedYear - 1);
                  } else {
                    setSelectedMonth(selectedMonth - 1);
                  }
                }}
              />
              <Heading level={3}>
                {monthNames[selectedMonth]} {selectedYear}
              </Heading>
              <IconButton
                icon={ChevronRight}
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (selectedMonth === 11) {
                    setSelectedMonth(0);
                    setSelectedYear(selectedYear + 1);
                  } else {
                    setSelectedMonth(selectedMonth + 1);
                  }
                }}
              />
            </Inline>
            <Inline gap={2}>
              <Select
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

          {!selectedPromo ? (
            <EmptyState
              icon={Users}
              title="Selectionnez une promotion"
              description="Veuillez selectionner une promotion pour voir le calendrier de presence."
            />
          ) : (
            <AttendanceCalendarTable
              students={filteredStudents}
              selectedYear={selectedYear}
              selectedMonth={selectedMonth}
              getAttendanceStatus={getAttendanceStatus}
              handleStatusChange={handleStatusChange}
              getDaysInMonth={getDaysInMonth}
              isWeekend={isWeekend}
            />
          )}
        </Stack>
      </TabPanel>

      <TabPanel value="stats" activeValue={activeView}>
        <Stack gap={6}>
          {/* Filters */}
          <Flex justify="between" className="flex-wrap gap-3">
            <Inline gap={2}>
              <Select
                value={statsPeriod}
                onChange={setStatsPeriod}
                options={periodOptions}
              />
              {statsPeriod === 'week' && (
                <Select
                  value={statsWeek}
                  onChange={(v) => setStatsWeek(parseInt(v))}
                  options={weekOptions}
                />
              )}
              {statsPeriod === 'month' && (
                <Select
                  value={selectedMonth}
                  onChange={(v) => setSelectedMonth(parseInt(v))}
                  options={monthNames.map((m, i) => ({ value: i, label: m }))}
                />
              )}
              <Select
                value={selectedYear}
                onChange={(v) => setSelectedYear(parseInt(v))}
                options={yearOptions}
              />
            </Inline>
            <Select
              value={selectedPromo}
              onChange={setSelectedPromo}
              options={promotionOptions}
            />
          </Flex>

          {/* Period label */}
          <Muted className="text-center">
            {statsPeriod === 'week' && `Semaine ${statsWeek} - ${selectedYear}`}
            {statsPeriod === 'month' && `${monthNames[selectedMonth]} ${selectedYear}`}
            {statsPeriod === 'year' && `Annee ${selectedYear}`}
            {selectedPromo && ` - ${promotions.find(p => (p._id || p.id) === selectedPromo)?.name || ''}`}
          </Muted>

          <StatsGrid columns={4}>
            <StatCard
              icon={CheckCircle}
              label="Taux de presence"
              value={`${Math.round((periodStats.P / Math.max(periodStats.total, 1)) * 100)}%`}
              color="green"
            />
            <StatCard
              icon={X}
              label="Absences"
              value={periodStats.A}
              subValue="non justifiees"
              color="red"
            />
            <StatCard
              icon={FileText}
              label="Justifies"
              value={periodStats.J}
              color="blue"
            />
            <StatCard
              icon={Clock}
              label="Retards"
              value={periodStats.R}
              color="orange"
            />
          </StatsGrid>

          {filteredStudents.filter(s => s.attendanceRate < 70).length > 0 && (
            <PageSection bordered>
              <SectionHeader
                title={
                  <Inline gap={2}>
                    <AlertTriangle size={14} strokeWidth={1.5} className="text-red-500" />
                    <Text>Alertes Assiduite ({filteredStudents.filter(s => s.attendanceRate < 70).length} etudiants)</Text>
                  </Inline>
                }
              />
              <DataList
                data={filteredStudents.filter(s => s.attendanceRate < 70)}
                pageSize={10}
                emptyMessage="Aucune alerte"
                renderItem={(student, index) => (
                  <Flex key={student._id || student.id || index} justify="between" className="py-3 px-4">
                    <Inline gap={3}>
                      <Avatar
                        firstName={student.firstName}
                        lastName={student.lastName}
                        size="sm"
                        shape="square"
                      />
                      <Stack gap={0}>
                        <EntityLink type="student" entity={student} variant="plain" />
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
                      <Button variant="ghost" size="sm">
                        Contacter
                      </Button>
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
                  <Text>
                    Presence quotidienne - {statsPeriod === 'week' ? `Semaine ${statsWeek}` : statsPeriod === 'year' ? selectedYear : monthNames[selectedMonth]} {statsPeriod !== 'year' && selectedYear}
                  </Text>
                </Inline>
              }
            />
            <Flex align="end" gap={1} className="h-32">
              {(() => {
                // Calculate days to show based on period
                const { start, end } = getStatsPeriodRange;
                const days = [];
                const currentDate = new Date(start);
                let maxDays = statsPeriod === 'week' ? 7 : statsPeriod === 'month' ? Math.min(getDaysInMonth(selectedYear, selectedMonth), 20) : 12;

                while (currentDate <= end && days.length < maxDays) {
                  if (statsPeriod === 'year') {
                    // For year view, show monthly data
                    const monthStart = new Date(selectedYear, days.length, 1);
                    const monthEnd = new Date(selectedYear, days.length + 1, 0);

                    let present = 0, total = 0;
                    filteredStudents.forEach(s => {
                      const studentId = s._id || s.id;
                      attendance.forEach(a => {
                        if (a.studentId !== studentId) return;
                        const recordDate = new Date(a.date);
                        if (recordDate >= monthStart && recordDate <= monthEnd) {
                          total++;
                          if (a.status === 'present') present++;
                        }
                      });
                    });

                    days.push({
                      label: monthNames[days.length].substring(0, 3),
                      rate: total > 0 ? Math.round((present / total) * 100) : 0
                    });
                    currentDate.setMonth(currentDate.getMonth() + 1);
                  } else {
                    // For week/month view, show daily data
                    const isWknd = currentDate.getDay() === 0 || currentDate.getDay() === 6;
                    if (!isWknd) {
                      const dateStr = currentDate.toISOString().split('T')[0];
                      let present = 0, total = 0;
                      filteredStudents.forEach(s => {
                        const studentId = s._id || s.id;
                        const record = attendance.find(a => a.studentId === studentId && new Date(a.date).toISOString().split('T')[0] === dateStr);
                        if (record) {
                          total++;
                          if (record.status === 'present') present++;
                        }
                      });

                      days.push({
                        label: currentDate.getDate(),
                        rate: total > 0 ? Math.round((present / total) * 100) : 0
                      });
                    }
                    currentDate.setDate(currentDate.getDate() + 1);
                  }
                }

                return days.map((d, i) => (
                  <Stack key={i} gap={1} className="flex-1 items-center">
                    <Flex
                      className={`w-full rounded-t transition-all ${d.rate >= 80 ? 'bg-emerald-500' : d.rate >= 60 ? 'bg-amber-500' : d.rate > 0 ? 'bg-red-500' : 'bg-gray-200'}`}
                      style={{ height: `${Math.max(d.rate, 5)}%` }}
                    />
                    <Muted className="text-[10px]">{d.label}</Muted>
                  </Stack>
                ));
              })()}
            </Flex>
            <Center className="mt-3">
              <Muted>Taux de presence {statsPeriod === 'year' ? 'par mois' : 'par jour'}</Muted>
            </Center>
          </PageSection>
        </Stack>
      </TabPanel>
      <Toast {...toastProps} />
    </Page>
  );
}
