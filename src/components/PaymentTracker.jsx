import { useState } from 'react';
import {
  DollarSign,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Mail,
  Phone,
  MessageSquare,
  TrendingUp,
  Eye,
  Upload,
  FileCheck,
  FileX,
} from 'lucide-react';
import { StatCard, Badge, Button, Alert, Card, CardHeader, CardTitle, CardContent, Input } from './ui';

const PAYMENT_STATUS_CONFIG = {
  completed: { label: 'Paye', variant: 'success', icon: CheckCircle },
  pending: { label: 'En attente', variant: 'warning', icon: Clock },
  pending_validation: { label: 'Validation en cours', variant: 'info', icon: FileCheck },
  overdue: { label: 'En retard', variant: 'error', icon: AlertTriangle },
  partial: { label: 'Partiel', variant: 'warning', icon: TrendingUp },
};

const ALERT_VARIANT_MAP = {
  critical: 'error',
  warning: 'warning',
  info: 'info',
};

export default function PaymentTracker({
  payments,
  alerts,
  deadlines,
  onSendReminder,
  onRecordPayment,
  onUploadProof,
  onValidatePayment,
  onRejectProof,
  onSendParentConfirmation,
  userRole, // 'admissions', 'accounting', 'admin'
}) {
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showDeadlineConfig, setShowDeadlineConfig] = useState(false);

  // Calculer les stats
  const stats = {
    total: payments.length,
    completed: payments.filter(p => p.status === 'completed').length,
    pending: payments.filter(p => p.status === 'pending').length,
    pending_validation: payments.filter(p => p.status === 'pending_validation').length,
    overdue: payments.filter(p => p.status === 'overdue').length,
    partial: payments.filter(p => p.status === 'partial').length,
    totalAmount: payments.reduce((sum, p) => sum + p.amount, 0),
    amountReceived: payments
      .filter(p => p.status === 'completed')
      .reduce((sum, p) => sum + p.amount, 0) +
      payments
        .filter(p => p.status === 'partial')
        .reduce((sum, p) => sum + (p.amountPaid || 0), 0),
  };

  // Calculer le temps restant
  const calculateTimeRemaining = (dueDate) => {
    const now = new Date();
    const due = new Date(dueDate);
    const diff = due - now;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (diff < 0) {
      return { text: `Retard de ${Math.abs(days)} jours`, color: 'text-red-600', urgent: true };
    } else if (days === 0) {
      return { text: `${hours}h restantes`, color: 'text-amber-600', urgent: true };
    } else if (days === 1) {
      return { text: 'Demain', color: 'text-amber-600', urgent: true };
    } else if (days <= 3) {
      return { text: `${days} jours`, color: 'text-amber-600', urgent: false };
    } else {
      return { text: `${days} jours`, color: 'text-gray-500', urgent: false };
    }
  };

  // Formater montant
  const formatAmount = (amount) => {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' CFA';
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <StatCard
          icon={DollarSign}
          label="Total"
          value={stats.total}
          subValue={formatAmount(stats.totalAmount)}
          color="gray"
        />
        <StatCard
          icon={CheckCircle}
          label="Payes"
          value={stats.completed}
          subValue={formatAmount(stats.amountReceived)}
          color="green"
        />
        <StatCard
          icon={FileCheck}
          label="Validation"
          value={stats.pending_validation}
          color="blue"
        />
        <StatCard
          icon={Clock}
          label="En attente"
          value={stats.pending}
          color="orange"
        />
        <StatCard
          icon={AlertTriangle}
          label="En retard"
          value={stats.overdue}
          color="red"
        />
        <StatCard
          icon={TrendingUp}
          label="Partiels"
          value={stats.partial}
          color="orange"
        />
      </div>

      {/* Alertes critiques */}
      {alerts && alerts.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-900">Alertes actives ({alerts.length})</h3>
          {alerts.map(alert => (
            <Alert
              key={alert.id}
              variant={ALERT_VARIANT_MAP[alert.severity] || 'info'}
              title={alert.candidateName}
            >
              <p>{alert.message}</p>
              {alert.actionRequired && (
                <p className="mt-2">
                  <strong>Action requise :</strong> {alert.actionRequired}
                </p>
              )}
            </Alert>
          ))}
        </div>
      )}

      {/* Configuration des deadlines */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Configuration des delais</h3>
          <button
            onClick={() => setShowDeadlineConfig(!showDeadlineConfig)}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            {showDeadlineConfig ? 'Masquer' : 'Modifier'}
          </button>
        </div>

        {showDeadlineConfig && deadlines && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(deadlines.default).map(([key, value]) => (
              <div key={key} className="bg-white rounded-xl p-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {key === 'formCompletion' && 'Remplir formulaire'}
                  {key === 'firstPayment' && 'Paiement 1ere tranche'}
                  {key === 'documentUpload' && 'Upload documents'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    defaultValue={value}
                    className="w-20 bg-gray-50 rounded-xl border-0 px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-500">
                    {key === 'formCompletion' ? 'heures' : 'jours'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {!showDeadlineConfig && deadlines && (
          <div className="text-sm text-gray-500 space-y-1">
            <div>Formulaire : <span className="font-medium text-gray-900">{deadlines.default.formCompletion}h</span></div>
            <div>Paiement 1ere tranche : <span className="font-medium text-gray-900">{deadlines.default.firstPayment} jours</span></div>
            <div>Upload documents : <span className="font-medium text-gray-900">{deadlines.default.documentUpload} jours</span></div>
          </div>
        )}
      </Card>

      {/* Liste des paiements */}
      <Card className="p-0">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900">Suivi des paiements (1ere tranche)</h3>
        </div>

        <div className="divide-y divide-gray-100">
          {payments.map(payment => {
            const statusConfig = PAYMENT_STATUS_CONFIG[payment.status];
            const StatusIcon = statusConfig.icon;
            const timeRemaining = calculateTimeRemaining(payment.dueDate);

            return (
              <div key={payment.id} className="p-6 hover:bg-gray-100/50 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-gray-900">{payment.candidateName}</h4>
                      <Badge variant={statusConfig.variant} size="lg">
                        <StatusIcon size={12} strokeWidth={1.75} className="mr-1" />
                        {statusConfig.label}
                      </Badge>
                      {payment.urgent && (
                        <Badge variant="error" size="lg">URGENT</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">{payment.program}</p>
                  </div>

                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-900">
                      {payment.status === 'partial' && payment.amountPaid ? (
                        <span>
                          {formatAmount(payment.amountPaid)} <span className="text-sm text-gray-500">/ {formatAmount(payment.amount)}</span>
                        </span>
                      ) : (
                        formatAmount(payment.amount)
                      )}
                    </div>
                    <div className={`text-sm flex items-center justify-end gap-1 ${timeRemaining.color}`}>
                      <Clock size={14} strokeWidth={1.75} />
                      {timeRemaining.text}
                    </div>
                  </div>
                </div>

                {/* Details du paiement */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3 text-sm">
                  <div>
                    <span className="text-gray-500">Date limite</span>
                    <div className="font-medium text-gray-900">
                      {new Date(payment.dueDate).toLocaleDateString('fr-FR')}
                    </div>
                  </div>

                  {payment.paidAt && (
                    <div>
                      <span className="text-gray-500">Paye le</span>
                      <div className="font-medium text-gray-900">
                        {new Date(payment.paidAt).toLocaleDateString('fr-FR')}
                      </div>
                    </div>
                  )}

                  {payment.paymentMethod && (
                    <div>
                      <span className="text-gray-500">Methode</span>
                      <div className="font-medium text-gray-900">
                        {payment.paymentMethod === 'mobile_money' && 'Mobile Money'}
                        {payment.paymentMethod === 'bank_transfer' && 'Virement'}
                        {payment.paymentMethod === 'cash' && 'Especes'}
                        {payment.paymentMethod === 'card' && 'Carte'}
                      </div>
                    </div>
                  )}

                  {payment.remindersSent > 0 && (
                    <div>
                      <span className="text-gray-500">Relances</span>
                      <div className="font-medium text-gray-900">
                        {payment.remindersSent} envoyee{payment.remindersSent > 1 ? 's' : ''}
                      </div>
                    </div>
                  )}
                </div>

                {payment.notes && (
                  <div className="bg-gray-100 rounded-xl p-3 mb-3 text-sm text-gray-700">
                    {payment.notes}
                  </div>
                )}

                {/* Payment Proof Display */}
                {payment.paymentProof && (
                  <div className="bg-primary-500/10 rounded-xl p-4 mb-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 text-sm font-medium text-primary-700">
                        <FileCheck size={16} strokeWidth={1.75} />
                        Preuve de paiement
                      </div>
                      {payment.accountingValidation && (
                        <Badge
                          variant={
                            payment.accountingValidation.status === 'validated' ? 'success' :
                            payment.accountingValidation.status === 'rejected' ? 'error' :
                            'warning'
                          }
                          size="lg"
                        >
                          {payment.accountingValidation.status === 'validated' && 'Valide'}
                          {payment.accountingValidation.status === 'rejected' && 'Rejete'}
                          {payment.accountingValidation.status === 'pending' && 'En attente'}
                        </Badge>
                      )}
                    </div>
                    <div className="text-sm text-primary-700">
                      {payment.paymentProof.fileName}
                    </div>
                    {payment.accountingValidation?.validatorName && (
                      <div className="text-xs text-primary-600 mt-1">
                        {payment.accountingValidation.status === 'validated' ? 'Valide' : 'Rejete'} par {payment.accountingValidation.validatorName}
                      </div>
                    )}
                    {payment.accountingValidation?.rejectionReason && (
                      <div className="text-xs text-red-700 mt-2 p-2 bg-red-500/10 rounded-lg">
                        <strong>Raison du rejet :</strong> {payment.accountingValidation.rejectionReason}
                      </div>
                    )}
                    {payment.directToAccounting && (
                      <div className="text-xs text-amber-700 mt-2 p-2 bg-amber-500/10 rounded-lg">
                        Paiement recu directement par la comptabilite
                      </div>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Admissions actions (reminders) */}
                  {payment.status !== 'completed' && payment.status !== 'pending_validation' && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={Mail}
                        onClick={() => onSendReminder(payment, 'email')}
                        className="bg-primary-500/10 text-primary-600 hover:bg-primary-500/20"
                      >
                        Email
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={MessageSquare}
                        onClick={() => onSendReminder(payment, 'whatsapp')}
                        className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20"
                      >
                        WhatsApp
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={Phone}
                        onClick={() => onSendReminder(payment, 'phone')}
                        className="bg-violet-500/10 text-violet-600 hover:bg-violet-500/20"
                      >
                        Appeler
                      </Button>
                    </>
                  )}

                  {/* Upload proof button */}
                  {payment.status === 'pending' && !payment.paymentProof && onUploadProof && (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={Upload}
                      onClick={() => onUploadProof(payment)}
                      className="bg-primary-500/10 text-primary-600 hover:bg-primary-500/20"
                    >
                      Uploader preuve
                    </Button>
                  )}

                  {/* Accounting validation buttons */}
                  {payment.status === 'pending_validation' && (userRole === 'accounting' || userRole === 'admin') && (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        icon={CheckCircle}
                        onClick={() => onValidatePayment(payment)}
                      >
                        Valider
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        icon={FileX}
                        onClick={() => onRejectProof(payment)}
                      >
                        Rejeter
                      </Button>
                    </>
                  )}

                  {/* Record manual payment (no proof) */}
                  {payment.status !== 'completed' && payment.status !== 'pending_validation' && onRecordPayment && (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={DollarSign}
                      onClick={() => onRecordPayment(payment)}
                      className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 ml-auto"
                    >
                      Enregistrer paiement
                    </Button>
                  )}

                  {/* View receipt or send confirmation */}
                  {payment.status === 'completed' && (
                    <>
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={Eye}
                        onClick={() => setSelectedPayment(payment)}
                      >
                        Voir recu
                      </Button>
                      {!payment.parentConfirmationSent && onSendParentConfirmation && (
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={Mail}
                          onClick={() => onSendParentConfirmation(payment)}
                          className="bg-primary-500/10 text-primary-600 hover:bg-primary-500/20 ml-auto"
                        >
                          Confirmer aux parents
                        </Button>
                      )}
                      {payment.parentConfirmationSent && (
                        <span className="text-xs text-emerald-600 ml-auto flex items-center gap-1">
                          <CheckCircle size={14} strokeWidth={1.75} />
                          Confirmation envoyee
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
