import React, { useMemo, useEffect } from 'react';
import { useURLTab } from '../../hooks';
import {
  DollarSign, Receipt, Users, Download, Plus, BarChart3, PieChart,
  CheckCircle, Clock, AlertTriangle, Bell, Upload, LineChart
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Dataset } from '../../components/dataset';
import { useApiStore } from '../../store/apiStore';
// ImportPaymentsPage is now a full page at /finance/import
import {
  Page, PageHeader,
  StatCard, StatsGrid,
  Card, CardHeader, CardTitle, CardContent, CardFooter,
  Modal, Stack, Flex, ContentGrid, LabelValue, ActionBar, InfoRow,
  Button, IconButton, Badge,
  ProgressBar, CircularProgress,
  Tabs, Tab,
  EmptyState, LoadingState,
  Avatar, Divider, Muted,
  Input, Select, DateInput, Textarea
} from '../../components/ui';

// Payment method icons and labels
const PAYMENT_METHODS = {
  mobile_money: { label: 'Mobile Money' },
  bank_transfer: { label: 'Virement' },
  cash: { label: 'Especes' },
  card: { label: 'Carte' },
};

// Format currency
function formatCurrency(amount) {
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
}

function formatShortCurrency(amount) {
  if (amount >= 1000000) return (amount / 1000000).toFixed(1) + 'M';
  if (amount >= 1000) return (amount / 1000).toFixed(0) + 'K';
  return amount.toString();
}

/**
 * Add Payment Modal - Modal for adding a new payment
 */
function AddPaymentModal({ isOpen, data: student, onClose, onSave }) {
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
      studentId: student?._id || student?.id,
      amount: parseInt(formData.amount),
      status: 'pending',
    });
  };

  if (!student) return null;

  const remaining = (student.tuitionTotal || 0) - (student.tuitionPaid || 0);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Enregistrer un paiement"
      size="md"
      footer={
        <ActionBar>
          <Button variant="ghost" onClick={onClose}>Annuler</Button>
          <Button variant="primary-solid" onClick={handleSubmit}>Enregistrer le paiement</Button>
        </ActionBar>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <LabelValue
            label="Etudiant"
            value={`${student.firstName} ${student.lastName}`}
          />

          <Input
            label="Montant (FCFA) *"
            type="number"
            required
            value={formData.amount}
            onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
            placeholder="500000"
            min="1"
            hint={`Reste a payer: ${formatCurrency(remaining)}`}
          />

          <Select
            label="Mode de paiement *"
            required
            value={formData.method}
            onChange={(e) => setFormData(prev => ({ ...prev, method: e.target.value }))}
            options={Object.entries(PAYMENT_METHODS).map(([key, method]) => ({
              value: key,
              label: method.label
            }))}
          />

          <Input
            label="Reference *"
            type="text"
            required
            value={formData.reference}
            onChange={(e) => setFormData(prev => ({ ...prev, reference: e.target.value }))}
            placeholder="TXN123456789"
          />

          <DateInput
            label="Date *"
            required
            value={formData.date}
            onChange={(value) => setFormData(prev => ({ ...prev, date: value }))}
          />

          <Textarea
            label="Notes"
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            rows={2}
            placeholder="Informations complementaires..."
          />
        </Stack>
      </form>
    </Modal>
  );
}

/**
 * Promo Finance Card - Summary card for a promotion
 */
