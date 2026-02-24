import { useMemo, useEffect } from 'react';
import { useApiStore } from '../../store/apiStore';
import { useURLFilter } from '../../hooks/useURLState';

export function formatCurrency(amount) {
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
}

export function formatShortCurrency(amount) {
  if (amount >= 1000000) return (amount / 1000000).toFixed(1) + 'M';
  if (amount >= 1000) return (amount / 1000).toFixed(0) + 'K';
  return amount.toString();
}

export default function useFinancialData() {
  const {
    students, promotions, payments, installments, cursus,
    loading, errors,
    fetchStudents, fetchPromotions, fetchPayments, fetchInstallments, fetchCursus,
  } = useApiStore();

  // Filters synced to URL
  const [selectedPromotion, setSelectedPromotion] = useURLFilter('promotion', 'all');
  const [selectedProgram, setSelectedProgram] = useURLFilter('program', 'all');
  const [selectedStatus, setSelectedStatus] = useURLFilter('status', 'all');
  const [selectedMethod, setSelectedMethod] = useURLFilter('method', 'all');

  useEffect(() => {
    fetchStudents();
    fetchPromotions();
    fetchPayments();
    fetchInstallments();
    fetchCursus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const programs = useMemo(() => {
    return cursus.map(c => ({ id: c._id || c.id, name: c.name }));
  }, [cursus]);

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
          const daysUntil = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
          if (daysUntil <= 30) {
            stats.upcoming.push({ ...inst, daysUntil });
          }
        }
      }
    });

    stats.overdue.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    stats.upcoming.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    return stats;
  }, [installments, currentAcademicYear]);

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
      count,
      amount: methodAmounts[method] || 0,
    })).sort((a, b) => b.amount - a.amount);
  }, [payments, selectedMethod]);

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

  const studentsWithOutstanding = useMemo(() => {
    return filteredStudents
      .filter(s => s.outstanding > 0)
      .sort((a, b) => b.outstanding - a.outstanding);
  }, [filteredStudents]);

  // Quick filter functions
  const applyQuickFilter = (filterType, value) => {
    if (filterType === 'status') {
      setSelectedStatus(selectedStatus === value ? 'all' : value);
    }
    if (filterType === 'promotion') {
      const promo = promotions.find(p => p.name === value);
      const promoId = String(promo?._id || promo?.id);
      setSelectedPromotion(selectedPromotion === promoId ? 'all' : promoId);
    }
    if (filterType === 'program') {
      const prog = cursus.find(c => c.name === value);
      const progId = String(prog?._id || prog?.id);
      setSelectedProgram(selectedProgram === progId ? 'all' : progId);
    }
    if (filterType === 'method') {
      setSelectedMethod(selectedMethod === value ? 'all' : value);
    }
  };

  const clearAllFilters = () => {
    setSelectedPromotion('all');
    setSelectedProgram('all');
    setSelectedStatus('all');
    setSelectedMethod('all');
  };

  // Export
  const exportToCSV = (data, filename) => {
    if (data.length === 0) return;
    const headers = Object.keys(data[0]).join(';');
    const rows = data.map(row => Object.values(row).join(';')).join('\n');
    const csvContent = '\uFEFF' + headers + '\n' + rows;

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

  return {
    // Data
    students, promotions, payments, enrichedStudents, filteredStudents,
    loading, errors,
    programs, cursus,
    currentAcademicYear,
    installmentStats,
    globalStats,
    distributionStats,
    filteredStats,
    paymentMethodStats,
    monthlyTrends,
    studentsWithOutstanding,
    // Filters
    selectedPromotion, setSelectedPromotion,
    selectedProgram, setSelectedProgram,
    selectedStatus, setSelectedStatus,
    selectedMethod, setSelectedMethod,
    // Actions
    applyQuickFilter,
    clearAllFilters,
    exportEvolutionData,
    exportStudentsList,
    fetchStudents,
    fetchPayments,
    fetchPromotions,
  };
}
