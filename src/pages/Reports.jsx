import React, { useState, useEffect } from 'react';
import { useApiStore } from '../store/apiStore';
import {
  BarChart3,
  PieChart,
  TrendingUp,
  Download,
  Calendar,
  Users,
  GraduationCap,
  CreditCard,
  CheckCircle,
  Clock,
  AlertTriangle,
  FileText,
  Filter,
  ChevronDown,
  Printer
} from 'lucide-react';
import {
  exportStudentsToExcel,
  exportPaymentsToExcel,
  exportGradesToExcel,
  generateAttendanceReport
} from '../utils/exportUtils';
import { StatCard, StatsGrid, PageHeader, FilterBar, FilterSelect, EmptyState } from '../components/ui';

function ProgressBar({ label, value, max, color }) {
  const percent = Math.round((value / max) * 100);
  const colorClasses = {
    blue: 'bg-primary-500',
    green: 'bg-emerald-500',
    purple: 'bg-violet-500',
    orange: 'bg-amber-500',
    red: 'bg-red-500',
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-gray-500">{label}</span>
        <span className="font-medium text-gray-700">{percent}%</span>
      </div>
      <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full ${colorClasses[color]} rounded-full transition-all`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function BarChartSimple({ data, height = 200 }) {
  const maxValue = Math.max(...data.map(d => d.value));

  return (
    <div className="flex items-end justify-between gap-2" style={{ height }}>
      {data.map((item, index) => (
        <div key={index} className="flex-1 flex flex-col items-center gap-1.5">
          <div
            className={`w-2/3 ${item.color} rounded transition-all hover:opacity-80`}
            style={{ height: `${(item.value / maxValue) * 100}%`, minHeight: 2 }}
          />
          <span className="text-xs text-gray-400">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

function PieChartSimple({ data, size = 160 }) {
  let cumulativePercent = 0;

  const getCoordinatesForPercent = (percent) => {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  };

  return (
    <div className="flex items-center gap-6">
      <svg viewBox="-1 -1 2 2" width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {data.map((slice, index) => {
          const [startX, startY] = getCoordinatesForPercent(cumulativePercent);
          cumulativePercent += slice.percent / 100;
          const [endX, endY] = getCoordinatesForPercent(cumulativePercent);
          const largeArcFlag = slice.percent > 50 ? 1 : 0;
          const pathData = [
            `M ${startX} ${startY}`,
            `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`,
            `L 0 0`,
          ].join(' ');

          return <path key={index} d={pathData} fill={slice.color} />;
        })}
      </svg>
      <div className="space-y-2">
        {data.map((slice, index) => (
          <div key={index} className="flex items-center gap-2 text-sm">
            <div className="w-3 h-3 rounded" style={{ backgroundColor: slice.color }} />
            <span className="text-gray-600">{slice.label}</span>
            <span className="font-medium text-gray-900">{slice.percent}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReportCard({ title, description, icon: Icon, onGenerate }) {
  return (
    <div className="py-4 border-b border-gray-100 last:border-b-0">
      <div className="flex items-start gap-3">
        <Icon className="text-gray-400 mt-0.5" size={14} strokeWidth={1.5} />
        <div className="flex-1">
          <h4 className="text-sm font-medium text-gray-900 mb-0.5">{title}</h4>
          <p className="text-xs text-gray-500 mb-2">{description}</p>
          <button
            onClick={onGenerate}
            className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 transition-colors"
          >
            <Download size={14} strokeWidth={1.5} />
            Generer
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Reports() {
  const {
    students,
    promotions,
    payments,
    attendance,
    candidates,
    grades,
    modules,
    fetchStudents,
    fetchPromotions,
    fetchPayments,
    fetchAttendance,
    fetchCandidates,
    fetchGrades,
    fetchModules,
    loading
  } = useApiStore();
  const [period, setPeriod] = useState('month');
  const [reportType, setReportType] = useState('overview');

  // Load data from API on component mount
  useEffect(() => {
    fetchStudents();
    fetchPromotions();
    fetchPayments();
    fetchAttendance();
    fetchCandidates();
    fetchGrades();
    fetchModules();
  }, [fetchStudents, fetchPromotions, fetchPayments, fetchAttendance, fetchCandidates, fetchGrades, fetchModules]);

  // Report generation handlers
  const handleGenerateAttendanceReport = () => {
    generateAttendanceReport(students, attendance);
  };

  const handleGenerateFinancialReport = () => {
    exportPaymentsToExcel(payments, students);
  };

  const handleGeneratePedagogicalReport = () => {
    exportGradesToExcel(grades, students, modules);
  };

  const handleGenerateAdmissionsReport = () => {
    // Create a simple Excel export of candidates
    const data = candidates.map(c => ({
      'Nom': `${c.firstName} ${c.lastName}`,
      'Email': c.email,
      'Telephone': c.phone,
      'Programme': c.program,
      'Statut': c.status,
      'Etape': c.stage,
      'Date': c.applicationDate,
    }));

    const XLSX = require('xlsx');
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Admissions');
    XLSX.writeFile(wb, `admissions_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleGenerateActivityReport = () => {
    exportStudentsToExcel(students);
  };

  // Calculate statistics
  const totalStudents = students.length;
  const activeStudents = students.filter(s => s.status === 'active').length;
  const warningStudents = students.filter(s => s.status === 'warning').length;

  const totalExpected = payments.reduce((sum, p) => sum + p.expected, 0);
  const totalCollected = payments.reduce((sum, p) => sum + p.collected, 0);
  const collectionRate = totalExpected > 0 ? Math.round((totalCollected / totalExpected) * 100) : 0;

  const totalAttendance = attendance.length;
  const presentCount = attendance.filter(a => a.status === 'present').length;
  const attendanceRate = totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0;

  const acceptedCandidates = candidates.filter(c => c.status === 'accepted').length;
  const conversionRate = candidates.length > 0 ? Math.round((acceptedCandidates / candidates.length) * 100) : 0;

  // Chart data
  const promotionData = promotions.map((p, i) => {
    const promoStudents = students.filter(s => s.promotionId === p.id);
    return {
      label: p.name,
      value: promoStudents.length,
      color: ['bg-primary-500', 'bg-violet-500', 'bg-amber-500'][i % 3]
    };
  });

  const statusData = [
    { label: 'Actifs', percent: Math.round((activeStudents / totalStudents) * 100) || 0, color: '#10b981' },
    { label: 'En alerte', percent: Math.round((warningStudents / totalStudents) * 100) || 0, color: '#f59e0b' },
    { label: 'Suspendus', percent: Math.round(((totalStudents - activeStudents - warningStudents) / totalStudents) * 100) || 0, color: '#ef4444' },
  ].filter(d => d.percent > 0);

  const financeData = [
    { label: 'Collecte', percent: collectionRate, color: '#10b981' },
    { label: 'En attente', percent: 100 - collectionRate, color: '#f59e0b' },
  ];

  const monthlyData = [
    { label: 'Jan', value: 85, color: 'bg-primary-500' },
    { label: 'Fev', value: 92, color: 'bg-primary-500' },
    { label: 'Mar', value: 78, color: 'bg-primary-500' },
    { label: 'Avr', value: 95, color: 'bg-primary-500' },
    { label: 'Mai', value: 88, color: 'bg-primary-500' },
    { label: 'Juin', value: 90, color: 'bg-primary-500' },
  ];

  const periodOptions = [
    { value: 'week', label: 'Cette semaine' },
    { value: 'month', label: 'Ce mois' },
    { value: 'quarter', label: 'Ce trimestre' },
    { value: 'year', label: 'Cette annee' }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <PageHeader
        title="Rapports et Analyses"
        subtitle="Vue d'ensemble des performances de l'etablissement"
        actions={
          <button className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 transition-colors">
            <Download size={14} strokeWidth={1.5} />
            Exporter
          </button>
        }
      />

      {/* Filter Bar */}
      <FilterBar
        actions={
          <FilterSelect
            value={period}
            onChange={setPeriod}
            options={periodOptions}
          />
        }
      />

      {/* KPI Cards */}
      <StatsGrid columns={4}>
        <StatCard
          icon={Users}
          label="Etudiants actifs"
          value={activeStudents}
          trend="+5%"
          color="blue"
        />
        <StatCard
          icon={CheckCircle}
          label="Taux d'assiduite"
          value={`${attendanceRate}%`}
          trend="+2%"
          color="green"
        />
        <StatCard
          icon={CreditCard}
          label="Taux de recouvrement"
          value={`${collectionRate}%`}
          trend="-3%"
          color="purple"
        />
        <StatCard
          icon={TrendingUp}
          label="Taux de conversion"
          value={`${conversionRate}%`}
          trend="+8%"
          color="orange"
        />
      </StatsGrid>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Evolution */}
        <div className="border border-gray-100 rounded-lg p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-medium text-gray-900">Evolution de l'assiduite</h3>
            <span className="text-xs text-gray-400">6 derniers mois</span>
          </div>
          <BarChartSimple data={monthlyData} />
        </div>

        {/* Student Status Distribution */}
        <div className="border border-gray-100 rounded-lg p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-medium text-gray-900">Repartition des statuts</h3>
          </div>
          {statusData.length > 0 ? (
            <PieChartSimple data={statusData} />
          ) : (
            <EmptyState
              icon={PieChart}
              title="Aucune donnee disponible"
              description="Les donnees de statut des etudiants apparaitront ici."
            />
          )}
        </div>

        {/* Students by Promotion */}
        <div className="border border-gray-100 rounded-lg p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-medium text-gray-900">Etudiants par promotion</h3>
          </div>
          <BarChartSimple data={promotionData} height={180} />
        </div>

        {/* Finance Overview */}
        <div className="border border-gray-100 rounded-lg p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-medium text-gray-900">Recouvrement financier</h3>
          </div>
          <PieChartSimple data={financeData} />
          <div className="mt-5 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">Montant attendu</span>
              <span className="font-medium text-gray-700">
                {totalExpected.toLocaleString()} FCFA
              </span>
            </div>
            <div className="flex items-center justify-between text-xs mt-2">
              <span className="text-gray-400">Montant collecte</span>
              <span className="font-medium text-emerald-600">
                {totalCollected.toLocaleString()} FCFA
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Metrics */}
      <div className="border border-gray-100 rounded-lg p-5">
        <h3 className="text-sm font-medium text-gray-900 mb-5">Indicateurs de performance</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <ProgressBar label="Objectif d'inscription" value={totalStudents} max={100} color="blue" />
          <ProgressBar label="Taux de retention" value={activeStudents} max={totalStudents || 1} color="green" />
          <ProgressBar label="Recouvrement financier" value={totalCollected} max={totalExpected || 1} color="purple" />
          <ProgressBar label="Conversion admissions" value={acceptedCandidates} max={candidates.length || 1} color="orange" />
        </div>
      </div>

      {/* Report Templates */}
      <div>
        <h3 className="text-sm font-medium text-gray-900 mb-3">Rapports disponibles</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6">
          <ReportCard
            title="Rapport d'assiduite"
            description="Statistiques detaillees sur la presence des etudiants par promotion et par periode."
            icon={CheckCircle}
            onGenerate={handleGenerateAttendanceReport}
          />
          <ReportCard
            title="Rapport financier"
            description="Etat des paiements, recouvrements et previsions budgetaires."
            icon={CreditCard}
            onGenerate={handleGenerateFinancialReport}
          />
          <ReportCard
            title="Rapport pedagogique"
            description="Analyse des resultats academiques et progression des etudiants."
            icon={GraduationCap}
            onGenerate={handleGeneratePedagogicalReport}
          />
          <ReportCard
            title="Rapport des admissions"
            description="Analyse du pipeline de candidatures et taux de conversion."
            icon={Users}
            onGenerate={handleGenerateAdmissionsReport}
          />
          <ReportCard
            title="Rapport d'activite"
            description="Vue d'ensemble mensuelle de toutes les activites du campus."
            icon={BarChart3}
            onGenerate={handleGenerateActivityReport}
          />
          <ReportCard
            title="Rapport personnalise"
            description="Creez un rapport sur mesure avec les metriques de votre choix."
            icon={FileText}
            onGenerate={() => exportStudentsToExcel(students)}
          />
        </div>
      </div>

      {/* Alert Summary */}
      <div className="border border-gray-100 rounded-lg p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="text-amber-500 mt-0.5" size={14} strokeWidth={1.5} />
          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-2">Points d'attention</h4>
            <ul className="space-y-1.5 text-xs text-gray-600">
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 bg-amber-400 rounded-full"></span>
                {warningStudents} etudiant(s) en situation d'alerte academique
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 bg-amber-400 rounded-full"></span>
                {Math.round(totalExpected - totalCollected).toLocaleString()} FCFA de paiements en attente
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 bg-amber-400 rounded-full"></span>
                {candidates.filter(c => c.status === 'lead').length} candidat(s) a contacter
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
