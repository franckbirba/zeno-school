import React, { useEffect } from 'react';
import {
  Users, GraduationCap, Calendar, TrendingUp,
  ArrowRight, AlertCircle, ChevronRight
} from 'lucide-react';
import { useApiStore } from '../store/apiStore';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { StatCard, StatsGrid, PageHeader, SectionHeader } from '../components/ui';

function QuickAction({ icon: Icon, label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 py-3 border-b border-gray-100 hover:bg-gray-50/50 transition-colors group w-full"
    >
      <Icon size={14} strokeWidth={1.5} className="text-primary-500" />
      <span className="text-sm text-gray-700">{label}</span>
      <ChevronRight size={14} strokeWidth={1.5} className="text-gray-300 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
    </button>
  );
}

function PromotionRow({ promo, studentCount, onClick }) {
  const attendanceRate = promo.attendanceRate || 0;
  return (
    <div
      onClick={onClick}
      className="flex items-center justify-between py-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50/50 transition-colors"
    >
      <div className="flex items-center gap-3">
        <GraduationCap size={14} strokeWidth={1.5} className="text-primary-500" />
        <div>
          <p className="text-sm font-medium text-gray-900">{promo.name}</p>
          <p className="text-xs text-gray-400">{promo.program}</p>
        </div>
      </div>
      <div className="flex items-center gap-6 text-xs">
        <div className="text-right">
          <p className="font-medium text-gray-900">{studentCount}</p>
          <p className="text-gray-400">etudiants</p>
        </div>
        <div className="text-right w-16">
          <p className="font-medium text-gray-900">{attendanceRate}%</p>
          <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1">
            <div
              className="bg-primary-500 h-1.5 rounded-full"
              style={{ width: `${attendanceRate}%` }}
            />
          </div>
        </div>
        <ChevronRight size={14} strokeWidth={1.5} className="text-gray-300" />
      </div>
    </div>
  );
}

function AlertItem({ student }) {
  const issues = [];
  if (student.attendanceRate < 80) issues.push(`${student.attendanceRate}% presence`);
  if (student.gpa < 2.5) issues.push(`GPA ${student.gpa}`);

  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-100">
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-600">
          {student.firstName[0]}{student.lastName[0]}
        </div>
        <div>
          <p className="text-sm font-medium text-gray-900">{student.firstName} {student.lastName}</p>
          <p className="text-xs text-gray-400">{student.promoName}</p>
        </div>
      </div>
      <p className="text-xs text-red-500">{issues.join(' / ')}</p>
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
    { label: 'Pointer la presence', icon: Calendar, onClick: () => setActiveModule('attendance') },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <PageHeader
        title={`Bonjour, ${user?.firstName || 'Utilisateur'}`}
        subtitle="Voici l'etat de votre campus aujourd'hui"
        className="pt-2"
      />

      {/* Metrics */}
      <StatsGrid columns={4} className="py-4 border-b border-gray-100">
        <StatCard
          icon={Users}
          label="Etudiants actifs"
          value={activeStudents}
          subValue={`sur ${totalStudents} inscrits`}
          color="blue"
        />
        <StatCard
          icon={TrendingUp}
          label="Taux de presence"
          value={`${avgAttendance}%`}
          trend={avgAttendance >= 85 ? '+2%' : '-3%'}
          color={avgAttendance >= 85 ? 'green' : 'red'}
        />
        <StatCard
          icon={GraduationCap}
          label="Promotions"
          value={promotions.length}
          subValue="actives"
          color="purple"
        />
        <StatCard
          icon={AlertCircle}
          label="A surveiller"
          value={studentsAtRisk.length}
          subValue="etudiants"
          color="red"
        />
      </StatsGrid>

      <div className="grid grid-cols-3 gap-8">
        {/* Left column - Promotions */}
        <div className="col-span-2 space-y-8">
          {/* Promotions */}
          <section>
            <SectionHeader
              title="Promotions"
              actions={
                <button
                  onClick={() => setActiveModule('promotions')}
                  className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
                >
                  Tout voir <ArrowRight size={14} strokeWidth={1.5} />
                </button>
              }
              className="mb-4"
            />

            <div>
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
                <div className="py-12 text-center border border-gray-100 rounded-lg">
                  <GraduationCap size={14} strokeWidth={1.5} className="mx-auto text-gray-300 mb-3" />
                  <p className="text-sm text-gray-500 mb-4">Aucune promotion</p>
                  <button
                    onClick={() => setActiveModule('promotions')}
                    className="text-sm text-primary-600 hover:text-primary-700"
                  >
                    Creer une promotion
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Alerts */}
          {studentsAtRisk.length > 0 && (
            <section>
              <SectionHeader
                title="Etudiants a surveiller"
                subtitle={`${studentsAtRisk.length} etudiants`}
                className="mb-4"
              />

              <div className="border border-gray-100 rounded-lg p-4">
                <div>
                  {studentsAtRisk.slice(0, 4).map(student => (
                    <AlertItem key={student._id || student.id} student={student} />
                  ))}
                </div>
                {studentsAtRisk.length > 4 && (
                  <button
                    onClick={() => setActiveModule('students')}
                    className="text-sm text-primary-600 hover:text-primary-700 mt-4"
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
          <SectionHeader title="Actions rapides" className="mb-4" />
          <div>
            {quickActions.map((action, i) => (
              <QuickAction key={i} {...action} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
