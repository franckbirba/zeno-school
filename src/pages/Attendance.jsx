import React, { useState, useMemo, useEffect } from 'react';
import {
  ChevronLeft, ChevronRight, Calendar, Check, X, Clock,
  AlertTriangle, CheckCircle, Download, BarChart3, FileText, Save
} from 'lucide-react';
import {
  StatCard,
  LoadingSpinner,
  Avatar,
  Button,
  SearchInput,
  Select,
  Badge,
  Tabs,
  Tab
} from '../components/ui';
import { useApiStore } from '../store/apiStore';
import { useAppStore } from '../store/appStore';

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

function StatusBadgeLocal({ status }) {
  const config = STATUS_CONFIG[status];
  if (!config) return null;

  return (
    <Badge variant={status === 'P' ? 'success' : status === 'A' ? 'error' : status === 'R' ? 'warning' : 'info'} dot>
      {config.label}
    </Badge>
  );
}

function StudentAttendanceRow({ student, date, currentStatus, onStatusChange }) {
  const stats = useMemo(() => {
    const result = { P: 0, A: 0, J: 0, R: 0 };
    student.attendanceRecords?.forEach(r => {
      if (result[r.status] !== undefined) result[r.status]++;
    });
    const total = result.P + result.A + result.J + result.R;
    result.rate = total > 0 ? Math.round((result.P / total) * 100) : 0;
    return result;
  }, [student.attendanceRecords]);

  return (
    <div className={`flex items-center gap-4 py-3 border-b border-gray-100 transition-all ${
      currentStatus === 'A' ? 'bg-red-500/5' :
      currentStatus === 'R' ? 'bg-amber-500/5' :
      ''
    }`}>
      {/* Student info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3">
          <Avatar
            firstName={student.firstName}
            lastName={student.lastName}
            size="sm"
            shape="square"
          />
          <div>
            <p className="text-sm font-medium text-gray-900">{student.firstName} {student.lastName}</p>
            <p className="text-xs text-gray-400">{student.matricule}</p>
          </div>
        </div>
      </div>

      {/* Attendance rate */}
      <div className="hidden md:block text-center px-4">
        <p className={`text-base font-semibold tabular-nums ${stats.rate >= 80 ? 'text-emerald-600' : stats.rate >= 60 ? 'text-amber-600' : 'text-red-600'}`}>
          {stats.rate}%
        </p>
        <p className="text-xs text-gray-400">presence</p>
      </div>

      {/* Status buttons */}
      <div className="flex gap-1.5">
        {['P', 'R', 'A', 'J'].map(status => (
          <StatusButton
            key={status}
            status={status}
            active={currentStatus === status}
            onClick={() => onStatusChange(student.id, date, status)}
          />
        ))}
      </div>
    </div>
  );
}

