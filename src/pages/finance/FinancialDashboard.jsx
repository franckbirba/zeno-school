/**
 * FinancialDashboard - Comprehensive financial analytics dashboard
 *
 * Features:
 * - Projection vs Real: Installments (echeancier) vs Payments (actual)
 * - Collection rates by promotion/program
 * - Payment trends over time
 * - Outstanding balances breakdown
 * - Payment method distribution
 * - Upcoming and overdue installments
 * - Student payment status overview
 * - Export capabilities
 * - Deep-linking and filters
 */

import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  DollarSign, Users, TrendingUp, TrendingDown, PieChart, BarChart3,
  Download, Calendar, AlertTriangle, CheckCircle,
  Clock, Wallet, CreditCard, Smartphone, Building2, Banknote,
  ChevronDown, ChevronUp, RotateCcw, LineChart, CalendarClock,
  ArrowRight, Eye
} from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import {
  Page, PageHeader,
  StatCard, StatsGrid,
  Card, CardHeader, CardTitle, CardContent,
  Stack, Flex, Inline,
  Button, Badge, Select,
  ProgressBar, CircularProgress,
  EmptyState, LoadingState,
  Pagination,
  Muted, Heading, Text, Small, Strong, Caption, Label, Center, Grid
} from '../../components/ui';

// Format currency
function formatCurrency(amount) {
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
}

function formatShortCurrency(amount) {
  if (amount >= 1000000) return (amount / 1000000).toFixed(1) + 'M';
  if (amount >= 1000) return (amount / 1000).toFixed(0) + 'K';
  return amount.toString();
}

// Payment method icons and labels
const PAYMENT_METHOD_CONFIG = {
  mobile_money: { icon: Smartphone, label: 'Mobile Money', color: 'bg-orange-500' },
  bank_transfer: { icon: Building2, label: 'Virement bancaire', color: 'bg-blue-500' },
  cash: { icon: Banknote, label: 'Especes', color: 'bg-green-500' },
  card: { icon: CreditCard, label: 'Carte bancaire', color: 'bg-purple-500' },
  check: { icon: Wallet, label: 'Cheque', color: 'bg-amber-500' },
  other: { icon: DollarSign, label: 'Autre', color: 'bg-gray-500' },
};

// Installment status config
const INSTALLMENT_STATUS_CONFIG = {
  pending: { label: 'En attente', color: 'bg-blue-500', variant: 'info' },
  paid: { label: 'Paye', color: 'bg-emerald-500', variant: 'success' },
  partial: { label: 'Partiel', color: 'bg-amber-500', variant: 'warning' },
  late: { label: 'En retard', color: 'bg-red-500', variant: 'error' },
  cancelled: { label: 'Annule', color: 'bg-gray-500', variant: 'default' },
};

