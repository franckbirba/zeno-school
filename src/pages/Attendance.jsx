import React, { useState, useMemo, useEffect } from 'react';
import {
  ChevronLeft, ChevronRight, Calendar, Check, X, Clock,
  AlertTriangle, CheckCircle, Download, Search, Filter,
  BarChart3, FileText, Save
} from 'lucide-react';
import { useApiStore } from '../store/apiStore';
import { useAppStore } from '../store/appStore';

const STATUS_CONFIG = {
  P: { label: 'Présent', color: 'bg-emerald-500', bgLight: 'bg-emerald-100', text: 'text-emerald-700', icon: Check },
  A: { label: 'Absent', color: 'bg-red-500', bgLight: 'bg-red-100', text: 'text-red-700', icon: X },
  R: { label: 'Retard', color: 'bg-amber-500', bgLight: 'bg-amber-100', text: 'text-amber-700', icon: Clock },
  J: { label: 'Justifié', color: 'bg-blue-500', bgLight: 'bg-blue-100', text: 'text-blue-700', icon: FileText },
};

function StatusButton({ status, active, onClick, size = 'normal' }) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;
  const sizeClasses = size === 'small' ? 'w-8 h-8 text-xs' : 'w-12 h-12 text-sm';

  return (
    <button
      onClick={onClick}
      className={`${sizeClasses} rounded-xl font-bold transition-all flex items-center justify-center ${
        active
          ? `${config.color} text-white shadow-lg scale-105`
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
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${config.bgLight} ${config.text}`}>
      <span className={`w-2 h-2 rounded-full ${config.color}`} />
      {config.label}
    </span>
  );
}

