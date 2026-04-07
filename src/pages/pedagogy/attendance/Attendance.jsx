import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, Check, X, Clock,
  AlertTriangle, CheckCircle, Download, Upload, BarChart3, FileText, Save, Users,
  Zap, ArrowLeft, TableIcon
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useURLTab, useURLSearch, useURLFilter, useURLState } from '../../../hooks/useURLState';
import {
  Page,
  PageSection,
  SectionHeader,
  StatsGrid,
  StatCard,
  FilterSelect,
  Select,
  DataList,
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
  useToast,
  DateInput,
  Badge,
  Card,
  CardContent,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableHeader,
  TableCell,
} from '../../../components/ui';
import { useApiStore } from '../../../store/apiStore';
import { useDatasetUIStore } from '../../../store/datasetUIStore';

const STATUS_CONFIG = {
  P: { label: 'Present', color: 'bg-[var(--accent-primary)]', bgLight: 'bg-[var(--accent-primary)]/10', text: 'text-[var(--accent-primary)]', icon: Check },
  A: { label: 'Absent', color: 'bg-[var(--accent-error)]', bgLight: 'bg-[var(--accent-error)]/10', text: 'text-[var(--accent-error)]', icon: X },
  R: { label: 'Retard', color: 'bg-[var(--dash-amber)]', bgLight: 'bg-[var(--dash-amber)]/10', text: 'text-[var(--dash-amber)]', icon: Clock },
  J: { label: 'Justifie', color: 'bg-[var(--accent-info)]', bgLight: 'bg-[var(--accent-info)]/10', text: 'text-[var(--accent-info)]', icon: FileText },
};

