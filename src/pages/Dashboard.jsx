import React, { useEffect } from 'react';
import {
  Users, GraduationCap, Calendar, TrendingUp,
  TrendingDown, ArrowRight, AlertCircle, ChevronRight
} from 'lucide-react';
import { useApiStore } from '../store/apiStore';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';

function MetricCard({ label, value, subtext, trend, trendUp }) {
  return (
    <div className="p-6">
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <div className="flex items-baseline gap-3">
        <p className="stat-value">{value}</p>
        {trend && (
          <span className={`flex items-center gap-1 text-sm font-medium ${
            trendUp ? 'text-emerald-600' : 'text-red-500'
          }`}>
            {trendUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            {trend}
          </span>
        )}
      </div>
      {subtext && <p className="text-sm text-gray-400 mt-1">{subtext}</p>}
    </div>
  );
}

function QuickAction({ icon: Icon, label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 p-4 rounded-xl hover:bg-gray-50 transition-colors group"
    >
      <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center group-hover:bg-primary-500 transition-colors">
        <Icon size={20} className="text-primary-500 group-hover:text-white" />
      </div>
      <span className="text-sm font-medium text-gray-900">{label}</span>
      <ChevronRight size={16} className="text-gray-300 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
    </button>
  );
}

function PromotionRow({ promo, studentCount, onClick }) {
  return (
    <div
      onClick={onClick}
      className="flex items-center justify-between py-4 cursor-pointer hover:bg-gray-50 -mx-4 px-4 rounded-xl transition-colors"
    >
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center">
          <GraduationCap size={20} className="text-primary-500" />
        </div>
        <div>
          <p className="font-medium text-gray-900">{promo.name}</p>
          <p className="text-sm text-gray-500">{promo.program}</p>
        </div>
      </div>
      <div className="flex items-center gap-8 text-sm">
        <div className="text-right">
          <p className="font-medium text-gray-900">{studentCount}</p>
          <p className="text-gray-400">étudiants</p>
        </div>
        <div className="text-right">
          <p className="font-medium text-gray-900">{promo.attendanceRate || 0}%</p>
          <p className="text-gray-400">présence</p>
        </div>
        <ChevronRight size={18} className="text-gray-300" />
      </div>
    </div>
  );
}

function AlertItem({ student }) {
  const issues = [];
  if (student.attendanceRate < 80) issues.push(`${student.attendanceRate}% présence`);
  if (student.gpa < 2.5) issues.push(`GPA ${student.gpa}`);

  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center text-sm font-medium text-gray-700">
          {student.firstName[0]}{student.lastName[0]}
        </div>
        <div>
          <p className="font-medium text-gray-900">{student.firstName} {student.lastName}</p>
          <p className="text-sm text-gray-400">{student.promoName}</p>
        </div>
      </div>
      <p className="text-sm text-red-500">{issues.join(' · ')}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuthStore();
  const { students, promotions, fetchStudents, fetchPromotions } = useApiStore();
  const { setActiveModule } = useAppStore();

  useEffect(() => {
    fetchStudents();
    fetchPromotions();
  }, [fetchStudents, fetchPromotions]);

  // Computed stats
  const totalStudents = students.length;
  const activeStudents = students.filter(s => s.status === 'active').length;
  const avgAttendance = students.length > 0
    ? Math.round(students.reduce((sum, s) => sum + (s.attendanceRate || 0), 0) / students.length)
    : 0;
  const studentsAtRisk = students.filter(s => s.attendanceRate < 80 || s.gpa < 2.5);

  const quickActions = [
    { label: 'Nouvelle admission', icon: Users, onClick: () => setActiveModule('admissions') },
    { label: 'Saisir les notes', icon: GraduationCap, onClick: () => setActiveModule('grades') },
    { label: 'Pointer la présence', icon: Calendar, onClick: () => setActiveModule('attendance') },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="pt-2">
        <h1 className="heading-1">
          Bonjour, {user?.firstName || 'Utilisateur'}
        </h1>
        <p className="text-gray-500 mt-1">
          Voici l'état de votre campus aujourd'hui
        </p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-4 divide-x divide-gray-100 bg-gray-50 rounded-2xl overflow-hidden">
        <MetricCard
          label="Étudiants actifs"
          value={activeStudents}
          subtext={`sur ${totalStudents} inscrits`}
        />
        <MetricCard
          label="Taux de présence"
          value={`${avgAttendance}%`}
          trend={avgAttendance >= 85 ? '+2%' : '-3%'}
          trendUp={avgAttendance >= 85}
        />
        <MetricCard
          label="Promotions"
          value={promotions.length}
          subtext="actives"
        />
        <MetricCard
          label="À surveiller"
          value={studentsAtRisk.length}
          subtext="étudiants"
        />
      </div>

      <div className="grid grid-cols-3 gap-8">
        {/* Left column - Promotions */}
        <div className="col-span-2 space-y-8">
          {/* Promotions */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="heading-3">Promotions</h2>
              <button
                onClick={() => setActiveModule('promotions')}
                className="text-sm text-primary-500 font-medium hover:underline flex items-center gap-1"
              >
                Tout voir <ArrowRight size={14} />
              </button>
            </div>

            <div className="divide-y divide-gray-100">
              {promotions.length > 0 ? (
                promotions.slice(0, 4).map(promo => {
                  const studentCount = students.filter(s => s.promotionId === (promo._id || promo.id)).length;
                  return (
                    <PromotionRow
                      key={promo._id || promo.id}
                      promo={promo}
                      studentCount={studentCount}
                      onClick={() => setActiveModule('promotions')}
                    />
                  );
                })
              ) : (
                <div className="py-12 text-center">
                  <GraduationCap size={40} className="mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500 mb-4">Aucune promotion</p>
                  <button
                    onClick={() => setActiveModule('promotions')}
                    className="btn-primary btn-sm"
                  >
                    Créer une promotion
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Alerts */}
          {studentsAtRisk.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle size={18} className="text-red-500" />
                <h2 className="heading-3">Étudiants à surveiller</h2>
                <span className="text-sm text-gray-400">({studentsAtRisk.length})</span>
              </div>

              <div className="bg-red-50 rounded-2xl p-5">
                <div className="divide-y divide-red-100">
                  {studentsAtRisk.slice(0, 4).map(student => (
                    <AlertItem key={student._id || student.id} student={student} />
                  ))}
                </div>
                {studentsAtRisk.length > 4 && (
                  <button
                    onClick={() => setActiveModule('students')}
                    className="text-sm text-red-500 font-medium mt-4 hover:underline"
                  >
                    Voir les {studentsAtRisk.length - 4} autres
                  </button>
                )}
              </div>
            </section>
          )}
        </div>

        {/* Right column - Quick Actions */}
        <div>
          <h2 className="heading-3 mb-4">Actions rapides</h2>
          <div className="space-y-1">
            {quickActions.map((action, i) => (
              <QuickAction key={i} {...action} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
