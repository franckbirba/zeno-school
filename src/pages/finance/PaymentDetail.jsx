import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DollarSign, Calendar, Hash, FileText, CheckCircle, Clock,
  AlertCircle, CreditCard, Smartphone, Building2, Banknote,
  User, Users, Edit2, Trash2, ExternalLink
} from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import {
  Page, PageHeader,
  Card, CardHeader, CardTitle, CardContent,
  Stack, Flex, ContentGrid,
  LabelValue, InfoRow,
  Button, Badge,
  LoadingState, EmptyState,
  Avatar, Divider, Muted, EntityLink,
} from '../../components/ui';

const PAYMENT_METHODS = {
  mobile_money: { label: 'Mobile Money', icon: Smartphone, color: 'info' },
  bank_transfer: { label: 'Virement bancaire', icon: Building2, color: 'default' },
  cash: { label: 'Especes', icon: Banknote, color: 'warning' },
  card: { label: 'Carte bancaire', icon: CreditCard, color: 'success' },
};

const PAYMENT_STATUS = {
  validated: { label: 'Valide', icon: CheckCircle, variant: 'success' },
  pending: { label: 'En attente', icon: Clock, variant: 'warning' },
  rejected: { label: 'Rejete', icon: AlertCircle, variant: 'error' },
};

function formatCurrency(amount) {
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
}

/**
 * PaymentDetail - Detail page for a single payment
 * Shows payment info with deep-links to student and promotion
 */
