import React, { useState, useMemo, useEffect } from 'react';
import {
  Home, BookOpen, Calendar, Award, DollarSign, User,
  Bell, Settings, LogOut, ChevronRight, Clock, CheckCircle,
  AlertTriangle, TrendingUp, FileText, Download, Mail,
  GraduationCap, Target, BarChart3, Zap, CalendarDays, MapPin,
  UserPlus, UserCheck, X, Loader2
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useApiStore } from '../store/apiStore';
import apiService from '../services/apiService';
import DocumentUpload from '../components/DocumentUpload';
import { getApiUrl } from '../config/api';

// RSVP Status config for events
const RSVP_STATUS = {
  invited: { label: 'Invité', color: 'amber', icon: Mail },
  registered: { label: 'Inscrit', color: 'blue', icon: UserPlus },
  confirmed: { label: 'Confirmé', color: 'emerald', icon: UserCheck },
  declined: { label: 'Décliné', color: 'red', icon: X },
};

function ProgressRing({ value, max, size = 120, strokeWidth = 10, color = 'text-primary-500' }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const percent = (value / max) * 100;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="w-full h-full transform -rotate-90" viewBox={`0 0 ${size} ${size}`}>
        <circle
          className="text-gray-100"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
        <circle
          className={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={size / 2}
          cy={size / 2}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-900">{percent.toFixed(0)}%</p>
          <p className="text-xs text-gray-500">{value}/{max}</p>
        </div>
      </div>
    </div>
  );
}

function QuickStatCard({ icon: Icon, label, value, subValue, color }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mb-3`}>
        <Icon size={24} className="text-white" />
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
      {subValue && <p className="text-xs text-gray-400 mt-1">{subValue}</p>}
    </div>
  );
}

function ModuleProgressCard({ module, grade, status }) {
  const statusStyles = {
    completed: { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'Validé' },
    in_progress: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'En cours' },
    upcoming: { bg: 'bg-gray-100', text: 'text-gray-600', label: 'À venir' },
    failed: { bg: 'bg-red-100', text: 'text-red-700', label: 'Non validé' },
  };

  const style = statusStyles[status] || statusStyles.upcoming;

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
            <BookOpen size={20} className="text-primary-600" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">{module.name}</h4>
            <p className="text-xs text-gray-500">{module.code}</p>
          </div>
        </div>
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${style.bg} ${style.text}`}>
          {style.label}
        </span>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-500">{module.credits} crédits ECTS</span>
        {grade !== null && grade !== undefined && (
          <span className={`text-lg font-bold ${grade >= 10 ? 'text-emerald-600' : 'text-red-600'}`}>
            {grade.toFixed(1)}/20
          </span>
        )}
      </div>
    </div>
  );
}

function AttendanceCalendar({ attendance }) {
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

  const statusColors = {
    P: 'bg-emerald-500',
    A: 'bg-red-500',
    R: 'bg-amber-500',
    J: 'bg-blue-500',
  };

  return (
    <div className="grid grid-cols-7 gap-1">
      {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((day, i) => (
        <div key={i} className="text-center text-xs text-gray-400 py-1">{day}</div>
      ))}
      {Array.from({ length: daysInMonth }, (_, i) => {
        const day = i + 1;
        const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const record = attendance.find(a => a.date === dateStr);
        const isWeekend = new Date(today.getFullYear(), today.getMonth(), day).getDay() % 6 === 0;

        return (
          <div
            key={day}
            className={`aspect-square rounded flex items-center justify-center text-xs font-medium ${
              isWeekend ? 'bg-gray-50 text-gray-300' :
              record ? `${statusColors[record.status]} text-white` :
              day > today.getDate() ? 'bg-gray-50 text-gray-300' :
              'bg-gray-100 text-gray-400'
            }`}
          >
            {day}
          </div>
        );
      })}
    </div>
  );
}