function StatusButton({ status, active, onClick, size = 'normal' }) {
  const config = STATUS_CONFIG[status];
  const sizeClasses = size === 'small' ? 'w-8 h-8 text-xs' : 'w-12 h-12 text-base font-bold';

  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className={`${sizeClasses} rounded-full transition-all flex items-center justify-center !p-0 ${
        active
          ? `${config.color} text-white shadow-md`
          : 'bg-[var(--bg-surface)] text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]'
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
      <Center className="w-11 h-11 rounded-full bg-[var(--bg-base)] flex-shrink-0">
        <Muted className="text-sm">-</Muted>
      </Center>
    );
  }

  return (
    <Button
      variant="ghost"
      onClick={onClick}
      className={`w-11 h-11 flex-shrink-0 rounded-full font-bold text-base transition-all hover:opacity-80 !p-0 ${
        isToday ? 'ring-2 ring-[var(--accent-primary)] ring-offset-2' : ''
      } ${!status || status === '-' ? 'bg-[var(--bg-base)] text-[var(--text-muted)]' : `${config?.color || 'bg-[var(--bg-elevated)]'} text-white shadow-sm`}`}
    >
      {!status || status === '-' ? day : status}
    </Button>
  );
}

function StudentAttendanceItem({ student, date, currentStatus, onStatusChange, attendance }) {
  const studentId = student._id || student.id;
  const stats = useMemo(() => {
    const statusMap = { present: 'P', absent: 'A', late: 'R', excused: 'J' };
    const result = { P: 0, A: 0, J: 0, R: 0 };
    attendance.forEach(r => {
      if (r.studentId !== studentId) return;
      const mapped = statusMap[r.status] || r.status;
      if (result[mapped] !== undefined) result[mapped]++;
    });
    const total = result.P + result.A + result.J + result.R;
    result.rate = total > 0 ? Math.round((result.P / total) * 100) : 0;
    return result;
  }, [attendance, studentId]);

  const rowBgClass = currentStatus === 'A' ? 'bg-[var(--accent-error)]/5' :
    currentStatus === 'R' ? 'bg-[var(--dash-amber)]/5' : '';

  return (
    <Flex justify="between" align="center" className={`py-8 px-6 ${rowBgClass}`}>
      <Flex gap={5} className="flex-1 min-w-0" align="center">
        <Avatar
          firstName={student.firstName}
          lastName={student.lastName}
          size="2xl"
        />
        <Stack gap={1}>
          <span className="text-2xl font-bold text-[var(--text-primary)]">
            {student.firstName} {student.lastName}
          </span>
          <span className="text-base text-[var(--text-tertiary)]">{student.email || student.matricule}</span>
        </Stack>
      </Flex>

      <Flex gap={6} align="center">
        <Stack gap={0} className="hidden md:flex text-center px-4">
          <Strong className={`text-3xl tabular-nums ${stats.rate >= 80 ? 'text-[var(--accent-primary)]' : stats.rate >= 60 ? 'text-[var(--dash-amber)]' : 'text-[var(--accent-error)]'}`}>
            {stats.rate}%
          </Strong>
          <Muted className="text-sm uppercase tracking-wider">presence</Muted>
        </Stack>

        <Inline gap={2}>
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

/**
 * AttendanceCalendarView — Weekly (default) or Monthly single-student view
 *
 * Weekly: shows 5 weekdays × all students (5 per page), big clickable cells
 * Monthly: shows 1 student at a time with a student picker, all days of the month
 */
function AttendanceCalendarView({
  students, selectedPromo, getAttendanceStatus, handleStatusChange,
  getDaysInMonth, isWeekend, monthNames,
}) {
  const [calMode, setCalMode] = useState('week'); // 'week' | 'month'
  const [weekOffset, setWeekOffset] = useState(0); // 0 = current week
  const [monthIdx, setMonthIdx] = useState(new Date().getMonth());
  const [yearIdx, setYearIdx] = useState(new Date().getFullYear());
  const [selectedStudentId, setSelectedStudentId] = useState('');

  // Auto-select first student when promotion changes
  useEffect(() => {
    if (students.length > 0 && !selectedStudentId) {
      setSelectedStudentId(students[0]._id || students[0].id);
    }
  }, [students, selectedStudentId]);

  if (!selectedPromo) {
    return (
      <EmptyState
        icon={Users}
        title="Selectionnez une promotion"
        description="Veuillez selectionner une promotion pour voir le calendrier."
      />
    );
  }

  // Compute week dates (Mon-Fri)
  const getWeekDays = (offset) => {
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7) + offset * 7);
    return Array.from({ length: 5 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d;
    });
  };

  const weekDays = getWeekDays(weekOffset);
  const dayLabels = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'];
  const todayStr = new Date().toISOString().split('T')[0];

  // Format week range for header
  const weekStart = weekDays[0];
  const weekEnd = weekDays[4];
  const weekLabel = `${weekStart.getDate()} ${monthNames[weekStart.getMonth()].substring(0, 3)} – ${weekEnd.getDate()} ${monthNames[weekEnd.getMonth()].substring(0, 3)} ${weekEnd.getFullYear()}`;

  // Student picker options for monthly view
  const studentOptions = students.map(s => ({
    value: s._id || s.id,
    label: `${s.firstName} ${s.lastName}`,
  }));
  const selectedStudent = students.find(s => (s._id || s.id) === selectedStudentId);

  return (
    <Stack gap={5}>
      {/* Controls: mode toggle + navigation */}
      <Flex justify="between" align="center">
        <Inline gap={3} align="center">
          <IconButton icon={ChevronLeft} variant="ghost" size="sm"
            onClick={() => calMode === 'week' ? setWeekOffset(w => w - 1) : monthIdx === 0 ? (setMonthIdx(11), setYearIdx(y => y - 1)) : setMonthIdx(m => m - 1)}
          />
          <Heading level={3} className="text-xl font-bold">
            {calMode === 'week' ? weekLabel : `${monthNames[monthIdx]} ${yearIdx}`}
          </Heading>
          <IconButton icon={ChevronRight} variant="ghost" size="sm"
            onClick={() => calMode === 'week' ? setWeekOffset(w => w + 1) : monthIdx === 11 ? (setMonthIdx(0), setYearIdx(y => y + 1)) : setMonthIdx(m => m + 1)}
          />
        </Inline>

        <Inline gap={3} align="center">
          {/* Monthly: student picker */}
          {calMode === 'month' && studentOptions.length > 0 && (
            <FilterSelect
              value={selectedStudentId}
              onChange={setSelectedStudentId}
              options={studentOptions}
              placeholder="Étudiant"
            />
          )}

          {/* Mode toggle */}
          <Inline gap={1} className="bg-[var(--bg-surface)] rounded-full p-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCalMode('week')}
              className={`rounded-full !px-4 ${calMode === 'week' ? 'bg-white shadow-sm font-bold' : ''}`}
            >
              Semaine
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCalMode('month')}
              className={`rounded-full !px-4 ${calMode === 'month' ? 'bg-white shadow-sm font-bold' : ''}`}
            >
              Mois
            </Button>
          </Inline>

          {/* Legend */}
          <Inline gap={3}>
            {Object.entries(STATUS_CONFIG).map(([key, config]) => (
              <Inline key={key} gap={1.5} align="center">
                <Flex className={`w-6 h-6 rounded-full ${config.color} text-white text-xs font-bold items-center justify-center`}>
                  {key}
                </Flex>
                <Text className="text-sm text-[var(--text-tertiary)]">{config.label}</Text>
              </Inline>
            ))}
          </Inline>
        </Inline>
      </Flex>

      {/* === WEEKLY VIEW === */}
      {calMode === 'week' && (
        <>
          {/* Day headers */}
          <Flex className="pl-[280px]">
            {weekDays.map((d, i) => {
              const dateStr = d.toISOString().split('T')[0];
              const isToday = dateStr === todayStr;
              return (
                <Stack key={i} gap={0} className="flex-1 text-center">
                  <Text className={`text-sm font-medium ${isToday ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'}`}>
                    {dayLabels[i]}
                  </Text>
                  <Text className={`text-2xl font-bold tabular-nums ${isToday ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'}`}>
                    {d.getDate()}
                  </Text>
                </Stack>
              );
            })}
          </Flex>

          {/* Student rows */}
          <DataList
            data={students}
            pageSize={5}
            emptyMessage="Aucun etudiant"
            emptyIcon={Users}
            renderItem={(student) => {
              const studentId = student._id || student.id;
              return (
                <Flex key={studentId} align="center" className="py-6 px-2">
                  <Flex gap={4} className="min-w-[280px] flex-shrink-0" align="center">
                    <Avatar firstName={student.firstName} lastName={student.lastName} size="xl" />
                    <Stack gap={0}>
                      <span className="text-lg font-bold text-[var(--text-primary)]">{student.firstName} {student.lastName}</span>
                      <Muted className="text-sm">{student.email || student.matricule}</Muted>
                    </Stack>
                  </Flex>
                  <Flex className="flex-1">
                    {weekDays.map((d, i) => {
                      const dateStr = d.toISOString().split('T')[0];
                      const status = getAttendanceStatus(studentId, dateStr);
                      const config = STATUS_CONFIG[status];
                      return (
                        <Flex key={i} className="flex-1 justify-center">
                          <button
                            onClick={() => handleStatusChange(studentId, dateStr, status === 'P' ? 'A' : status === 'A' ? 'R' : status === 'R' ? 'J' : 'P')}
                            className={`w-14 h-14 rounded-2xl text-lg font-bold transition-all ${
                              status && config
                                ? `${config.color} text-white shadow-md hover:opacity-80`
                                : 'bg-[var(--bg-surface)] text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]'
                            }`}
                          >
                            {status || '-'}
                          </button>
                        </Flex>
                      );
                    })}
                  </Flex>
                </Flex>
              );
            }}
          />
        </>
      )}

      {/* === MONTHLY VIEW (single student) === */}
      {calMode === 'month' && selectedStudent && (() => {
        const studentId = selectedStudent._id || selectedStudent.id;
        const daysInMonth = getDaysInMonth(yearIdx, monthIdx);
        const stats = { P: 0, A: 0, R: 0, J: 0 };

        const dayCells = Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const dateStr = `${yearIdx}-${String(monthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const status = getAttendanceStatus(studentId, dateStr);
          const isWknd = isWeekend(yearIdx, monthIdx, day);
          const d = new Date(yearIdx, monthIdx, day);
          const isTdy = dateStr === todayStr;
          if (status && stats[status] !== undefined) stats[status]++;
          return { day, dateStr, status, isWknd, dayLabel: dayLabels[((d.getDay() + 6) % 7)] || '', isTdy };
        });

        const total = stats.P + stats.A + stats.R + stats.J;
        const rate = total > 0 ? Math.round((stats.P / total) * 100) : 0;

        return (
          <Stack gap={6}>
            {/* Student header */}
            <Flex gap={5} align="center" className="p-6 bg-[var(--bg-card)] rounded-2xl shadow-[0_10px_40px_-10px_rgba(25,28,30,0.06)]">
              <Avatar firstName={selectedStudent.firstName} lastName={selectedStudent.lastName} size="2xl" />
              <Stack gap={1} className="flex-1">
                <span className="text-2xl font-bold text-[var(--text-primary)]">{selectedStudent.firstName} {selectedStudent.lastName}</span>
                <Muted className="text-base">{selectedStudent.email || selectedStudent.matricule}</Muted>
              </Stack>
              <Inline gap={6}>
                <Stack gap={0} className="text-center">
                  <Strong className="text-3xl tabular-nums text-[var(--accent-primary)]">{stats.P}</Strong>
                  <Muted className="text-sm uppercase tracking-wider">Present</Muted>
                </Stack>
                <Stack gap={0} className="text-center">
                  <Strong className="text-3xl tabular-nums text-[var(--accent-error)]">{stats.A}</Strong>
                  <Muted className="text-sm uppercase tracking-wider">Absent</Muted>
                </Stack>
                <Stack gap={0} className="text-center">
                  <Strong className={`text-3xl tabular-nums ${rate >= 80 ? 'text-[var(--accent-primary)]' : rate >= 60 ? 'text-[var(--dash-amber)]' : 'text-[var(--accent-error)]'}`}>{rate}%</Strong>
                  <Muted className="text-sm uppercase tracking-wider">Taux</Muted>
                </Stack>
              </Inline>
            </Flex>

            {/* Calendar grid — 7 columns */}
            <Grid columns={7} gap={3}>
              {dayLabels.concat(['Sam', 'Dim']).map((d, i) => (
                <Center key={i} className="py-2">
                  <Text className="text-sm font-semibold text-[var(--text-muted)]">{d}</Text>
                </Center>
              ))}
              {/* Leading empty cells for first day offset */}
              {Array.from({ length: ((new Date(yearIdx, monthIdx, 1).getDay() + 6) % 7) }, (_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {dayCells.map(({ day, dateStr, status, isWknd, isTdy }) => {
                const config = STATUS_CONFIG[status];
                return (
                  <button
                    key={day}
                    onClick={() => !isWknd && handleStatusChange(studentId, dateStr, status === 'P' ? 'A' : status === 'A' ? 'R' : status === 'R' ? 'J' : 'P')}
                    disabled={isWknd}
                    className={`h-16 rounded-2xl text-lg font-bold transition-all flex flex-col items-center justify-center gap-0.5 ${
                      isWknd
                        ? 'bg-[var(--bg-base)] text-[var(--text-muted)] cursor-default'
                        : status && config
                          ? `${config.color} text-white shadow-md hover:opacity-80`
                          : isTdy
                            ? 'ring-2 ring-[var(--accent-primary)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:bg-[var(--bg-base)]'
                            : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                    }`}
                  >
                    <span className="text-lg font-bold">{day}</span>
                    {status && <span className="text-xs font-medium opacity-80">{STATUS_CONFIG[status]?.label}</span>}
                  </button>
                );
              })}
            </Grid>
          </Stack>
        );
      })()}

      {calMode === 'month' && !selectedStudent && (
        <EmptyState icon={Users} title="Selectionnez un etudiant" description="Choisissez un etudiant pour voir son calendrier mensuel." />
      )}
    </Stack>
  );
}

/**
 * QuickRollCall — "Appel Rapide" mode
 *
 * Optimized for tablet use in classroom. Shows all students as large tiles.
 * "Tous presents" marks everyone present in one tap, then teacher taps
 * only exceptions (absents, lates, excused). Tap cycles through statuses.
 */
const QUICK_STATUS_CYCLE = ['P', 'A', 'R', 'J'];
const QUICK_STATUS_STYLES = {
  P: { bg: 'bg-[var(--accent-fixed)]', text: 'text-[var(--accent-secondary)]', ring: 'ring-[var(--accent-fixed-dim)]', badgeBg: 'bg-[var(--accent-primary)]', label: 'Present', icon: Check },
  A: { bg: 'bg-red-50', text: 'text-[var(--accent-error)]', ring: 'ring-red-200', badgeBg: 'bg-[var(--accent-error)]', label: 'Absent', icon: X },
  R: { bg: 'bg-amber-50', text: 'text-[var(--dash-amber)]', ring: 'ring-amber-200', badgeBg: 'bg-[var(--dash-amber)]', label: 'Retard', icon: Clock },
  J: { bg: 'bg-slate-100', text: 'text-[var(--accent-info)]', ring: 'ring-slate-300', badgeBg: 'bg-[var(--accent-info)]', label: 'Excuse', icon: FileText },
};

function QuickRollCall({ students, date, getAttendanceStatus, onStatusChange, showToast }) {
  // Local optimistic state for snappy feedback — keyed by studentId
  const [localStatuses, setLocalStatuses] = useState({});
  const [tappedId, setTappedId] = useState(null);

  // Build effective status map: local override > server status > null
  const getEffectiveStatus = (studentId) => {
    if (localStatuses[studentId] !== undefined) return localStatuses[studentId];
    return getAttendanceStatus(studentId, date);
  };

  // Tap a tile: cycle through statuses (null → P → A → R → J → P → ...)
  const handleTap = (studentId) => {
    const current = getEffectiveStatus(studentId);
    const currentIdx = QUICK_STATUS_CYCLE.indexOf(current);
    // Cycle continuously: null → P, then P → A → R → J → P → ...
    const nextStatus = currentIdx === -1
      ? QUICK_STATUS_CYCLE[0]
      : QUICK_STATUS_CYCLE[(currentIdx + 1) % QUICK_STATUS_CYCLE.length];

    // Optimistic local update
    setLocalStatuses(prev => ({ ...prev, [studentId]: nextStatus }));

    // Haptic-style visual feedback
    setTappedId(studentId);
    setTimeout(() => setTappedId(null), 200);

    // Persist to store
    onStatusChange(studentId, date, nextStatus);
  };

  // "Tous presents" — mark all as present
  const handleAllPresent = () => {
    const updates = {};
    students.forEach(s => {
      const id = s._id || s.id;
      updates[id] = 'P';
      onStatusChange(id, date, 'P');
    });
    setLocalStatuses(prev => ({ ...prev, ...updates }));
    showToast(`${students.length} etudiants marques presents`, 'success');
  };

  // Counter
  const counts = useMemo(() => {
    const result = { P: 0, A: 0, R: 0, J: 0, unmarked: 0 };
    students.forEach(s => {
      const id = s._id || s.id;
      const status = getEffectiveStatus(id);
      if (status && result[status] !== undefined) {
        result[status]++;
      } else {
        result.unmarked++;
      }
    });
    return result;
  }, [students, localStatuses, date]);

  const presentCount = counts.P;
  const totalCount = students.length;

  return (
    <Stack gap={6} className="h-full">
      {/* Top bar: date + counter + actions */}
      <Flex justify="between" align="center" className="flex-shrink-0">
        <Muted className="text-base font-medium">
          {new Date(date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </Muted>

        {/* Live counter */}
        <Flex gap={3} align="center">
          <Flex
            align="center"
            gap={2}
            className="bg-[var(--bg-card)] rounded-2xl px-6 py-3 shadow-[0_4px_20px_-4px_rgba(25,28,30,0.08)]"
          >
            <Strong className={`text-3xl tabular-nums ${presentCount === totalCount ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'}`}>
              {presentCount}
            </Strong>
            <Text className="text-xl text-[var(--text-muted)]">/</Text>
            <Text className="text-xl text-[var(--text-tertiary)] tabular-nums">{totalCount}</Text>
            <Text className="text-base text-[var(--text-muted)] ml-1">presents</Text>
          </Flex>

          {/* Status summary badges */}
          <Inline gap={1} className="hidden md:flex">
            {counts.A > 0 && <Badge color="red">{counts.A} abs</Badge>}
            {counts.R > 0 && <Badge color="amber">{counts.R} ret</Badge>}
            {counts.J > 0 && <Badge color="blue">{counts.J} exc</Badge>}
          </Inline>
        </Flex>
      </Flex>

      {/* "Tous presents" — the hero button */}
      <Button
        variant="primary-solid"
        size="lg"
        icon={CheckCircle}
        onClick={handleAllPresent}
        className="w-full !py-5 !text-lg !font-bold !rounded-2xl flex-shrink-0"
      >
        Tous presents
      </Button>

      {/* Student tiles grid — compact for desktop, 4 cols on tablet, 2 on mobile */}
      <Grid
        columns={6}
        gap={3}
        className="flex-1 overflow-y-auto pb-4"
      >
        {students.map(student => {
          const id = student._id || student.id;
          const status = getEffectiveStatus(id);
          const style = status ? QUICK_STATUS_STYLES[status] : null;
          const StatusIcon = style?.icon;
          const isTapped = tappedId === id;

          return (
            <button
              key={id}
              onClick={() => handleTap(id)}
              className={`
                relative flex flex-col items-center justify-center gap-1.5
                p-3 min-h-[100px] rounded-2xl
                transition-transform duration-150 ease-out
                select-none cursor-pointer border-0 outline-none
                ${isTapped ? 'scale-[0.95]' : 'scale-100 active:scale-[0.95]'}
                ${status
                  ? `${style.bg} ${style.text} ring-2 ${style.ring}`
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] shadow-[var(--shadow-sm)]'
                }
              `}
            >
              {/* Avatar + name */}
              <Avatar
                firstName={student.firstName}
                lastName={student.lastName}
                size="xl"
              />
              <Stack gap={0} className="text-center min-w-0 w-full">
                <Text className={`text-base font-bold truncate ${status ? style.text : 'text-[var(--text-primary)]'}`}>
                  {student.firstName}
                </Text>
                <Text className={`text-sm truncate ${status ? 'opacity-70' : 'text-[var(--text-muted)]'}`}>
                  {student.lastName}
                </Text>
              </Stack>

              {/* Status icon badge — top right */}
              {status && StatusIcon && (
                <Flex
                  align="center"
                  justify="center"
                  className={`absolute top-2 right-2 w-7 h-7 rounded-full ${style.badgeBg} text-white`}
                >
                  <StatusIcon size={14} strokeWidth={2.5} />
                </Flex>
              )}
            </button>
          );
        })}
      </Grid>

      {/* Bottom action bar */}
      <Flex justify="between" align="center" className="flex-shrink-0 pt-2 border-t border-[var(--border-default)]">
        <Inline gap={4}>
          {Object.entries(QUICK_STATUS_STYLES).map(([key, style]) => (
            <Inline key={key} gap={1.5} align="center">
              <Flex className={`w-5 h-5 rounded-full ${style.badgeBg} items-center justify-center`}>
                <style.icon size={12} strokeWidth={2.5} className="text-white" />
              </Flex>
              <Text className="text-sm text-[var(--text-tertiary)]">{style.label}</Text>
            </Inline>
          ))}
        </Inline>

        <Button
          variant="primary-solid"
          icon={Save}
          onClick={() => showToast('Appel enregistre avec succes', 'success')}
        >
          Valider l'appel
        </Button>
      </Flex>
    </Stack>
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
  const [searchParams] = useSearchParams();

  const [activeView, setActiveView] = useURLState('view', 'rapide');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedPromo, setSelectedPromo] = useURLFilter('promo', '');
  const searchTerm = searchParams.get('q') || ''; // Read from URL — Header writes ?q=
  const [selectedMonth, setSelectedMonth] = useURLState('month', new Date().getMonth(), { parse: Number, serialize: String });
  const [selectedYear, setSelectedYear] = useURLState('year', new Date().getFullYear(), { parse: Number, serialize: String });
  const [statsPeriod, setStatsPeriod] = useURLState('period', 'month');
  const { toastProps, showToast } = useToast();
  const [showWeeklySummary, setShowWeeklySummary] = useURLState('weekly', false, {
    parse: v => v === 'true',
    serialize: v => String(v),
  });
  const [statsWeek, setStatsWeek] = useState(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    const diff = now - start;
    const oneWeek = 604800000;
    return Math.ceil((diff + start.getDay() * 86400000) / oneWeek);
  });

  // Register with datasetUIStore so the Header renders search + views + actions
  const { register, update, unregister } = useDatasetUIStore();
  const registeredRef = useRef(false);

  useEffect(() => {
    fetchStudents();
    fetchPromotions();
    fetchAttendance();
  }, []);

  // Register pseudo-dataset config for Header integration
  useEffect(() => {
    registeredRef.current = true;
    register({
      config: {
        id: 'attendance',
        label: 'Étudiant',
        labelPlural: 'Étudiants',
        icon: 'Calendar',
        search: { placeholder: 'Rechercher un etudiant...' },
        views: [
          { id: 'rapide', label: 'Appel rapide', default: true },
          { id: 'call', label: 'Appel' },
          { id: 'calendar', label: 'Calendrier' },
          { id: 'stats', label: 'Statistiques' },
        ],
        actions: {
          header: [
            { id: 'import', label: 'Importer', icon: 'Upload', variant: 'secondary', navigateTo: '/attendance/import' },
            { id: 'export', label: 'Exporter', icon: 'Download', variant: 'primary-solid' },
          ],
        },
      },
      filterConfigs: [],
      totalCount: students.length,
      filteredCount: 0,
    });
    return () => {
      if (registeredRef.current) {
        unregister();
        registeredRef.current = false;
      }
    };
  }, []);

  const filteredStudents = useMemo(() => students.filter(s => {
    // Require promotion selection for call and calendar views
    if (!selectedPromo && activeView !== 'stats') return false;
    const matchSearch = `${s.firstName} ${s.lastName} ${s.matricule} ${s.email || ''}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchPromo = activeView === 'stats'
      ? (!selectedPromo || s.promotionId === selectedPromo)
      : (s.promotionId === selectedPromo);
    return matchSearch && matchPromo;
  }), [students, selectedPromo, activeView, searchTerm]);

  // Keep Header counts in sync
  useEffect(() => {
    if (registeredRef.current) {
      update({ totalCount: students.length, filteredCount: filteredStudents.length });
    }
  }, [students.length, filteredStudents.length]);

  // Memoized lookup map: "studentId|date" → display status (P/A/R/J)
  const attendanceLookup = useMemo(() => {
    const statusMap = { present: 'P', absent: 'A', late: 'R', excused: 'J' };
    const map = {};
    attendance.forEach(a => {
      const recordDate = new Date(a.date).toISOString().split('T')[0];
      const key = `${a.studentId}|${recordDate}`;
      map[key] = statusMap[a.status] || a.status;
    });
    return map;
  }, [attendance]);

  const getAttendanceStatus = (studentId, date) => {
    return attendanceLookup[`${studentId}|${date}`] || null;
  };

  const todayStats = useMemo(() => {
    const result = { P: 0, A: 0, J: 0, R: 0, total: 0 };
    filteredStudents.forEach(s => {
      const studentId = s._id || s.id;
      const status = attendanceLookup[`${studentId}|${selectedDate}`];
      if (status && result[status] !== undefined) {
        result[status]++;
        result.total++;
      }
    });
    return result;
  }, [filteredStudents, attendanceLookup, selectedDate]);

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

  // Weekly summary data: current week Mon-Fri attendance per student
  const weeklySummaryData = useMemo(() => {
    if (!showWeeklySummary || !selectedPromo) return [];
    const today = new Date();
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    const weekDates = Array.from({ length: 5 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return d.toISOString().split('T')[0];
    });

    return filteredStudents.map(student => {
      const studentId = student._id || student.id;
      const days = weekDates.map(dateStr => attendanceLookup[`${studentId}|${dateStr}`] || null);
      const presentCount = days.filter(d => d === 'P').length;
      return {
        id: studentId,
        name: `${student.firstName} ${student.lastName}`,
        days,
        presentCount,
      };
    });
  }, [showWeeklySummary, selectedPromo, filteredStudents, attendanceLookup]);

  // Period options
  const periodOptions = [
    { value: 'week', label: 'Semaine' },
    { value: 'month', label: 'Mois' },
    { value: 'year', label: 'Année' },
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
            <AlertTriangle size={40} strokeWidth={1.5} className="text-[var(--accent-error)] mx-auto" />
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
    <Page fillHeight>
      {/* Top filters — date picker only on call/calendar views, promotion always visible */}
      <Flex gap={3} align="center" className="flex-shrink-0 flex-wrap">
        {(activeView === 'call' || activeView === 'rapide') && (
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
            <DateInput
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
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
        )}

        <FilterSelect
          value={selectedPromo}
          onChange={setSelectedPromo}
          options={promotionOptions}
        />
      </Flex>

      <TabPanel value="call" activeValue={activeView}>
        <Stack gap={6}>
          {/* Stat cards row */}
          <Grid columns={4} gap={6}>
            <StatCard
              label="Presents"
              value={todayStats.P}
              icon={Check}
              color="emerald"
            />
            <StatCard
              label="Absents"
              value={todayStats.A}
              icon={X}
              color="red"
            />
            <StatCard
              label="Retards"
              value={todayStats.R}
              icon={Clock}
              color="amber"
            />
            <StatCard
              label="Justifies"
              value={todayStats.J}
              icon={FileText}
              color="blue"
            />
          </Grid>

          {/* Weekly summary toggle + table */}
          {selectedPromo && filteredStudents.length > 0 && (
            <Flex justify="end">
              <Button
                variant={showWeeklySummary ? 'primary' : 'secondary'}
                size="sm"
                icon={TableIcon}
                onClick={() => setShowWeeklySummary(v => !v)}
              >
                Resume semaine
              </Button>
            </Flex>
          )}

          {showWeeklySummary && weeklySummaryData.length > 0 && (() => {
            const today = new Date();
            const monday = new Date(today);
            monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
            const weekDayLabels = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'];
            const weekDates = Array.from({ length: 5 }, (_, i) => {
              const d = new Date(monday);
              d.setDate(monday.getDate() + i);
              return d.getDate();
            });

            const statusColor = (s) => {
              if (s === 'P') return 'bg-[var(--accent-primary)] text-white';
              if (s === 'A') return 'bg-[var(--accent-error)] text-white';
              if (s === 'R') return 'bg-[var(--dash-amber)] text-white';
              if (s === 'J') return 'bg-[var(--accent-info)] text-white';
              return 'bg-[var(--bg-surface)] text-[var(--text-muted)]';
            };

            return (
              <Card>
                <CardContent className="overflow-x-auto">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableHeader>Étudiant</TableHeader>
                        {weekDayLabels.map((label, i) => (
                          <TableHeader key={i} className="text-center">
                            <Stack gap={0} className="items-center">
                              <Text className="text-xs font-medium text-[var(--text-muted)]">{label}</Text>
                              <Text className="text-sm font-bold">{weekDates[i]}</Text>
                            </Stack>
                          </TableHeader>
                        ))}
                        <TableHeader className="text-center">Total</TableHeader>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {weeklySummaryData.map(row => (
                        <TableRow key={row.id}>
                          <TableCell>
                            <Strong>{row.name}</Strong>
                          </TableCell>
                          {row.days.map((status, i) => (
                            <TableCell key={i} className="text-center">
                              <Flex justify="center">
                                <Flex
                                  align="center"
                                  justify="center"
                                  className={`w-9 h-9 rounded-xl text-sm font-bold ${statusColor(status)}`}
                                >
                                  {status || '-'}
                                </Flex>
                              </Flex>
                            </TableCell>
                          ))}
                          <TableCell className="text-center">
                            <Badge
                              color={row.presentCount >= 4 ? 'green' : row.presentCount >= 3 ? 'amber' : 'red'}
                            >
                              {row.presentCount}/5
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            );
          })()}

          {/* Quick Roll Call shortcut button */}
          {selectedPromo && filteredStudents.length > 0 && (
            <Button
              variant="secondary"
              size="lg"
              icon={Zap}
              onClick={() => setActiveView('rapide')}
              className="w-full !py-4 !rounded-2xl !text-base !font-semibold border-2 border-dashed border-[var(--accent-fixed-dim)] hover:border-[var(--accent-primary)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/5"
            >
              Appel rapide — Marquer la presence en quelques secondes
            </Button>
          )}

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
              pageSize={5}
              emptyMessage="Aucun etudiant"
              emptyIcon={Users}
              renderItem={(student, index) => {
                const studentId = student._id || student.id;
                return (
                  <StudentAttendanceItem
                    key={studentId || index}
                    student={student}
                    date={selectedDate}
                    currentStatus={attendanceLookup[`${studentId}|${selectedDate}`] || null}
                    onStatusChange={handleStatusChange}
                    attendance={attendance}
                  />
                );
              }}
            />
          )}

          {selectedPromo && filteredStudents.length > 0 && (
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
                className="text-[var(--accent-primary)] hover:text-[var(--accent-secondary)]"
              >
                Tous presents
              </Button>
              <Button
                variant="primary-solid"
                icon={Save}
                onClick={() => showToast('Présences enregistrées avec succès', 'success')}
              >
                Enregistrer
              </Button>
            </Inline>
          </PageSection>
          )}
        </Stack>
      </TabPanel>

      <TabPanel value="rapide" activeValue={activeView}>
        {!selectedPromo ? (
          <EmptyState
            icon={Users}
            title="Selectionnez une promotion"
            description="Veuillez selectionner une promotion pour lancer l'appel rapide."
          />
        ) : filteredStudents.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Aucun etudiant"
            description="Aucun etudiant ne correspond aux criteres de recherche."
          />
        ) : (
          <QuickRollCall
            students={filteredStudents}
            date={selectedDate}
            getAttendanceStatus={getAttendanceStatus}
            onStatusChange={handleStatusChange}
            showToast={showToast}
          />
        )}
      </TabPanel>

      <TabPanel value="calendar" activeValue={activeView}>
        <AttendanceCalendarView
          students={filteredStudents}
          selectedPromo={selectedPromo}
          getAttendanceStatus={getAttendanceStatus}
          handleStatusChange={handleStatusChange}
          getDaysInMonth={getDaysInMonth}
          isWeekend={isWeekend}
          monthNames={monthNames}
        />
      </TabPanel>

      <TabPanel value="stats" activeValue={activeView}>
        <Stack gap={6}>
          {/* Period filters */}
          <Inline gap={2}>
            <FilterSelect
              value={statsPeriod}
              onChange={setStatsPeriod}
              options={periodOptions}
            />
            {statsPeriod === 'week' && (
              <FilterSelect
                value={statsWeek}
                onChange={(v) => setStatsWeek(parseInt(v))}
                options={weekOptions}
              />
            )}
            {statsPeriod === 'month' && (
              <FilterSelect
                value={selectedMonth}
                onChange={(v) => setSelectedMonth(parseInt(v))}
                options={monthNames.map((m, i) => ({ value: i, label: m }))}
              />
            )}
            <FilterSelect
              value={selectedYear}
              onChange={(v) => setSelectedYear(parseInt(v))}
              options={yearOptions}
            />
          </Inline>

          {/* Stat cards */}
          <Grid columns={4} gap={6}>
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
          </Grid>

          {/* Daily presence chart — in a card, tall bars with rate labels */}
          <Stack gap={4} className="bg-[var(--bg-card)] rounded-2xl shadow-[0_10px_40px_-10px_rgba(25,28,30,0.06)] p-8">
            <Flex justify="between" align="center">
              <Inline gap={3} align="center">
                <BarChart3 size={20} strokeWidth={1.5} className="text-[var(--accent-primary)]" />
                <Text className="text-xl font-bold">
                  Présence quotidienne
                </Text>
              </Inline>
              <Muted className="text-base">
                {statsPeriod === 'week' ? `Semaine ${statsWeek}, ${selectedYear}` : statsPeriod === 'year' ? selectedYear : `${monthNames[selectedMonth]} ${selectedYear}`}
              </Muted>
            </Flex>

            <Flex align="end" gap={1} className="h-48 pt-4">
              {(() => {
                const { start, end } = getStatsPeriodRange;
                const days = [];
                const currentDate = new Date(start);
                const maxDays = statsPeriod === 'week' ? 7 : statsPeriod === 'month' ? Math.min(getDaysInMonth(selectedYear, selectedMonth), 31) : 12;

                while (currentDate <= end && days.length < maxDays) {
                  if (statsPeriod === 'year') {
                    const monthStart = new Date(selectedYear, days.length, 1);
                    const monthEnd = new Date(selectedYear, days.length + 1, 0);
                    let present = 0, total = 0;
                    filteredStudents.forEach(s => {
                      const studentId = s._id || s.id;
                      attendance.forEach(a => {
                        if (a.studentId !== studentId) return;
                        const recordDate = new Date(a.date);
                        if (recordDate >= monthStart && recordDate <= monthEnd) {
                          total++; if (a.status === 'present') present++;
                        }
                      });
                    });
                    days.push({ label: monthNames[days.length].substring(0, 3), rate: total > 0 ? Math.round((present / total) * 100) : 0 });
                    currentDate.setMonth(currentDate.getMonth() + 1);
                  } else {
                    const isWknd = currentDate.getDay() === 0 || currentDate.getDay() === 6;
                    if (!isWknd) {
                      const dateStr = currentDate.toISOString().split('T')[0];
                      let present = 0, total = 0;
                      filteredStudents.forEach(s => {
                        const studentId = s._id || s.id;
                        const record = attendance.find(a => a.studentId === studentId && new Date(a.date).toISOString().split('T')[0] === dateStr);
                        if (record) { total++; if (record.status === 'present') present++; }
                      });
                      days.push({ label: currentDate.getDate(), rate: total > 0 ? Math.round((present / total) * 100) : 0 });
                    }
                    currentDate.setDate(currentDate.getDate() + 1);
                  }
                }

                return days.map((d, i) => {
                  const barColor = d.rate >= 80 ? 'bg-[var(--accent-primary)]' : d.rate >= 60 ? 'bg-[var(--dash-amber)]' : d.rate > 0 ? 'bg-[var(--accent-error)]' : '';
                  const barHeight = Math.round(d.rate * 1.2); // max 120px at 100%
                  return (
                    <Stack key={i} gap={1} className="flex-1 items-center justify-end min-w-0">
                      {d.rate > 0 ? (
                        <>
                          <Text className={`text-xs font-bold tabular-nums ${d.rate >= 80 ? 'text-[var(--accent-primary)]' : d.rate >= 60 ? 'text-[var(--dash-amber)]' : 'text-[var(--accent-error)]'}`}>
                            {d.rate}%
                          </Text>
                          <div
                            className={`w-3/4 max-w-[24px] rounded-full transition-all ${barColor}`}
                            style={{ height: `${Math.max(barHeight, 8)}px` }}
                          />
                        </>
                      ) : (
                        <div className="w-3 h-1 rounded-full bg-[var(--bg-elevated)]" />
                      )}
                      <Text className="text-xs text-[var(--text-muted)] tabular-nums">{d.label}</Text>
                    </Stack>
                  );
                });
              })()}
            </Flex>
          </Stack>

          {/* Alerts — students below 70% */}
          {filteredStudents.filter(s => s.attendanceRate < 70).length > 0 && (
            <Stack gap={4} className="bg-[var(--bg-card)] rounded-2xl shadow-[0_10px_40px_-10px_rgba(25,28,30,0.06)] p-8">
              <Inline gap={3} align="center">
                <AlertTriangle size={20} strokeWidth={1.5} className="text-[var(--accent-error)]" />
                <Text className="text-xl font-bold">Alertes Assiduité</Text>
                <Muted className="text-base">({filteredStudents.filter(s => s.attendanceRate < 70).length} étudiants)</Muted>
              </Inline>

              <DataList
                data={filteredStudents.filter(s => s.attendanceRate < 70)}
                pageSize={5}
                emptyMessage="Aucune alerte"
                renderItem={(student, index) => (
                  <Flex key={student._id || student.id || index} justify="between" align="center" className="py-6 px-2">
                    <Flex gap={5} align="center">
                      <Avatar
                        firstName={student.firstName}
                        lastName={student.lastName}
                        size="2xl"
                      />
                      <Stack gap={1}>
                        <span className="text-xl font-bold text-[var(--text-primary)]">{student.firstName} {student.lastName}</span>
                        <Muted className="text-base">{student.email || student.matricule}</Muted>
                      </Stack>
                    </Flex>
                    <Flex gap={5} align="center">
                      <Stack gap={0} className="text-right">
                        <Strong className={`text-3xl tabular-nums ${student.attendanceRate < 65 ? 'text-[var(--accent-error)]' : 'text-[var(--dash-amber)]'}`}>
                          {student.attendanceRate}%
                        </Strong>
                        <Muted className="text-sm uppercase tracking-wider">presence</Muted>
                      </Stack>
                      <Button variant="ghost">
                        Contacter
                      </Button>
                    </Flex>
                  </Flex>
                )}
              />
            </Stack>
          )}
        </Stack>
      </TabPanel>
      <Toast {...toastProps} />
    </Page>
  );
}