export default function FinancialDashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    students,
    promotions,
    payments,
    installments,
    cursus,
    loading,
    errors,
    fetchStudents,
    fetchPromotions,
    fetchPayments,
    fetchInstallments,
    fetchCursus,
  } = useApiStore();

  // Filters from URL params (deep-linking)
  const [selectedPromotion, setSelectedPromotion] = useState(searchParams.get('promotion') || 'all');
  const [selectedProgram, setSelectedProgram] = useState(searchParams.get('program') || 'all');
  const [selectedStatus, setSelectedStatus] = useState(searchParams.get('status') || 'all');
  const [selectedMethod, setSelectedMethod] = useState(searchParams.get('method') || 'all');

  // UI State
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showEvolutionTable, setShowEvolutionTable] = useState(false);
  const [showProjection, setShowProjection] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const studentsPerPage = 20;

  // Update URL when filters change (deep-linking)
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedPromotion !== 'all') params.set('promotion', selectedPromotion);
    if (selectedProgram !== 'all') params.set('program', selectedProgram);
    if (selectedStatus !== 'all') params.set('status', selectedStatus);
    if (selectedMethod !== 'all') params.set('method', selectedMethod);
    setSearchParams(params, { replace: true });
  }, [selectedPromotion, selectedProgram, selectedStatus, selectedMethod, setSearchParams]);

  // Fetch data on mount
  useEffect(() => {
    fetchStudents();
    fetchPromotions();
    fetchPayments();
    fetchInstallments();
    fetchCursus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Extract unique values for filters
  const programs = useMemo(() => {
    return cursus.map(c => ({ id: c._id || c.id, name: c.name }));
  }, [cursus]);

  // Determine current academic year (starts in September)
  const currentAcademicYear = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const startYear = month < 8 ? year - 1 : year;
    return {
      startYear,
      endYear: startYear + 1,
      label: `${startYear}-${startYear + 1}`,
      startDate: new Date(startYear, 8, 1),
      endDate: new Date(startYear + 1, 7, 31),
    };
  }, []);

  // Calculate installment stats (projection)
  const installmentStats = useMemo(() => {
    const now = new Date();
    const currentYearInstallments = (installments || []).filter(inst => {
      return inst.academicYear === currentAcademicYear.label;
    });

    const stats = {
      total: currentYearInstallments.length,
      totalAmount: currentYearInstallments.reduce((sum, i) => sum + (i.amount || 0), 0),
      byStatus: { pending: 0, paid: 0, partial: 0, late: 0, cancelled: 0 },
      byStatusAmount: { pending: 0, paid: 0, partial: 0, late: 0, cancelled: 0 },
      upcoming: [],
      overdue: [],
    };

    currentYearInstallments.forEach(inst => {
      const status = inst.status || 'pending';
      stats.byStatus[status] = (stats.byStatus[status] || 0) + 1;
      stats.byStatusAmount[status] = (stats.byStatusAmount[status] || 0) + (inst.amount || 0);

      const dueDate = new Date(inst.dueDate);
      if (status === 'pending' || status === 'partial') {
        if (dueDate < now) {
          stats.overdue.push(inst);
        } else {
          // Upcoming in next 30 days
          const daysUntil = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
          if (daysUntil <= 30) {
            stats.upcoming.push({ ...inst, daysUntil });
          }
        }
      }
    });

    // Sort overdue by date (oldest first)
    stats.overdue.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    // Sort upcoming by date (soonest first)
    stats.upcoming.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    return stats;
  }, [installments, currentAcademicYear]);

  // Calculate total paid per student from actual payments
  const { studentPaymentTotals, studentCurrentYearPayments } = useMemo(() => {
    const totals = new Map();
    const currentYearTotals = new Map();

    payments.forEach(p => {
      if (p.status !== 'validated') return;
      const studentId = String(p.studentId?._id || p.studentId);

      totals.set(studentId, (totals.get(studentId) || 0) + (p.amount || 0));

      if (p.date) {
        const paymentDate = new Date(p.date);
        if (!isNaN(paymentDate.getTime()) &&
            paymentDate >= currentAcademicYear.startDate &&
            paymentDate <= currentAcademicYear.endDate) {
          currentYearTotals.set(studentId, (currentYearTotals.get(studentId) || 0) + (p.amount || 0));
        }
      }
    });

    return { studentPaymentTotals: totals, studentCurrentYearPayments: currentYearTotals };
  }, [payments, currentAcademicYear]);

  // Enrich all students with calculated payment totals
  const enrichedStudents = useMemo(() => {
    return students.map(s => {
      const studentId = String(s._id || s.id);
      const calculatedPaid = studentPaymentTotals.get(studentId) || 0;
      const currentYearPaid = studentCurrentYearPayments.get(studentId) || 0;

      const promo = promotions.find(p => String(p._id || p.id) === String(s.promotionId));
      const studentCursus = promo ? cursus.find(c => String(c._id || c.id) === String(promo.cursusId)) : null;

      const annualTuition = s.tuitionTotal || 0;
      const programYears = studentCursus?.durationMonths ? Math.ceil(studentCursus.durationMonths / 12) : 1;
      const totalTuitionExpected = annualTuition * programYears;

      let calculatedStatus = 'late';
      if (totalTuitionExpected > 0 && calculatedPaid >= totalTuitionExpected) {
        calculatedStatus = 'paid';
      } else if (calculatedPaid > 0) {
        calculatedStatus = 'partial';
      }

      return {
        ...s,
        tuitionPaid: calculatedPaid,
        currentYearPaid,
        tuitionTotal: totalTuitionExpected,
        tuitionAnnual: annualTuition,
        programYears,
        tuitionStatus: calculatedStatus,
        promoName: promo?.name || 'N/A',
        programName: studentCursus?.name || 'N/A',
        outstanding: Math.max(0, totalTuitionExpected - calculatedPaid),
      };
    });
  }, [students, studentPaymentTotals, studentCurrentYearPayments, promotions, cursus]);

  // Filter students based on selection
  const filteredStudents = useMemo(() => {
    return enrichedStudents.filter(s => {
      if (selectedPromotion !== 'all' && String(s.promotionId) !== String(selectedPromotion)) return false;
      if (selectedProgram !== 'all') {
        const promo = promotions.find(p => String(p._id || p.id) === String(s.promotionId));
        if (!promo || String(promo.cursusId) !== String(selectedProgram)) return false;
      }
      if (selectedStatus !== 'all' && s.tuitionStatus !== selectedStatus) return false;
      return true;
    });
  }, [enrichedStudents, promotions, selectedPromotion, selectedProgram, selectedStatus]);

  // Distribution stats (always based on ALL students for filter options)
  const distributionStats = useMemo(() => {
    const byPromotion = {};
    const byProgram = {};
    const byStatus = { paid: 0, partial: 0, late: 0 };
    const byMethod = {};

    enrichedStudents.forEach(s => {
      byPromotion[s.promoName] = (byPromotion[s.promoName] || 0) + 1;
      byProgram[s.programName] = (byProgram[s.programName] || 0) + 1;
      byStatus[s.tuitionStatus] = (byStatus[s.tuitionStatus] || 0) + 1;
    });

    payments.forEach(p => {
      if (p.status === 'validated') {
        const method = p.method || 'other';
        byMethod[method] = (byMethod[method] || 0) + 1;
      }
    });

    return { byPromotion, byProgram, byStatus, byMethod };
  }, [enrichedStudents, payments]);

  // Calculate global stats using filtered students
  const globalStats = useMemo(() => {
    const totalProgramExpected = filteredStudents.reduce((sum, s) => sum + (s.tuitionTotal || 0), 0);
    const totalAnnualExpected = filteredStudents.reduce((sum, s) => sum + (s.tuitionAnnual || 0), 0);
    const totalPaid = filteredStudents.reduce((sum, s) => sum + (s.tuitionPaid || 0), 0);
    const totalCurrentYearPaid = filteredStudents.reduce((sum, s) => sum + (s.currentYearPaid || 0), 0);

    const totalProgramOutstanding = totalProgramExpected - totalPaid;
    const currentYearRemaining = Math.max(0, totalAnnualExpected - totalCurrentYearPaid);

    const programCollectionRate = totalProgramExpected > 0 ? (totalPaid / totalProgramExpected) * 100 : 0;
    const currentYearCollectionRate = totalAnnualExpected > 0 ? (totalCurrentYearPaid / totalAnnualExpected) * 100 : 0;

    const statusCounts = {
      paid: filteredStudents.filter(s => s.tuitionStatus === 'paid').length,
      partial: filteredStudents.filter(s => s.tuitionStatus === 'partial').length,
      late: filteredStudents.filter(s => s.tuitionStatus === 'late').length,
    };

    return {
      totalStudents: filteredStudents.length,
      totalProgramExpected,
      totalProgramOutstanding,
      programCollectionRate,
      totalAnnualExpected,
      totalCurrentYearPaid,
      currentYearRemaining,
      currentYearCollectionRate,
      totalPaid,
      statusCounts,
    };
  }, [filteredStudents]);

  // Filtered stats (for distributions)
  const filteredStats = useMemo(() => {
    const byPromotion = {};
    const byProgram = {};
    const byStatus = { paid: 0, partial: 0, late: 0 };

    filteredStudents.forEach(s => {
      byPromotion[s.promoName] = (byPromotion[s.promoName] || 0) + 1;
      byProgram[s.programName] = (byProgram[s.programName] || 0) + 1;
      byStatus[s.tuitionStatus] = (byStatus[s.tuitionStatus] || 0) + 1;
    });

    return { byPromotion, byProgram, byStatus };
  }, [filteredStudents]);

  // Payment method stats (filtered by method if selected)
  const paymentMethodStats = useMemo(() => {
    const methodCounts = {};
    const methodAmounts = {};

    payments.forEach(p => {
      if (p.status !== 'validated') return;
      if (selectedMethod !== 'all' && p.method !== selectedMethod) return;

      const method = p.method || 'other';
      methodCounts[method] = (methodCounts[method] || 0) + 1;
      methodAmounts[method] = (methodAmounts[method] || 0) + (p.amount || 0);
    });

    return Object.entries(methodCounts).map(([method, count]) => ({
      method,
      config: PAYMENT_METHOD_CONFIG[method] || PAYMENT_METHOD_CONFIG.other,
      count,
      amount: methodAmounts[method] || 0,
    })).sort((a, b) => b.amount - a.amount);
  }, [payments, selectedMethod]);

  // Monthly payment trends (last 12 months)
  const monthlyTrends = useMemo(() => {
    const now = new Date();
    const months = [];

    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        year: date.getFullYear(),
        month: date.getMonth(),
        label: date.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }),
        amount: 0,
        count: 0,
        projection: 0,
        projectionCount: 0,
      });
    }

    // Actual payments
    payments.forEach(p => {
      if (p.status !== 'validated' || !p.date) return;

      const paymentDate = new Date(p.date);
      if (isNaN(paymentDate.getTime())) return;

      const monthIndex = months.findIndex(
        m => m.year === paymentDate.getFullYear() && m.month === paymentDate.getMonth()
      );
      if (monthIndex >= 0) {
        months[monthIndex].amount += p.amount || 0;
        months[monthIndex].count++;
      }
    });

    // Projected installments
    (installments || []).forEach(inst => {
      if (!inst.dueDate) return;
      const dueDate = new Date(inst.dueDate);
      if (isNaN(dueDate.getTime())) return;

      const monthIndex = months.findIndex(
        m => m.year === dueDate.getFullYear() && m.month === dueDate.getMonth()
      );
      if (monthIndex >= 0) {
        months[monthIndex].projection += inst.amount || 0;
        months[monthIndex].projectionCount++;
      }
    });

    return months;
  }, [payments, installments]);

  // Students with outstanding balance (for the DataTable)
  const studentsWithOutstanding = useMemo(() => {
    return filteredStudents
      .filter(s => s.outstanding > 0)
      .sort((a, b) => b.outstanding - a.outstanding);
  }, [filteredStudents]);

  // Pagination
  const totalPages = Math.ceil(studentsWithOutstanding.length / studentsPerPage);
  const currentStudents = studentsWithOutstanding.slice(
    (currentPage - 1) * studentsPerPage,
    currentPage * studentsPerPage
  );

  // Quick filter functions
  const applyQuickFilter = (filterType, value) => {
    setCurrentPage(1);
    if (filterType === 'status') {
      setSelectedStatus(prev => prev === value ? 'all' : value);
    }
    if (filterType === 'promotion') {
      const promo = promotions.find(p => p.name === value);
      setSelectedPromotion(prev => prev === String(promo?._id || promo?.id) ? 'all' : String(promo?._id || promo?.id));
    }
    if (filterType === 'program') {
      const prog = cursus.find(c => c.name === value);
      setSelectedProgram(prev => prev === String(prog?._id || prog?.id) ? 'all' : String(prog?._id || prog?.id));
    }
    if (filterType === 'method') {
      setSelectedMethod(prev => prev === value ? 'all' : value);
    }
  };

  const clearAllFilters = () => {
    setSelectedPromotion('all');
    setSelectedProgram('all');
    setSelectedStatus('all');
    setSelectedMethod('all');
    setCurrentPage(1);
  };

  // Export functions
  const exportToCSV = (data, filename) => {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]).join(';');
    const rows = data.map(row => Object.values(row).join(';')).join('\n');
    const csvContent = headers + '\n' + rows;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
  };

  const exportEvolutionData = () => {
    const data = monthlyTrends.map(d => ({
      'Mois': d.label,
      'Projection (FCFA)': d.projection,
      'Reel (FCFA)': d.amount,
      'Echeances prevues': d.projectionCount,
      'Paiements recus': d.count,
    }));
    exportToCSV(data, 'evolution-paiements.csv');
  };

  const exportStudentsList = () => {
    const data = studentsWithOutstanding.map(s => ({
      'Matricule': s.matricule,
      'Nom': s.lastName,
      'Prenom': s.firstName,
      'Promotion': s.promoName,
      'Programme': s.programName,
      'Scolarite (FCFA)': s.tuitionTotal,
      'Paye (FCFA)': s.tuitionPaid,
      'Reste (FCFA)': s.outstanding,
      'Statut': s.tuitionStatus,
    }));
    exportToCSV(data, 'impayes-etudiants.csv');
  };

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedPromotion, selectedProgram, selectedStatus, selectedMethod]);

  // Loading state
  if (loading.students || loading.payments || loading.promotions) {
    return (
      <Page>
        <LoadingState
          message="Chargement des donnees financieres..."
        />
      </Page>
    );
  }

  // Error state
  if (errors.students || errors.payments || errors.promotions) {
    return (
      <Page>
        <EmptyState
          icon={AlertTriangle}
          title="Erreur de chargement"
          description={errors.students || errors.payments || errors.promotions}
          action={() => {
            fetchStudents();
            fetchPayments();
            fetchPromotions();
          }}
          actionLabel="Reessayer"
        />
      </Page>
    );
  }

  const hasActiveFilters = selectedPromotion !== 'all' || selectedProgram !== 'all' || selectedStatus !== 'all' || selectedMethod !== 'all';

  return (
    <Page>
      {/* Header */}
      <PageHeader
        title="Tableau de Bord Finance"
        subtitle={`Analyse des paiements et recouvrement - ${payments.length} paiements, ${enrichedStudents.length} etudiants`}
        actions={
          <Flex gap={2}>
            <Button variant="secondary" icon={Download} onClick={exportStudentsList}>
              Exporter impayes
            </Button>
            <Button variant="primary-solid" onClick={() => navigate('/finance/import')} icon={TrendingUp}>
              Importer donnees
            </Button>
          </Flex>
        }
      />

      {/* Projection vs Real Summary */}
      <Card className="mb-6 border-violet-200 bg-gradient-to-r from-violet-50/50 to-blue-50/50">
        <Flex justify="between" className="px-5 py-4 border-b border-violet-100">
          <Flex gap={3} align="center">
            <CalendarClock size={20} className="text-violet-600" />
            <Stack gap={0}>
              <Heading level={4}>Projection vs Reel - {currentAcademicYear.label}</Heading>
              <Muted className="text-xs">Echeancier planifie vs paiements recus</Muted>
            </Stack>
          </Flex>
          <Button variant="ghost" size="sm" onClick={() => navigate('/finance/schedule')}>
            Voir echeancier <ArrowRight size={14} className="ml-1" />
          </Button>
        </Flex>
        <Grid columns={4} gap={4} className="p-5">
          {/* Projection */}
          <Card className="border-violet-100">
            <CardContent className="p-4">
              <Stack gap={1}>
                <Inline gap={2} className="text-violet-600">
                  <Calendar size={14} />
                  <Small className="font-medium">Projection</Small>
                </Inline>
                <Strong className="text-2xl">{formatShortCurrency(installmentStats.totalAmount)}</Strong>
                <Muted className="text-xs">{installmentStats.total} echeances planifiees</Muted>
              </Stack>
            </CardContent>
          </Card>

          {/* Real - Paid */}
          <Card className="border-emerald-100">
            <CardContent className="p-4">
              <Stack gap={1}>
                <Inline gap={2} className="text-emerald-600">
                  <CheckCircle size={14} />
                  <Small className="font-medium">Collecte</Small>
                </Inline>
                <Strong className="text-2xl">{formatShortCurrency(installmentStats.byStatusAmount.paid)}</Strong>
                <Muted className="text-xs">{installmentStats.byStatus.paid} echeances payees</Muted>
              </Stack>
            </CardContent>
          </Card>

          {/* Pending */}
          <Card className="border-blue-100">
            <CardContent className="p-4">
              <Stack gap={1}>
                <Inline gap={2} className="text-blue-600">
                  <Clock size={14} />
                  <Small className="font-medium">En attente</Small>
                </Inline>
                <Strong className="text-2xl">{formatShortCurrency(installmentStats.byStatusAmount.pending)}</Strong>
                <Muted className="text-xs">{installmentStats.byStatus.pending} echeances a venir</Muted>
              </Stack>
            </CardContent>
          </Card>

          {/* Overdue */}
          <Card className="border-red-100">
            <CardContent className="p-4">
              <Stack gap={1}>
                <Inline gap={2} className="text-red-600">
                  <AlertTriangle size={14} />
                  <Small className="font-medium">En retard</Small>
                </Inline>
                <Strong className="text-2xl">{formatShortCurrency(installmentStats.byStatusAmount.late)}</Strong>
                <Muted className="text-xs">{installmentStats.overdue.length} echeances en retard</Muted>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Overdue + Upcoming */}
        {(installmentStats.overdue.length > 0 || installmentStats.upcoming.length > 0) && (
          <Grid columns={2} gap={4} className="px-5 pb-5">
            {/* Overdue */}
            {installmentStats.overdue.length > 0 && (
              <Card className="border-red-200 bg-red-50/50">
                <CardHeader className="py-3">
                  <Flex justify="between" align="center">
                    <Inline gap={2}>
                      <AlertTriangle size={14} className="text-red-600" />
                      <CardTitle className="text-red-700">Echeances en retard ({installmentStats.overdue.length})</CardTitle>
                    </Inline>
                  </Flex>
                </CardHeader>
                <CardContent className="max-h-40 overflow-y-auto">
                  <Stack gap={2}>
                    {installmentStats.overdue.slice(0, 5).map((inst, i) => {
                      const student = students.find(s => String(s._id || s.id) === String(inst.studentId?._id || inst.studentId));
                      const daysLate = Math.ceil((new Date() - new Date(inst.dueDate)) / (1000 * 60 * 60 * 24));
                      return (
                        <Flex key={inst._id || i} justify="between" align="center" className="py-1 border-b border-red-100">
                          <Stack gap={0}>
                            <Small className="font-medium">
                              {student ? `${student.firstName} ${student.lastName}` : 'Etudiant'}
                            </Small>
                            <Muted className="text-xs">
                              Echeance #{inst.installmentNumber} - {new Date(inst.dueDate).toLocaleDateString('fr-FR')}
                            </Muted>
                          </Stack>
                          <Inline gap={2}>
                            <Badge variant="error">{daysLate}j retard</Badge>
                            <Strong className="text-red-600">{formatShortCurrency(inst.amount)}</Strong>
                          </Inline>
                        </Flex>
                      );
                    })}
                    {installmentStats.overdue.length > 5 && (
                      <Muted className="text-center text-xs">
                        + {installmentStats.overdue.length - 5} autres echeances en retard
                      </Muted>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            )}

            {/* Upcoming */}
            {installmentStats.upcoming.length > 0 && (
              <Card className="border-blue-200 bg-blue-50/50">
                <CardHeader className="py-3">
                  <Flex justify="between" align="center">
                    <Inline gap={2}>
                      <Clock size={14} className="text-blue-600" />
                      <CardTitle className="text-blue-700">Prochaines echeances ({installmentStats.upcoming.length})</CardTitle>
                    </Inline>
                  </Flex>
                </CardHeader>
                <CardContent className="max-h-40 overflow-y-auto">
                  <Stack gap={2}>
                    {installmentStats.upcoming.slice(0, 5).map((inst, i) => {
                      const student = students.find(s => String(s._id || s.id) === String(inst.studentId?._id || inst.studentId));
                      return (
                        <Flex key={inst._id || i} justify="between" align="center" className="py-1 border-b border-blue-100">
                          <Stack gap={0}>
                            <Small className="font-medium">
                              {student ? `${student.firstName} ${student.lastName}` : 'Etudiant'}
                            </Small>
                            <Muted className="text-xs">
                              Echeance #{inst.installmentNumber} - {new Date(inst.dueDate).toLocaleDateString('fr-FR')}
                            </Muted>
                          </Stack>
                          <Inline gap={2}>
                            <Badge variant="info">{inst.daysUntil}j</Badge>
                            <Strong className="text-blue-600">{formatShortCurrency(inst.amount)}</Strong>
                          </Inline>
                        </Flex>
                      );
                    })}
                    {installmentStats.upcoming.length > 5 && (
                      <Muted className="text-center text-xs">
                        + {installmentStats.upcoming.length - 5} autres echeances a venir
                      </Muted>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            )}
          </Grid>
        )}
      </Card>

      {/* Filters */}
      <Card className="mb-6">
        <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
          <Flex gap={2} align="center">
            <Calendar size={16} className="text-[var(--accent-primary)]" />
            <Heading level={4}>Annee academique {currentAcademicYear.label}</Heading>
            <Badge variant="info">Sept. - Aout</Badge>
          </Flex>
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
          >
            {showAdvancedFilters ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {showAdvancedFilters ? 'Masquer' : 'Afficher'} filtres avances
          </button>
        </Flex>
        <Stack gap={4} className="p-5">
          <Flex wrap gap={4} align="end">
            <Stack gap={1}>
              <Label>Promotion</Label>
              <Select
                value={selectedPromotion}
                onChange={(e) => setSelectedPromotion(e.target.value)}
              >
                <option value="all">Toutes</option>
                {promotions.map(p => (
                  <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>
                ))}
              </Select>
            </Stack>

            <Stack gap={1}>
              <Label>Programme</Label>
              <Select
                value={selectedProgram}
                onChange={(e) => setSelectedProgram(e.target.value)}
              >
                <option value="all">Tous</option>
                {programs.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </Select>
            </Stack>

            <Stack gap={1}>
              <Label>Statut paiement</Label>
              <Select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="all">Tous</option>
                <option value="paid">Solde</option>
                <option value="partial">Partiel</option>
                <option value="late">En retard</option>
              </Select>
            </Stack>

            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1 pb-2"
              >
                <RotateCcw size={14} />
                Reinitialiser
              </button>
            )}

            <Badge variant="info" className="mb-2">
              {filteredStudents.length} etudiant(s)
            </Badge>
          </Flex>
        </Stack>
      </Card>

      {/* Advanced Filters - Stats Cards */}
      {showAdvancedFilters && (
        <>
          <Card className="mb-6">
            <Stack gap={0} className="px-5 py-4 border-b border-gray-100">
              <Heading level={4}>Statistiques rapides</Heading>
              <Small muted>Cliquez sur une carte pour filtrer</Small>
            </Stack>
            <Grid columns={6} gap={4} className="p-5">
              {/* Total */}
              <button
                onClick={() => { clearAllFilters(); }}
                className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
                  !hasActiveFilters ? 'ring-1 ring-primary-500' : ''
                }`}
              >
                <StatCard icon={Users} label="Total" value={enrichedStudents.length} subValue="etudiants" color="blue" />
              </button>

              {/* Paid */}
              <button
                onClick={() => applyQuickFilter('status', 'paid')}
                className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
                  selectedStatus === 'paid' ? 'ring-1 ring-emerald-500' : ''
                }`}
              >
                <StatCard icon={CheckCircle} label="Soldes" value={globalStats.statusCounts.paid} subValue={`${enrichedStudents.length > 0 ? Math.round((distributionStats.byStatus.paid / enrichedStudents.length) * 100) : 0}%`} color="green" />
              </button>

              {/* Partial */}
              <button
                onClick={() => applyQuickFilter('status', 'partial')}
                className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
                  selectedStatus === 'partial' ? 'ring-1 ring-amber-500' : ''
                }`}
              >
                <StatCard icon={Clock} label="Partiels" value={globalStats.statusCounts.partial} subValue={`${enrichedStudents.length > 0 ? Math.round((distributionStats.byStatus.partial / enrichedStudents.length) * 100) : 0}%`} color="orange" />
              </button>

              {/* Late */}
              <button
                onClick={() => applyQuickFilter('status', 'late')}
                className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
                  selectedStatus === 'late' ? 'ring-1 ring-red-500' : ''
                }`}
              >
                <StatCard icon={AlertTriangle} label="En retard" value={globalStats.statusCounts.late} subValue={`${enrichedStudents.length > 0 ? Math.round((distributionStats.byStatus.late / enrichedStudents.length) * 100) : 0}%`} color="red" />
              </button>

              {/* Collection Rate */}
              <Card className="p-3">
                <StatCard icon={TrendingUp} label="Taux collecte" value={`${globalStats.programCollectionRate.toFixed(0)}%`} subValue="du programme" color="purple" />
              </Card>

              {/* Current Year Rate */}
              <Card className="p-3">
                <StatCard icon={Calendar} label={`Taux ${currentAcademicYear.label}`} value={`${globalStats.currentYearCollectionRate.toFixed(0)}%`} subValue="annee en cours" color="blue" />
              </Card>
            </Grid>
          </Card>

          {/* Distribution Charts */}
          <Grid columns={4} gap={4} className="mb-6">
            {/* By Promotion */}
            <Card>
              <Inline gap={2} className="px-5 py-4 border-b border-gray-100">
                <Users className="text-primary-600" size={14} />
                <Heading level={4}>Par Promotion</Heading>
              </Inline>
              <Stack gap={2} className="p-4 max-h-64 overflow-y-auto">
                {Object.keys(distributionStats.byPromotion)
                  .sort((a, b) => (distributionStats.byPromotion[b] || 0) - (distributionStats.byPromotion[a] || 0))
                  .slice(0, 8)
                  .map((promo) => {
                    const filteredCount = filteredStats.byPromotion[promo] || 0;
                    const totalCount = distributionStats.byPromotion[promo] || 0;
                    const promoObj = promotions.find(p => p.name === promo);
                    const isSelected = selectedPromotion === String(promoObj?._id || promoObj?.id);
                    return (
                      <button
                        key={promo}
                        onClick={() => applyQuickFilter('promotion', promo)}
                        className={`flex items-center justify-between w-full p-2 rounded-lg transition-all hover:bg-gray-50 ${
                          isSelected ? 'bg-gray-50 ring-1 ring-primary-500' : ''
                        }`}
                      >
                        <Small className="flex-1 text-left truncate">{promo}</Small>
                        <Inline gap={2}>
                          <div className="w-16 bg-gray-100 rounded-full h-1.5">
                            <div
                              className="bg-primary-500 h-1.5 rounded-full"
                              style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                            />
                          </div>
                          <Text variant="value" className="w-6 text-right">{filteredCount}</Text>
                        </Inline>
                      </button>
                    );
                  })}
              </Stack>
            </Card>

            {/* By Program */}
            <Card>
              <Inline gap={2} className="px-5 py-4 border-b border-gray-100">
                <BarChart3 className="text-violet-600" size={14} />
                <Heading level={4}>Par Programme</Heading>
              </Inline>
              <Stack gap={2} className="p-4">
                {Object.keys(distributionStats.byProgram)
                  .sort((a, b) => (distributionStats.byProgram[b] || 0) - (distributionStats.byProgram[a] || 0))
                  .map((prog) => {
                    const filteredCount = filteredStats.byProgram[prog] || 0;
                    const totalCount = distributionStats.byProgram[prog] || 0;
                    const progObj = cursus.find(c => c.name === prog);
                    const isSelected = selectedProgram === String(progObj?._id || progObj?.id);
                    return (
                      <button
                        key={prog}
                        onClick={() => applyQuickFilter('program', prog)}
                        className={`flex items-center justify-between w-full p-2 rounded-lg transition-all hover:bg-gray-50 ${
                          isSelected ? 'bg-gray-50 ring-1 ring-violet-500' : ''
                        }`}
                      >
                        <Small className="flex-1 text-left">{prog}</Small>
                        <Inline gap={2}>
                          <div className="w-16 bg-gray-100 rounded-full h-1.5">
                            <div
                              className="bg-violet-500 h-1.5 rounded-full"
                              style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                            />
                          </div>
                          <Text variant="value" className="w-6 text-right">{filteredCount}</Text>
                        </Inline>
                      </button>
                    );
                  })}
              </Stack>
            </Card>

            {/* By Status */}
            <Card>
              <Inline gap={2} className="px-5 py-4 border-b border-gray-100">
                <PieChart className="text-emerald-600" size={14} />
                <Heading level={4}>Par Statut</Heading>
              </Inline>
              <Stack gap={2} className="p-4">
                {[
                  { key: 'paid', label: 'Solde', color: 'bg-emerald-500' },
                  { key: 'partial', label: 'Partiel', color: 'bg-amber-500' },
                  { key: 'late', label: 'En retard', color: 'bg-red-500' },
                ].map(({ key, label, color }) => {
                  const filteredCount = filteredStats.byStatus[key] || 0;
                  const totalCount = distributionStats.byStatus[key] || 0;
                  const isSelected = selectedStatus === key;
                  return (
                    <button
                      key={key}
                      onClick={() => applyQuickFilter('status', key)}
                      className={`flex items-center justify-between w-full p-2 rounded-lg transition-all hover:bg-gray-50 ${
                        isSelected ? 'bg-gray-50 ring-1 ring-primary-500' : ''
                      }`}
                    >
                      <Inline gap={2}>
                        <div className={`w-3 h-3 rounded-full ${color}`} />
                        <Small>{label}</Small>
                      </Inline>
                      <Inline gap={2}>
                        <div className="w-16 bg-gray-100 rounded-full h-1.5">
                          <div
                            className={`${color} h-1.5 rounded-full`}
                            style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                          />
                        </div>
                        <Text variant="value" className="w-6 text-right">{filteredCount}</Text>
                      </Inline>
                    </button>
                  );
                })}
              </Stack>
            </Card>

            {/* By Payment Method */}
            <Card>
              <Inline gap={2} className="px-5 py-4 border-b border-gray-100">
                <CreditCard className="text-blue-600" size={14} />
                <Heading level={4}>Par Mode</Heading>
              </Inline>
              <Stack gap={2} className="p-4">
                {paymentMethodStats.map(({ method, config, count, amount }) => {
                  const Icon = config.icon;
                  const isSelected = selectedMethod === method;
                  return (
                    <button
                      key={method}
                      onClick={() => applyQuickFilter('method', method)}
                      className={`flex items-center justify-between w-full p-2 rounded-lg transition-all hover:bg-gray-50 ${
                        isSelected ? 'bg-gray-50 ring-1 ring-blue-500' : ''
                      }`}
                    >
                      <Inline gap={2}>
                        <Icon size={14} className="text-gray-500" />
                        <Small>{config.label}</Small>
                      </Inline>
                      <Inline gap={2}>
                        <Badge variant="default">{count}</Badge>
                        <Text variant="value" className="w-12 text-right">{formatShortCurrency(amount)}</Text>
                      </Inline>
                    </button>
                  );
                })}
              </Stack>
            </Card>
          </Grid>
        </>
      )}

      {/* Global Stats */}
      <StatsGrid columns={4} className="mb-6">
        <StatCard
          icon={Calendar}
          label={`Attendu ${currentAcademicYear.label}`}
          value={formatShortCurrency(globalStats.totalAnnualExpected)}
          subValue="Scolarite annuelle"
          color="blue"
        />
        <StatCard
          icon={CheckCircle}
          label={`Collecte ${currentAcademicYear.label}`}
          value={formatShortCurrency(globalStats.totalCurrentYearPaid)}
          subValue={`${globalStats.currentYearCollectionRate.toFixed(1)}% de l'annee`}
          color="green"
        />
        <StatCard
          icon={Clock}
          label={`Reste ${currentAcademicYear.label}`}
          value={formatShortCurrency(globalStats.currentYearRemaining)}
          subValue="A collecter cette annee"
          color="amber"
        />
        <StatCard
          icon={AlertTriangle}
          label="Etudiants en retard"
          value={globalStats.statusCounts.late}
          subValue={`${globalStats.totalStudents > 0 ? ((globalStats.statusCounts.late / globalStats.totalStudents) * 100).toFixed(1) : 0}%`}
          color="red"
        />
      </StatsGrid>

      <StatsGrid columns={4} className="mb-6">
        <StatCard
          icon={DollarSign}
          label="Attendu (programme)"
          value={formatShortCurrency(globalStats.totalProgramExpected)}
          subValue="Toute la scolarite"
          color="violet"
        />
        <StatCard
          icon={CheckCircle}
          label="Total collecte"
          value={formatShortCurrency(globalStats.totalPaid)}
          subValue={`${globalStats.programCollectionRate.toFixed(1)}% du programme`}
          color="green"
        />
        <StatCard
          icon={TrendingDown}
          label="Reste (programme)"
          value={formatShortCurrency(Math.max(0, globalStats.totalProgramOutstanding))}
          subValue="Sur toute la scolarite"
          color="orange"
        />
        <StatCard
          icon={Users}
          label="Etudiants"
          value={globalStats.totalStudents}
          subValue={`${globalStats.statusCounts.paid} soldes, ${globalStats.statusCounts.partial} partiels`}
          color="blue"
        />
      </StatsGrid>

      {/* Collection Rate Gauge + Monthly Evolution */}
      <Grid columns={3} gap={6} className="mb-6">
        {/* Collection Rate Gauge */}
        <Card>
          <CardHeader>
            <Flex gap={2}>
              <PieChart size={16} className="text-[var(--accent-primary)]" />
              <CardTitle>Taux de recouvrement</CardTitle>
            </Flex>
          </CardHeader>
          <CardContent>
            <Flex direction="column" align="center" gap={4}>
              <CircularProgress
                value={globalStats.programCollectionRate}
                size={180}
                strokeWidth={14}
                color={globalStats.programCollectionRate >= 80 ? 'success' : globalStats.programCollectionRate >= 60 ? 'warning' : 'danger'}
              />
              <Stack gap={2} className="w-full">
                <Flex justify="between">
                  <Muted>Collecte</Muted>
                  <Badge variant="success">{formatShortCurrency(globalStats.totalPaid)}</Badge>
                </Flex>
                <Flex justify="between">
                  <Muted>Reste</Muted>
                  <Badge variant="warning">{formatShortCurrency(Math.max(0, globalStats.totalProgramOutstanding))}</Badge>
                </Flex>
              </Stack>
            </Flex>
          </CardContent>
        </Card>

        {/* Monthly Evolution Chart - Projection vs Real */}
        <Card className="col-span-2">
          <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
            <Inline gap={2}>
              <LineChart className="text-primary-600" size={14} />
              <Heading level={4}>Evolution mensuelle</Heading>
              <label className="flex items-center gap-2 ml-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showProjection}
                  onChange={(e) => setShowProjection(e.target.checked)}
                  className="w-3 h-3 rounded border-gray-300"
                />
                <Small className="text-violet-600">Afficher projection</Small>
              </label>
            </Inline>
            <Inline gap={3}>
              <Muted className="text-sm">
                {monthlyTrends.reduce((sum, m) => sum + m.count, 0)} paiements | {formatShortCurrency(monthlyTrends.reduce((sum, m) => sum + m.amount, 0))}
              </Muted>
              <button
                onClick={exportEvolutionData}
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
              >
                <Download size={14} />
                CSV
              </button>
            </Inline>
          </Flex>
          <Stack gap={4} className="p-5">
            {monthlyTrends.some(m => m.amount > 0 || m.projection > 0) ? (
              <>
                {/* Chart container with proper spacing */}
                <div className="flex flex-col">
                  {/* Bars area */}
                  <div className="flex gap-1 items-end px-2">
                    {monthlyTrends.map((month, i) => {
                      const maxAmount = Math.max(...monthlyTrends.map(m => Math.max(m.amount, showProjection ? m.projection : 0)));
                      const realHeight = maxAmount > 0 ? (month.amount / maxAmount) * 140 : 0;
                      const projHeight = showProjection && maxAmount > 0 ? (month.projection / maxAmount) * 140 : 0;
                      return (
                        <div key={i} className="flex-1 flex flex-col items-center min-w-0">
                          {/* Value label */}
                          <span className="text-[10px] text-gray-500 mb-1 truncate w-full text-center">
                            {month.amount > 0 ? formatShortCurrency(month.amount) : '\u00A0'}
                          </span>
                          {/* Bars container */}
                          <div className="w-full flex gap-0.5 items-end justify-center h-[140px]">
                            {/* Projection bar */}
                            {showProjection && projHeight > 0 && (
                              <div
                                className="flex-1 max-w-6 bg-violet-300 rounded-t-sm transition-all opacity-60 cursor-help"
                                style={{ height: `${Math.max(projHeight, 4)}px` }}
                                title={`Projection: ${formatCurrency(month.projection)}`}
                              />
                            )}
                            {/* Actual bar */}
                            <div
                              className={`flex-1 max-w-6 rounded-t-md transition-all cursor-help ${
                                realHeight > 0 ? 'bg-primary-600 hover:bg-primary-500' : 'bg-gray-100'
                              }`}
                              style={{ height: `${Math.max(realHeight, 4)}px` }}
                              title={realHeight > 0 ? `Reel: ${formatCurrency(month.amount)} (${month.count} paiements)` : 'Aucun paiement'}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {/* X-axis labels */}
                  <div className="flex gap-1 mt-2 px-2 border-t border-gray-100 pt-2">
                    {monthlyTrends.map((month, i) => (
                      <div key={i} className="flex-1 text-center min-w-0">
                        <span className="text-[10px] text-gray-500 truncate block">
                          {month.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Legend */}
                <Flex justify="center" gap={6}>
                  <Inline gap={2}>
                    <div className="w-3 h-3 bg-[var(--accent-primary)] rounded" />
                    <Small>Paiements recus</Small>
                  </Inline>
                  {showProjection && (
                    <Inline gap={2}>
                      <div className="w-3 h-3 bg-violet-300 rounded opacity-60" />
                      <Small>Echeances planifiees</Small>
                    </Inline>
                  )}
                </Flex>

                {/* Toggle table */}
                <button
                  onClick={() => setShowEvolutionTable(!showEvolutionTable)}
                  className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
                >
                  {showEvolutionTable ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  {showEvolutionTable ? 'Masquer' : 'Afficher'} les donnees
                </button>

                {showEvolutionTable && (
                  <Stack gap={0} className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-100">
                          <th className="text-left py-2 px-3 font-medium text-gray-700">Mois</th>
                          {showProjection && <th className="text-right py-2 px-3 font-medium text-violet-600">Projection</th>}
                          <th className="text-right py-2 px-3 font-medium text-gray-700">Reel</th>
                          <th className="text-right py-2 px-3 font-medium text-gray-700">Paiements</th>
                        </tr>
                      </thead>
                      <tbody>
                        {monthlyTrends.map((m, i) => (
                          <tr key={i} className="border-b border-gray-50 hover:bg-gray-50">
                            <td className="py-2 px-3"><Text variant="value">{m.label}</Text></td>
                            {showProjection && <td className="py-2 px-3 text-right"><Text className="text-violet-600">{formatShortCurrency(m.projection)}</Text></td>}
                            <td className="py-2 px-3 text-right"><Strong className="text-emerald-600">{formatShortCurrency(m.amount)}</Strong></td>
                            <td className="py-2 px-3 text-right"><Text variant="value">{m.count}</Text></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Stack>
                )}
              </>
            ) : (
              <Center className="py-12">
                <Caption>Aucun paiement sur les 12 derniers mois</Caption>
              </Center>
            )}
          </Stack>
        </Card>
      </Grid>

      {/* Students with Outstanding Balance - DataTable */}
      <Card>
        <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
          <Inline gap={2}>
            <AlertTriangle className="text-red-600" size={14} />
            <Heading level={4}>Etudiants avec impaye ({studentsWithOutstanding.length})</Heading>
          </Inline>
          <Inline gap={4}>
            <button
              onClick={exportStudentsList}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
            >
              <Download size={14} />
              Exporter CSV
            </button>
            <Caption>
              Page {currentPage} / {totalPages || 1}
            </Caption>
          </Inline>
        </Flex>
        <Stack gap={4} className="p-5">
          {currentStudents.length === 0 ? (
            <Center className="py-12">
              <Stack gap={2} align="center">
                <CheckCircle size={48} className="text-emerald-500" />
                <Caption>Aucun impaye - Tous les etudiants sont a jour!</Caption>
              </Stack>
            </Center>
          ) : (
            <Stack gap={6}>
              <Stack gap={0} className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Matricule</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Nom</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Prenom</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Promotion</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-700">Scolarite</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-700">Paye</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-700">Reste</th>
                      <th className="text-center py-3 px-4 font-medium text-gray-700">Progression</th>
                      <th className="text-center py-3 px-4 font-medium text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentStudents.map((student) => {
                      const percent = student.tuitionTotal > 0 ? (student.tuitionPaid / student.tuitionTotal) * 100 : 0;
                      return (
                        <tr key={student._id || student.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                          <td className="py-3 px-4"><Small className="font-mono">{student.matricule?.split('@')[0]}</Small></td>
                          <td className="py-3 px-4"><Strong>{student.lastName}</Strong></td>
                          <td className="py-3 px-4"><Text variant="body">{student.firstName}</Text></td>
                          <td className="py-3 px-4"><Text variant="body" muted>{student.promoName}</Text></td>
                          <td className="py-3 px-4 text-right"><Text variant="value">{formatShortCurrency(student.tuitionTotal)}</Text></td>
                          <td className="py-3 px-4 text-right"><Badge variant="success">{formatShortCurrency(student.tuitionPaid)}</Badge></td>
                          <td className="py-3 px-4 text-right"><Badge variant="error">{formatShortCurrency(student.outstanding)}</Badge></td>
                          <td className="py-3 px-4">
                            <div className="w-24 mx-auto">
                              <ProgressBar
                                value={percent}
                                max={100}
                                color={percent >= 80 ? 'success' : percent >= 50 ? 'warning' : 'danger'}
                                size="sm"
                              />
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => navigate(`/finance/students/${student._id || student.id}`)}
                            >
                              Voir
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </Stack>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                </div>
              )}
            </Stack>
          )}
        </Stack>
      </Card>
    </Page>
  );
}