function PromoFinanceCard({ promo, students }) {
  const promoStudents = students.filter(s =>
    String(s.promotionId) === String(promo._id || promo.id)
  );
  const totalExpected = promoStudents.reduce((sum, s) => sum + (s.tuitionTotal || 0), 0);
  const totalPaid = promoStudents.reduce((sum, s) => sum + (s.tuitionPaid || 0), 0);
  const paidFull = promoStudents.filter(s => s.tuitionStatus === 'paid').length;
  const partial = promoStudents.filter(s => s.tuitionStatus === 'partial').length;
  const late = promoStudents.filter(s => s.tuitionStatus === 'late').length;

  const collectionRate = totalExpected > 0 ? (totalPaid / totalExpected) * 100 : 0;
  const progressColor = collectionRate >= 80 ? 'success' : collectionRate >= 60 ? 'warning' : 'danger';

  return (
    <Card>
      <Flex justify="between" align="start">
        <Stack gap={1}>
          <CardTitle>{promo.name}</CardTitle>
          <Muted>{promoStudents.length} etudiants</Muted>
        </Stack>
        <Badge variant={progressColor} size="lg">
          {collectionRate.toFixed(0)}%
        </Badge>
      </Flex>

      <ProgressBar
        value={totalPaid}
        max={totalExpected}
        color={progressColor}
        className="mt-3"
      />

      <ContentGrid columns={3} className="mt-4">
        <Stack gap={1} className="text-center py-2 border-b border-emerald-200">
          <Badge variant="success" size="lg">{paidFull}</Badge>
          <Muted>Soldes</Muted>
        </Stack>
        <Stack gap={1} className="text-center py-2 border-b border-amber-200">
          <Badge variant="warning" size="lg">{partial}</Badge>
          <Muted>Partiels</Muted>
        </Stack>
        <Stack gap={1} className="text-center py-2 border-b border-red-200">
          <Badge variant="error" size="lg">{late}</Badge>
          <Muted>Retard</Muted>
        </Stack>
      </ContentGrid>

      <Stack gap={2} className="mt-4 pt-3">
        <LabelValue horizontal label="Attendu" value={formatShortCurrency(totalExpected)} />
        <LabelValue horizontal label="Collecte" value={<Badge variant="success">{formatShortCurrency(totalPaid)}</Badge>} />
        <LabelValue horizontal label="Reste" value={<Badge variant="warning">{formatShortCurrency(totalExpected - totalPaid)}</Badge>} />
      </Stack>
    </Card>
  );
}

/**
 * FinanceDataset - Finance module using the generic Dataset component
 * Features:
 * - Overview tab with stats and charts
 * - Payments tab with Dataset list
 * - Students tab with tuition status Dataset
 * - Promos tab with promotion summaries
 */
