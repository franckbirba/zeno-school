/**
 * InstallmentSchedule - View and manage payment installments (echeancier)
 *
 * Features:
 * - View all installments by student/promotion/academic year
 * - Filter by status, promotion, date range
 * - Edit installments (reschedule, modify amount)
 * - Mark installments as paid
 * - Cancel installments
 * - Deep-linking and pagination
 * - Export to CSV
 */

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Calendar, CalendarClock, Users, AlertTriangle, CheckCircle, Clock,
  Download, Edit2, X, DollarSign, ChevronDown, ChevronUp,
  RotateCcw, Search, ArrowLeft, Save, Trash2
} from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import {
  Page, PageHeader,
  StatCard, StatsGrid,
  Card, CardHeader, CardTitle, CardContent,
  Stack, Flex, Inline,
  Button, Badge, Select, Input,
  DataTable, ProgressBar,
  EmptyState, LoadingState,
  Modal, Pagination,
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

// Installment status config
const INSTALLMENT_STATUS_CONFIG = {
  pending: { label: 'En attente', color: 'bg-blue-500', variant: 'info', icon: Clock },
  paid: { label: 'Paye', color: 'bg-emerald-500', variant: 'success', icon: CheckCircle },
  partial: { label: 'Partiel', color: 'bg-amber-500', variant: 'warning', icon: DollarSign },
  late: { label: 'En retard', color: 'bg-red-500', variant: 'error', icon: AlertTriangle },
  cancelled: { label: 'Annule', color: 'bg-gray-500', variant: 'default', icon: X },
};

// Create Installment Modal
function CreateInstallmentModal({ isOpen, onClose, students, promotions, onSave, academicYear }) {
  const [formData, setFormData] = useState({
    studentId: '',
    dueDate: new Date().toISOString().split('T')[0],
    amount: 0,
    installmentNumber: 1,
    academicYear: academicYear,
    notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Filter students by search
  const filteredStudents = useMemo(() => {
    if (!searchQuery || searchQuery.length < 2) return [];
    const query = searchQuery.toLowerCase();
    return students
      .filter(s => {
        const name = `${s.firstName} ${s.lastName}`.toLowerCase();
        const matricule = (s.matricule || '').toLowerCase();
        return name.includes(query) || matricule.includes(query);
      })
      .slice(0, 10);
  }, [students, searchQuery]);

  const selectedStudent = students.find(s => String(s._id || s.id) === formData.studentId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.studentId || !formData.dueDate || formData.amount <= 0) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }
    setLoading(true);
    try {
      await onSave(formData);
      onClose();
    } catch (error) {
      console.error('Failed to create installment:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Nouvelle echeance"
      subtitle="Creer une echeance de paiement"
      size="md"
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          {/* Student search */}
          <Stack gap={2}>
            <Label>Etudiant *</Label>
            {selectedStudent ? (
              <Card className="border-emerald-200 bg-emerald-50">
                <CardContent className="py-3">
                  <Flex justify="between" align="center">
                    <Stack gap={0}>
                      <Text className="font-medium">
                        {selectedStudent.firstName} {selectedStudent.lastName}
                      </Text>
                      <Muted className="text-xs">{selectedStudent.matricule}</Muted>
                    </Stack>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setFormData(prev => ({ ...prev, studentId: '' }));
                        setSearchQuery('');
                      }}
                    >
                      <X size={14} />
                    </Button>
                  </Flex>
                </CardContent>
              </Card>
            ) : (
              <div className="relative">
                <Input
                  placeholder="Rechercher un etudiant..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  icon={Search}
                />
                {filteredStudents.length > 0 && (
                  <div className="absolute z-10 top-full left-0 right-0 mt-1 bg-white border rounded-lg shadow-lg max-h-48 overflow-y-auto">
                    {filteredStudents.map(student => (
                      <button
                        key={student._id || student.id}
                        type="button"
                        className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center gap-3"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, studentId: String(student._id || student.id) }));
                          setSearchQuery('');
                        }}
                      >
                        <div className="w-8 h-8 rounded-full bg-[var(--accent-primary)]/10 flex items-center justify-center">
                          <span className="text-xs font-medium text-[var(--accent-primary)]">
                            {student.firstName?.[0]}{student.lastName?.[0]}
                          </span>
                        </div>
                        <div>
                          <Text className="font-medium">{student.firstName} {student.lastName}</Text>
                          <Muted className="text-xs">{student.matricule}</Muted>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Stack>

          <Flex gap={4}>
            {/* Due Date */}
            <Stack gap={2} className="flex-1">
              <Label>Date d'echeance *</Label>
              <Input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                required
              />
            </Stack>

            {/* Amount */}
            <Stack gap={2} className="flex-1">
              <Label>Montant (FCFA) *</Label>
              <Input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                min={0}
                required
              />
            </Stack>
          </Flex>

          <Flex gap={4}>
            {/* Installment Number */}
            <Stack gap={2} className="flex-1">
              <Label>N° echeance</Label>
              <Input
                type="number"
                value={formData.installmentNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, installmentNumber: parseInt(e.target.value) || 1 }))}
                min={1}
              />
            </Stack>

            {/* Academic Year */}
            <Stack gap={2} className="flex-1">
              <Label>Annee academique</Label>
              <Input
                value={formData.academicYear}
                onChange={(e) => setFormData(prev => ({ ...prev, academicYear: e.target.value }))}
              />
            </Stack>
          </Flex>

          {/* Notes */}
          <Stack gap={2}>
            <Label>Notes</Label>
            <Input
              as="textarea"
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Notes optionnelles..."
            />
          </Stack>

          {/* Actions */}
          <Flex justify="end" gap={3} className="pt-4 border-t">
            <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
              Annuler
            </Button>
            <Button type="submit" variant="primary-solid" disabled={loading || !formData.studentId}>
              {loading ? 'Creation...' : 'Creer echeance'}
            </Button>
          </Flex>
        </Stack>
      </form>
    </Modal>
  );
}

// Edit Installment Modal
function EditInstallmentModal({ isOpen, onClose, installment, onSave, onMarkPaid, onCancel }) {
  const [formData, setFormData] = useState({
    dueDate: '',
    amount: 0,
    notes: '',
  });
  const [action, setAction] = useState('edit'); // 'edit', 'markPaid', 'cancel'
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (installment) {
      setFormData({
        dueDate: installment.dueDate ? new Date(installment.dueDate).toISOString().split('T')[0] : '',
        amount: installment.amount || 0,
        notes: installment.notes || '',
      });
      setAction('edit');
    }
  }, [installment]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (action === 'markPaid') {
        await onMarkPaid(installment._id || installment.id, {
          paidAmount: formData.amount,
          createPayment: true,
        });
      } else if (action === 'cancel') {
        await onCancel(installment._id || installment.id, formData.notes);
      } else {
        // Reschedule if date changed
        const originalDate = new Date(installment.dueDate).toISOString().split('T')[0];
        if (formData.dueDate !== originalDate) {
          await onSave(installment._id || installment.id, 'reschedule', {
            newDueDate: formData.dueDate,
            notes: formData.notes,
          });
        } else {
          // Update other fields
          await onSave(installment._id || installment.id, 'update', {
            amount: formData.amount,
            notes: formData.notes,
          });
        }
      }
      onClose();
    } catch (error) {
      console.error('Failed to update installment:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!installment) return null;

  const statusConfig = INSTALLMENT_STATUS_CONFIG[installment.status] || INSTALLMENT_STATUS_CONFIG.pending;
  const canEdit = installment.status !== 'paid' && installment.status !== 'cancelled';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Echeance #${installment.installmentNumber}`}
      subtitle={installment.academicYear}
      size="md"
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={6}>
          {/* Status */}
          <Flex justify="between" align="center" className="pb-4 border-b">
            <Stack gap={1}>
              <Muted>Statut actuel</Muted>
              <Badge variant={statusConfig.variant} size="lg">{statusConfig.label}</Badge>
            </Stack>
            <Stack gap={1} className="text-right">
              <Muted>Montant</Muted>
              <Strong className="text-xl">{formatCurrency(installment.amount)}</Strong>
            </Stack>
          </Flex>

          {/* Action selector */}
          {canEdit && (
            <Stack gap={2}>
              <Label>Action</Label>
              <Flex gap={2}>
                <Button
                  type="button"
                  variant={action === 'edit' ? 'primary-solid' : 'secondary'}
                  size="sm"
                  onClick={() => setAction('edit')}
                >
                  <Edit2 size={14} className="mr-1" /> Modifier
                </Button>
                <Button
                  type="button"
                  variant={action === 'markPaid' ? 'primary-solid' : 'secondary'}
                  size="sm"
                  onClick={() => setAction('markPaid')}
                >
                  <CheckCircle size={14} className="mr-1" /> Marquer paye
                </Button>
                <Button
                  type="button"
                  variant={action === 'cancel' ? 'error' : 'ghost'}
                  size="sm"
                  onClick={() => setAction('cancel')}
                >
                  <X size={14} className="mr-1" /> Annuler
                </Button>
              </Flex>
            </Stack>
          )}

          {/* Edit form */}
          {action === 'edit' && canEdit && (
            <>
              <Stack gap={2}>
                <Label>Date d'echeance</Label>
                <Input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, dueDate: e.target.value }))}
                />
                {formData.dueDate !== new Date(installment.dueDate).toISOString().split('T')[0] && (
                  <Muted className="text-xs text-amber-600">
                    La date sera modifiee (originale: {new Date(installment.originalDueDate || installment.dueDate).toLocaleDateString('fr-FR')})
                  </Muted>
                )}
              </Stack>

              <Stack gap={2}>
                <Label>Montant (FCFA)</Label>
                <Input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                />
              </Stack>
            </>
          )}

          {/* Mark paid form */}
          {action === 'markPaid' && (
            <Stack gap={2}>
              <Label>Montant paye (FCFA)</Label>
              <Input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
              />
              <Muted className="text-xs">
                Un paiement valide sera cree automatiquement pour ce montant.
              </Muted>
            </Stack>
          )}

          {/* Cancel confirmation */}
          {action === 'cancel' && (
            <Card className="border-red-200 bg-red-50">
              <CardContent className="py-3">
                <Stack gap={2}>
                  <Text className="text-red-700">
                    Cette echeance sera annulee. Cette action est irreversible.
                  </Text>
                </Stack>
              </CardContent>
            </Card>
          )}

          {/* Notes */}
          <Stack gap={2}>
            <Label>Notes</Label>
            <Input
              as="textarea"
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Raison de la modification..."
            />
          </Stack>

          {/* Actions */}
          <Flex justify="end" gap={3} className="pt-4 border-t">
            <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
              Annuler
            </Button>
            {canEdit && (
              <Button
                type="submit"
                variant={action === 'cancel' ? 'error' : 'primary-solid'}
                disabled={loading}
              >
                {loading ? 'Enregistrement...' : action === 'cancel' ? 'Confirmer annulation' : 'Enregistrer'}
              </Button>
            )}
          </Flex>
        </Stack>
      </form>
    </Modal>
  );
}

