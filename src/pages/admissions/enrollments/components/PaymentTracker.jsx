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
import {
  StatCard,
  Badge,
  Button,
  Alert,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  Input,
  FormField,
  Stack,
  Flex,
  Inline,
  Grid,
  DataList,
  SectionHeader,
  LabelValue,
  ContentGrid,
  Title,
  Muted,
  Description,
  Spacer,
} from '../../../../components/ui';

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

  const renderPaymentItem = (payment, index) => {
    const statusConfig = PAYMENT_STATUS_CONFIG[payment.status];
    const StatusIcon = statusConfig.icon;
    const timeRemaining = calculateTimeRemaining(payment.dueDate);

    return (
      <Card key={payment.id} hover className="p-6">
        <Stack gap={3}>
          {/* Header row */}
          <Flex justify="between" align="start">
            <Stack gap={1}>
              <Inline gap={2}>
                <Title>{payment.candidateName}</Title>
                <Badge variant={statusConfig.variant} size="lg">
                  <StatusIcon size={12} strokeWidth={1.75} className="mr-1" />
                  {statusConfig.label}
                </Badge>
                {payment.urgent && (
                  <Badge variant="error" size="lg">URGENT</Badge>
                )}
              </Inline>
              <Description>{payment.program}</Description>
            </Stack>

            <Stack gap={1} className="text-right">
              <Title className="text-lg font-bold">
                {payment.status === 'partial' && payment.amountPaid ? (
                  <>
                    {formatAmount(payment.amountPaid)} <Muted>/ {formatAmount(payment.amount)}</Muted>
                  </>
                ) : (
                  formatAmount(payment.amount)
                )}
              </Title>
              <Inline gap={1} className={timeRemaining.color}>
                <Clock size={14} strokeWidth={1.75} />
                <Muted className={timeRemaining.color}>{timeRemaining.text}</Muted>
              </Inline>
            </Stack>
          </Flex>

          {/* Details grid */}
          <ContentGrid columns={4}>
            <LabelValue
              label="Date limite"
              value={new Date(payment.dueDate).toLocaleDateString('fr-FR')}
            />

            {payment.paidAt && (
              <LabelValue
                label="Paye le"
                value={new Date(payment.paidAt).toLocaleDateString('fr-FR')}
              />
            )}

            {payment.paymentMethod && (
              <LabelValue
                label="Methode"
                value={
                  payment.paymentMethod === 'mobile_money' ? 'Mobile Money' :
                  payment.paymentMethod === 'bank_transfer' ? 'Virement' :
                  payment.paymentMethod === 'cash' ? 'Especes' :
                  payment.paymentMethod === 'card' ? 'Carte' : ''
                }
              />
            )}

            {payment.remindersSent > 0 && (
              <LabelValue
                label="Relances"
                value={`${payment.remindersSent} envoyee${payment.remindersSent > 1 ? 's' : ''}`}
              />
            )}
          </ContentGrid>

          {/* Notes */}
          {payment.notes && (
            <Card bordered className="bg-gray-100">
              <Description>{payment.notes}</Description>
            </Card>
          )}

          {/* Payment Proof Display */}
          {payment.paymentProof && (
            <Card bordered className="bg-primary-500/10 p-4">
              <Stack gap={2}>
                <Flex justify="between" align="center">
                  <Inline gap={2} className="text-primary-700">
                    <FileCheck size={16} strokeWidth={1.75} />
                    <Title className="text-primary-700">Preuve de paiement</Title>
                  </Inline>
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
                </Flex>
                <Description className="text-primary-700">
                  {payment.paymentProof.fileName}
                </Description>
                {payment.accountingValidation?.validatorName && (
                  <Muted className="text-primary-600">
                    {payment.accountingValidation.status === 'validated' ? 'Valide' : 'Rejete'} par {payment.accountingValidation.validatorName}
                  </Muted>
                )}
                {payment.accountingValidation?.rejectionReason && (
                  <Card bordered className="bg-red-500/10 p-2">
                    <Description className="text-red-700">
                      <strong>Raison du rejet :</strong> {payment.accountingValidation.rejectionReason}
                    </Description>
                  </Card>
                )}
                {payment.directToAccounting && (
                  <Card bordered className="bg-amber-500/10 p-2">
                    <Description className="text-amber-700">
                      Paiement recu directement par la comptabilite
                    </Description>
                  </Card>
                )}
              </Stack>
            </Card>
          )}

          {/* Actions */}
          <Inline gap={2} className="flex-wrap">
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
              <>
                <Spacer />
                <Button
                  variant="ghost"
                  size="sm"
                  icon={DollarSign}
                  onClick={() => onRecordPayment(payment)}
                  className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20"
                >
                  Enregistrer paiement
                </Button>
              </>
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
                  <>
                    <Spacer />
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={Mail}
                      onClick={() => onSendParentConfirmation(payment)}
                      className="bg-primary-500/10 text-primary-600 hover:bg-primary-500/20"
                    >
                      Confirmer aux parents
                    </Button>
                  </>
                )}
                {payment.parentConfirmationSent && (
                  <>
                    <Spacer />
                    <Inline gap={1} className="text-emerald-600">
                      <CheckCircle size={14} strokeWidth={1.75} />
                      <Muted className="text-emerald-600">Confirmation envoyee</Muted>
                    </Inline>
                  </>
                )}
              </>
            )}
          </Inline>
        </Stack>
      </Card>
    );
  };

  return (
    <Stack gap={6}>
      {/* Stats Cards */}
      <Grid columns={6} gap={4}>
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
      </Grid>

      {/* Alertes critiques */}
      {alerts && alerts.length > 0 && (
        <Stack gap={3}>
          <Title>Alertes actives ({alerts.length})</Title>
          {alerts.map(alert => (
            <Alert
              key={alert.id}
              variant={ALERT_VARIANT_MAP[alert.severity] || 'info'}
              title={alert.candidateName}
            >
              <Description>{alert.message}</Description>
              {alert.actionRequired && (
                <Description className="mt-2">
                  <strong>Action requise :</strong> {alert.actionRequired}
                </Description>
              )}
            </Alert>
          ))}
        </Stack>
      )}

      {/* Configuration des deadlines */}
      <Card bordered className="p-6">
        <CardHeader>
          <Flex justify="between" align="center">
            <CardTitle>Configuration des delais</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDeadlineConfig(!showDeadlineConfig)}
            >
              {showDeadlineConfig ? 'Masquer' : 'Modifier'}
            </Button>
          </Flex>
        </CardHeader>

        <CardContent>
          {showDeadlineConfig && deadlines && (
            <Grid columns={3} gap={4}>
              {Object.entries(deadlines.default).map(([key, value]) => (
                <Card key={key} bordered className="bg-white p-4">
                  <FormField
                    label={
                      key === 'formCompletion' ? 'Remplir formulaire' :
                      key === 'firstPayment' ? 'Paiement 1ere tranche' :
                      key === 'documentUpload' ? 'Upload documents' : key
                    }
                  >
                    <Inline gap={2}>
                      <Input
                        type="number"
                        defaultValue={value}
                        className="w-20"
                      />
                      <Muted>
                        {key === 'formCompletion' ? 'heures' : 'jours'}
                      </Muted>
                    </Inline>
                  </FormField>
                </Card>
              ))}
            </Grid>
          )}

          {!showDeadlineConfig && deadlines && (
            <Stack gap={1}>
              <LabelValue label="Formulaire" value={`${deadlines.default.formCompletion}h`} horizontal />
              <LabelValue label="Paiement 1ere tranche" value={`${deadlines.default.firstPayment} jours`} horizontal />
              <LabelValue label="Upload documents" value={`${deadlines.default.documentUpload} jours`} horizontal />
            </Stack>
          )}
        </CardContent>
      </Card>

      {/* Liste des paiements */}
      <Card bordered className="p-0">
        <SectionHeader
          title="Suivi des paiements (1ere tranche)"
          className="px-6"
        />
        <CardContent className="p-0">
          <DataList
            data={payments}
            renderItem={renderPaymentItem}
            pageSize={10}
            emptyMessage="Aucun paiement a afficher"
            emptyIcon={DollarSign}
          />
        </CardContent>
      </Card>
    </Stack>
  );
}
