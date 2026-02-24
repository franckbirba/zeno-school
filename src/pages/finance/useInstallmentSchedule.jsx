import { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useURLFilter, useURLSearch, useURLPage } from '../../hooks/useURLState';
import {
  Calendar, AlertTriangle, CheckCircle, Clock, DollarSign, Edit2,
} from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import {
  Stack, Badge, Button, Muted, Text, Small, Strong, EntityLink,
} from '../../components/ui';
import { INSTALLMENT_STATUS_CONFIG } from '../../config/finance.constants';

export function formatCurrency(amount) {
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
}

export function formatShortCurrency(amount) {
  if (amount >= 1000000) return (amount / 1000000).toFixed(1) + 'M';
  if (amount >= 1000) return (amount / 1000).toFixed(0) + 'K';
  return amount.toString();
}

export default function useInstallmentSchedule() {
  const navigate = useNavigate();

  const {
    students, promotions, installments, loading, errors,
    fetchStudents, fetchPromotions, fetchInstallments,
    addInstallment, updateInstallment, rescheduleInstallment,
    markInstallmentPaid, cancelInstallment,
  } = useApiStore();

  // Filters synced to URL
  const [selectedPromotion, setSelectedPromotion] = useURLFilter('promotion', 'all');
  const [selectedStatus, setSelectedStatus] = useURLFilter('status', 'all');
  const [selectedYear, setSelectedYear] = useURLFilter('year', 'current');
  const [searchQuery, setSearchQuery] = useURLSearch('search');
  const [currentPage, setCurrentPage] = useURLPage(1);

  // UI State
  const [showFilters, setShowFilters] = useState(true);
  const [editingInstallment, setEditingInstallment] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const itemsPerPage = 25;

  // Current academic year
  const currentAcademicYear = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const startYear = month < 8 ? year - 1 : year;
    return `${startYear}-${startYear + 1}`;
  }, []);

  // Available academic years
  const academicYears = useMemo(() => {
    const years = new Set((installments || []).map(i => i.academicYear).filter(Boolean));
    if (!years.has(currentAcademicYear)) years.add(currentAcademicYear);
    return Array.from(years).sort().reverse();
  }, [installments, currentAcademicYear]);

  // Fetch data
  useEffect(() => {
    fetchStudents();
    fetchPromotions();
    fetchInstallments();
  }, [fetchStudents, fetchPromotions, fetchInstallments]);

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedPromotion, selectedStatus, selectedYear, searchQuery]);

  // Enrich installments with student data
  const enrichedInstallments = useMemo(() => {
    return (installments || []).map(inst => {
      const student = students.find(s =>
        String(s._id || s.id) === String(inst.studentId?._id || inst.studentId)
      );
      const promo = student ? promotions.find(p =>
        String(p._id || p.id) === String(student.promotionId)
      ) : null;

      const dueDate = new Date(inst.dueDate);
      const now = new Date();
      const daysUntil = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));

      return {
        ...inst, student, promo,
        studentName: student ? `${student.firstName} ${student.lastName}` : 'Inconnu',
        promoName: promo?.name || 'N/A',
        daysUntil,
        isOverdue: daysUntil < 0 && (inst.status === 'pending' || inst.status === 'partial'),
      };
    });
  }, [installments, students, promotions]);

  // Filter installments
  const filteredInstallments = useMemo(() => {
    const targetYear = selectedYear === 'current' ? currentAcademicYear : selectedYear;

    return enrichedInstallments.filter(inst => {
      if (selectedYear !== 'all' && inst.academicYear !== targetYear) return false;
      if (selectedPromotion !== 'all') {
        const studentPromoId = inst.student?.promotionId;
        if (String(studentPromoId) !== String(selectedPromotion)) return false;
      }
      if (selectedStatus !== 'all' && inst.status !== selectedStatus) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchName = inst.studentName.toLowerCase().includes(query);
        const matchMatricule = inst.student?.matricule?.toLowerCase().includes(query);
        if (!matchName && !matchMatricule) return false;
      }
      return true;
    }).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  }, [enrichedInstallments, selectedPromotion, selectedStatus, selectedYear, searchQuery, currentAcademicYear]);

  // Statistics
  const stats = useMemo(() => {
    const byStatus = { pending: 0, paid: 0, partial: 0, late: 0, cancelled: 0 };
    const byStatusAmount = { pending: 0, paid: 0, partial: 0, late: 0, cancelled: 0 };
    let overdue = 0;
    let overdueAmount = 0;

    filteredInstallments.forEach(inst => {
      byStatus[inst.status] = (byStatus[inst.status] || 0) + 1;
      byStatusAmount[inst.status] = (byStatusAmount[inst.status] || 0) + (inst.amount || 0);
      if (inst.isOverdue) {
        overdue++;
        overdueAmount += inst.amount || 0;
      }
    });

    return {
      total: filteredInstallments.length,
      totalAmount: filteredInstallments.reduce((sum, i) => sum + (i.amount || 0), 0),
      byStatus, byStatusAmount, overdue, overdueAmount,
    };
  }, [filteredInstallments]);

  // Pagination
  const totalPages = Math.ceil(filteredInstallments.length / itemsPerPage);

  // Column definitions
  const installmentColumns = useMemo(() => [
    {
      key: 'studentName', label: 'Etudiant', sortable: true,
      render: (value, row) => (
        <Stack gap={0}>
          <EntityLink type="student" id={row.student?._id || row.student?.id} label={row.studentName} variant="plain" className="font-semibold" />
          <Muted className="text-xs font-mono">{row.student?.matricule?.split('@')[0]}</Muted>
        </Stack>
      ),
    },
    { key: 'promoName', label: 'Promotion', sortable: true, muted: true },
    {
      key: 'installmentNumber', label: '#', align: 'center', sortable: true,
      render: (value) => <Badge variant="default">#{value}</Badge>,
    },
    {
      key: 'dueDate', label: 'Echeance', sortable: true,
      render: (value, row) => (
        <Stack gap={0}>
          <Text variant="value">{new Date(row.dueDate).toLocaleDateString('fr-FR')}</Text>
          {row.isOverdue && <Small className="text-red-600">{Math.abs(row.daysUntil)}j de retard</Small>}
          {!row.isOverdue && row.daysUntil >= 0 && row.daysUntil <= 7 && row.status === 'pending' && (
            <Small className="text-amber-600">{row.daysUntil}j restants</Small>
          )}
        </Stack>
      ),
    },
    {
      key: 'amount', label: 'Montant', align: 'right', sortable: true,
      render: (value) => <Strong>{formatShortCurrency(value)}</Strong>,
    },
    {
      key: 'paidAmount', label: 'Paye', align: 'right', sortable: true,
      render: (value) => value > 0 ? <Badge variant="success">{formatShortCurrency(value)}</Badge> : <Muted>-</Muted>,
    },
    {
      key: 'status', label: 'Statut', align: 'center', sortable: true,
      render: (value, row) => {
        const cfg = INSTALLMENT_STATUS_CONFIG[row.status] || INSTALLMENT_STATUS_CONFIG.pending;
        const StatusIcon = cfg.icon;
        return <Badge variant={cfg.variant}><StatusIcon size={12} className="mr-1" />{cfg.label}</Badge>;
      },
    },
    {
      key: '_actions', label: 'Actions', align: 'center',
      render: (value, row) => (
        <Button variant="ghost" size="sm" icon={Edit2} onClick={() => setEditingInstallment(row)}>Modifier</Button>
      ),
    },
  ], [setEditingInstallment]);

  // Handlers
  const handleSave = useCallback(async (id, action, data) => {
    if (action === 'reschedule') await rescheduleInstallment(id, data.newDueDate, data.notes);
    else await updateInstallment(id, data);
    fetchInstallments();
  }, [rescheduleInstallment, updateInstallment, fetchInstallments]);

  const handleMarkPaid = useCallback(async (id, data) => {
    await markInstallmentPaid(id, data);
    fetchInstallments();
  }, [markInstallmentPaid, fetchInstallments]);

  const handleCancel = useCallback(async (id, notes) => {
    await cancelInstallment(id, notes);
    fetchInstallments();
  }, [cancelInstallment, fetchInstallments]);

  const handleCreate = useCallback(async (data) => {
    await addInstallment({ ...data, status: 'pending' });
    fetchInstallments();
  }, [addInstallment, fetchInstallments]);

  const clearFilters = () => {
    setSelectedPromotion('all');
    setSelectedStatus('all');
    setSelectedYear('current');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const exportToCSV = () => {
    const data = filteredInstallments.map(inst => ({
      'Etudiant': inst.studentName,
      'Matricule': inst.student?.matricule || '',
      'Promotion': inst.promoName,
      'Annee': inst.academicYear,
      'Echeance': inst.installmentNumber,
      'Date': new Date(inst.dueDate).toLocaleDateString('fr-FR'),
      'Montant': inst.amount,
      'Paye': inst.paidAmount || 0,
      'Statut': INSTALLMENT_STATUS_CONFIG[inst.status]?.label || inst.status,
    }));

    if (data.length === 0) return;
    const headers = Object.keys(data[0]).join(';');
    const rows = data.map(row => Object.values(row).join(';')).join('\n');
    const csvContent = '\uFEFF' + headers + '\n' + rows;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `echeancier-${selectedYear === 'current' ? currentAcademicYear : selectedYear}.csv`;
    link.click();
  };

  // Promotion options for Select (with options prop)
  const promotionOptions = [
    { value: 'all', label: 'Toutes' },
    ...promotions.map(p => ({ value: p._id || p.id, label: p.name })),
  ];

  // Year options for Select
  const yearOptions = [
    { value: 'current', label: `${currentAcademicYear} (actuelle)` },
    { value: 'all', label: 'Toutes' },
    ...academicYears.filter(y => y !== currentAcademicYear).map(year => ({ value: year, label: year })),
  ];

  // Status options for Select
  const statusOptions = [
    { value: 'all', label: 'Tous' },
    ...Object.entries(INSTALLMENT_STATUS_CONFIG).map(([key, config]) => ({ value: key, label: config.label })),
  ];

  const hasActiveFilters = selectedPromotion !== 'all' || selectedStatus !== 'all' || selectedYear !== 'current' || searchQuery;

  return {
    navigate,
    // Data
    students, promotions, installments, loading, errors,
    filteredInstallments, stats,
    fetchInstallments,
    // Filters
    selectedPromotion, setSelectedPromotion,
    selectedStatus, setSelectedStatus,
    selectedYear, setSelectedYear,
    searchQuery, setSearchQuery,
    showFilters, setShowFilters,
    hasActiveFilters, clearFilters,
    promotionOptions, yearOptions, statusOptions,
    // Pagination
    currentPage, setCurrentPage, totalPages, itemsPerPage,
    // Table
    installmentColumns,
    // Modals
    editingInstallment, setEditingInstallment,
    showCreateModal, setShowCreateModal,
    currentAcademicYear,
    // Handlers
    handleSave, handleMarkPaid, handleCancel, handleCreate,
    exportToCSV,
  };
}
