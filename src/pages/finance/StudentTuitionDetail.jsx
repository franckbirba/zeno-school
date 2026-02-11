import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DollarSign, Mail, Phone, Bell, Plus, Receipt, Calendar,
  CreditCard, Smartphone, Building2, Banknote, Edit2
} from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import {
  Page, PageHeader,
  Card, CardHeader, CardTitle, CardContent,
  Stack, Flex, ContentGrid,
  LabelValue,
  Button, IconButton, Badge,
  ProgressBar,
  LoadingState, EmptyState,
  Avatar, Divider, Muted, EntityLink,
  MiniDatasetSection,
} from '../../components/ui';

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

/**
 * StudentTuitionDetail - Detail page for a student's financial situation
 * Shows tuition status, payment history with MiniDatasetSection
 */
export default function StudentTuitionDetail() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const {
    students,
    promotions,
    payments,
    fetchStudents,
    fetchPromotions,
    fetchPayments,
    loading,
  } = useApiStore();

  const [student, setStudent] = useState(null);

  // Fetch data on mount
  useEffect(() => {
    if (students.length === 0) fetchStudents();
    if (promotions.length === 0) fetchPromotions();
    if (payments.length === 0) fetchPayments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Find student
  useEffect(() => {
    if (students.length > 0 && studentId) {
      const found = students.find(s =>
        String(s._id || s.id) === String(studentId)
      );
      setStudent(found);
    }
  }, [students, studentId]);

  // Get student's payments
  const studentPayments = useMemo(() => {
    if (!student) return [];
    return payments
      .filter(p => String(p.studentId) === String(student._id || student.id))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [payments, student]);

  // Get promotion
  const promotion = useMemo(() => {
    if (!student) return null;
    return promotions.find(p =>
      String(p._id || p.id) === String(student.promotionId)
    );
  }, [promotions, student]);

  // Get status config
  const getTuitionConfig = (status) => ({
    paid: { label: 'Solde', variant: 'success' },
    partial: { label: 'Partiel', variant: 'warning' },
    late: { label: 'En retard', variant: 'error' },
  }[status] || { label: status, variant: 'default' });

  // Loading
  if (loading.students || loading.payments || !student) {
    return (
      <Page>
        <LoadingState message="Chargement..." />
      </Page>
    );
  }

  const tuitionConfig = getTuitionConfig(student.tuitionStatus);
  const remainingTuition = (student.tuitionTotal || 0) - (student.tuitionPaid || 0);
  const progressPercent = student.tuitionTotal > 0
    ? Math.round((student.tuitionPaid / student.tuitionTotal) * 100)
    : 0;

  return (
    <Page>
      <PageHeader
        title={`${student.firstName} ${student.lastName}`}
        subtitle={
          <Flex gap={2} align="center">
            <span className="font-mono">{student.matricule}</span>
            <span>-</span>
            <EntityLink
              type="promotion"
              id={student.promotionId}
              label={promotion?.name || student.promoName}
              variant="subtle"
            />
          </Flex>
        }
        backAction={() => navigate('/finance')}
        actions={
          <Flex gap={2}>
            {student.tuitionStatus === 'late' && (
              <Button variant="danger" icon={Bell}>Envoyer rappel</Button>
            )}
            <Button
              variant="primary-solid"
              icon={Plus}
              onClick={() => navigate(`/finance/payments/new`, {
                state: { studentId: student._id || student.id }
              })}
            >
              Saisir paiement
            </Button>
          </Flex>
        }
      />

      {/* Header Card - Identity & Quick Stats */}
      <Card>
        <CardContent>
          <Flex gap={4} align="start">
            <Avatar
              firstName={student.firstName}
              lastName={student.lastName}
              size="lg"
              shape="square"
            />
            <Stack gap={3} className="flex-1">
              <Flex justify="between" align="start">
                <Badge variant={tuitionConfig.variant} dot size="lg">
                  {tuitionConfig.label}
                </Badge>
                <EntityLink
                  type="student"
                  id={student._id || student.id}
                  label="Voir profil complet"
                  variant="button"
                />
              </Flex>

              {/* Financial Summary */}
              <ContentGrid columns={3} className="mt-4">
                <Stack gap={1} className="text-center py-4 border-b border-gray-100">
                  <Muted>Scolarite totale</Muted>
                  <Badge size="lg">{formatShortCurrency(student.tuitionTotal || 0)}</Badge>
                </Stack>
                <Stack gap={1} className="text-center py-4 border-b border-emerald-200">
                  <Muted>Montant paye</Muted>
                  <Badge variant="success" size="lg">{formatShortCurrency(student.tuitionPaid || 0)}</Badge>
                </Stack>
                <Stack gap={1} className="text-center py-4 border-b border-red-200">
                  <Muted>Reste a payer</Muted>
                  <Badge variant={remainingTuition > 0 ? 'error' : 'success'} size="lg">
                    {formatShortCurrency(remainingTuition)}
                  </Badge>
                </Stack>
              </ContentGrid>

              {/* Progress */}
              <ProgressBar
                value={student.tuitionPaid || 0}
                max={student.tuitionTotal || 1}
                color={remainingTuition > 0 ? 'warning' : 'success'}
                showLabel
                label={`${progressPercent}% paye`}
              />
            </Stack>
          </Flex>
        </CardContent>
      </Card>

      {/* Two Column Layout */}
      <ContentGrid columns={2}>
        {/* Left: Payment History */}
        <MiniDatasetSection
          title="Historique des paiements"
          icon={Receipt}
          data={studentPayments}
          emptyTitle="Aucun paiement enregistre"
          emptyMessage="Aucun paiement n'a encore ete enregistre pour cet etudiant"
          showAddButton
          addLabel="Saisir paiement"
          onAdd={() => navigate(`/finance/payments/new`, {
            state: { studentId: student._id || student.id }
          })}
          renderItem={(payment) => {
            const MethodIcon = PAYMENT_METHODS[payment.method]?.icon || DollarSign;
            return (
              <Flex
                justify="between"
                align="center"
                className="py-2 cursor-pointer hover:bg-gray-50 -mx-4 px-4 rounded"
                onClick={() => navigate(`/finance/payments/${payment._id || payment.id}`)}
              >
                <Flex gap={3}>
                  <div className="w-8 h-8 rounded-lg bg-[var(--bg-secondary)] flex items-center justify-center">
                    <MethodIcon size={16} className="text-[var(--text-muted)]" />
                  </div>
                  <Stack gap={0}>
                    <span className="text-sm font-medium">
                      {PAYMENT_METHODS[payment.method]?.label || payment.method}
                    </span>
                    <Muted className="text-xs">{payment.reference}</Muted>
                  </Stack>
                </Flex>
                <Stack gap={0} className="text-right">
                  <Badge variant="success">+{formatShortCurrency(payment.amount)}</Badge>
                  <Muted className="text-xs">
                    {new Date(payment.date).toLocaleDateString('fr-FR')}
                  </Muted>
                </Stack>
              </Flex>
            );
          }}
        />

        {/* Right: Contact & Details */}
        <Stack gap={4}>
          {/* Contact Card */}
          <Card>
            <CardHeader>
              <CardTitle icon={Mail}>Contact</CardTitle>
            </CardHeader>
            <CardContent>
              <Stack gap={3}>
                <LabelValue horizontal label="Email" value={student.email} />
                <LabelValue horizontal label="Telephone" value={student.phone || '-'} />
              </Stack>
            </CardContent>
          </Card>

          {/* Scholarship Info if applicable */}
          {student.scholarshipStatus && student.scholarshipStatus !== 'none' && (
            <Card>
              <CardHeader>
                <CardTitle icon={DollarSign}>Bourse</CardTitle>
              </CardHeader>
              <CardContent>
                <Badge
                  variant={student.scholarshipStatus === 'full' ? 'success' : 'info'}
                  size="lg"
                >
                  {student.scholarshipStatus === 'full' ? 'Bourse complete' :
                   student.scholarshipStatus === 'partial' ? 'Bourse partielle' :
                   student.scholarshipStatus}
                </Badge>
                {student.scholarshipAmount && (
                  <LabelValue
                    horizontal
                    label="Montant bourse"
                    value={formatCurrency(student.scholarshipAmount)}
                    className="mt-3"
                  />
                )}
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Actions rapides</CardTitle>
            </CardHeader>
            <CardContent>
              <Stack gap={2}>
                <Button
                  variant="secondary"
                  icon={Plus}
                  className="w-full justify-start"
                  onClick={() => navigate(`/finance/payments/new`, {
                    state: { studentId: student._id || student.id }
                  })}
                >
                  Saisir un paiement
                </Button>
                {student.tuitionStatus === 'late' && (
                  <Button
                    variant="danger-ghost"
                    icon={Bell}
                    className="w-full justify-start"
                  >
                    Envoyer un rappel de paiement
                  </Button>
                )}
                <Button
                  variant="ghost"
                  icon={Edit2}
                  className="w-full justify-start"
                  onClick={() => navigate(`/students/${student._id || student.id}/edit`)}
                >
                  Modifier les informations
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </ContentGrid>
    </Page>
  );
}
