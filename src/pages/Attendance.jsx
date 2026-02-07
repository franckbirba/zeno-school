import React, { useState, useMemo, useEffect } from 'react';
import {
  ChevronLeft, ChevronRight, Calendar, Check, X, Clock,
  AlertTriangle, CheckCircle, Download, Search, Filter,
  BarChart3, FileText, Save
} from 'lucide-react';
import { StatCard, LoadingSpinner } from '../components/ui';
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
  const Icon = config.icon;
  const sizeClasses = size === 'small' ? 'w-8 h-8 text-xs' : 'w-12 h-12 text-sm';

  return (
    <button
      onClick={onClick}
      className={`${sizeClasses} rounded-xl font-semibold transition-all flex items-center justify-center ${
        active
          ? `${config.color} text-white`
          : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
      }`}
    >
      {status}
    </button>
  );
}

function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status];
  if (!config) return null;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${config.bgLight} ${config.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.color}`} />
      {config.label}
    </span>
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
    <div className={`flex items-center gap-4 p-4 rounded-2xl transition-all ${
      currentStatus === 'A' ? 'bg-red-500/10' :
      currentStatus === 'R' ? 'bg-amber-500/10' :
      'bg-gray-50 hover:bg-gray-100'
    }`}>
      {/* Student info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#013AFB] flex items-center justify-center text-white font-semibold text-sm">
            {student.firstName[0]}{student.lastName[0]}
          </div>
          <div>
            <p className="font-medium text-gray-900">{student.firstName} {student.lastName}</p>
            <p className="text-sm text-gray-500">{student.matricule}</p>
          </div>
        </div>
      </div>

      {/* Attendance rate */}
      <div className="hidden md:block text-center px-4">
        <p className={`text-lg font-semibold ${stats.rate >= 80 ? 'text-emerald-600' : stats.rate >= 60 ? 'text-amber-600' : 'text-red-600'}`}>
          {stats.rate}%
        </p>
        <p className="text-xs text-gray-400">presence</p>
      </div>

      {/* Status buttons */}
      <div className="flex gap-2">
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
      <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-400">
        -
      </div>
    );
  }

  return (
    <button
      onClick={onClick}
      className={`w-8 h-8 rounded-lg font-semibold text-xs transition-all hover:opacity-80 ${
        isToday ? 'ring-2 ring-[#013AFB] ring-offset-1' : ''
      } ${!status || status === '-' ? 'bg-gray-100 text-gray-300' : `${config?.color || 'bg-gray-200'} text-white`}`}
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
          <p className="text-gray-500">Chargement des donnees de presence...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (errors.students || errors.attendance || errors.promotions) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle size={40} strokeWidth={1.75} className="text-red-500 mx-auto mb-4" />
          <p className="text-gray-900 font-medium mb-2">Erreur de chargement</p>
          <p className="text-gray-500 text-sm mb-4">
            {errors.students || errors.attendance || errors.promotions}
          </p>
          <button
            onClick={() => {
              fetchStudents();
              fetchAttendance();
              fetchPromotions();
            }}
            className="btn-primary"
          >
            Reessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-1">Gestion des Absences</h1>
          <p className="text-gray-500 mt-1">Suivi de l'assiduite des etudiants</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 p-1 rounded-xl">
            {views.map(view => (
              <button
                key={view.id}
                onClick={() => setActiveView(view.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${
                  activeView === view.id
                    ? 'bg-white text-[#013AFB]'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                <view.icon size={18} strokeWidth={1.75} />
                <span className="hidden md:inline">{view.label}</span>
              </button>
            ))}
          </div>
          <button className="btn-primary flex items-center gap-2">
            <Download size={18} strokeWidth={1.75} />
            Exporter
          </button>
        </div>
      </div>

      {/* Call View */}
      {activeView === 'call' && (
        <div className="space-y-4">
          {/* Today's header */}
          <div className="bg-[#013AFB] rounded-2xl p-6 text-white">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-white/60 text-sm">Appel du jour</p>
                <h2 className="text-2xl font-semibold mt-1">
                  {new Date(selectedDate).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </h2>
              </div>
              <div className="text-right">
                <p className="text-4xl font-semibold">{todayStats.total}/{filteredStudents.length}</p>
                <p className="text-white/60">pointes</p>
              </div>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-4 gap-3">
              {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                <div key={key} className="bg-white/10 rounded-xl p-4 text-center">
                  <p className="text-2xl font-semibold">{todayStats[key]}</p>
                  <p className="text-sm text-white/60">{config.label}s</p>
                </div>
              ))}
            </div>

            {todayStats.total === filteredStudents.length && (
              <div className="mt-4 flex items-center gap-2 bg-emerald-500/20 rounded-xl p-4">
                <CheckCircle size={20} strokeWidth={1.75} />
                <span>Appel complet</span>
              </div>
            )}
          </div>

          {/* Filters */}
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2 bg-gray-100 rounded-xl p-1">
              <button
                onClick={() => {
                  const d = new Date(selectedDate);
                  d.setDate(d.getDate() - 1);
                  setSelectedDate(d.toISOString().split('T')[0]);
                }}
                className="p-2 hover:bg-white rounded-lg transition-colors"
              >
                <ChevronLeft size={18} strokeWidth={1.75} />
              </button>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-1.5 bg-transparent font-medium"
              />
              <button
                onClick={() => {
                  const d = new Date(selectedDate);
                  d.setDate(d.getDate() + 1);
                  setSelectedDate(d.toISOString().split('T')[0]);
                }}
                className="p-2 hover:bg-white rounded-lg transition-colors"
              >
                <ChevronRight size={18} strokeWidth={1.75} />
              </button>
            </div>

            <div className="flex-1 relative">
              <Search size={18} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un etudiant..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input w-full pl-10"
              />
            </div>

            <select
              value={selectedPromo}
              onChange={(e) => setSelectedPromo(e.target.value)}
              className="input"
            >
              <option value="all">Toutes les promotions</option>
              {promotions.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          {/* Student list */}
          <div className="space-y-2">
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
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => {
                filteredStudents.forEach(s => {
                  if (!getAttendanceStatus(s.id, selectedDate)) {
                    handleStatusChange(s.id, selectedDate, 'P');
                  }
                });
              }}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-emerald-500 text-white rounded-xl font-medium hover:bg-emerald-600 transition-colors"
            >
              <Check size={20} strokeWidth={1.75} />
              Tous presents
            </button>
            <button className="btn-primary flex items-center justify-center gap-2 px-6 py-3">
              <Save size={20} strokeWidth={1.75} />
              Enregistrer
            </button>
          </div>
        </div>
      )}

      {/* Calendar View */}
      {activeView === 'calendar' && (
        <div className="bg-gray-50 rounded-2xl overflow-hidden">
          {/* Header */}
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  if (selectedMonth === 0) {
                    setSelectedMonth(11);
                    setSelectedYear(y => y - 1);
                  } else {
                    setSelectedMonth(m => m - 1);
                  }
                }}
                className="p-2 hover:bg-gray-200 rounded-xl transition-colors"
              >
                <ChevronLeft size={20} strokeWidth={1.75} />
              </button>
              <h2 className="heading-3">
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
                className="p-2 hover:bg-gray-200 rounded-xl transition-colors"
              >
                <ChevronRight size={20} strokeWidth={1.75} />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={selectedPromo}
                onChange={(e) => setSelectedPromo(e.target.value)}
                className="input text-sm"
              >
                <option value="all">Toutes les promotions</option>
                {promotions.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <button className="btn-secondary flex items-center gap-2 text-sm">
                <Download size={16} strokeWidth={1.75} />
                Exporter
              </button>
            </div>
          </div>

          {/* Legend */}
          <div className="px-4 py-3 flex items-center gap-4 text-xs bg-white/50">
            {Object.entries(STATUS_CONFIG).map(([key, config]) => (
              <span key={key} className="flex items-center gap-1.5">
                <span className={`w-5 h-5 rounded-lg ${config.color} text-white text-[10px] flex items-center justify-center font-semibold`}>{key}</span>
                <span className="text-gray-600">{config.label}</span>
              </span>
            ))}
          </div>

          {/* Calendar table */}
          <div className="overflow-x-auto bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="sticky left-0 bg-white px-4 py-3 text-left font-medium text-gray-700 min-w-[200px]">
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
                        className={`px-1 py-3 text-center font-medium w-8 ${
                          isToday ? 'bg-[#013AFB]/10 text-[#013AFB]' :
                          isWknd ? 'bg-gray-50 text-gray-400' : 'text-gray-500'
                        }`}
                      >
                        {day}
                      </th>
                    );
                  })}
                  <th className="px-2 py-3 text-center font-medium text-emerald-600 bg-emerald-500/10">P</th>
                  <th className="px-2 py-3 text-center font-medium text-red-600 bg-red-500/10">A</th>
                  <th className="px-2 py-3 text-center font-medium text-emerald-600 bg-emerald-500/10">%</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map(student => {
                  const stats = { P: 0, A: 0, J: 0, R: 0 };
                  const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);

                  return (
                    <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                      <td className="sticky left-0 bg-white px-4 py-2 font-medium text-gray-900">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-xl bg-[#013AFB] flex items-center justify-center text-white text-xs font-semibold">
                            {student.firstName[0]}{student.lastName[0]}
                          </div>
                          <span>{student.firstName} {student.lastName}</span>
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
                      <td className="px-2 py-2 text-center font-semibold text-emerald-600 bg-emerald-500/10">{stats.P}</td>
                      <td className="px-2 py-2 text-center font-semibold text-red-600 bg-red-500/10">{stats.A}</td>
                      <td className={`px-2 py-2 text-center font-semibold bg-emerald-500/10 ${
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
              className={todayStats.A > 10 ? 'bg-red-500/10' : ''}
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
            <div className="bg-red-500/10 rounded-2xl p-6">
              <h3 className="heading-3 text-red-800 mb-4 flex items-center gap-2">
                <AlertTriangle size={20} strokeWidth={1.75} />
                Alertes Assiduite ({filteredStudents.filter(s => s.attendanceRate < 70).length} etudiants)
              </h3>
              <div className="space-y-3">
                {filteredStudents.filter(s => s.attendanceRate < 70).map(student => (
                  <div key={student.id} className="flex items-center justify-between bg-white rounded-2xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center text-red-600 font-semibold">
                        {student.firstName[0]}{student.lastName[0]}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                        <p className="text-sm text-gray-500">{student.matricule}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <p className="text-lg font-semibold text-red-600">{student.attendanceRate}%</p>
                        <p className="text-xs text-gray-500">presence</p>
                      </div>
                      <button className="btn-secondary text-sm">
                        Contacter
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Daily chart placeholder */}
          <div className="bg-gray-50 rounded-2xl p-6">
            <h3 className="heading-3 mb-4 flex items-center gap-2">
              <BarChart3 size={20} strokeWidth={1.75} className="text-[#013AFB]" />
              Presence quotidienne - {monthNames[selectedMonth]} {selectedYear}
            </h3>
            <div className="flex items-end gap-1 h-40">
              {Array.from({ length: Math.min(getDaysInMonth(selectedYear, selectedMonth), 15) }, (_, i) => {
                const day = i + 1;
                const isWknd = isWeekend(selectedYear, selectedMonth, day);
                if (isWknd) return null;

                const rate = 70 + Math.random() * 30;
                return (
                  <div key={day} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      className={`w-full rounded-t-lg transition-all ${rate >= 80 ? 'bg-emerald-500' : rate >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                      style={{ height: `${rate}%` }}
                    />
                    <span className="text-xs text-gray-500">{day}</span>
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
