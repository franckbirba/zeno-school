import React, { useState, useMemo, useEffect } from 'react';
import {
  DollarSign, CreditCard, Wallet, Receipt, TrendingUp, TrendingDown,
  Users, AlertTriangle, CheckCircle, Clock, Search, Filter,
  Download, Plus, Eye, Bell, Calendar,
  BarChart3, PieChart, X, Mail, Phone, Smartphone, Building2, Banknote
} from 'lucide-react';
import { useApiStore } from '../store/apiStore';
import { exportPaymentsToExcel } from '../utils/exportUtils';
import { StatCard, LoadingSpinner } from '../components/ui';

const PAYMENT_STATUS = {
  paid: { label: 'Solde', color: 'bg-emerald-500/10 text-emerald-600', dot: 'bg-emerald-500' },
  partial: { label: 'Partiel', color: 'bg-amber-500/10 text-amber-600', dot: 'bg-amber-500' },
  late: { label: 'En retard', color: 'bg-red-500/10 text-red-600', dot: 'bg-red-500' },
};

const PAYMENT_METHODS = {
  mobile_money: { label: 'Mobile Money', icon: Smartphone },
  bank_transfer: { label: 'Virement', icon: Building2 },
  cash: { label: 'Especes', icon: Banknote },
  card: { label: 'Carte', icon: CreditCard },
};

function formatCurrency(amount) {
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
}

function formatShortCurrency(amount) {
  if (amount >= 1000000) return (amount / 1000000).toFixed(1) + 'M';
  if (amount >= 1000) return (amount / 1000).toFixed(0) + 'K';
  return amount.toString();
}

function StatusBadge({ status }) {
  const config = PAYMENT_STATUS[status];
  if (!config) return null;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}

