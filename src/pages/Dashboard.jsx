import React, { useEffect } from 'react';
import {
  Users, GraduationCap, Calendar, DollarSign, TrendingUp,
  TrendingDown, UserPlus, ClipboardCheck, Heart, FileText,
  AlertTriangle, CheckCircle, Clock, Briefcase, ArrowRight
} from 'lucide-react';
import { useApiStore } from '../store/apiStore';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';

function StatCard({ icon: Icon, label, value, subValue, trend, trendUp, color }) {
  const colorClasses = {
    indigo: 'bg-primary-50 text-primary-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    violet: 'bg-violet-50 text-violet-600',
    red: 'bg-red-50 text-red-600',
    blue: 'bg-blue-50 text-blue-600',
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg hover:shadow-gray-100/50 transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClasses[color]}`}>
          <Icon size={24} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
            trendUp ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'
          }`}>
            {trendUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {trend}
          </div>
        )}
      </div>
      <p className="text-3xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500 mt-1">{label}</p>
      {subValue && <p className="text-xs text-gray-400 mt-1">{subValue}</p>}
    </div>
  );
}

function ActivityItem({ icon: Icon, action, detail, time, color }) {
  const iconColors = {
    green: 'bg-emerald-100 text-emerald-600',
    blue: 'bg-blue-100 text-blue-600',
    amber: 'bg-amber-100 text-amber-600',
    red: 'bg-red-100 text-red-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  return (
    <div className="flex items-center gap-4 p-4 hover:bg-gray-50 rounded-xl transition-colors">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconColors[color]}`}>
        <Icon size={18} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-gray-900">{action}</p>
        <p className="text-sm text-gray-500 truncate">{detail}</p>
      </div>
      <span className="text-sm text-gray-400 whitespace-nowrap">{time}</span>
    </div>
  );
}

function QuickActionButton({ icon: Icon, label, color, onClick }) {
  const colorClasses = {
    indigo: 'bg-primary-100 text-primary-600 group-hover:bg-primary-600',
    blue: 'bg-blue-100 text-blue-600 group-hover:bg-blue-600',
    emerald: 'bg-emerald-100 text-emerald-600 group-hover:bg-emerald-600',
    purple: 'bg-purple-100 text-purple-600 group-hover:bg-purple-600',
    amber: 'bg-amber-100 text-amber-600 group-hover:bg-amber-600',
    slate: 'bg-slate-100 text-slate-600 group-hover:bg-slate-600',
  };

  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-gray-100 hover:border-primary-200 hover:shadow-lg hover:shadow-primary-100/50 transition-all group"
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors group-hover:text-white ${colorClasses[color]}`}>
        <Icon size={24} />
      </div>
      <span className="text-sm font-medium text-gray-700 text-center">{label}</span>
    </button>
  );
}

