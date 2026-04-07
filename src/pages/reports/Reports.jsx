import React, { useState, useEffect } from 'react';
import { useURLTab } from '../../hooks';
import { useApiStore } from '../../store/apiStore';
import {
  BarChart3,
  PieChart,
  TrendingUp,
  Download,
  Users,
  GraduationCap,
  CreditCard,
  CheckCircle,
  AlertTriangle,
  FileText
} from 'lucide-react';
import {
  exportStudentsToExcel,
  exportPaymentsToExcel,
  exportGradesToExcel,
  exportDataToExcel,
  generateAttendanceReport
} from '../../utils/exportUtils';
import {
  Page,
  PageHeader,
  SectionHeader,
  Grid,
  Stack,
  Flex,
  Inline,
  Divider,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  StatCard,
  StatsGrid,
  FilterBar,
  FilterSelect,
  Button,
  ProgressBar,
  Alert,
  EmptyState,
  LabelValue,
  ContentGrid,
  Muted,
  Title,
  Strong,
  Text
} from '../../components/ui';

function BarChartSimple({ data, height = 200 }) {
  const maxValue = Math.max(...data.map(d => d.value));

  return (
    <Flex align="end" justify="between" gap={2} className={`h-[${height}px]`} style={{ height }}>
      {data.map((item, index) => (
        <Stack key={index} gap={1} className="flex-1 items-center">
          <Flex
            className={`w-2/3 ${item.color} rounded transition-all hover:opacity-80`}
            style={{ height: `${(item.value / maxValue) * 100}%`, minHeight: 2 }}
          />
          <Muted className="text-sm">{item.label}</Muted>
        </Stack>
      ))}
    </Flex>
  );
}

const PIE_PALETTE = ['#3B82F6', '#10B981', '#F97066', '#8B5CF6', '#F59E0B', '#06B6D4', '#F43F5E'];

function PieChartSimple({ data, size = 160 }) {
  let cumulativePercent = 0;

  const getCoordinatesForPercent = (percent) => {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  };

  return (
    <Flex align="center" gap={6}>
      <svg viewBox="-1 -1 2 2" width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        {data.map((slice, index) => {
          const fillColor = slice.color || PIE_PALETTE[index % PIE_PALETTE.length];
          const [startX, startY] = getCoordinatesForPercent(cumulativePercent);
          cumulativePercent += slice.percent / 100;
          const [endX, endY] = getCoordinatesForPercent(cumulativePercent);
          const largeArcFlag = slice.percent > 50 ? 1 : 0;
          const pathData = [
            `M ${startX} ${startY}`,
            `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`,
            `L 0 0`,
          ].join(' ');

          return <path key={index} d={pathData} fill={fillColor} />;
        })}
      </svg>
      <Stack gap={2}>
        {data.map((slice, index) => {
          const legendColor = slice.color || PIE_PALETTE[index % PIE_PALETTE.length];
          return (
            <Inline key={index} gap={2} className="text-sm">
              <Flex className="w-3 h-3 rounded" style={{ backgroundColor: legendColor }} />
              <Muted className="text-gray-600">{slice.label}</Muted>
              <Strong className="text-gray-900">{slice.percent}%</Strong>
            </Inline>
          );
        })}
      </Stack>
    </Flex>
  );
}