export default function FinanceDataset() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useURLTab('overview');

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

  // Fetch data on mount
  useEffect(() => {
    fetchStudents();
    fetchPromotions();
    fetchPayments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle adding a payment (used by embedded components)
  // eslint-disable-next-line no-unused-vars
  const handleAddPayment = async (paymentData) => {
    try {
      await apiAddPayment(paymentData);
      const student = students.find(s =>
        String(s._id || s.id) === String(paymentData.studentId)
      );
      if (student) {
        const newTuitionPaid = (student.tuitionPaid || 0) + paymentData.amount;
        const newStatus =
          newTuitionPaid >= (student.tuitionTotal || 0) ? 'paid' :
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

  // Handle custom actions from Dataset
  const handleAction = async (action, payload) => {
    switch (action) {
      case 'validatePayment':
        // Handle payment validation
        break;
      case 'sendPaymentReminder':
        // Handle sending reminder
        break;
      default:
    }
  };

  // Calculate totals
  const totals = useMemo(() => {
    const totalExpected = students.reduce((sum, s) => sum + (s.tuitionTotal || 0), 0);
    const totalPaid = students.reduce((sum, s) => sum + (s.tuitionPaid || 0), 0);
    return {
      expected: totalExpected,
      paid: totalPaid,
      pending: totalExpected - totalPaid,
      rate: totalExpected > 0 ? ((totalPaid / totalExpected) * 100).toFixed(1) : 0,
    };
  }, [students]);

  const lateStudents = students.filter(s => s.tuitionStatus === 'late');
  const recentPayments = payments.slice(-5).reverse();

  // Loading state
  if (loading.students || loading.payments || loading.promotions) {
    return (
      <Page>
        <LoadingState
          message="Chargement des donnees financieres..."
        />
      </Page>
    );
  }

  // Error state
  if (errors.students || errors.payments || errors.promotions) {
    return (
      <Page>
        <EmptyState
          icon={AlertTriangle}
          title="Erreur de chargement"
          description={errors.students || errors.payments || errors.promotions}
          action={() => {
            fetchStudents();
            fetchPayments();
            fetchPromotions();
          }}
          actionLabel="Reessayer"
        />
      </Page>
    );
  }

  return (
    <Page>
      {/* Header */}
      <PageHeader
        title="Dashboard Finance"
        subtitle="Suivi des paiements et recouvrement"
        actions={
          <Flex gap={2}>
            <Button variant="ghost" icon={LineChart} onClick={() => navigate('/finance/analytics')}>
              Analytics
            </Button>
            <Button variant="secondary" icon={Download}>Exporter</Button>
            <Button variant="secondary" icon={Upload} onClick={() => navigate('/finance/import')}>
              Importer CSV
            </Button>
            <Button variant="primary-solid" icon={Plus} onClick={() => navigate('/finance/payments/new')}>
              Nouveau paiement
            </Button>
          </Flex>
        }
      />

      {/* Tabs */}
      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tab value="overview" icon={BarChart3}>Vue d'ensemble</Tab>
        <Tab value="payments" icon={Receipt}>Paiements</Tab>
        <Tab value="students" icon={Users}>Etudiants</Tab>
        <Tab value="promos" icon={PieChart}>Par promo</Tab>
      </Tabs>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <Stack gap={6}>
          {/* Alerts */}
          {lateStudents.length > 0 && (
            <Card className="border-red-200">
              <Flex gap={3} align="start">
                <AlertTriangle size={16} className="text-red-500 mt-0.5" />
                <Stack gap={2} className="flex-1">
                  <Flex justify="between" align="center">
                    <CardTitle className="text-red-600">Paiements en retard</CardTitle>
                    <Badge variant="error-solid">{lateStudents.length}</Badge>
                  </Flex>
                  <Muted className="text-red-600">
                    {lateStudents.length} etudiant(s) ont des paiements en retard
                  </Muted>
                  <Button
                    variant="danger-ghost"
                    size="sm"
                    onClick={() => setActiveTab('students')}
                  >
                    Voir les details
                  </Button>
                </Stack>
              </Flex>
            </Card>
          )}

          {/* Stats */}
          <StatsGrid columns={4}>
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
          </StatsGrid>

          <ContentGrid columns={3} gap={6}>
            {/* Collection Chart */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <Flex gap={2}>
                  <BarChart3 size={16} className="text-primary-600" />
                  <CardTitle>Taux de recouvrement global</CardTitle>
                </Flex>
              </CardHeader>
              <CardContent>
                <Flex gap={8}>
                  <CircularProgress
                    value={parseFloat(totals.rate)}
                    size={192}
                    strokeWidth={10}
                    color="primary"
                    showValue={false}
                    className="flex-shrink-0"
                  />
                  <Stack gap={4} className="flex-1">
                    <Stack gap={1} className="py-4 border-b border-emerald-200">
                      <Muted>Collecte</Muted>
                      <Badge variant="success" size="lg">{formatCurrency(totals.paid)}</Badge>
                    </Stack>
                    <Stack gap={1} className="py-4 border-b border-amber-200">
                      <Muted>En attente</Muted>
                      <Badge variant="warning" size="lg">{formatCurrency(totals.pending)}</Badge>
                    </Stack>
                  </Stack>
                </Flex>
              </CardContent>
            </Card>

            {/* Recent payments */}
            <Card>
              <CardHeader>
                <Flex gap={2}>
                  <Receipt size={16} className="text-emerald-600" />
                  <CardTitle>Paiements recents</CardTitle>
                </Flex>
              </CardHeader>
              <CardContent>
                <Stack gap={0}>
                  {recentPayments.length > 0 ? recentPayments.map((p, index) => {
                    const student = students.find(s =>
                      String(s._id || s.id) === String(p.studentId)
                    );
                    return (
                      <React.Fragment key={p._id || p.id || index}>
                        <Flex justify="between" className="py-3 hover:bg-gray-50 -mx-5 px-5">
                          <Flex gap={3}>
                            <IconButton icon={DollarSign} variant="secondary" />
                            <Stack gap={0}>
                              <Badge>{student?.firstName} {student?.lastName}</Badge>
                              <Muted>{p.reference}</Muted>
                            </Stack>
                          </Flex>
                          <Stack gap={0} className="text-right">
                            <Badge variant="success">+{formatShortCurrency(p.amount)}</Badge>
                            <Muted>{new Date(p.date).toLocaleDateString('fr-FR')}</Muted>
                          </Stack>
                        </Flex>
                        {index < recentPayments.length - 1 && <Divider />}
                      </React.Fragment>
                    );
                  }) : (
                    <EmptyState icon={Receipt} title="Aucun paiement recent" />
                  )}
                </Stack>
              </CardContent>
              <CardFooter>
                <Button
                  variant="primary"
                  className="w-full"
                  onClick={() => setActiveTab('payments')}
                >
                  Voir tous les paiements
                </Button>
              </CardFooter>
            </Card>
          </ContentGrid>

          {/* Promos summary */}
          <Card>
            <CardHeader>
              <CardTitle>Situation par promotion</CardTitle>
            </CardHeader>
            <CardContent>
              <ContentGrid columns={3} gap={4}>
                {promotions.map(promo => (
                  <PromoFinanceCard
                    key={promo._id || promo.id}
                    promo={promo}
                    students={students}
                  />
                ))}
              </ContentGrid>
            </CardContent>
          </Card>
        </Stack>
      )}

      {/* Payments Tab - Using Dataset */}
      {activeTab === 'payments' && (
        <Dataset
          configId="payments"
          embedded
          onAction={handleAction}
        />
      )}

      {/* Students Tab - Using Dataset */}
      {activeTab === 'students' && (
        <Dataset
          configId="studentTuition"
          embedded
          modals={{
            AddPaymentModal,
          }}
          onAction={handleAction}
        />
      )}

      {/* Promos Tab */}
      {activeTab === 'promos' && (
        <ContentGrid columns={2} gap={6}>
          {promotions.map(promo => {
            const promoStudents = students.filter(s =>
              String(s.promotionId) === String(promo._id || promo.id)
            );
            const totalExpected = promoStudents.reduce((sum, s) => sum + (s.tuitionTotal || 0), 0);
            const totalPaid = promoStudents.reduce((sum, s) => sum + (s.tuitionPaid || 0), 0);
            const collectionRate = totalExpected > 0 ? (totalPaid / totalExpected) * 100 : 0;

            return (
              <Card key={promo._id || promo.id} bordered>
                <CardHeader>
                  <Flex justify="between" align="start">
                    <Stack gap={1}>
                      <CardTitle>{promo.name}</CardTitle>
                      <Muted>{promoStudents.length} etudiants</Muted>
                    </Stack>
                    <Stack gap={0} className="text-right">
                      <Badge variant="info" size="lg">{collectionRate.toFixed(0)}%</Badge>
                      <Muted>recouvrement</Muted>
                    </Stack>
                  </Flex>
                </CardHeader>
                <CardContent>
                  <ProgressBar value={totalPaid} max={totalExpected} color="primary" />

                  <ContentGrid columns={2} className="mt-4">
                    <Stack gap={1} className="py-4 border-b border-emerald-200">
                      <Muted>Collecte</Muted>
                      <Badge variant="success" size="lg">{formatCurrency(totalPaid)}</Badge>
                    </Stack>
                    <Stack gap={1} className="py-4 border-b border-gray-100">
                      <Muted>Attendu</Muted>
                      <Badge size="lg">{formatCurrency(totalExpected)}</Badge>
                    </Stack>
                  </ContentGrid>
                </CardContent>
                <CardFooter>
                  <Flex justify="between" align="center" className="w-full">
                    <Flex gap={4}>
                      <Badge variant="success" dot>
                        {promoStudents.filter(s => s.tuitionStatus === 'paid').length} soldes
                      </Badge>
                      <Badge variant="warning" dot>
                        {promoStudents.filter(s => s.tuitionStatus === 'partial').length} partiels
                      </Badge>
                      <Badge variant="error" dot>
                        {promoStudents.filter(s => s.tuitionStatus === 'late').length} retard
                      </Badge>
                    </Flex>
                    <Button variant="primary">Details</Button>
                  </Flex>
                </CardFooter>
              </Card>
            );
          })}
        </ContentGrid>
      )}

    </Page>
  );
}