export default function InstallmentSchedule() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    students,
    promotions,
    installments,
    loading,
    errors,
    fetchStudents,
    fetchPromotions,
    fetchInstallments,
    addInstallment,
    updateInstallment,
    rescheduleInstallment,
    markInstallmentPaid,
    cancelInstallment,
  } = useApiStore();

  // Filters from URL
  const [selectedPromotion, setSelectedPromotion] = useState(searchParams.get('promotion') || 'all');
  const [selectedStatus, setSelectedStatus] = useState(searchParams.get('status') || 'all');
  const [selectedYear, setSelectedYear] = useState(searchParams.get('year') || 'current');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');

  // UI State
  const [showFilters, setShowFilters] = useState(true);
  const [editingInstallment, setEditingInstallment] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 25;

  // Determine current academic year
  const currentAcademicYear = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const startYear = month < 8 ? year - 1 : year;
    return `${startYear}-${startYear + 1}`;
  }, []);

  // Available academic years from installments
  const academicYears = useMemo(() => {
    const years = new Set((installments || []).map(i => i.academicYear).filter(Boolean));
    if (!years.has(currentAcademicYear)) years.add(currentAcademicYear);
    return Array.from(years).sort().reverse();
  }, [installments, currentAcademicYear]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (selectedPromotion !== 'all') params.set('promotion', selectedPromotion);
    if (selectedStatus !== 'all') params.set('status', selectedStatus);
    if (selectedYear !== 'current') params.set('year', selectedYear);
    if (searchQuery) params.set('search', searchQuery);
    setSearchParams(params, { replace: true });
  }, [selectedPromotion, selectedStatus, selectedYear, searchQuery, setSearchParams]);

  // Fetch data
  useEffect(() => {
    fetchStudents();
    fetchPromotions();
    fetchInstallments();
  }, [fetchStudents, fetchPromotions, fetchInstallments]);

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
        ...inst,
        student,
        promo,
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
      // Year filter
      if (selectedYear !== 'all' && inst.academicYear !== targetYear) return false;

      // Promotion filter
      if (selectedPromotion !== 'all') {
        const studentPromoId = inst.student?.promotionId;
        if (String(studentPromoId) !== String(selectedPromotion)) return false;
      }

      // Status filter
      if (selectedStatus !== 'all' && inst.status !== selectedStatus) return false;

      // Search filter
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
      byStatus,
      byStatusAmount,
      overdue,
      overdueAmount,
    };
  }, [filteredInstallments]);

  // Pagination
  const totalPages = Math.ceil(filteredInstallments.length / itemsPerPage);
  const currentInstallments = filteredInstallments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Handlers
  const handleSave = useCallback(async (id, action, data) => {
    if (action === 'reschedule') {
      await rescheduleInstallment(id, data.newDueDate, data.notes);
    } else {
      await updateInstallment(id, data);
    }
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
    await addInstallment({
      ...data,
      status: 'pending',
    });
    fetchInstallments();
  }, [addInstallment, fetchInstallments]);

  const clearFilters = () => {
    setSelectedPromotion('all');
    setSelectedStatus('all');
    setSelectedYear('current');
    setSearchQuery('');
    setCurrentPage(1);
  };

  // Export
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
    const csvContent = headers + '\n' + rows;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `echeancier-${selectedYear === 'current' ? currentAcademicYear : selectedYear}.csv`;
    link.click();
  };

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedPromotion, selectedStatus, selectedYear, searchQuery]);

  // Loading
  if (loading.installments || loading.students || loading.promotions) {
    return (
      <Page>
        <LoadingState
          message="Chargement de l'echeancier..."
        />
      </Page>
    );
  }

  // Error
  if (errors.installments) {
    return (
      <Page>
        <EmptyState
          icon={AlertTriangle}
          title="Erreur de chargement"
          description={errors.installments}
          action={fetchInstallments}
          actionLabel="Reessayer"
        />
      </Page>
    );
  }

  const hasActiveFilters = selectedPromotion !== 'all' || selectedStatus !== 'all' || selectedYear !== 'current' || searchQuery;

  return (
    <Page>
      {/* Header */}
      <PageHeader
        title="Echeancier"
        subtitle={`Gestion des echeances de paiement - ${stats.total} echeances`}
        actions={
          <Flex gap={2}>
            <Button variant="secondary" icon={Download} onClick={exportToCSV}>
              Exporter CSV
            </Button>
            <Button variant="secondary" onClick={() => navigate('/finance/import')}>
              Importer echeancier
            </Button>
            <Button variant="primary-solid" onClick={() => setShowCreateModal(true)}>
              + Nouvelle echeance
            </Button>
          </Flex>
        }
      />

      {/* Stats */}
      <StatsGrid columns={5} className="mb-6">
        <StatCard
          icon={Calendar}
          label="Total echeances"
          value={stats.total}
          subValue={formatShortCurrency(stats.totalAmount)}
          color="blue"
        />
        <StatCard
          icon={CheckCircle}
          label="Payees"
          value={stats.byStatus.paid}
          subValue={formatShortCurrency(stats.byStatusAmount.paid)}
          color="green"
        />
        <StatCard
          icon={Clock}
          label="En attente"
          value={stats.byStatus.pending}
          subValue={formatShortCurrency(stats.byStatusAmount.pending)}
          color="violet"
        />
        <StatCard
          icon={AlertTriangle}
          label="En retard"
          value={stats.overdue}
          subValue={formatShortCurrency(stats.overdueAmount)}
          color="red"
        />
        <StatCard
          icon={DollarSign}
          label="Partielles"
          value={stats.byStatus.partial}
          subValue={formatShortCurrency(stats.byStatusAmount.partial)}
          color="amber"
        />
      </StatsGrid>

      {/* Filters */}
      <Card className="mb-6">
        <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
          <Inline gap={2}>
            <Search size={16} className="text-[var(--accent-primary)]" />
            <Heading level={4}>Filtres</Heading>
            {hasActiveFilters && (
              <Badge variant="info">{filteredInstallments.length} resultats</Badge>
            )}
          </Inline>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
          >
            {showFilters ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {showFilters ? 'Masquer' : 'Afficher'}
          </button>
        </Flex>

        {showFilters && (
          <Stack gap={4} className="p-5">
            <Flex wrap gap={4} align="end">
              {/* Search */}
              <Stack gap={1} className="flex-1 min-w-[200px]">
                <Label>Rechercher</Label>
                <Input
                  placeholder="Nom ou matricule..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  icon={Search}
                />
              </Stack>

              {/* Year */}
              <Stack gap={1}>
                <Label>Annee academique</Label>
                <Select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                >
                  <option value="current">{currentAcademicYear} (actuelle)</option>
                  <option value="all">Toutes</option>
                  {academicYears.filter(y => y !== currentAcademicYear).map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </Select>
              </Stack>

              {/* Promotion */}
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

              {/* Status */}
              <Stack gap={1}>
                <Label>Statut</Label>
                <Select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                >
                  <option value="all">Tous</option>
                  {Object.entries(INSTALLMENT_STATUS_CONFIG).map(([key, config]) => (
                    <option key={key} value={key}>{config.label}</option>
                  ))}
                </Select>
              </Stack>

              {hasActiveFilters && (
                <Button variant="ghost" icon={RotateCcw} onClick={clearFilters}>
                  Reinitialiser
                </Button>
              )}
            </Flex>
          </Stack>
        )}
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <Flex justify="between" align="center">
            <CardTitle>Liste des echeances</CardTitle>
            <Caption>Page {currentPage} / {totalPages || 1}</Caption>
          </Flex>
        </CardHeader>
        <CardContent>
          {filteredInstallments.length === 0 ? (
            <Center className="py-12">
              <Stack gap={4} align="center">
                <CalendarClock size={48} className="text-gray-300" />
                {(installments || []).length === 0 && !hasActiveFilters ? (
                  <>
                    <Stack gap={1} align="center">
                      <Text className="font-medium">Aucune echeance enregistree</Text>
                      <Caption className="text-center max-w-md">
                        Importez un fichier CSV d'echeancier ou creez des echeances manuellement pour commencer.
                      </Caption>
                    </Stack>
                    <Flex gap={2}>
                      <Button variant="secondary" onClick={() => navigate('/finance/import')}>
                        Importer echeancier
                      </Button>
                      <Button variant="primary-solid" onClick={() => setShowCreateModal(true)}>
                        + Nouvelle echeance
                      </Button>
                    </Flex>
                  </>
                ) : (
                  <>
                    <Caption>Aucune echeance trouvee pour ces filtres</Caption>
                    {hasActiveFilters && (
                      <Button variant="ghost" size="sm" onClick={clearFilters}>
                        Reinitialiser les filtres
                      </Button>
                    )}
                  </>
                )}
              </Stack>
            </Center>
          ) : (
            <Stack gap={6}>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Etudiant</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Promotion</th>
                      <th className="text-center py-3 px-4 font-medium text-gray-700">#</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Echeance</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-700">Montant</th>
                      <th className="text-right py-3 px-4 font-medium text-gray-700">Paye</th>
                      <th className="text-center py-3 px-4 font-medium text-gray-700">Statut</th>
                      <th className="text-center py-3 px-4 font-medium text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentInstallments.map((inst) => {
                      const statusConfig = INSTALLMENT_STATUS_CONFIG[inst.status] || INSTALLMENT_STATUS_CONFIG.pending;
                      const StatusIcon = statusConfig.icon;
                      return (
                        <tr
                          key={inst._id || inst.id}
                          className={`border-b border-gray-50 hover:bg-gray-50 transition-colors ${
                            inst.isOverdue ? 'bg-red-50/50' : ''
                          }`}
                        >
                          <td className="py-3 px-4">
                            <Stack gap={0}>
                              <Strong>{inst.studentName}</Strong>
                              <Muted className="text-xs font-mono">{inst.student?.matricule?.split('@')[0]}</Muted>
                            </Stack>
                          </td>
                          <td className="py-3 px-4">
                            <Text variant="body" muted>{inst.promoName}</Text>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <Badge variant="default">#{inst.installmentNumber}</Badge>
                          </td>
                          <td className="py-3 px-4">
                            <Stack gap={0}>
                              <Text variant="value">
                                {new Date(inst.dueDate).toLocaleDateString('fr-FR')}
                              </Text>
                              {inst.isOverdue && (
                                <Small className="text-red-600">{Math.abs(inst.daysUntil)}j de retard</Small>
                              )}
                              {!inst.isOverdue && inst.daysUntil >= 0 && inst.daysUntil <= 7 && inst.status === 'pending' && (
                                <Small className="text-amber-600">{inst.daysUntil}j restants</Small>
                              )}
                            </Stack>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <Strong>{formatShortCurrency(inst.amount)}</Strong>
                          </td>
                          <td className="py-3 px-4 text-right">
                            {inst.paidAmount > 0 ? (
                              <Badge variant="success">{formatShortCurrency(inst.paidAmount)}</Badge>
                            ) : (
                              <Muted>-</Muted>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <Badge variant={statusConfig.variant}>
                              <StatusIcon size={12} className="mr-1" />
                              {statusConfig.label}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <Button
                              variant="ghost"
                              size="sm"
                              icon={Edit2}
                              onClick={() => setEditingInstallment(inst)}
                            >
                              Modifier
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pt-6 border-t border-gray-100">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                </div>
              )}
            </Stack>
          )}
        </CardContent>
      </Card>

      {/* Edit Modal */}
      <EditInstallmentModal
        isOpen={!!editingInstallment}
        onClose={() => setEditingInstallment(null)}
        installment={editingInstallment}
        onSave={handleSave}
        onMarkPaid={handleMarkPaid}
        onCancel={handleCancel}
      />

      {/* Create Modal */}
      <CreateInstallmentModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        students={students}
        promotions={promotions}
        onSave={handleCreate}
        academicYear={currentAcademicYear}
      />
    </Page>
  );
}