function StatCard({ icon: Icon, label, value, subValue, color, alert }) {
  return (
    <div className={`rounded-2xl p-4 ${alert ? 'bg-red-50 border-2 border-red-200' : 'bg-white border border-gray-100'}`}>
      <div className="flex items-center gap-3">
        <div className={`p-2 rounded-xl ${color}`}>
          <Icon size={20} className="text-white" />
        </div>
        <div>
          <p className={`text-2xl font-bold ${alert ? 'text-red-600' : 'text-gray-900'}`}>{value}</p>
          <p className="text-xs text-gray-500">{label}</p>
          {subValue && <p className="text-xs text-gray-400">{subValue}</p>}
        </div>
      </div>
    </div>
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
    <div className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
      currentStatus === 'A' ? 'bg-red-50 border-red-200' :
      currentStatus === 'R' ? 'bg-amber-50 border-amber-200' :
      'bg-white border-gray-100 hover:border-gray-200'
    }`}>
      {/* Student info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-white font-bold text-sm">
            {student.firstName[0]}{student.lastName[0]}
          </div>
          <div>
            <p className="font-semibold text-gray-900">{student.firstName} {student.lastName}</p>
            <p className="text-xs text-gray-500">{student.matricule}</p>
          </div>
        </div>
      </div>

      {/* Attendance rate */}
      <div className="hidden md:block text-center px-4">
        <p className={`text-lg font-bold ${stats.rate >= 80 ? 'text-emerald-600' : stats.rate >= 60 ? 'text-amber-600' : 'text-red-600'}`}>
          {stats.rate}%
        </p>
        <p className="text-xs text-gray-400">présence</p>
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
      <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center text-xs text-gray-400">
        -
      </div>
    );
  }

  return (
    <button
      onClick={onClick}
      className={`w-8 h-8 rounded font-bold text-xs transition-all hover:scale-110 ${
        isToday ? 'ring-2 ring-primary-500 ring-offset-1' : ''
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
      alert(`Erreur lors de la mise à jour: ${error.message}`);
    }
  };

  const isWeekend = (year, month, day) => {
    const date = new Date(year, month, day);
    return date.getDay() === 0 || date.getDay() === 6;
  };

  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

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
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Chargement des données de présence...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (errors.students || errors.attendance || errors.promotions) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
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
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Réessayer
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
          <h1 className="text-2xl font-bold text-gray-900">Gestion des Absences</h1>
          <p className="text-gray-500">Suivi de l'assiduité des étudiants</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 p-1 rounded-xl">
            {views.map(view => (
              <button
                key={view.id}
                onClick={() => setActiveView(view.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                  activeView === view.id
                    ? 'bg-white text-primary-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <view.icon size={18} />
                <span className="hidden md:inline">{view.label}</span>
              </button>
            ))}
          </div>
          <button className="px-4 py-2 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors flex items-center gap-2">
            <Download size={18} />
            Exporter
          </button>
        </div>
      </div>

      {/* Call View */}
      {activeView === 'call' && (
        <div className="space-y-4">
          {/* Today's header */}
          <div className="bg-gradient-to-r from-primary-600 to-violet-600 rounded-2xl p-6 text-white">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-primary-200 text-sm">Appel du jour</p>
                <h2 className="text-2xl font-bold">
                  {new Date(selectedDate).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </h2>
              </div>
              <div className="text-right">
                <p className="text-4xl font-bold">{todayStats.total}/{filteredStudents.length}</p>
                <p className="text-primary-200">pointés</p>
              </div>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-4 gap-3">
              {Object.entries(STATUS_CONFIG).map(([key, config]) => (
                <div key={key} className="bg-white/20 rounded-xl p-3 text-center">
                  <p className="text-2xl font-bold">{todayStats[key]}</p>
                  <p className="text-xs text-primary-200">{config.label}s</p>
                </div>
              ))}
            </div>

            {todayStats.total === filteredStudents.length && (
              <div className="mt-4 flex items-center gap-2 bg-emerald-500/20 rounded-xl p-3">
                <CheckCircle size={20} />
                <span>Appel complet !</span>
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
                <ChevronLeft size={18} />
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
                <ChevronRight size={18} />
              </button>
            </div>

            <div className="flex-1 relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un étudiant..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            <select
              value={selectedPromo}
              onChange={(e) => setSelectedPromo(e.target.value)}
              className="px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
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
          <div className="flex gap-3 pt-4 border-t border-gray-200">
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
              <Check size={20} />
              Tous présents
            </button>
            <button className="flex items-center justify-center gap-2 px-4 py-3 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-colors">
              <Save size={20} />
              Enregistrer
            </button>
          </div>
        </div>
      )}

      {/* Calendar View */}
      {activeView === 'calendar' && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50">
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
                className="p-2 hover:bg-gray-200 rounded-lg"
              >
                <ChevronLeft size={20} />
              </button>
              <h2 className="text-lg font-bold text-gray-900">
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
                className="p-2 hover:bg-gray-200 rounded-lg"
              >
                <ChevronRight size={20} />
              </button>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={selectedPromo}
                onChange={(e) => setSelectedPromo(e.target.value)}
                className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm"
              >
                <option value="all">Toutes les promotions</option>
                {promotions.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <button className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm hover:bg-gray-50">
                <Download size={16} />
                Exporter
              </button>
            </div>
          </div>

          {/* Legend */}
          <div className="px-4 py-2 border-b border-gray-100 flex items-center gap-4 text-xs">
            {Object.entries(STATUS_CONFIG).map(([key, config]) => (
              <span key={key} className="flex items-center gap-1">
                <span className={`w-4 h-4 rounded ${config.color} text-white text-[10px] flex items-center justify-center font-bold`}>{key}</span>
                <span className="text-gray-600">{config.label}</span>
              </span>
            ))}
          </div>

          {/* Calendar table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="sticky left-0 bg-gray-50 px-4 py-3 text-left font-medium text-gray-700 min-w-[200px]">
                    Étudiant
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
                          isToday ? 'bg-primary-100 text-primary-700' :
                          isWknd ? 'bg-gray-100 text-gray-400' : 'text-gray-500'
                        }`}
                      >
                        {day}
                      </th>
                    );
                  })}
                  <th className="px-2 py-3 text-center font-medium text-emerald-700 bg-emerald-50">P</th>
                  <th className="px-2 py-3 text-center font-medium text-red-700 bg-red-50">A</th>
                  <th className="px-2 py-3 text-center font-medium text-emerald-700 bg-emerald-50">%</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredStudents.map(student => {
                  const stats = { P: 0, A: 0, J: 0, R: 0 };
                  const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);

                  return (
                    <tr key={student.id} className="hover:bg-gray-50">
                      <td className="sticky left-0 bg-white px-4 py-2 font-medium text-gray-900">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-white text-xs font-bold">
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
                      <td className="px-2 py-2 text-center font-bold text-emerald-700 bg-emerald-50">{stats.P}</td>
                      <td className="px-2 py-2 text-center font-bold text-red-700 bg-red-50">{stats.A}</td>
                      <td className={`px-2 py-2 text-center font-bold bg-emerald-50 ${
                        (stats.P + stats.A) > 0
                          ? stats.P / (stats.P + stats.A) >= 0.8 ? 'text-emerald-700' : stats.P / (stats.P + stats.A) >= 0.6 ? 'text-amber-600' : 'text-red-600'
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
              label="Taux de présence global"
              value={`${Math.round((todayStats.P / Math.max(todayStats.total, 1)) * 100)}%`}
              color="bg-emerald-500"
            />
            <StatCard
              icon={X}
              label="Absences ce mois"
              value={todayStats.A}
              subValue="non justifiées"
              color="bg-red-500"
              alert={todayStats.A > 10}
            />
            <StatCard
              icon={FileText}
              label="Justifiés"
              value={todayStats.J}
              color="bg-blue-500"
            />
            <StatCard
              icon={Clock}
              label="Retards"
              value={todayStats.R}
              color="bg-amber-500"
            />
          </div>

          {/* Alerts */}
          {filteredStudents.filter(s => s.attendanceRate < 70).length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
              <h3 className="font-bold text-red-800 mb-4 flex items-center gap-2">
                <AlertTriangle size={20} />
                Alertes Assiduité ({filteredStudents.filter(s => s.attendanceRate < 70).length} étudiants)
              </h3>
              <div className="space-y-3">
                {filteredStudents.filter(s => s.attendanceRate < 70).map(student => (
                  <div key={student.id} className="flex items-center justify-between bg-white rounded-xl p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-600 font-bold">
                        {student.firstName[0]}{student.lastName[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{student.firstName} {student.lastName}</p>
                        <p className="text-sm text-gray-500">{student.matricule}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <p className="text-lg font-bold text-red-600">{student.attendanceRate}%</p>
                        <p className="text-xs text-gray-500">présence</p>
                      </div>
                      <button className="px-3 py-1.5 bg-primary-100 text-primary-700 rounded-lg text-sm font-medium hover:bg-primary-200">
                        Contacter
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Daily chart placeholder */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 size={20} className="text-primary-500" />
              Présence quotidienne - {monthNames[selectedMonth]} {selectedYear}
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
                      className={`w-full rounded-t transition-all ${rate >= 80 ? 'bg-emerald-500' : rate >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                      style={{ height: `${rate}%` }}
                    />
                    <span className="text-xs text-gray-500">{day}</span>
                  </div>
                );
              }).filter(Boolean)}
            </div>
            <p className="text-xs text-gray-400 mt-2 text-center">Taux de présence par jour</p>
          </div>
        </div>
      )}
    </div>
  );
}