function EventCard({ event }) {
  const typeColors = {
    academic: 'border-l-blue-500 bg-blue-50',
    event: 'border-l-purple-500 bg-purple-50',
    deadline: 'border-l-red-500 bg-red-50',
    jpo: 'border-l-emerald-500 bg-emerald-50',
  };

  return (
    <div className={`p-4 rounded-xl border-l-4 ${typeColors[event.type] || 'border-l-gray-300 bg-gray-50'}`}>
      <div className="flex items-start justify-between">
        <div>
          <h4 className="font-medium text-gray-900">{event.title}</h4>
          <p className="text-sm text-gray-500 mt-1">{event.description}</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium text-gray-900">
            {new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
          </p>
          <p className="text-xs text-gray-500">{event.startTime}</p>
        </div>
      </div>
    </div>
  );
}

export default function StudentPortal() {
  const { user, logout } = useAuthStore();
  const {
    students,
    modules,
    grades,
    attendance,
    events,
    payments,
    fetchStudents,
    fetchModules,
    fetchGrades,
    fetchAttendance,
    fetchEvents,
    fetchPayments,
    loading
  } = useApiStore();
  const [activeTab, setActiveTab] = useState('overview');
  const [studentData, setStudentData] = useState(null);
  const [portalEvents, setPortalEvents] = useState([]);
  const [eventLoading, setEventLoading] = useState(null);

  // Load all data from API on mount
  useEffect(() => {
    fetchStudents();
    fetchModules();
    fetchGrades();
    fetchAttendance();
    fetchEvents();
    fetchPayments();
  }, [fetchStudents, fetchModules, fetchGrades, fetchAttendance, fetchEvents, fetchPayments]);

  // Get current student data
  const student = students.find(s => s.id === user?.studentId || s._id === user?.studentId) || students[0];

  // Fetch student data with documents
  useEffect(() => {
    if (student?.id) {
      fetchStudentData();
    }
  }, [student?.id]);

  const fetchStudentData = async () => {
    try {
      const response = await fetch(`${getApiUrl()}/students/${student.id}`);
      if (response.ok) {
        const data = await response.json();
        setStudentData(data);
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
    }
  };

  // Fetch portal events
  const fetchPortalEvents = async () => {
    try {
      const eventsData = await apiService.get('/events/portal/available', {
        contactType: 'student',
        promotionId: student?.promotionId || student?.promotion?._id,
        email: student?.email || user?.email,
      });
      setPortalEvents(eventsData || []);
    } catch (error) {
      console.error('Error fetching portal events:', error);
    }
  };

  useEffect(() => {
    if (student) {
      fetchPortalEvents();
    }
  }, [student?.id]);

  const handleEventRegister = async (event) => {
    setEventLoading(event._id);
    try {
      await apiService.post(`/events/${event._id}/portal-register`, {
        email: student?.email || user?.email,
        firstName: student?.firstName,
        lastName: student?.lastName,
        contactType: 'student',
      });
      await fetchPortalEvents();
    } catch (error) {
      console.error('Error registering:', error);
      alert(error.message || 'Erreur lors de l\'inscription');
    } finally {
      setEventLoading(null);
    }
  };

  const handleEventUnregister = async (event) => {
    setEventLoading(event._id);
    try {
      await apiService.post(`/events/${event._id}/unregister`, {
        email: student?.email || user?.email,
      });
      await fetchPortalEvents();
    } catch (error) {
      console.error('Error unregistering:', error);
      alert(error.message || 'Erreur lors de la désinscription');
    } finally {
      setEventLoading(null);
    }
  };

  // Get student's grades and attendance
  const studentGrades = grades.filter(g => g.studentId === student?.id);
  const studentAttendance = attendance.filter(a => a.studentId === student?.id);
  const studentPayments = payments.filter(p => p.studentId === student?.id);

  // Calculate stats
  const avgGrade = studentGrades.length > 0
    ? studentGrades.reduce((sum, g) => sum + g.grade, 0) / studentGrades.length
    : 0;

  const attendanceStats = useMemo(() => {
    const result = { P: 0, A: 0, R: 0, J: 0, total: 0 };
    studentAttendance.forEach(a => {
      if (result[a.status] !== undefined) {
        result[a.status]++;
        result.total++;
      }
    });
    result.rate = result.total > 0 ? Math.round((result.P / result.total) * 100) : 0;
    return result;
  }, [studentAttendance]);

  const upcomingEvents = events.filter(e => new Date(e.date) >= new Date()).slice(0, 4);

  const tabs = [
    { id: 'overview', label: 'Accueil', icon: Home },
    { id: 'modules', label: 'Modules', icon: BookOpen },
    { id: 'grades', label: 'Notes', icon: Award },
    { id: 'attendance', label: 'Assiduité', icon: Calendar },
    { id: 'events', label: 'Événements', icon: CalendarDays },
    { id: 'documents', label: 'Documents', icon: FileText },
    { id: 'finance', label: 'Finances', icon: DollarSign },
  ];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
  };

  if (!student) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-primary-600 to-violet-600 text-white">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Zap size={28} />
              </div>
              <div>
                <h1 className="text-xl font-bold">Epitech Campus</h1>
                <p className="text-primary-200 text-sm">Portail Étudiant</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="p-2 hover:bg-white/10 rounded-xl relative">
                <Bell size={20} />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              </button>
              <button
                onClick={logout}
                className="p-2 hover:bg-white/10 rounded-xl transition-colors"
                title="Déconnexion"
              >
                <LogOut size={20} />
              </button>
              <div className="flex items-center gap-3 pl-3 border-l border-white/20">
                <div className="text-right hidden sm:block">
                  <p className="font-medium">{student.firstName} {student.lastName}</p>
                  <p className="text-xs text-primary-200">{student.promoName}</p>
                </div>
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-primary-600 font-bold">
                  {student.firstName[0]}{student.lastName[0]}
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex items-center gap-1 mt-6 overflow-x-auto pb-2">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'bg-white text-primary-600'
                    : 'text-white/80 hover:bg-white/10'
                }`}
              >
                <tab.icon size={18} />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Welcome banner */}
            <div className="bg-gradient-to-r from-primary-500 to-violet-500 rounded-2xl p-6 text-white">
              <h2 className="text-2xl font-bold mb-2">Bonjour, {student.firstName} !</h2>
              <p className="text-primary-100">
                Voici un aperçu de ta progression. Continue comme ça !
              </p>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <QuickStatCard
                icon={Award}
                label="GPA Actuel"
                value={student.gpa.toFixed(2)}
                color="bg-primary-500"
              />
              <QuickStatCard
                icon={Target}
                label="Crédits ECTS"
                value={student.credits}
                subValue={`sur ${student.totalCredits}`}
                color="bg-violet-500"
              />
              <QuickStatCard
                icon={Calendar}
                label="Présence"
                value={`${attendanceStats.rate}%`}
                color="bg-emerald-500"
              />
              <QuickStatCard
                icon={CheckCircle}
                label="Modules validés"
                value={studentGrades.filter(g => g.grade >= 10).length}
                color="bg-amber-500"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Progress */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="font-bold text-gray-900 mb-6">Progression académique</h3>
                <div className="flex items-center gap-8">
                  <ProgressRing value={student.credits} max={student.totalCredits} />
                  <div className="flex-1 space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-500">Crédits validés</span>
                        <span className="font-medium">{student.credits}/{student.totalCredits}</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary-500 rounded-full"
                          style={{ width: `${(student.credits / student.totalCredits) * 100}%` }}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-primary-50 rounded-xl">
                        <p className="text-sm text-primary-600">Année en cours</p>
                        <p className="text-lg font-bold text-primary-700">Tek{student.promoName.includes('Tek1') ? '1' : student.promoName.includes('Tek2') ? '2' : '3'}</p>
                      </div>
                      <div className="p-3 bg-emerald-50 rounded-xl">
                        <p className="text-sm text-emerald-600">Moyenne générale</p>
                        <p className="text-lg font-bold text-emerald-700">{avgGrade.toFixed(1)}/20</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Upcoming events */}
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="font-bold text-gray-900 mb-4">Prochains événements</h3>
                <div className="space-y-3">
                  {upcomingEvents.length > 0 ? upcomingEvents.map(event => (
                    <EventCard key={event.id} event={event} />
                  )) : (
                    <p className="text-gray-500 text-center py-4">Aucun événement à venir</p>
                  )}
                </div>
              </div>
            </div>

            {/* Recent modules */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">Modules récents</h3>
                <button className="text-sm text-primary-600 font-medium hover:text-primary-700">
                  Voir tous →
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {modules.slice(0, 3).map(module => {
                  const grade = studentGrades.find(g => g.moduleId === module.id);
                  return (
                    <ModuleProgressCard
                      key={module.id}
                      module={module}
                      grade={grade?.grade}
                      status={grade ? (grade.grade >= 10 ? 'completed' : 'failed') : 'in_progress'}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Modules Tab */}
        {activeTab === 'modules' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 mb-6">Mes Modules</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {modules.map(module => {
                  const grade = studentGrades.find(g => g.moduleId === module.id);
                  return (
                    <ModuleProgressCard
                      key={module.id}
                      module={module}
                      grade={grade?.grade}
                      status={grade ? (grade.grade >= 10 ? 'completed' : 'failed') : 'upcoming'}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Grades Tab */}
        {activeTab === 'grades' && (
          <div className="space-y-6">
            {/* Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-primary-500 to-violet-600 rounded-2xl p-6 text-white">
                <p className="text-primary-200">Moyenne générale</p>
                <p className="text-4xl font-bold mt-2">{avgGrade.toFixed(2)}</p>
                <p className="text-primary-200 mt-1">sur 20</p>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <p className="text-gray-500">Modules validés</p>
                <p className="text-4xl font-bold text-emerald-600 mt-2">
                  {studentGrades.filter(g => g.grade >= 10).length}
                </p>
                <p className="text-gray-400 mt-1">sur {studentGrades.length}</p>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <p className="text-gray-500">Crédits obtenus</p>
                <p className="text-4xl font-bold text-primary-600 mt-2">{student.credits}</p>
                <p className="text-gray-400 mt-1">ECTS</p>
              </div>
            </div>

            {/* Grades table */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <h3 className="font-bold text-gray-900">Mes notes</h3>
              </div>
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Module</th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase">Crédits</th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase">Note</th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {studentGrades.map(grade => {
                    const module = modules.find(m => m.id === grade.moduleId);
                    return (
                      <tr key={grade.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <p className="font-medium text-gray-900">{module?.name}</p>
                          <p className="text-sm text-gray-500">{module?.code}</p>
                        </td>
                        <td className="px-6 py-4 text-center text-gray-600">{module?.credits}</td>
                        <td className="px-6 py-4 text-center">
                          <span className={`text-lg font-bold ${grade.grade >= 10 ? 'text-emerald-600' : 'text-red-600'}`}>
                            {grade.grade.toFixed(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            grade.grade >= 10
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {grade.grade >= 10 ? 'Validé' : 'Non validé'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Attendance Tab */}
        {activeTab === 'attendance' && (
          <div className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-emerald-50 rounded-2xl p-5 text-center">
                <p className="text-3xl font-bold text-emerald-600">{attendanceStats.P}</p>
                <p className="text-sm text-emerald-700">Présent</p>
              </div>
              <div className="bg-amber-50 rounded-2xl p-5 text-center">
                <p className="text-3xl font-bold text-amber-600">{attendanceStats.R}</p>
                <p className="text-sm text-amber-700">Retard</p>
              </div>
              <div className="bg-red-50 rounded-2xl p-5 text-center">
                <p className="text-3xl font-bold text-red-600">{attendanceStats.A}</p>
                <p className="text-sm text-red-700">Absent</p>
              </div>
              <div className="bg-blue-50 rounded-2xl p-5 text-center">
                <p className="text-3xl font-bold text-blue-600">{attendanceStats.J}</p>
                <p className="text-sm text-blue-700">Justifié</p>
              </div>
            </div>

            {/* Calendar */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 mb-6">Calendrier du mois</h3>
              <AttendanceCalendar attendance={studentAttendance} />
              <div className="flex items-center justify-center gap-6 mt-6">
                <span className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="w-4 h-4 bg-emerald-500 rounded" /> Présent
                </span>
                <span className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="w-4 h-4 bg-amber-500 rounded" /> Retard
                </span>
                <span className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="w-4 h-4 bg-red-500 rounded" /> Absent
                </span>
                <span className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="w-4 h-4 bg-blue-500 rounded" /> Justifié
                </span>
              </div>
            </div>

            {/* Rate */}
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-2xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-100">Taux de présence global</p>
                  <p className="text-4xl font-bold mt-2">{attendanceStats.rate}%</p>
                  <p className="text-emerald-100 mt-1">
                    {attendanceStats.rate >= 80 ? 'Excellent !' : attendanceStats.rate >= 60 ? 'Peut mieux faire' : 'Attention !'}
                  </p>
                </div>
                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center">
                  <Calendar size={48} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Documents Tab */}
        {activeTab === 'documents' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 mb-4">Mes Documents administratifs</h3>
              <p className="text-gray-600 mb-6">
                Téléversez et gérez vos documents administratifs requis pour votre dossier étudiant.
              </p>

              {studentData && (
                <DocumentUpload
                  entityId={student?.id}
                  entityType="student"
                  documents={studentData.documents || []}
                  onUpload={() => fetchStudentData()}
                  onRefresh={fetchStudentData}
                />
              )}
            </div>
          </div>
        )}

        {/* Events Tab */}
        {activeTab === 'events' && (
          <div className="space-y-6">
            {/* My registrations */}
            {portalEvents.filter(e => e.myRegistration && ['registered', 'confirmed'].includes(e.myRegistration.status)).length > 0 && (
              <div className="bg-emerald-50 rounded-2xl p-6">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <UserCheck size={20} className="text-emerald-600" />
                  Mes inscriptions
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {portalEvents
                    .filter(e => e.myRegistration && ['registered', 'confirmed'].includes(e.myRegistration.status))
                    .map(event => {
                      const eventDate = new Date(event.startDate || event.date);
                      const regStatus = event.myRegistration?.status ? RSVP_STATUS[event.myRegistration.status] : null;
                      const RegIcon = regStatus?.icon || UserCheck;
                      return (
                        <div key={event._id} className="bg-white rounded-xl border border-gray-100 p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h4 className="font-semibold text-gray-900">{event.name}</h4>
                              <p className="text-sm text-gray-500 mt-1 line-clamp-2">{event.description}</p>
                            </div>
                            {regStatus && (
                              <span className={`px-2 py-1 rounded-full text-xs font-medium bg-${regStatus.color}-100 text-${regStatus.color}-700 flex items-center gap-1`}>
                                <RegIcon size={12} />
                                {regStatus.label}
                              </span>
                            )}
                          </div>
                          <div className="space-y-2 text-sm text-gray-500 mb-4">
                            <div className="flex items-center gap-2">
                              <CalendarDays size={14} className="text-gray-400" />
                              <span>{eventDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock size={14} className="text-gray-400" />
                              <span>{event.startTime} - {event.endTime}</span>
                            </div>
                            {(event.location || event.roomName) && (
                              <div className="flex items-center gap-2">
                                <MapPin size={14} className="text-gray-400" />
                                <span>{event.roomName || event.location}</span>
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() => handleEventUnregister(event)}
                            disabled={eventLoading === event._id}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors font-medium disabled:opacity-50"
                          >
                            {eventLoading === event._id ? <Loader2 size={16} className="animate-spin" /> : <X size={16} />}
                            Se désinscrire
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* Available events */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 mb-4">Événements disponibles</h3>
              {portalEvents.filter(e => new Date(e.startDate || e.date) >= new Date()).length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {portalEvents
                    .filter(e => new Date(e.startDate || e.date) >= new Date())
                    .map(event => {
                      const eventDate = new Date(event.startDate || event.date);
                      const regStatus = event.myRegistration?.status ? RSVP_STATUS[event.myRegistration.status] : null;
                      const RegIcon = regStatus?.icon;
                      const isRegistered = event.myRegistration && ['registered', 'confirmed'].includes(event.myRegistration.status);
                      return (
                        <div key={event._id} className="bg-gray-50 rounded-xl p-4 hover:shadow-md transition-shadow">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h4 className="font-semibold text-gray-900">{event.name}</h4>
                              <p className="text-sm text-gray-500 mt-1 line-clamp-2">{event.description}</p>
                            </div>
                            {regStatus && (
                              <span className={`px-2 py-1 rounded-full text-xs font-medium bg-${regStatus.color}-100 text-${regStatus.color}-700 flex items-center gap-1`}>
                                {RegIcon && <RegIcon size={12} />}
                                {regStatus.label}
                              </span>
                            )}
                          </div>
                          <div className="space-y-2 text-sm text-gray-500 mb-4">
                            <div className="flex items-center gap-2">
                              <CalendarDays size={14} className="text-gray-400" />
                              <span>{eventDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock size={14} className="text-gray-400" />
                              <span>{event.startTime} - {event.endTime}</span>
                            </div>
                            {(event.location || event.roomName) && (
                              <div className="flex items-center gap-2">
                                <MapPin size={14} className="text-gray-400" />
                                <span>{event.roomName || event.location}</span>
                              </div>
                            )}
                          </div>
                          {!isRegistered ? (
                            <button
                              onClick={() => handleEventRegister(event)}
                              disabled={eventLoading === event._id}
                              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium disabled:opacity-50"
                            >
                              {eventLoading === event._id ? <Loader2 size={16} className="animate-spin" /> : <UserPlus size={16} />}
                              S'inscrire
                            </button>
                          ) : (
                            <button
                              onClick={() => handleEventUnregister(event)}
                              disabled={eventLoading === event._id}
                              className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors font-medium disabled:opacity-50"
                            >
                              {eventLoading === event._id ? <Loader2 size={16} className="animate-spin" /> : <X size={16} />}
                              Se désinscrire
                            </button>
                          )}
                        </div>
                      );
                    })}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <CalendarDays size={48} className="mx-auto text-gray-300 mb-4" />
                  <p>Aucun événement disponible pour le moment</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Finance Tab */}
        {activeTab === 'finance' && (
          <div className="space-y-6">
            {/* Summary */}
            <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-6 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-amber-100">Situation financière</p>
                  <p className="text-2xl font-bold mt-2">
                    {student.tuitionStatus === 'paid' ? 'Scolarité soldée' :
                     student.tuitionStatus === 'partial' ? 'Paiement partiel' : 'Paiement en retard'}
                  </p>
                </div>
                <span className={`px-4 py-2 rounded-xl text-sm font-bold ${
                  student.tuitionStatus === 'paid' ? 'bg-emerald-500' :
                  student.tuitionStatus === 'partial' ? 'bg-amber-600' : 'bg-red-500'
                }`}>
                  {student.tuitionStatus === 'paid' ? 'Soldé' :
                   student.tuitionStatus === 'partial' ? 'Partiel' : 'En retard'}
                </span>
              </div>
            </div>

            {/* Details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <p className="text-gray-500">Scolarité totale</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{formatCurrency(student.tuitionTotal)}</p>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <p className="text-gray-500">Montant payé</p>
                <p className="text-2xl font-bold text-emerald-600 mt-2">{formatCurrency(student.tuitionPaid)}</p>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <p className="text-gray-500">Reste à payer</p>
                <p className="text-2xl font-bold text-red-600 mt-2">{formatCurrency(student.tuitionTotal - student.tuitionPaid)}</p>
              </div>
            </div>

            {/* Progress */}
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 mb-4">Progression des paiements</h3>
              <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: `${(student.tuitionPaid / student.tuitionTotal) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-sm mt-2">
                <span className="text-gray-500">0 FCFA</span>
                <span className="font-medium text-primary-600">
                  {((student.tuitionPaid / student.tuitionTotal) * 100).toFixed(0)}% payé
                </span>
                <span className="text-gray-500">{formatCurrency(student.tuitionTotal)}</span>
              </div>
            </div>

            {/* Payment history */}
            <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-bold text-gray-900">Historique des paiements</h3>
                <button className="text-sm text-primary-600 font-medium hover:text-primary-700 flex items-center gap-1">
                  <Download size={16} /> Télécharger relevé
                </button>
              </div>
              <div className="divide-y divide-gray-100">
                {studentPayments.length > 0 ? studentPayments.map(payment => (
                  <div key={payment.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                        <DollarSign size={20} className="text-emerald-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{payment.reference}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(payment.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    <p className="font-bold text-emerald-600">{formatCurrency(payment.amount)}</p>
                  </div>
                )) : (
                  <div className="p-8 text-center text-gray-500">
                    Aucun paiement enregistré
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 py-4 mt-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-sm text-gray-500">
          © 2026 Epitech Africa - Campus Abidjan | Portail Étudiant
        </div>
      </footer>
    </div>
  );
}