function CalendarCell({ status, day, isToday, isWeekend, onClick }) {
  const config = STATUS_CONFIG[status];

  if (isWeekend) {
    return (
      <div className="w-7 h-7 rounded-lg bg-gray-50 flex items-center justify-center text-xs text-gray-300">
        -
      </div>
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

export default function Attendance() {
  // API Store - Primary data source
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

  // Fetch data on mount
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

  // Get attendance status for a student on a specific date
  const getAttendanceStatus = (studentId, date) => {
    const record = attendance.find(a => a.studentId === studentId && a.date === date);
    return record?.status || null;
  };

  // Calculate today's stats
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
    { id: 'calendar', label: 'Calendrier', icon: Calendar },
    { id: 'stats', label: 'Statistiques', icon: BarChart3 },
  ];

  // Loading state
  if (loading.students || loading.attendance || loading.promotions) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <LoadingSpinner size="lg" className="mx-auto mb-4" />
          <p className="text-sm text-gray-500">Chargement des donnees de presence...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (errors.students || errors.attendance || errors.promotions) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle size={14} strokeWidth={1.5} className="text-red-500 mx-auto mb-4" />
          <p className="text-sm text-gray-900 font-medium mb-2">Erreur de chargement</p>
          <p className="text-xs text-gray-500 mb-4">
            {errors.students || errors.attendance || errors.promotions}
          </p>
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
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Gestion des Absences</h1>
          <p className="text-sm text-gray-500 mt-0.5">Suivi de l'assiduite des etudiants</p>
        </div>
        <div className="flex items-center gap-3">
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
        </div>
      </div>

      {/* Call View */}
      {activeView === 'call' && (
        <div className="space-y-4">
          {/* Today's header */}
          <div className="py-4 border-b border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide">Appel du jour</p>
                <h2 className="text-base font-semibold text-gray-900 mt-1">
                  {new Date(selectedDate).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </h2>
              </div>
              <div className="text-right">
                <p className="text-2xl font-semibold text-gray-900 tabular-nums">{todayStats.total}/{filteredStudents.length}</p>
                <p className="text-xs text-gray-400">pointes</p>
              </div>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-4 gap-4">
              {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                <div key={key} className="py-2">
                  <p className="text-xs text-gray-400 uppercase tracking-wide">{config.label}s</p>
                  <p className="text-xl font-semibold text-gray-900 tabular-nums mt-0.5">{todayStats[key]}</p>
                </div>
              ))}
            </div>

            {todayStats.total === filteredStudents.length && filteredStudents.length > 0 && (
              <div className="mt-4 flex items-center gap-2 text-sm text-emerald-600">
                <CheckCircle size={14} strokeWidth={1.5} />
                <span>Appel complet</span>
              </div>
            )}
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-1">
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
            </div>

            <SearchInput
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher un etudiant..."
              className="flex-1 max-w-xs"
            />

            <Select
              value={selectedPromo}
              onChange={(e) => setSelectedPromo(e.target.value)}
              className="w-auto"
            >
              <option value="all">Toutes les promotions</option>
              {promotions.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </Select>
          </div>

          {/* Student list */}
          <div>
            {filteredStudents.map(student => (
              <StudentAttendanceRow
                key={student.id}
                student={student}
                date={selectedDate}
                currentStatus={getAttendanceStatus(student.id, selectedDate)}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>

          {/* Quick actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-100">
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
          </div>
        </div>
      )}

      {/* Calendar View */}
      {activeView === 'calendar' && (
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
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
              <h2 className="text-sm font-medium text-gray-900">
                {monthNames[selectedMonth]} {selectedYear}
              </h2>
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
            </div>
            <div className="flex items-center gap-2">
              <Select
                value={selectedPromo}
                onChange={(e) => setSelectedPromo(e.target.value)}
                className="w-auto"
              >
                <option value="all">Toutes les promotions</option>
                {promotions.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </Select>
              <Button variant="secondary" icon={Download}>
                Exporter
              </Button>
            </div>
          </div>

          {/* Legend */}
          <div className="flex items-center gap-4 text-xs py-2 border-b border-gray-100">
            {Object.entries(STATUS_CONFIG).map(([key, config]) => (
              <span key={key} className="flex items-center gap-1.5">
                <span className={`w-5 h-5 rounded-lg ${config.color} text-white text-[10px] flex items-center justify-center font-medium`}>{key}</span>
                <span className="text-gray-500">{config.label}</span>
              </span>
            ))}
          </div>

          {/* Calendar table */}
          <div className="border border-gray-100 rounded-lg overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="sticky left-0 bg-white px-4 py-3 text-left text-xs font-medium text-gray-500 min-w-[180px]">
                    Etudiant
                  </th>
                  {Array.from({ length: getDaysInMonth(selectedYear, selectedMonth) }, (_, i) => i + 1).map(day => {
                    const isWknd = isWeekend(selectedYear, selectedMonth, day);
                    const isToday = new Date().getDate() === day &&
                                   new Date().getMonth() === selectedMonth &&
                                   new Date().getFullYear() === selectedYear;
                    return (
                      <th
                        key={day}
                        className={`px-1 py-3 text-center text-xs font-medium w-7 ${
                          isToday ? 'text-primary-600' :
                          isWknd ? 'text-gray-300' : 'text-gray-400'
                        }`}
                      >
                        {day}
                      </th>
                    );
                  })}
                  <th className="px-2 py-3 text-center text-xs font-medium text-emerald-600">P</th>
                  <th className="px-2 py-3 text-center text-xs font-medium text-red-600">A</th>
                  <th className="px-2 py-3 text-center text-xs font-medium text-emerald-600">%</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map(student => {
                  const stats = { P: 0, A: 0, J: 0, R: 0 };
                  const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);

                  return (
                    <tr key={student.id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50/50 transition-colors">
                      <td className="sticky left-0 bg-white px-4 py-2 text-sm text-gray-900">
                        <div className="flex items-center gap-2">
                          <Avatar
                            firstName={student.firstName}
                            lastName={student.lastName}
                            size="xs"
                            shape="square"
                          />
                          <span className="font-medium">{student.firstName} {student.lastName}</span>
                        </div>
                      </td>
                      {Array.from({ length: daysInMonth }, (_, i) => {
                        const day = i + 1;
                        const dateStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                        const status = getAttendanceStatus(student.id, dateStr);
                        const isWknd = isWeekend(selectedYear, selectedMonth, day);
                        const isToday = new Date().getDate() === day &&
                                       new Date().getMonth() === selectedMonth &&
                                       new Date().getFullYear() === selectedYear;

                        if (status && stats[status] !== undefined) stats[status]++;

                        return (
                          <td key={day} className="px-1 py-2 text-center">
                            <CalendarCell
                              status={status}
                              day={day}
                              isToday={isToday}
                              isWeekend={isWknd}
                              onClick={() => !isWknd && handleStatusChange(student.id, dateStr, status === 'P' ? 'A' : 'P')}
                            />
                          </td>
                        );
                      })}
                      <td className="px-2 py-2 text-center text-sm font-medium text-emerald-600 tabular-nums">{stats.P}</td>
                      <td className="px-2 py-2 text-center text-sm font-medium text-red-600 tabular-nums">{stats.A}</td>
                      <td className={`px-2 py-2 text-center text-sm font-medium tabular-nums ${
                        (stats.P + stats.A) > 0
                          ? stats.P / (stats.P + stats.A) >= 0.8 ? 'text-emerald-600' : stats.P / (stats.P + stats.A) >= 0.6 ? 'text-amber-600' : 'text-red-600'
                          : 'text-gray-400'
                      }`}>
                        {(stats.P + stats.A) > 0 ? Math.round(stats.P / (stats.P + stats.A) * 100) : 0}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stats View */}
      {activeView === 'stats' && (
        <div className="space-y-6">
          {/* Global stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
          </div>

          {/* Alerts */}
          {filteredStudents.filter(s => s.attendanceRate < 70).length > 0 && (
            <div className="py-4 border-b border-gray-100">
              <h3 className="text-sm font-medium text-gray-900 mb-4 flex items-center gap-2">
                <AlertTriangle size={14} strokeWidth={1.5} className="text-red-500" />
                Alertes Assiduite ({filteredStudents.filter(s => s.attendanceRate < 70).length} etudiants)
              </h3>
              <div className="space-y-1">
                {filteredStudents.filter(s => s.attendanceRate < 70).map(student => (
                  <div key={student.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                    <div className="flex items-center gap-3">
                      <Avatar
                        firstName={student.firstName}
                        lastName={student.lastName}
                        size="sm"
                        shape="square"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                        <p className="text-xs text-gray-400">{student.matricule}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-base font-semibold text-red-600 tabular-nums">{student.attendanceRate}%</p>
                        <p className="text-xs text-gray-400">presence</p>
                      </div>
                      <button className="text-sm text-primary-600 hover:text-primary-700 font-medium">
                        Contacter
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Daily chart placeholder */}
          <div className="py-4">
            <h3 className="text-sm font-medium text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 size={14} strokeWidth={1.5} className="text-primary-600" />
              Presence quotidienne - {monthNames[selectedMonth]} {selectedYear}
            </h3>
            <div className="flex items-end gap-1 h-32">
              {Array.from({ length: Math.min(getDaysInMonth(selectedYear, selectedMonth), 15) }, (_, i) => {
                const day = i + 1;
                const isWknd = isWeekend(selectedYear, selectedMonth, day);
                if (isWknd) return null;

                const rate = 70 + Math.random() * 30;
                return (
                  <div key={day} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className={`w-full rounded-t transition-all ${rate >= 80 ? 'bg-emerald-500' : rate >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                      style={{ height: `${rate}%` }}
                    />
                    <span className="text-xs text-gray-400">{day}</span>
                  </div>
                );
              }).filter(Boolean)}
            </div>
            <p className="text-xs text-gray-400 mt-3 text-center">Taux de presence par jour</p>
          </div>
        </div>
      )}
    </div>
  );
}