export default function PaymentDetail() {
  const { paymentId } = useParams();
  const navigate = useNavigate();
  const {
    payments,
    students,
    promotions,
    fetchPayments,
    fetchStudents,
    fetchPromotions,
    loading,
  } = useApiStore();

  const [payment, setPayment] = useState(null);

  // Fetch data on mount
  useEffect(() => {
    if (payments.length === 0) fetchPayments();
    if (students.length === 0) fetchStudents();
    if (promotions.length === 0) fetchPromotions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Find payment
  useEffect(() => {
    if (payments.length > 0 && paymentId) {
      const found = payments.find(p =>
        String(p._id || p.id) === String(paymentId)
      );
      setPayment(found);
    }
  }, [payments, paymentId]);

  // Get student
  const student = useMemo(() => {
    if (!payment) return null;
    return students.find(s =>
      String(s._id || s.id) === String(payment.studentId)
    );
  }, [students, payment]);

  // Get promotion
  const promotion = useMemo(() => {
    if (!student) return null;
    return promotions.find(p =>
      String(p._id || p.id) === String(student.promotionId)
    );
  }, [promotions, student]);

  // Loading
  if (loading.payments || loading.students || !payment) {
    return (
      <Page>
        <LoadingState message="Chargement..." />
      </Page>
    );
  }

  const methodConfig = PAYMENT_METHODS[payment.method] || PAYMENT_METHODS.cash;
  const statusConfig = PAYMENT_STATUS[payment.status] || PAYMENT_STATUS.pending;
  const MethodIcon = methodConfig.icon;
  const StatusIcon = statusConfig.icon;

  return (
    <Page>
      <PageHeader
        title={`Paiement ${payment.reference}`}
        subtitle={
          <Flex gap={2} align="center">
            <Badge variant={statusConfig.variant} dot>{statusConfig.label}</Badge>
            <span>-</span>
            <span>{new Date(payment.date).toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}</span>
          </Flex>
        }
        backAction={() => navigate('/finance')}
        actions={
          <Flex gap={2}>
            <Button variant="secondary" icon={Edit2}>Modifier</Button>
          </Flex>
        }
      />

      {/* Main Info Card */}
      <Card>
        <CardContent>
          <Flex gap={6} align="start">
            {/* Amount Display */}
            <Stack gap={2} className="text-center px-6 py-4 bg-emerald-50 rounded-xl">
              <DollarSign size={32} className="text-emerald-600 mx-auto" />
              <span className="text-3xl font-bold text-emerald-700">
                {formatCurrency(payment.amount)}
              </span>
              <Badge variant="success" size="lg">Montant recu</Badge>
            </Stack>

            {/* Payment Details */}
            <Stack gap={4} className="flex-1">
              <ContentGrid columns={2}>
                <LabelValue
                  label="Reference"
                  value={
                    <span className="font-mono text-sm">{payment.reference}</span>
                  }
                />
                <LabelValue
                  label="Date"
                  value={new Date(payment.date).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                />
                <LabelValue
                  label="Mode de paiement"
                  value={
                    <Flex gap={2} align="center">
                      <MethodIcon size={16} className="text-[var(--text-muted)]" />
                      <span>{methodConfig.label}</span>
                    </Flex>
                  }
                />
                <LabelValue
                  label="Statut"
                  value={
                    <Badge variant={statusConfig.variant} dot>
                      {statusConfig.label}
                    </Badge>
                  }
                />
              </ContentGrid>

              {payment.notes && (
                <>
                  <Divider />
                  <LabelValue
                    label="Notes"
                    value={<Muted>{payment.notes}</Muted>}
                  />
                </>
              )}
            </Stack>
          </Flex>
        </CardContent>
      </Card>

      {/* Two Column Layout */}
      <ContentGrid columns={2}>
        {/* Student Info */}
        <Card>
          <CardHeader>
            <CardTitle icon={User}>Etudiant</CardTitle>
          </CardHeader>
          <CardContent>
            {student ? (
              <Stack gap={4}>
                <Flex gap={3} align="center">
                  <Avatar
                    firstName={student.firstName}
                    lastName={student.lastName}
                    size="md"
                    shape="square"
                  />
                  <Stack gap={0}>
                    <EntityLink
                      type="student"
                      id={student._id || student.id}
                      label={`${student.firstName} ${student.lastName}`}
                      variant="bold"
                    />
                    <Muted>{student.matricule}</Muted>
                  </Stack>
                </Flex>

                <Divider />

                <Stack gap={2}>
                  <LabelValue horizontal label="Email" value={student.email} />
                  <LabelValue horizontal label="Telephone" value={student.phone || '-'} />
                </Stack>

                <Button
                  variant="secondary"
                  icon={ExternalLink}
                  className="w-full"
                  onClick={() => navigate(`/finance/students/${student._id || student.id}`)}
                >
                  Voir situation financiere
                </Button>
              </Stack>
            ) : (
              <EmptyState
                icon={User}
                title="Etudiant non trouve"
                description="L'etudiant associe a ce paiement n'a pas ete trouve"
              />
            )}
          </CardContent>
        </Card>

        {/* Promotion Info */}
        <Card>
          <CardHeader>
            <CardTitle icon={Users}>Promotion</CardTitle>
          </CardHeader>
          <CardContent>
            {promotion ? (
              <Stack gap={4}>
                <EntityLink
                  type="promotion"
                  id={promotion._id || promotion.id}
                  label={promotion.name}
                  variant="bold"
                />

                {promotion.cursusName && (
                  <LabelValue horizontal label="Cursus" value={promotion.cursusName} />
                )}

                {promotion.year && (
                  <LabelValue horizontal label="Annee" value={promotion.year} />
                )}

                <Button
                  variant="secondary"
                  icon={ExternalLink}
                  className="w-full"
                  onClick={() => navigate(`/promotions/${promotion._id || promotion.id}`)}
                >
                  Voir la promotion
                </Button>
              </Stack>
            ) : (
              <Muted>Aucune promotion associee</Muted>
            )}
          </CardContent>
        </Card>
      </ContentGrid>

      {/* Actions Card */}
      <Card>
        <CardHeader>
          <CardTitle>Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <Flex gap={3} wrap>
            <Button variant="secondary" icon={FileText}>
              Generer recu
            </Button>
            {payment.status === 'pending' && (
              <Button variant="success" icon={CheckCircle}>
                Valider le paiement
              </Button>
            )}
            {student && (
              <Button
                variant="primary"
                icon={DollarSign}
                onClick={() => navigate(`/finance/payments/new`, {
                  state: { studentId: student._id || student.id }
                })}
              >
                Nouveau paiement pour cet etudiant
              </Button>
            )}
          </Flex>
        </CardContent>
      </Card>
    </Page>
  );
}