function ReportCard({ title, description, icon: Icon, onGenerate }) {
  return (
    <Card className="rounded-2xl p-6">
      <Flex align="start" gap={3}>
        <Icon className="text-gray-400 mt-0.5" size={20} strokeWidth={1.5} />
        <Stack gap={2} className="flex-1">
          <Stack gap={0}>
            <CardTitle className="text-base mb-0.5">{title}</CardTitle>
            <Muted className="text-sm text-gray-500">{description}</Muted>
          </Stack>
          <Button
            variant="primary"
            size="sm"
            icon={Download}
            onClick={onGenerate}
          >
            Generer
          </Button>
        </Stack>
      </Flex>
    </Card>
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
  const [reportType, setReportType] = useURLTab('overview');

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
    exportDataToExcel(candidates, {
      sheetName: 'Admissions',
      filename: 'admissions',
      fields: [
        { key: 'firstName', label: 'Prénom' },
        { key: 'lastName', label: 'Nom' },
        { key: 'email', label: 'Email' },
        { key: 'phone', label: 'Téléphone' },
        { key: 'program', label: 'Programme' },
        { key: 'status', label: 'Statut' },
        { key: 'stage', label: 'Étape' },
        { key: 'applicationDate', label: 'Date', format: 'date' },
      ],
    });
  };

  const handleGenerateActivityReport = () => {
    exportStudentsToExcel(students);
  };

  // Calculate statistics
  const totalStudents = students.length;
  const activeStudents = students.filter(s => s.status === 'active').length;
  const warningStudents = students.filter(s => s.status === 'warning').length;

  const totalExpected = payments.reduce((sum, p) => sum + (p.expected || 0), 0);
  const totalCollected = payments.reduce((sum, p) => sum + (p.collected || 0), 0);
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
      color: ['bg-[#3A675C]', 'bg-[#7B9D8E]', 'bg-[#B2A78B]', 'bg-[#D4C5A9]', 'bg-[#6B8F71]'][i % 5]
    };
  });

  const statusData = [
    { label: 'Actifs', percent: Math.round((activeStudents / totalStudents) * 100) || 0 },
    { label: 'En alerte', percent: Math.round((warningStudents / totalStudents) * 100) || 0 },
    { label: 'Suspendus', percent: Math.round(((totalStudents - activeStudents - warningStudents) / totalStudents) * 100) || 0 },
  ].filter(d => d.percent > 0);

  const financeData = [
    { label: 'Collecte', percent: collectionRate },
    { label: 'En attente', percent: 100 - collectionRate },
  ];

  const monthlyData = [
    { label: 'Jan', value: 85, color: 'bg-[#3A675C]' },
    { label: 'Fev', value: 92, color: 'bg-[#3A675C]' },
    { label: 'Mar', value: 78, color: 'bg-[#3A675C]' },
    { label: 'Avr', value: 95, color: 'bg-[#3A675C]' },
    { label: 'Mai', value: 88, color: 'bg-[#3A675C]' },
    { label: 'Juin', value: 90, color: 'bg-[#3A675C]' },
  ];

  const periodOptions = [
    { value: 'week', label: 'Cette semaine' },
    { value: 'month', label: 'Ce mois' },
    { value: 'quarter', label: 'Ce trimestre' },
    { value: 'year', label: 'Cette annee' }
  ];

  return (
    <Page>
      {/* Header */}
      <PageHeader
        title="Rapports et Analyses"
        subtitle="Vue d'ensemble des performances de l'etablissement"
        actions={
          <Button variant="primary" icon={Download}>
            Exporter
          </Button>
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

      <Stack gap={8}>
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
      <Grid columns={2} gap={8}>
        {/* Attendance Evolution */}
        <Card className="rounded-2xl p-6">
          <CardHeader>
            <Flex justify="between" align="center">
              <CardTitle className="text-xl font-bold font-display">Evolution de l'assiduite</CardTitle>
              <Muted className="text-sm">6 derniers mois</Muted>
            </Flex>
          </CardHeader>
          <CardContent>
            <BarChartSimple data={monthlyData} />
          </CardContent>
        </Card>

        {/* Student Status Distribution */}
        <Card className="rounded-2xl p-6">
          <CardHeader>
            <Flex justify="between" align="center">
              <CardTitle className="text-xl font-bold font-display">Repartition des statuts</CardTitle>
            </Flex>
          </CardHeader>
          <CardContent>
            {statusData.length > 0 ? (
              <PieChartSimple data={statusData} />
            ) : (
              <EmptyState
                icon={PieChart}
                title="Aucune donnee disponible"
                description="Les donnees de statut des etudiants apparaitront ici."
              />
            )}
          </CardContent>
        </Card>

        {/* Students by Promotion */}
        <Card className="rounded-2xl p-6">
          <CardHeader>
            <Flex justify="between" align="center">
              <CardTitle className="text-xl font-bold font-display">Etudiants par promotion</CardTitle>
            </Flex>
          </CardHeader>
          <CardContent>
            <BarChartSimple data={promotionData} height={180} />
          </CardContent>
        </Card>

        {/* Finance Overview */}
        <Card className="rounded-2xl p-6">
          <CardHeader>
            <Flex justify="between" align="center">
              <CardTitle className="text-xl font-bold font-display">Recouvrement financier</CardTitle>
            </Flex>
          </CardHeader>
          <CardContent>
            <PieChartSimple data={financeData} />
            <Divider className="my-4" />
            <Stack gap={2}>
              <LabelValue
                label="Montant attendu"
                value={`${isNaN(totalExpected) ? '0' : totalExpected.toLocaleString()} FCFA`}
                horizontal
              />
              <LabelValue
                label="Montant collecte"
                value={<Text className="text-emerald-600">{isNaN(totalCollected) ? '0' : totalCollected.toLocaleString()} FCFA</Text>}
                horizontal
              />
            </Stack>
          </CardContent>
        </Card>
      </Grid>

      {/* Progress Metrics */}
      <Card className="rounded-2xl p-6">
        <CardHeader>
          <CardTitle className="text-xl font-bold font-display">Indicateurs de performance</CardTitle>
        </CardHeader>
        <CardContent>
          <ContentGrid columns={2}>
            <ProgressBar
              value={totalStudents}
              max={100}
              size="lg"
              color="primary"
              showLabel
              label="Objectif d'inscription"
            />
            <ProgressBar
              value={activeStudents}
              max={totalStudents || 1}
              size="lg"
              color="success"
              showLabel
              label="Taux de retention"
            />
            <ProgressBar
              value={totalCollected || 0}
              max={totalExpected || 1}
              size="lg"
              color="info"
              showLabel
              label="Recouvrement financier"
            />
            <ProgressBar
              value={acceptedCandidates}
              max={candidates.length || 1}
              size="lg"
              color="warning"
              showLabel
              label="Conversion admissions"
            />
          </ContentGrid>
        </CardContent>
      </Card>

      {/* Report Templates */}
      <Stack gap={4}>
        <Title className="text-xl font-bold font-display">Rapports disponibles</Title>
        <Grid columns={3} gap={8}>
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
        </Grid>
      </Stack>

      {/* Alert Summary */}
      <Card className="rounded-2xl p-6">
        <Alert
          variant="warning"
          title="Points d'attention"
          icon={AlertTriangle}
        >
          <Stack gap={1} className="mt-2">
            <Inline gap={2} className="text-sm text-gray-600">
              <Flex className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
              {warningStudents} etudiant(s) en situation d'alerte academique
            </Inline>
            <Inline gap={2} className="text-sm text-gray-600">
              <Flex className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
              {isNaN(totalExpected - totalCollected) ? '0' : Math.round(totalExpected - totalCollected).toLocaleString()} FCFA de paiements en attente
            </Inline>
            <Inline gap={2} className="text-sm text-gray-600">
              <Flex className="w-1.5 h-1.5 bg-amber-400 rounded-full" />
              {candidates.filter(c => c.status === 'lead').length} candidat(s) a contacter
            </Inline>
          </Stack>
        </Alert>
      </Card>
      </Stack>
    </Page>
  );
}