function PromotionCard({ promo, studentCount }) {
  const statusColors = {
    active: 'bg-emerald-100 text-emerald-700',
    inactive: 'bg-gray-100 text-gray-700',
  };

  return (
    <div className="p-4 rounded-2xl border border-gray-100 hover:shadow-md transition-all">
      <div className="flex items-center justify-between mb-3">
        <div className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[promo.status || 'active']}`}>
          {promo.status === 'active' || !promo.status ? 'Active' : 'Inactive'}
        </div>
        <span className="text-sm text-gray-500">{studentCount || promo.enrolled || 0} étudiants</span>
      </div>
      <h4 className="font-semibold text-gray-900">{promo.name}</h4>
      <p className="text-sm text-gray-500">{promo.program}</p>
      <div className="grid grid-cols-3 gap-2 mt-4">
        <div className="text-center p-2 bg-gray-50 rounded-xl">
          <p className="text-lg font-bold text-primary-600">
            {promo.gpaAverage ? promo.gpaAverage.toFixed(2) : '0.00'}
          </p>
          <p className="text-xs text-gray-500">GPA moy.</p>
        </div>
        <div className="text-center p-2 bg-gray-50 rounded-xl">
          <p className="text-lg font-bold text-emerald-600">{promo.attendanceRate || 0}%</p>
          <p className="text-xs text-gray-500">Présence</p>
        </div>
        <div className="text-center p-2 bg-gray-50 rounded-xl">
          <p className="text-lg font-bold text-amber-600">Année {promo.year || new Date().getFullYear()}</p>
          <p className="text-xs text-gray-500">Niveau</p>
        </div>
      </div>
    </div>
  );
}

function EventCard({ event }) {
  const typeColors = {
    jpo: 'bg-purple-50 border-purple-200 text-purple-700',
    academic: 'bg-blue-50 border-blue-200 text-blue-700',
    event: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    deadline: 'bg-red-50 border-red-200 text-red-700',
  };

  const typeLabels = {
    jpo: 'JPO',
    academic: 'Pédagogie',
    event: 'Événement',
    deadline: 'Deadline',
  };

  return (
    <div className={`p-4 rounded-xl border ${typeColors[event.type]}`}>
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-medium text-gray-900">{event.title}</h4>
        <span className={`px-2 py-0.5 rounded text-xs font-medium ${typeColors[event.type]}`}>
          {typeLabels[event.type]}
        </span>
      </div>
      <p className="text-sm text-gray-600">
        {new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} • {event.startTime}
      </p>
      {event.attendees && (
        <p className="text-xs text-gray-500 mt-1">{event.attendees} participants</p>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuthStore();

  // API Store for data
  const {
    students,
    promotions,
    fetchStudents,
    fetchPromotions,
    loading
  } = useApiStore();

  // Legacy store for other data
  const { dashboardStats, events, setActiveModule } = useAppStore();

  // Load data from API on mount
  useEffect(() => {
    fetchStudents();
    fetchPromotions();
  }, []);

  const recentActivities = [
    { icon: UserPlus, action: 'Nouvelle inscription', detail: 'Kofi Mensah - Tek1', time: '10:32', color: 'green' },
    { icon: ClipboardCheck, action: 'Note publiée', detail: 'Piscine C++ - 23 étudiants', time: '09:45', color: 'blue' },
    { icon: DollarSign, action: 'Paiement reçu', detail: 'Fatou Diallo - 850 000 FCFA', time: '09:12', color: 'amber' },
    { icon: AlertTriangle, action: 'Absence signalée', detail: 'Ibrahim Sanogo - Non justifiée', time: '08:30', color: 'red' },
    { icon: Calendar, action: 'Événement créé', detail: 'Meetup Tech - 25/02', time: 'Hier', color: 'purple' },
  ];

  const quickActions = [
    { label: 'Nouvelle admission', icon: UserPlus, color: 'indigo', onClick: () => setActiveModule('admissions') },
    { label: 'Saisir notes', icon: ClipboardCheck, color: 'blue', onClick: () => setActiveModule('grades') },
    { label: 'Pointer présence', icon: Calendar, color: 'emerald', onClick: () => setActiveModule('attendance') },
    { label: 'Créer événement', icon: Heart, color: 'purple', onClick: () => setActiveModule('events') },
    { label: 'Ajouter paiement', icon: DollarSign, color: 'amber', onClick: () => setActiveModule('finance') },
    { label: 'Générer rapport', icon: FileText, color: 'slate', onClick: () => setActiveModule('reports') },
  ];

  const upcomingEvents = events.filter(e => e.status === 'upcoming').slice(0, 4);

  // Students needing attention (low attendance or GPA)
  const studentsAtRisk = students.filter(s => s.attendanceRate < 80 || s.gpa < 2.5);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary-600 via-primary-500 to-violet-600 rounded-3xl p-6 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yIDItNCAyLTRzMiAyIDIgNC0yIDQtMiA0LTItMi0yLTR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
        <div className="relative">
          <h1 className="text-2xl font-bold mb-2">
            Bonjour, {user?.firstName}
          </h1>
          <p className="text-primary-100">
            Voici un aperçu de votre campus aujourd'hui. Vous avez {dashboardStats.upcomingEvents} événements à venir cette semaine.
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="Étudiants actifs"
          value={dashboardStats.activeStudents}
          subValue={`sur ${dashboardStats.totalStudents} inscrits`}
          trend="+12"
          trendUp={true}
          color="indigo"
        />
        <StatCard
          icon={Calendar}
          label="Taux de présence"
          value={`${dashboardStats.attendanceRate}%`}
          trend="+2%"
          trendUp={true}
          color="emerald"
        />
        <StatCard
          icon={DollarSign}
          label="Taux de recouvrement"
          value={`${dashboardStats.collectionRate}%`}
          trend="-3%"
          trendUp={false}
          color="amber"
        />
        <StatCard
          icon={Briefcase}
          label="Stages signés"
          value={`${dashboardStats.placementRate}%`}
          trend="+8%"
          trendUp={true}
          color="violet"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activities */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <h3 className="font-bold text-gray-900">Activités récentes</h3>
            <button className="text-sm text-primary-600 font-medium hover:text-primary-700 flex items-center gap-1">
              Voir tout <ArrowRight size={16} />
            </button>
          </div>
          <div className="divide-y divide-gray-50">
            {recentActivities.map((activity, i) => (
              <ActivityItem key={i} {...activity} />
            ))}
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h3 className="font-bold text-gray-900">Événements à venir</h3>
          </div>
          <div className="p-4 space-y-3">
            {upcomingEvents.map(event => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="font-bold text-gray-900 mb-4">Actions rapides</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {quickActions.map((action, i) => (
            <QuickActionButton key={i} {...action} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Promotions Overview */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Promotions actives</h3>
            <button className="text-sm text-primary-600 font-medium hover:text-primary-700 flex items-center gap-1">
              Voir tout <ArrowRight size={16} />
            </button>
          </div>
          <div className="space-y-4">
            {promotions.map(promo => {
              const studentCount = students.filter(s => s.promotionId === (promo._id || promo.id)).length;
              return (
                <PromotionCard
                  key={promo._id || promo.id}
                  promo={promo}
                  studentCount={studentCount}
                />
              );
            })}
          </div>
        </div>

        {/* Alerts */}
        <div className="space-y-6">
          {/* Students at Risk */}
          {studentsAtRisk.length > 0 && (
            <div className="bg-red-50 rounded-2xl border border-red-100 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                  <AlertTriangle size={20} className="text-red-600" />
                </div>
                <div>
                  <h3 className="font-bold text-red-900">Alertes étudiants</h3>
                  <p className="text-sm text-red-700">{studentsAtRisk.length} étudiant(s) nécessitent attention</p>
                </div>
              </div>
              <div className="space-y-2">
                {studentsAtRisk.slice(0, 3).map(student => (
                  <div key={student._id || student.id} className="flex items-center justify-between p-3 bg-white rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center text-red-600 text-sm font-medium">
                        {student.firstName[0]}{student.lastName[0]}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                        <p className="text-xs text-gray-500">{student.promoName}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      {student.attendanceRate < 80 && (
                        <span className="text-xs text-red-600 font-medium">{student.attendanceRate}% présence</span>
                      )}
                      {student.gpa < 2.5 && (
                        <span className="text-xs text-red-600 font-medium block">GPA: {student.gpa}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pending Payments Alert */}
          {dashboardStats.pendingPayments > 0 && (
            <div className="bg-amber-50 rounded-2xl border border-amber-100 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                  <DollarSign size={20} className="text-amber-600" />
                </div>
                <div>
                  <h3 className="font-bold text-amber-900">Paiements en attente</h3>
                  <p className="text-sm text-amber-700">{dashboardStats.pendingPayments} paiement(s) à relancer</p>
                </div>
              </div>
              <button className="w-full py-2 bg-amber-600 text-white rounded-xl font-medium hover:bg-amber-700 transition-colors">
                Voir les détails
              </button>
            </div>
          )}

          {/* New Candidates */}
          {dashboardStats.newCandidates > 0 && (
            <div className="bg-emerald-50 rounded-2xl border border-emerald-100 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <UserPlus size={20} className="text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-bold text-emerald-900">Nouvelles candidatures</h3>
                  <p className="text-sm text-emerald-700">{dashboardStats.newCandidates} candidat(s) à traiter</p>
                </div>
              </div>
              <button className="w-full py-2 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-colors">
                Voir les candidatures
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
