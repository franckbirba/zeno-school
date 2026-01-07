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
  Calendar,
  TrendingUp,
  AlertCircle,
  Edit,
  Eye,
  Upload,
  FileCheck,
  FileX,
} from 'lucide-react';

const PAYMENT_STATUS_CONFIG = {
  completed: { label: 'Payé', color: 'green', icon: CheckCircle },
  pending: { label: 'En attente', color: 'yellow', icon: Clock },
  pending_validation: { label: 'Validation en cours', color: 'blue', icon: FileCheck },
  overdue: { label: 'En retard', color: 'red', icon: AlertTriangle },
  partial: { label: 'Partiel', color: 'orange', icon: TrendingUp },
};

const ALERT_SEVERITY_CONFIG = {
  critical: { color: 'red', icon: XCircle, bgColor: 'bg-red-50', borderColor: 'border-red-200' },
  warning: { color: 'orange', icon: AlertTriangle, bgColor: 'bg-orange-50', borderColor: 'border-orange-200' },
  info: { color: 'blue', icon: AlertCircle, bgColor: 'bg-blue-50', borderColor: 'border-blue-200' },
};

export default function PaymentTracker({
  payments,
  alerts,
  deadlines,
  onSendReminder,
  onRecordPayment,
  onUpdateDeadline,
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
      return { text: `${hours}h restantes`, color: 'text-orange-600', urgent: true };
    } else if (days === 1) {
      return { text: 'Demain', color: 'text-orange-600', urgent: true };
    } else if (days <= 3) {
      return { text: `${days} jours`, color: 'text-yellow-600', urgent: false };
    } else {
      return { text: `${days} jours`, color: 'text-gray-600', urgent: false };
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
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">Total</span>
            <DollarSign className="w-4 h-4 text-gray-400" />
          </div>
          <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
          <div className="text-xs text-gray-500 mt-1">{formatAmount(stats.totalAmount)}</div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-green-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-green-600">Payés</span>
            <CheckCircle className="w-4 h-4 text-green-500" />
          </div>
          <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
          <div className="text-xs text-green-600 mt-1">{formatAmount(stats.amountReceived)}</div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-blue-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-blue-600">Validation</span>
            <FileCheck className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-blue-600">{stats.pending_validation}</div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-yellow-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-yellow-600">En attente</span>
            <Clock className="w-4 h-4 text-yellow-500" />
          </div>
          <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-red-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-red-600">En retard</span>
            <AlertTriangle className="w-4 h-4 text-red-500" />
          </div>
          <div className="text-2xl font-bold text-red-600">{stats.overdue}</div>
        </div>

        <div className="bg-white rounded-xl p-4 border border-orange-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-orange-600">Partiels</span>
            <TrendingUp className="w-4 h-4 text-orange-500" />
          </div>
          <div className="text-2xl font-bold text-orange-600">{stats.partial}</div>
        </div>
      </div>

      {/* Alertes critiques */}
      {alerts && alerts.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-gray-700">🚨 Alertes actives ({alerts.length})</h3>
          {alerts.map(alert => {
            const config = ALERT_SEVERITY_CONFIG[alert.severity];
            const Icon = config.icon;

            return (
              <div
                key={alert.id}
                className={`${config.bgColor} border ${config.borderColor} rounded-xl p-4`}
              >
                <div className="flex items-start gap-3">
                  <Icon className={`w-5 h-5 text-${config.color}-600 mt-0.5`} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-gray-900">{alert.candidateName}</span>
                      <span className={`text-xs px-2 py-1 bg-${config.color}-100 text-${config.color}-700 rounded-full`}>
                        {alert.severity.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">{alert.message}</p>
                    {alert.actionRequired && (
                      <p className="text-xs text-gray-600 mt-2">
                        <strong>Action requise :</strong> {alert.actionRequired}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Configuration des deadlines */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">⚙️ Configuration des délais</h3>
          <button
            onClick={() => setShowDeadlineConfig(!showDeadlineConfig)}
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            {showDeadlineConfig ? 'Masquer' : 'Modifier'}
          </button>
        </div>

        {showDeadlineConfig && deadlines && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(deadlines.default).map(([key, value]) => (
              <div key={key} className="bg-gray-50 rounded-lg p-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {key === 'formCompletion' && 'Remplir formulaire'}
                  {key === 'firstPayment' && 'Paiement 1ère tranche'}
                  {key === 'documentUpload' && 'Upload documents'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    defaultValue={value}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                  <span className="text-sm text-gray-600">
                    {key === 'formCompletion' ? 'heures' : 'jours'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {!showDeadlineConfig && deadlines && (
          <div className="text-sm text-gray-600 space-y-1">
            <div>• Formulaire : <strong>{deadlines.default.formCompletion}h</strong></div>
            <div>• Paiement 1ère tranche : <strong>{deadlines.default.firstPayment} jours</strong></div>
            <div>• Upload documents : <strong>{deadlines.default.documentUpload} jours</strong></div>
          </div>
        )}
      </div>

      {/* Liste des paiements */}
      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-5 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">💰 Suivi des paiements (1ère tranche)</h3>
        </div>

        <div className="divide-y divide-gray-200">
          {payments.map(payment => {
            const statusConfig = PAYMENT_STATUS_CONFIG[payment.status];
            const StatusIcon = statusConfig.icon;
            const timeRemaining = calculateTimeRemaining(payment.dueDate);

            return (
              <div key={payment.id} className="p-5 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-gray-900">{payment.candidateName}</h4>
                      <span className={`px-2 py-0.5 bg-${statusConfig.color}-100 text-${statusConfig.color}-700 text-xs rounded-full flex items-center gap-1`}>
                        <StatusIcon className="w-3 h-3" />
                        {statusConfig.label}
                      </span>
                      {payment.urgent && (
                        <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full">
                          URGENT
                        </span>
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
                    <div className={`text-sm ${timeRemaining.color}`}>
                      <Clock className="w-3 h-3 inline mr-1" />
                      {timeRemaining.text}
                    </div>
                  </div>
                </div>

                {/* Détails du paiement */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3 text-sm">
                  <div>
                    <span className="text-gray-500">Date limite</span>
                    <div className="font-medium text-gray-900">
                      {new Date(payment.dueDate).toLocaleDateString('fr-FR')}
                    </div>
                  </div>

                  {payment.paidAt && (
                    <div>
                      <span className="text-gray-500">Payé le</span>
                      <div className="font-medium text-gray-900">
                        {new Date(payment.paidAt).toLocaleDateString('fr-FR')}
                      </div>
                    </div>
                  )}

                  {payment.paymentMethod && (
                    <div>
                      <span className="text-gray-500">Méthode</span>
                      <div className="font-medium text-gray-900">
                        {payment.paymentMethod === 'mobile_money' && 'Mobile Money'}
                        {payment.paymentMethod === 'bank_transfer' && 'Virement'}
                        {payment.paymentMethod === 'cash' && 'Espèces'}
                        {payment.paymentMethod === 'card' && 'Carte'}
                      </div>
                    </div>
                  )}

                  {payment.remindersSent > 0 && (
                    <div>
                      <span className="text-gray-500">Relances</span>
                      <div className="font-medium text-gray-900">
                        {payment.remindersSent} envoyée{payment.remindersSent > 1 ? 's' : ''}
                      </div>
                    </div>
                  )}
                </div>

                {payment.notes && (
                  <div className="bg-gray-50 rounded-lg p-3 mb-3 text-sm text-gray-700">
                    📝 {payment.notes}
                  </div>
                )}

                {/* Payment Proof Display */}
                {payment.paymentProof && (
                  <div className="bg-blue-50 rounded-lg p-3 mb-3 border border-blue-200">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 text-sm font-medium text-blue-900">
                        <FileCheck className="w-4 h-4" />
                        Preuve de paiement
                      </div>
                      {payment.accountingValidation && (
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          payment.accountingValidation.status === 'validated' ? 'bg-green-100 text-green-700' :
                          payment.accountingValidation.status === 'rejected' ? 'bg-red-100 text-red-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {payment.accountingValidation.status === 'validated' && '✓ Validé'}
                          {payment.accountingValidation.status === 'rejected' && '✗ Rejeté'}
                          {payment.accountingValidation.status === 'pending' && '⏳ En attente'}
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-blue-800">
                      📎 {payment.paymentProof.fileName}
                    </div>
                    {payment.accountingValidation?.validatorName && (
                      <div className="text-xs text-blue-600 mt-1">
                        {payment.accountingValidation.status === 'validated' ? 'Validé' : 'Rejeté'} par {payment.accountingValidation.validatorName}
                      </div>
                    )}
                    {payment.accountingValidation?.rejectionReason && (
                      <div className="text-xs text-red-700 mt-2 p-2 bg-red-50 rounded">
                        <strong>Raison du rejet :</strong> {payment.accountingValidation.rejectionReason}
                      </div>
                    )}
                    {payment.directToAccounting && (
                      <div className="text-xs text-orange-700 mt-2 p-2 bg-orange-50 rounded">
                        ⚠️ Paiement reçu directement par la comptabilité
                      </div>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Admissions actions (reminders) */}
                  {payment.status !== 'completed' && payment.status !== 'pending_validation' && (
                    <>
                      <button
                        onClick={() => onSendReminder(payment, 'email')}
                        className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm"
                      >
                        <Mail className="w-3 h-3" />
                        Email
                      </button>
                      <button
                        onClick={() => onSendReminder(payment, 'whatsapp')}
                        className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-sm"
                      >
                        <MessageSquare className="w-3 h-3" />
                        WhatsApp
                      </button>
                      <button
                        onClick={() => onSendReminder(payment, 'phone')}
                        className="flex items-center gap-1 px-3 py-1.5 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors text-sm"
                      >
                        <Phone className="w-3 h-3" />
                        Appeler
                      </button>
                    </>
                  )}

                  {/* Upload proof button */}
                  {payment.status === 'pending' && !payment.paymentProof && onUploadProof && (
                    <button
                      onClick={() => onUploadProof(payment)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100 transition-colors text-sm"
                    >
                      <Upload className="w-3 h-3" />
                      Uploader preuve
                    </button>
                  )}

                  {/* Accounting validation buttons */}
                  {payment.status === 'pending_validation' && (userRole === 'accounting' || userRole === 'admin') && (
                    <>
                      <button
                        onClick={() => onValidatePayment(payment)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium"
                      >
                        <CheckCircle className="w-3 h-3" />
                        Valider
                      </button>
                      <button
                        onClick={() => onRejectProof(payment)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors text-sm font-medium"
                      >
                        <FileX className="w-3 h-3" />
                        Rejeter
                      </button>
                    </>
                  )}

                  {/* Record manual payment (no proof) */}
                  {payment.status !== 'completed' && payment.status !== 'pending_validation' && onRecordPayment && (
                    <button
                      onClick={() => onRecordPayment(payment)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition-colors text-sm ml-auto"
                    >
                      <DollarSign className="w-3 h-3" />
                      Enregistrer paiement
                    </button>
                  )}

                  {/* View receipt or send confirmation */}
                  {payment.status === 'completed' && (
                    <>
                      <button
                        onClick={() => setSelectedPayment(payment)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors text-sm"
                      >
                        <Eye className="w-3 h-3" />
                        Voir reçu
                      </button>
                      {!payment.parentConfirmationSent && onSendParentConfirmation && (
                        <button
                          onClick={() => onSendParentConfirmation(payment)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm ml-auto"
                        >
                          <Mail className="w-3 h-3" />
                          Confirmer aux parents
                        </button>
                      )}
                      {payment.parentConfirmationSent && (
                        <span className="text-xs text-green-600 ml-auto">
                          ✓ Confirmation envoyée
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
