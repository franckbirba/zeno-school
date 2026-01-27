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
    emerald: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    violet: 'bg-violet-50 text-violet-700',
    red: 'bg-red-50 text-red-700',
    blue: 'bg-blue-50 text-blue-700',
  };

  return (
    <div className="card-hover p-3">
      <div className="flex items-start justify-between mb-2">
        <div className={`icon-badge icon-badge-md ${colorClasses[color]}`}>
          <Icon size={18} strokeWidth={2} />
        </div>
        {trend && (
          <div className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded-sm text-xs font-medium ${
            trendUp ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
          }`}>
            {trendUp ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            {trend}
          </div>
        )}
      </div>
      <p className="stat-value">{value}</p>
      <p className="stat-label mt-0.5">{label}</p>
      {subValue && <p className="text-xs text-gray-500 mt-0.5">{subValue}</p>}
    </div>
  );
}

function ActivityItem({ icon: Icon, action, detail, time, color }) {
  const iconColors = {
    green: 'bg-emerald-50 text-emerald-700',
    blue: 'bg-blue-50 text-blue-700',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-red-50 text-red-700',
    purple: 'bg-purple-50 text-purple-700',
  };

  return (
    <div className="flex items-center gap-2.5 p-2 hover:bg-gray-50 rounded-md transition-colors">
      <div className={`icon-badge icon-badge-sm ${iconColors[color]}`}>
        <Icon size={15} strokeWidth={2} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900">{action}</p>
        <p className="text-xs text-gray-600 truncate">{detail}</p>
      </div>
      <span className="text-xs text-gray-500 whitespace-nowrap">{time}</span>
    </div>
  );
}

function QuickActionButton({ icon: Icon, label, color, onClick }) {
  const colorClasses = {
    indigo: 'bg-primary-50 text-primary-700 group-hover:bg-primary-600',
    blue: 'bg-blue-50 text-blue-700 group-hover:bg-blue-600',
    emerald: 'bg-emerald-50 text-emerald-700 group-hover:bg-emerald-600',
    purple: 'bg-purple-50 text-purple-700 group-hover:bg-purple-600',
    amber: 'bg-amber-50 text-amber-700 group-hover:bg-amber-600',
    slate: 'bg-gray-50 text-gray-700 group-hover:bg-gray-600',
  };

  return (
    <button
      onClick={onClick}
      className="card-interactive flex flex-col items-center gap-2 p-2.5 group"
    >
      <div className={`icon-badge icon-badge-md transition-all ${colorClasses[color]} group-hover:text-white`}>
        <Icon size={18} strokeWidth={2} />
      </div>
      <span className="text-xs font-medium text-gray-700 text-center leading-tight">{label}</span>
    </button>
  );
}

function PromotionCard({ promo, studentCount }) {
  const statusColors = {
    active: 'badge-success',
    inactive: 'badge-neutral',
  };

  return (
    <div className="card-hover p-3">
      <div className="flex items-center justify-between mb-2">
        <span className={`badge-sm ${statusColors[promo.status || 'active']}`}>
          {promo.status === 'active' || !promo.status ? 'Active' : 'Inactive'}
        </span>
        <span className="text-xs text-gray-600">{studentCount || promo.enrolled || 0} étudiants</span>
      </div>
      <h4 className="font-semibold text-sm text-gray-900">{promo.name}</h4>
      <p className="text-xs text-gray-600 mt-0.5">{promo.program}</p>
      <div className="grid grid-cols-3 gap-1.5 mt-2.5">
        <div className="text-center p-1.5 bg-gray-50 rounded-md">
          <p className="text-base font-semibold text-primary-600">
            {promo.gpaAverage ? promo.gpaAverage.toFixed(2) : '0.00'}
          </p>
          <p className="text-xs text-gray-600">GPA moy.</p>
        </div>
        <div className="text-center p-1.5 bg-gray-50 rounded-md">
          <p className="text-base font-semibold text-emerald-700">{promo.attendanceRate || 0}%</p>
          <p className="text-xs text-gray-600">Présence</p>
        </div>
        <div className="text-center p-1.5 bg-gray-50 rounded-md">
          <p className="text-base font-semibold text-gray-900">{promo.year || new Date().getFullYear()}</p>
          <p className="text-xs text-gray-600">Niveau</p>
        </div>
      </div>
    </div>
  );
}

function EventCard({ event }) {
  const typeColors = {
    jpo: 'bg-purple-50 border-purple-200/50 text-purple-700',
    academic: 'bg-blue-50 border-blue-200/50 text-blue-700',
    event: 'bg-emerald-50 border-emerald-200/50 text-emerald-700',
    deadline: 'bg-red-50 border-red-200/50 text-red-700',
  };

  const typeLabels = {
    jpo: 'JPO',
    academic: 'Pédagogie',
    event: 'Événement',
    deadline: 'Deadline',
  };

  return (
    <div className={`p-2.5 rounded-md border ${typeColors[event.type]}`}>
      <div className="flex items-start justify-between mb-1">
        <h4 className="text-sm font-medium text-gray-900">{event.title}</h4>
        <span className={`badge-sm ${typeColors[event.type]}`}>
          {typeLabels[event.type]}
        </span>
      </div>
      <p className="text-xs text-gray-600">
        {new Date(event.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} • {event.startTime}
      </p>
      {event.attendees && (
        <p className="text-xs text-gray-600 mt-0.5">{event.attendees} participants</p>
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

  // Legacy store for navigation only
  const { setActiveModule } = useAppStore();

  // Load data from API on mount
  useEffect(() => {
    fetchStudents();
    fetchPromotions();
  }, [fetchStudents, fetchPromotions]);

  // No hardcoded activities - will be replaced with real activity log from API later
  const recentActivities = [];

  const quickActions = [
    { label: 'Nouvelle admission', icon: UserPlus, color: 'indigo', onClick: () => setActiveModule('admissions') },
    { label: 'Saisir notes', icon: ClipboardCheck, color: 'blue', onClick: () => setActiveModule('grades') },
    { label: 'Pointer présence', icon: Calendar, color: 'emerald', onClick: () => setActiveModule('attendance') },
    { label: 'Créer événement', icon: Heart, color: 'purple', onClick: () => setActiveModule('events') },
    { label: 'Ajouter paiement', icon: DollarSign, color: 'amber', onClick: () => setActiveModule('finance') },
    { label: 'Générer rapport', icon: FileText, color: 'slate', onClick: () => setActiveModule('reports') },
  ];

  // No hardcoded events - will fetch from API later
  const upcomingEvents = [];

  // Students needing attention (low attendance or GPA) - only from real API data
  const studentsAtRisk = students.filter(s => s.attendanceRate < 80 || s.gpa < 2.5);

  // Calculate real stats from API data
  const totalStudents = students.length;
  const activeStudents = students.filter(s => s.status === 'active').length;
  const avgAttendance = students.length > 0
    ? Math.round(students.reduce((sum, s) => sum + (s.attendanceRate || 0), 0) / students.length)
    : 0;

  return (
    <div className="space-y-3">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-md p-3.5 text-white">
        <h1 className="text-base font-semibold mb-0.5">
          Bonjour, {user?.firstName || 'Utilisateur'}
        </h1>
        <p className="text-sm text-primary-100">
          Voici un aperçu de votre campus aujourd'hui.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          icon={Users}
          label="Étudiants actifs"
          value={activeStudents}
          subValue={`sur ${totalStudents} inscrits`}
          color="indigo"
        />
        <StatCard
          icon={Calendar}
          label="Taux de présence"
          value={`${avgAttendance}%`}
          color="emerald"
        />
        <StatCard
          icon={GraduationCap}
          label="Promotions"
          value={promotions.length}
          subValue="actives"
          color="violet"
        />
        <StatCard
          icon={Briefcase}
          label="Étudiants à risque"
          value={studentsAtRisk.length}
          subValue="nécessitent attention"
          color="red"
        />
      </div>

      {/* Recent Activities & Events - Hidden when no data */}
      {(recentActivities.length > 0 || upcomingEvents.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Recent Activities */}
          {recentActivities.length > 0 && (
            <div className="lg:col-span-2 card overflow-hidden">
              <div className="p-3 border-b border-gray-200 flex items-center justify-between">
                <h3 className="section-header">Activités récentes</h3>
                <button className="text-xs text-primary-600 font-medium hover:text-primary-700 flex items-center gap-1">
                  Voir tout <ArrowRight size={14} />
                </button>
              </div>
              <div className="divide-y divide-gray-100">
                {recentActivities.map((activity, i) => (
                  <ActivityItem key={i} {...activity} />
                ))}
              </div>
            </div>
          )}

          {/* Upcoming Events */}
          {upcomingEvents.length > 0 && (
            <div className="card overflow-hidden">
              <div className="p-3 border-b border-gray-200">
                <h3 className="section-header">Événements à venir</h3>
              </div>
              <div className="p-3 space-y-2">
                {upcomingEvents.map(event => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quick Actions */}
      <div className="card p-3">
        <h3 className="section-header mb-2.5">Actions rapides</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
          {quickActions.map((action, i) => (
            <QuickActionButton key={i} {...action} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Promotions Overview */}
        <div className="card p-3">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="section-header">Promotions actives</h3>
            <button
              onClick={() => setActiveModule('promotions')}
              className="text-xs text-primary-600 font-medium hover:text-primary-700 flex items-center gap-0.5"
            >
              Voir tout <ArrowRight size={13} />
            </button>
          </div>
          <div className="space-y-2.5">
            {promotions.length > 0 ? (
              promotions.map(promo => {
                const studentCount = students.filter(s => s.promotionId === (promo._id || promo.id)).length;
                return (
                  <PromotionCard
                    key={promo._id || promo.id}
                    promo={promo}
                    studentCount={studentCount}
                  />
                );
              })
            ) : (
              <div className="text-center py-8 text-gray-500">
                <GraduationCap className="mx-auto mb-2" size={32} strokeWidth={1.5} />
                <p className="text-sm">Aucune promotion créée</p>
                <button
                  onClick={() => setActiveModule('promotions')}
                  className="btn-primary btn-sm mt-3"
                >
                  Créer une promotion
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Alerts */}
        <div className="space-y-3">
          {/* Students at Risk */}
          {studentsAtRisk.length > 0 && (
            <div className="bg-red-50 rounded-md border border-red-200 p-3">
              <div className="flex items-center gap-2 mb-2.5">
                <div className="icon-badge icon-badge-sm bg-red-100 text-red-700">
                  <AlertTriangle size={15} strokeWidth={2} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-red-900">Alertes étudiants</h3>
                  <p className="text-xs text-red-700">{studentsAtRisk.length} étudiant(s) nécessitent attention</p>
                </div>
              </div>
              <div className="space-y-1.5">
                {studentsAtRisk.slice(0, 3).map(student => (
                  <div key={student._id || student.id} className="flex items-center justify-between p-2 bg-white rounded-md">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-md bg-red-100 flex items-center justify-center text-red-700 text-xs font-semibold">
                        {student.firstName[0]}{student.lastName[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                        <p className="text-xs text-gray-600">{student.promoName}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      {student.attendanceRate < 80 && (
                        <span className="text-xs text-red-700 font-medium">{student.attendanceRate}% présence</span>
                      )}
                      {student.gpa < 2.5 && (
                        <span className="text-xs text-red-700 font-medium block">GPA: {student.gpa}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* These alerts will be implemented when payment and candidate APIs are ready */}
        </div>
      </div>
    </div>
  );
}