function ProgressBar({ value, max, colorClass }) {
  const percent = Math.min((value / max) * 100, 100);
  return (
    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full ${colorClass}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

function PromoFinanceCard({ promo, students }) {
  const promoStudents = students.filter(s => s.promotionId === (promo._id || promo.id));
  const totalExpected = promoStudents.reduce((sum, s) => sum + s.tuitionTotal, 0);
  const totalPaid = promoStudents.reduce((sum, s) => sum + s.tuitionPaid, 0);
  const paidFull = promoStudents.filter(s => s.tuitionStatus === 'paid').length;
  const partial = promoStudents.filter(s => s.tuitionStatus === 'partial').length;
  const late = promoStudents.filter(s => s.tuitionStatus === 'late').length;

  const collectionRate = totalExpected > 0 ? (totalPaid / totalExpected) * 100 : 0;

  return (
    <div className="border border-gray-100 rounded-lg p-5 hover:border-gray-200 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="font-semibold text-gray-900">{promo.name}</h3>
          <p className="text-xs text-gray-400 uppercase tracking-wide">{promoStudents.length} etudiants</p>
        </div>
        <span className={`text-xl font-bold ${collectionRate >= 80 ? 'text-emerald-600' : collectionRate >= 60 ? 'text-amber-600' : 'text-red-600'}`}>
          {collectionRate.toFixed(0)}%
        </span>
      </div>

      <ProgressBar
        value={totalPaid}
        max={totalExpected}
        colorClass={collectionRate >= 80 ? 'bg-emerald-500' : collectionRate >= 60 ? 'bg-amber-500' : 'bg-red-500'}
      />

      <div className="grid grid-cols-3 gap-2 mt-4 text-center">
        <div className="py-2 border-b border-emerald-200">
          <p className="text-lg font-bold text-emerald-600">{paidFull}</p>
          <p className="text-xs text-gray-400 uppercase tracking-wide">Soldes</p>
        </div>
        <div className="py-2 border-b border-amber-200">
          <p className="text-lg font-bold text-amber-600">{partial}</p>
          <p className="text-xs text-gray-400 uppercase tracking-wide">Partiels</p>
        </div>
        <div className="py-2 border-b border-red-200">
          <p className="text-lg font-bold text-red-600">{late}</p>
          <p className="text-xs text-gray-400 uppercase tracking-wide">Retard</p>
        </div>
      </div>

      <div className="mt-4 pt-3 space-y-1 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-500">Attendu</span>
          <span className="font-medium text-gray-900">{formatShortCurrency(totalExpected)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Collecte</span>
          <span className="font-medium text-emerald-600">{formatShortCurrency(totalPaid)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500">Reste</span>
          <span className="font-medium text-amber-600">{formatShortCurrency(totalExpected - totalPaid)}</span>
        </div>
      </div>
    </div>
  );
}

function AddPaymentModal({ student, onClose, onSave }) {
  const [formData, setFormData] = useState({
    amount: '',
    method: 'mobile_money',
    reference: '',
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      studentId: student.id,
      amount: parseInt(formData.amount),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-[60] p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-md">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="heading-2 text-gray-900">Enregistrer un paiement</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={14} strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Etudiant
            </label>
            <input
              type="text"
              value={`${student.firstName} ${student.lastName}`}
              disabled
              className="input w-full bg-gray-200 text-gray-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Montant (FCFA) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              required
              value={formData.amount}
              onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
              className="input w-full"
              placeholder="500000"
              min="1"
            />
            <p className="text-xs text-gray-500 mt-1">
              Reste a payer: {formatCurrency(student.tuitionTotal - student.tuitionPaid)}
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mode de paiement <span className="text-red-500">*</span>
            </label>
            <select
              required
              value={formData.method}
              onChange={(e) => setFormData(prev => ({ ...prev, method: e.target.value }))}
              className="input w-full"
            >
              {Object.entries(PAYMENT_METHODS).map(([key, method]) => (
                <option key={key} value={key}>
                  {method.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reference <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.reference}
              onChange={(e) => setFormData(prev => ({ ...prev, reference: e.target.value }))}
              className="input w-full"
              placeholder="TXN123456789"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              className="input w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              className="input w-full"
              rows="2"
              placeholder="Informations complementaires..."
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="text-sm text-gray-600 hover:text-gray-700"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="btn-primary"
            >
              Enregistrer le paiement
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function StudentPaymentModal({ student, payments, onClose, onAddPayment }) {
  if (!student) return null;

  const studentPayments = payments.filter(p => p.studentId === student.id);
  const percentPaid = (student.tuitionPaid / student.tuitionTotal) * 100;
  const [showAddPayment, setShowAddPayment] = useState(false);

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary-500 flex items-center justify-center text-white text-lg font-bold">
                {student.firstName[0]}{student.lastName[0]}
              </div>
              <div>
                <h2 className="heading-2 text-gray-900">{student.firstName} {student.lastName}</h2>
                <p className="text-sm text-gray-500">{student.matricule} - {student.promoName}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X size={14} strokeWidth={1.5} className="text-gray-400" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-6">
          {/* Summary */}
          <div className="grid grid-cols-3 gap-4">
            <div className="py-4 border-b border-gray-100 text-center">
              <p className="text-xs text-gray-400 uppercase tracking-wide">Scolarite</p>
              <p className="text-xl font-bold text-gray-900">{formatShortCurrency(student.tuitionTotal)}</p>
            </div>
            <div className="py-4 border-b border-emerald-200 text-center">
              <p className="text-xs text-gray-400 uppercase tracking-wide">Paye</p>
              <p className="text-xl font-bold text-emerald-600">{formatShortCurrency(student.tuitionPaid)}</p>
            </div>
            <div className="py-4 border-b border-red-200 text-center">
              <p className="text-xs text-gray-400 uppercase tracking-wide">Reste</p>
              <p className="text-xl font-bold text-red-600">{formatShortCurrency(student.tuitionTotal - student.tuitionPaid)}</p>
            </div>
          </div>

          {/* Progress */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-500">Progression</span>
              <span className="font-medium">{percentPaid.toFixed(0)}%</span>
            </div>
            <ProgressBar value={student.tuitionPaid} max={student.tuitionTotal} colorClass="bg-primary-500" />
          </div>

          {/* Payment history */}
          <div>
            <h3 className="heading-3 text-gray-900 mb-3">Historique des paiements</h3>
            <div className="border border-gray-100 rounded-lg divide-y divide-gray-100">
              {studentPayments.length > 0 ? studentPayments.map(p => {
                const MethodIcon = PAYMENT_METHODS[p.method]?.icon || DollarSign;
                return (
                  <div key={p.id} className="flex items-center justify-between p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg border border-gray-100 flex items-center justify-center">
                        <MethodIcon size={14} strokeWidth={1.5} className="text-gray-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{PAYMENT_METHODS[p.method]?.label}</p>
                        <p className="text-xs text-gray-500">{p.reference}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-emerald-600">{formatShortCurrency(p.amount)}</p>
                      <p className="text-xs text-gray-400">{new Date(p.date).toLocaleDateString('fr-FR')}</p>
                    </div>
                  </div>
                );
              }) : (
                <p className="text-center text-gray-500 py-4">Aucun paiement enregistre</p>
              )}
            </div>
          </div>

          {/* Contact */}
          <div className="border border-gray-100 rounded-lg p-4">
            <h3 className="heading-3 text-gray-900 mb-3">Contact</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Mail size={14} strokeWidth={1.5} className="text-gray-400" />
                <span>{student.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone size={14} strokeWidth={1.5} className="text-gray-400" />
                <span>{student.phone}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 py-4 border-t border-gray-100 flex items-center justify-between">
          <button className="text-sm text-primary-600 hover:text-primary-700">
            Imprimer releve
          </button>
          <div className="flex items-center gap-3">
            {student.tuitionStatus === 'late' && (
              <button className="flex items-center gap-2 text-sm text-red-600 hover:text-red-700">
                <Bell size={14} strokeWidth={1.5} />
                Envoyer rappel
              </button>
            )}
            <button
              onClick={() => setShowAddPayment(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus size={14} strokeWidth={1.5} />
              Saisir paiement
            </button>
          </div>
        </div>

        {/* Add Payment Modal */}
        {showAddPayment && (
          <AddPaymentModal
            student={student}
            onClose={() => setShowAddPayment(false)}
            onSave={(paymentData) => {
              onAddPayment(paymentData);
              setShowAddPayment(false);
            }}
          />
        )}
      </div>
    </div>
  );
}

export default function Finance() {
  // API Store - Primary data source
  const {
    students,
    promotions,
    payments,
    loading,
    errors,
    fetchStudents,
    fetchPromotions,
    fetchPayments,
    addPayment: apiAddPayment,
    updateStudent: apiUpdateStudent,
  } = useApiStore();

  // TODO: Future features requiring API endpoints:
  // - financeSummary: Historical financial trends and analytics
  // - Payment reminders and automated notifications
  // - Export templates and scheduled reports
  // - Payment plan management and installment tracking

  const [activeTab, setActiveTab] = useState('overview');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [filterPromo, setFilterPromo] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch data on mount
  useEffect(() => {
    fetchStudents();
    fetchPromotions();
    fetchPayments();
  }, []);

  const handleAddPayment = async (paymentData) => {
    try {
      await apiAddPayment(paymentData);
      // Update student's tuition info
      const student = students.find(s => (s._id || s.id) === paymentData.studentId);
      if (student) {
        const newTuitionPaid = student.tuitionPaid + paymentData.amount;
        const newStatus =
          newTuitionPaid >= student.tuitionTotal ? 'paid' :
          newTuitionPaid > 0 ? 'partial' : 'late';
        await apiUpdateStudent(student._id || student.id, {
          tuitionPaid: newTuitionPaid,
          tuitionStatus: newStatus,
        });
      }
    } catch (error) {
      console.error('Error adding payment:', error);
      alert(`Erreur lors de l'ajout du paiement: ${error.message}`);
    }
  };

  const filteredStudents = students.filter(s => {
    const matchSearch = `${s.firstName} ${s.lastName} ${s.matricule}`.toLowerCase().includes(searchTerm.toLowerCase());
    const matchPromo = filterPromo === 'all' || s.promotionId === filterPromo;
    const matchStatus = filterStatus === 'all' || s.tuitionStatus === filterStatus;
    return matchSearch && matchPromo && matchStatus;
  });

  const lateStudents = students.filter(s => s.tuitionStatus === 'late');

  // Calculate totals
  const totals = useMemo(() => {
    const totalExpected = students.reduce((sum, s) => sum + s.tuitionTotal, 0);
    const totalPaid = students.reduce((sum, s) => sum + s.tuitionPaid, 0);
    return {
      expected: totalExpected,
      paid: totalPaid,
      pending: totalExpected - totalPaid,
      rate: totalExpected > 0 ? ((totalPaid / totalExpected) * 100).toFixed(1) : 0,
    };
  }, [students]);

  const recentPayments = payments.slice(-5).reverse();

  const tabs = [
    { id: 'overview', label: 'Vue d\'ensemble', icon: BarChart3 },
    { id: 'students', label: 'Etudiants', icon: Users },
    { id: 'promos', label: 'Par promo', icon: PieChart },
  ];

  // Loading state
  if (loading.students || loading.payments || loading.promotions) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <LoadingSpinner size="lg" className="mx-auto mb-4" />
          <p className="text-gray-500">Chargement des donnees financieres...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (errors.students || errors.payments || errors.promotions) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle size={14} strokeWidth={1.5} className="text-red-500 mx-auto mb-4" />
          <p className="text-gray-900 font-medium mb-2">Erreur de chargement</p>
          <p className="text-gray-500 text-sm mb-4">
            {errors.students || errors.payments || errors.promotions}
          </p>
          <button
            onClick={() => {
              fetchStudents();
              fetchPayments();
              fetchPromotions();
            }}
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            Reessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-1 text-gray-900">Dashboard Finance</h1>
          <p className="text-gray-500 mt-1">Suivi des paiements et recouvrement</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex gap-1">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                  activeTab === tab.id
                    ? 'bg-gray-100 text-primary-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <tab.icon size={14} strokeWidth={1.5} />
                <span className="hidden md:inline">{tab.label}</span>
              </button>
            ))}
          </div>
          <button className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2">
            <Download size={14} strokeWidth={1.5} />
            Exporter
          </button>
        </div>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <>
          {/* Alerts */}
          {lateStudents.length > 0 && (
            <div className="py-4 border-b border-red-200">
              <div className="flex items-start gap-3">
                <AlertTriangle size={14} strokeWidth={1.5} className="text-red-500 mt-0.5" />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-red-600">Paiements en retard</h4>
                    <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-red-500/10 text-red-600">
                      {lateStudents.length}
                    </span>
                  </div>
                  <p className="text-sm text-red-600 mt-1">
                    {lateStudents.length} etudiant(s) ont des paiements en retard
                  </p>
                  <button className="mt-2 text-sm text-red-600 hover:text-red-700">
                    Voir les details
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={DollarSign}
              label="Total attendu"
              value={formatShortCurrency(totals.expected)}
              color="blue"
            />
            <StatCard
              icon={CheckCircle}
              label="Total collecte"
              value={formatShortCurrency(totals.paid)}
              subValue={`${totals.rate}% du total`}
              color="green"
            />
            <StatCard
              icon={Clock}
              label="En attente"
              value={formatShortCurrency(totals.pending)}
              color="orange"
            />
            <StatCard
              icon={AlertTriangle}
              label="Etudiants en retard"
              value={lateStudents.length}
              color="red"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Collection Chart */}
            <div className="lg:col-span-2 border border-gray-100 rounded-lg p-5">
              <div className="flex items-center justify-between mb-6">
                <h2 className="heading-2 text-gray-900 flex items-center gap-2">
                  <BarChart3 size={14} strokeWidth={1.5} className="text-primary-600" />
                  Taux de recouvrement global
                </h2>
              </div>
              <div className="flex items-center gap-8">
                <div className="relative w-48 h-48">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      className="text-gray-200"
                      strokeWidth="10"
                      stroke="currentColor"
                      fill="transparent"
                      r="40"
                      cx="50"
                      cy="50"
                    />
                    <circle
                      className="text-primary-500"
                      strokeWidth="10"
                      strokeDasharray={`${totals.rate * 2.51} 251`}
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="transparent"
                      r="40"
                      cx="50"
                      cy="50"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-4xl font-bold text-gray-900">{totals.rate}%</p>
                      <p className="text-xs text-gray-400 uppercase tracking-wide">collecte</p>
                    </div>
                  </div>
                </div>
                <div className="flex-1 space-y-4">
                  <div className="py-4 border-b border-emerald-200">
                    <p className="text-xs text-gray-400 uppercase tracking-wide">Collecte</p>
                    <p className="text-2xl font-bold text-emerald-600">{formatCurrency(totals.paid)}</p>
                  </div>
                  <div className="py-4 border-b border-amber-200">
                    <p className="text-xs text-gray-400 uppercase tracking-wide">En attente</p>
                    <p className="text-2xl font-bold text-amber-600">{formatCurrency(totals.pending)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent payments */}
            <div className="border border-gray-100 rounded-lg overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100">
                <h2 className="heading-3 text-gray-900 flex items-center gap-2">
                  <Receipt size={14} strokeWidth={1.5} className="text-emerald-600" />
                  Paiements recents
                </h2>
              </div>
              <div className="divide-y divide-gray-100">
                {recentPayments.map(p => {
                  const student = students.find(s => s.id === p.studentId);
                  return (
                    <div key={p.id} className="px-5 py-3 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg border border-gray-100 flex items-center justify-center">
                            <DollarSign size={14} strokeWidth={1.5} className="text-emerald-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {student?.firstName} {student?.lastName}
                            </p>
                            <p className="text-xs text-gray-500">{p.reference}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-emerald-600">+{formatShortCurrency(p.amount)}</p>
                          <p className="text-xs text-gray-400">{new Date(p.date).toLocaleDateString('fr-FR')}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="px-5 py-4 border-t border-gray-100">
                <button className="w-full text-sm text-primary-600 hover:text-primary-700">
                  Voir tous les paiements
                </button>
              </div>
            </div>
          </div>

          {/* Promos summary */}
          <div className="border border-gray-100 rounded-lg p-5">
            <h2 className="heading-2 text-gray-900 mb-6">Situation par promotion</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {promotions.map(promo => (
                <PromoFinanceCard key={promo.id} promo={promo} students={students} />
              ))}
            </div>
          </div>
        </>
      )}

      {/* Students Tab */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex-1 min-w-[250px] relative">
              <Search size={14} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un etudiant..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input w-full pl-10"
              />
            </div>
            <select
              value={filterPromo}
              onChange={(e) => setFilterPromo(e.target.value)}
              className="input"
            >
              <option value="all">Toutes les promotions</option>
              {promotions.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input"
            >
              <option value="all">Tous les statuts</option>
              <option value="paid">Solde</option>
              <option value="partial">Partiel</option>
              <option value="late">En retard</option>
            </select>
          </div>

          {/* Table */}
          <div className="border border-gray-100 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="border-b border-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 uppercase tracking-wide font-medium">Etudiant</th>
                  <th className="px-4 py-3 text-left text-xs text-gray-400 uppercase tracking-wide font-medium">Promotion</th>
                  <th className="px-4 py-3 text-center text-xs text-gray-400 uppercase tracking-wide font-medium">Progression</th>
                  <th className="px-4 py-3 text-right text-xs text-gray-400 uppercase tracking-wide font-medium">Reste du</th>
                  <th className="px-4 py-3 text-center text-xs text-gray-400 uppercase tracking-wide font-medium">Statut</th>
                  <th className="px-4 py-3 text-right text-xs text-gray-400 uppercase tracking-wide font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredStudents.map(student => {
                  const percent = (student.tuitionPaid / student.tuitionTotal) * 100;
                  return (
                    <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-primary-500 flex items-center justify-center text-white font-bold text-sm">
                            {student.firstName[0]}{student.lastName[0]}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                            <p className="text-sm text-gray-500">{student.matricule}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{student.promoName}</td>
                      <td className="px-4 py-3">
                        <div className="w-32 mx-auto">
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-gray-500">{percent.toFixed(0)}%</span>
                            <span className="font-medium">{formatShortCurrency(student.tuitionPaid)}</span>
                          </div>
                          <ProgressBar
                            value={student.tuitionPaid}
                            max={student.tuitionTotal}
                            colorClass={student.tuitionStatus === 'paid' ? 'bg-emerald-500' : student.tuitionStatus === 'late' ? 'bg-red-500' : 'bg-amber-500'}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {student.tuitionTotal - student.tuitionPaid > 0 ? (
                          <span className="font-medium text-red-600">{formatShortCurrency(student.tuitionTotal - student.tuitionPaid)}</span>
                        ) : (
                          <span className="text-emerald-600">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <StatusBadge status={student.tuitionStatus} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => setSelectedStudent(student)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                          >
                            <Eye size={14} strokeWidth={1.5} className="text-gray-500" />
                          </button>
                          {student.tuitionStatus === 'late' && (
                            <button className="p-2 hover:bg-red-50 rounded-lg transition-colors">
                              <Bell size={14} strokeWidth={1.5} className="text-red-500" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredStudents.length === 0 && (
              <div className="p-12 text-center text-gray-500">
                Aucun etudiant trouve
              </div>
            )}
          </div>
        </div>
      )}

      {/* Promos Tab */}
      {activeTab === 'promos' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {promotions.map(promo => {
            const promoStudents = students.filter(s => s.promotionId === promo.id);
            const totalExpected = promoStudents.reduce((sum, s) => sum + s.tuitionTotal, 0);
            const totalPaid = promoStudents.reduce((sum, s) => sum + s.tuitionPaid, 0);
            const collectionRate = totalExpected > 0 ? (totalPaid / totalExpected) * 100 : 0;

            return (
              <div key={promo.id} className="border border-gray-100 rounded-lg p-5">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="heading-2 text-gray-900">{promo.name}</h2>
                    <p className="text-xs text-gray-400 uppercase tracking-wide">{promoStudents.length} etudiants</p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-primary-600">{collectionRate.toFixed(0)}%</p>
                    <p className="text-xs text-gray-400 uppercase tracking-wide">recouvrement</p>
                  </div>
                </div>

                <ProgressBar value={totalPaid} max={totalExpected} colorClass="bg-primary-500" />

                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="py-4 border-b border-emerald-200">
                    <p className="text-xs text-gray-400 uppercase tracking-wide">Collecte</p>
                    <p className="text-xl font-bold text-emerald-600">{formatCurrency(totalPaid)}</p>
                  </div>
                  <div className="py-4 border-b border-gray-100">
                    <p className="text-xs text-gray-400 uppercase tracking-wide">Attendu</p>
                    <p className="text-xl font-bold text-gray-900">{formatCurrency(totalExpected)}</p>
                  </div>
                </div>

                <div className="mt-4 pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        {promoStudents.filter(s => s.tuitionStatus === 'paid').length} soldes
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-amber-500" />
                        {promoStudents.filter(s => s.tuitionStatus === 'partial').length} partiels
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-red-500" />
                        {promoStudents.filter(s => s.tuitionStatus === 'late').length} retard
                      </span>
                    </div>
                    <button className="text-sm text-primary-600 hover:text-primary-700">
                      Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Student Payment Modal */}
      {selectedStudent && (
        <StudentPaymentModal
          student={selectedStudent}
          payments={payments}
          onClose={() => setSelectedStudent(null)}
          onAddPayment={handleAddPayment}
        />
      )}
    </div>
  );
}
