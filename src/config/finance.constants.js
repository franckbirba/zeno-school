import {
  Clock, CheckCircle, DollarSign, AlertTriangle, X,
  Smartphone, Building2, Banknote, CreditCard, Wallet,
} from 'lucide-react';

/**
 * Installment status configuration
 * Single source of truth — used by InstallmentSchedule.jsx and FinancialDashboard.jsx
 */
export const INSTALLMENT_STATUS_CONFIG = {
  pending: { label: 'En attente', color: 'bg-blue-500', variant: 'info', icon: Clock },
  paid: { label: 'Paye', color: 'bg-emerald-500', variant: 'success', icon: CheckCircle },
  partial: { label: 'Partiel', color: 'bg-amber-500', variant: 'warning', icon: DollarSign },
  late: { label: 'En retard', color: 'bg-red-500', variant: 'error', icon: AlertTriangle },
  cancelled: { label: 'Annule', color: 'bg-gray-500', variant: 'default', icon: X },
};

/**
 * Payment method configuration
 * Used by FinancialDashboard.jsx
 */
export const PAYMENT_METHOD_CONFIG = {
  mobile_money: { icon: Smartphone, label: 'Mobile Money', color: 'bg-orange-500' },
  bank_transfer: { icon: Building2, label: 'Virement bancaire', color: 'bg-blue-500' },
  cash: { icon: Banknote, label: 'Especes', color: 'bg-green-500' },
  card: { icon: CreditCard, label: 'Carte bancaire', color: 'bg-purple-500' },
  check: { icon: Wallet, label: 'Cheque', color: 'bg-amber-500' },
  other: { icon: DollarSign, label: 'Autre', color: 'bg-gray-500' },
};
