import React, { useState, useEffect } from 'react';
import { useApiStore } from '../store/apiStore';
import {
  BarChart3,
  PieChart,
  TrendingUp,
  TrendingDown,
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

function StatCard({ icon: Icon, label, value, change, changeType, color }) {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600',
  };

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-12 h-12 ${colorClasses[color]} rounded-xl flex items-center justify-center`}>
          <Icon size={24} />
        </div>
        {change && (
          <div className={`flex items-center gap-1 text-sm font-medium ${
            changeType === 'up' ? 'text-green-600' : 'text-red-600'
          }`}>
            {changeType === 'up' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
            {change}
          </div>
        )}
      </div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
    </div>
  );
}

function ProgressBar({ label, value, max, color }) {
  const percent = Math.round((value / max) * 100);
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
    red: 'bg-red-500',
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600">{label}</span>
        <span className="font-medium text-gray-900">{percent}%</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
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
        <div key={index} className="flex-1 flex flex-col items-center gap-2">
          <div
            className={`w-full ${item.color} rounded-t-lg transition-all hover:opacity-80`}
            style={{ height: `${(item.value / maxValue) * 100}%`, minHeight: 4 }}
          />
          <span className="text-xs text-gray-500 text-center">{item.label}</span>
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
    <div className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-all">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
          <Icon className="text-primary-600" size={24} />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900 mb-1">{title}</h4>
          <p className="text-sm text-gray-500 mb-3">{description}</p>
          <button
            onClick={onGenerate}
            className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            <Download size={16} />
            Générer le rapport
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
      'Téléphone': c.phone,
      'Programme': c.program,
      'Statut': c.status,
      'Étape': c.stage,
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
      color: ['bg-blue-500', 'bg-purple-500', 'bg-orange-500'][i % 3]
    };
  });

  const statusData = [
    { label: 'Actifs', percent: Math.round((activeStudents / totalStudents) * 100) || 0, color: '#22c55e' },
    { label: 'En alerte', percent: Math.round((warningStudents / totalStudents) * 100) || 0, color: '#f97316' },
    { label: 'Suspendus', percent: Math.round(((totalStudents - activeStudents - warningStudents) / totalStudents) * 100) || 0, color: '#ef4444' },
  ].filter(d => d.percent > 0);

  const financeData = [
    { label: 'Collecté', percent: collectionRate, color: '#22c55e' },
    { label: 'En attente', percent: 100 - collectionRate, color: '#f97316' },
  ];

  const monthlyData = [
    { label: 'Jan', value: 85, color: 'bg-primary-500' },
    { label: 'Fév', value: 92, color: 'bg-primary-500' },
    { label: 'Mar', value: 78, color: 'bg-primary-500' },
    { label: 'Avr', value: 95, color: 'bg-primary-500' },
    { label: 'Mai', value: 88, color: 'bg-primary-500' },
    { label: 'Juin', value: 90, color: 'bg-primary-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Rapports & Analyses</h2>
          <p className="text-gray-500">Vue d'ensemble des performances de l'établissement</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="week">Cette semaine</option>
            <option value="month">Ce mois</option>
            <option value="quarter">Ce trimestre</option>
            <option value="year">Cette année</option>
          </select>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium">
            <Download size={18} />
            Exporter
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Users}
          label="Étudiants actifs"
          value={activeStudents}
          change="+5%"
          changeType="up"
          color="blue"
        />
        <StatCard
          icon={CheckCircle}
          label="Taux d'assiduité"
          value={`${attendanceRate}%`}
          change="+2%"
          changeType="up"
          color="green"
        />
        <StatCard
          icon={CreditCard}
          label="Taux de recouvrement"
          value={`${collectionRate}%`}
          change="-3%"
          changeType="down"
          color="purple"
        />
        <StatCard
          icon={TrendingUp}
          label="Taux de conversion"
          value={`${conversionRate}%`}
          change="+8%"
          changeType="up"
          color="orange"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Evolution */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Évolution de l'assiduité</h3>
            <span className="text-sm text-gray-500">6 derniers mois</span>
          </div>
          <BarChartSimple data={monthlyData} />
        </div>

        {/* Student Status Distribution */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Répartition des statuts</h3>
          </div>
          {statusData.length > 0 ? (
            <PieChartSimple data={statusData} />
          ) : (
            <div className="text-center py-8 text-gray-500">
              Aucune donnée disponible
            </div>
          )}
        </div>

        {/* Students by Promotion */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Étudiants par promotion</h3>
          </div>
          <BarChartSimple data={promotionData} height={180} />
        </div>

        {/* Finance Overview */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-semibold text-gray-900">Recouvrement financier</h3>
          </div>
          <PieChartSimple data={financeData} />
          <div className="mt-6 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Montant attendu</span>
              <span className="font-semibold text-gray-900">
                {totalExpected.toLocaleString()} FCFA
              </span>
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-gray-500">Montant collecté</span>
              <span className="font-semibold text-green-600">
                {totalCollected.toLocaleString()} FCFA
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Metrics */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-6">Indicateurs de performance</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ProgressBar label="Objectif d'inscription" value={totalStudents} max={100} color="blue" />
          <ProgressBar label="Taux de rétention" value={activeStudents} max={totalStudents || 1} color="green" />
          <ProgressBar label="Recouvrement financier" value={totalCollected} max={totalExpected || 1} color="purple" />
          <ProgressBar label="Conversion admissions" value={acceptedCandidates} max={candidates.length || 1} color="orange" />
        </div>
      </div>

      {/* Report Templates */}
      <div>
        <h3 className="font-semibold text-gray-900 mb-4">Rapports disponibles</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <ReportCard
            title="Rapport d'assiduité"
            description="Statistiques détaillées sur la présence des étudiants par promotion et par période."
            icon={CheckCircle}
            onGenerate={handleGenerateAttendanceReport}
          />
          <ReportCard
            title="Rapport financier"
            description="État des paiements, recouvrements et prévisions budgétaires."
            icon={CreditCard}
            onGenerate={handleGenerateFinancialReport}
          />
          <ReportCard
            title="Rapport pédagogique"
            description="Analyse des résultats académiques et progression des étudiants."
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
            title="Rapport d'activité"
            description="Vue d'ensemble mensuelle de toutes les activités du campus."
            icon={BarChart3}
            onGenerate={handleGenerateActivityReport}
          />
          <ReportCard
            title="Rapport personnalisé"
            description="Créez un rapport sur mesure avec les métriques de votre choix."
            icon={FileText}
            onGenerate={() => exportStudentsToExcel(students)}
          />
        </div>
      </div>

      {/* Alert Summary */}
      <div className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="text-orange-600" size={24} />
          </div>
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Points d'attention</h4>
            <ul className="space-y-2 text-sm text-gray-700">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                {warningStudents} étudiant(s) en situation d'alerte académique
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                {Math.round(totalExpected - totalCollected).toLocaleString()} FCFA de paiements en attente
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                {candidates.filter(c => c.status === 'lead').length} candidat(s) à contacter
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
