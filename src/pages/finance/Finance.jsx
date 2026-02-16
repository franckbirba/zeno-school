import React, { useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useURLTab } from '../../hooks';
import {
  DollarSign, CreditCard, Users, AlertTriangle, CheckCircle, Clock,
  Download, Plus, Upload, BarChart3, PieChart, Receipt, TrendingUp
} from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
import { Dataset } from '../../components/dataset';
// ImportPaymentsPage is now a full page at /finance/import
import {
  Page, PageHeader,
  StatCard, StatsGrid,
  Card, CardHeader, CardTitle, CardContent, CardFooter,
  Stack, Flex, ContentGrid, Grid,
  Button, Badge,
  ProgressBar, CircularProgress,
  Tabs, Tab,
  LoadingState,
  Divider, Muted, EntityLink,
  Text,
} from '../../components/ui';

function formatCurrency(amount) {
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
}

function formatShortCurrency(amount) {
  if (amount >= 1000000) return (amount / 1000000).toFixed(1) + 'M';
  if (amount >= 1000) return (amount / 1000).toFixed(0) + 'K';
  return amount.toString();
}

/**
 * Promo Finance Card - Summary card for a promotion's financial status
 */
function PromoFinanceCard({ promo, students, onClick }) {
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
    <Card hover onClick={onClick} className="cursor-pointer">
      <Flex justify="between" align="start">
        <Stack gap={1}>
          <EntityLink
            type="promotion"
            id={promo._id || promo.id}
            label={promo.name}
            variant="bold"
          />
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
        <Flex justify="between">
          <Muted>Attendu</Muted>
          <Text>{formatShortCurrency(totalExpected)}</Text>
        </Flex>
        <Flex justify="between">
          <Muted>Collecte</Muted>
          <Badge variant="success">{formatShortCurrency(totalPaid)}</Badge>
        </Flex>
        <Flex justify="between">
          <Muted>Reste</Muted>
          <Badge variant="warning">{formatShortCurrency(totalExpected - totalPaid)}</Badge>
        </Flex>
      </Stack>
    </Card>
  );
}

/**
 * Finance - Main finance module with tabs
 * Uses Dataset components for Students and Payments lists
 */
export default function Finance() {
  const navigate = useNavigate();

  // Use selectors to prevent unnecessary re-renders
  const students = useApiStore(state => state.students);
  const promotions = useApiStore(state => state.promotions);
  const payments = useApiStore(state => state.payments);
  const loading = useApiStore(state => state.loading);
  const fetchStudents = useApiStore(state => state.fetchStudents);
  const fetchPromotions = useApiStore(state => state.fetchPromotions);
  const fetchPayments = useApiStore(state => state.fetchPayments);
  const apiAddPayment = useApiStore(state => state.addPayment);
  const apiUpdateStudent = useApiStore(state => state.updateStudent);

  const [activeTab, setActiveTab] = useURLTab('overview');

  // Track if we've fetched data to prevent loops
  const hasFetchedRef = useRef(false);

  // Fetch data on mount (only once)
  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;

    fetchStudents();
    fetchPromotions();
    fetchPayments();
  }, [fetchStudents, fetchPromotions, fetchPayments]);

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

  // Handle Dataset actions
  const handleDatasetAction = (action, payload) => {
    switch (action) {
      case 'addPayment':
        navigate('/finance/payments/new', { state: { studentId: payload?.data?._id || payload?.data?.id } });
        break;
      case 'sendPaymentReminder':
        // TODO: Implement reminder sending
        break;
      default:
    }
  };

  // Loading state
  if (loading.students || loading.promotions) {
    return (
      <Page>
        <LoadingState
          message="Chargement des donnees financieres..."
        />
      </Page>
    );
  }

  return (
    <Page>
      {/* Header */}
      <PageHeader
        title="Finance"
        subtitle="Suivi des paiements et recouvrement"
        actions={
          <Flex gap={2}>
            <Button variant="secondary" icon={Download}>Exporter</Button>
            <Button variant="secondary" icon={Upload} onClick={() => navigate('/finance/import')}>
              Importer CSV
            </Button>
            <Button
              variant="primary-solid"
              icon={BarChart3}
              onClick={() => navigate('/finance/analytics')}
            >
              Dashboard Analytique
            </Button>
          </Flex>
        }
      />

      {/* Tabs */}
      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tab value="overview" icon={BarChart3}>Vue d'ensemble</Tab>
        <Tab value="students" icon={Users}>Etudiants</Tab>
        <Tab value="payments" icon={Receipt}>Paiements</Tab>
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

          <Grid columns={3} gap={6}>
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
                  {recentPayments.map((p, index) => {
                    const student = students.find(s =>
                      String(s._id || s.id) === String(p.studentId)
                    );
                    return (
                      <React.Fragment key={p._id || p.id}>
                        <Flex
                          justify="between"
                          className="py-3 hover:bg-gray-50 -mx-5 px-5 cursor-pointer"
                          onClick={() => navigate(`/finance/payments/${p._id || p.id}`)}
                        >
                          <Stack gap={0}>
                            <EntityLink
                              type="student"
                              id={student?._id || student?.id}
                              label={student ? `${student.firstName} ${student.lastName}` : 'N/A'}
                              variant="subtle"
                            />
                            <Muted>{p.reference}</Muted>
                          </Stack>
                          <Stack gap={0} className="text-right">
                            <Badge variant="success">+{formatShortCurrency(p.amount)}</Badge>
                            <Muted>{new Date(p.date).toLocaleDateString('fr-FR')}</Muted>
                          </Stack>
                        </Flex>
                        {index < recentPayments.length - 1 && <Divider />}
                      </React.Fragment>
                    );
                  })}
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
          </Grid>

          {/* Promos summary */}
          <Card>
            <CardHeader>
              <CardTitle>Situation par promotion</CardTitle>
            </CardHeader>
            <CardContent>
              <Grid columns={3} gap={4}>
                {promotions.map(promo => (
                  <PromoFinanceCard
                    key={promo._id || promo.id}
                    promo={promo}
                    students={students}
                    onClick={() => navigate(`/promotions/${promo._id || promo.id}`)}
                  />
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Stack>
      )}

      {/* Students Tab - Uses studentTuition Dataset config */}
      {activeTab === 'students' && (
        <Dataset
          configId="studentTuition"
          embedded
          onAction={handleDatasetAction}
        />
      )}

      {/* Payments Tab - Uses payments Dataset config */}
      {activeTab === 'payments' && (
        <Dataset
          configId="payments"
          embedded
          onAction={handleDatasetAction}
        />
      )}

      {/* Promos Tab */}
      {activeTab === 'promos' && (
        <Grid columns={3} gap={6}>
          {promotions.map(promo => {
            const promoStudents = students.filter(s =>
              String(s.promotionId) === String(promo._id || promo.id)
            );
            const totalExpected = promoStudents.reduce((sum, s) => sum + (s.tuitionTotal || 0), 0);
            const totalPaid = promoStudents.reduce((sum, s) => sum + (s.tuitionPaid || 0), 0);
            const collectionRate = totalExpected > 0 ? (totalPaid / totalExpected) * 100 : 0;

            return (
              <Card
                key={promo._id || promo.id}
                hover
                className="cursor-pointer"
                onClick={() => navigate(`/promotions/${promo._id || promo.id}`)}
              >
                <CardHeader>
                  <Flex justify="between" align="start">
                    <Stack gap={1}>
                      <EntityLink
                        type="promotion"
                        id={promo._id || promo.id}
                        label={promo.name}
                        variant="bold"
                      />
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
        </Grid>
      )}

    </Page>
  );
}
