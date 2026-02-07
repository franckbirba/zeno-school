import React, { useState, useMemo, useEffect } from 'react';
import {
  DollarSign, CreditCard, Wallet, Receipt, TrendingUp, TrendingDown,
  Users, AlertTriangle, CheckCircle, Clock, Search, Filter,
  Download, Plus, Eye, Bell, Calendar,
  BarChart3, PieChart, X, Mail, Phone, Smartphone, Building2, Banknote
} from 'lucide-react';
import { useApiStore } from '../../store/apiStore';
// import { exportPaymentsToExcel } from '../../utils/exportUtils'; // TODO: Re-enable when export feature is implemented
import {
  Page, PageHeader,
  StatCard, StatsGrid,
  FilterBar, FilterSelect,
  DataTable, Grid,
  Card, CardHeader, CardTitle, CardContent, CardFooter,
  Modal, Stack, Flex, ContentGrid, LabelValue, ActionBar, InfoRow,
  Button, IconButton, Badge,
  ProgressBar, CircularProgress,
  Tabs, Tab, TabPanel,
  EmptyState, LoadingState, LoadingSpinner,
  Avatar, Divider, Inline, Muted
} from '../../components/ui';

const PAYMENT_STATUS = {
  paid: { label: 'Solde', variant: 'success' },
  partial: { label: 'Partiel', variant: 'warning' },
  late: { label: 'En retard', variant: 'error' },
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

function PaymentStatusBadge({ status }) {
  const config = PAYMENT_STATUS[status];
  if (!config) return null;
  return <Badge variant={config.variant} dot>{config.label}</Badge>;
}

function PromoFinanceCard({ promo, students }) {
  const promoStudents = students.filter(s => s.promotionId === (promo._id || promo.id));
  const totalExpected = promoStudents.reduce((sum, s) => sum + s.tuitionTotal, 0);
  const totalPaid = promoStudents.reduce((sum, s) => sum + s.tuitionPaid, 0);
  const paidFull = promoStudents.filter(s => s.tuitionStatus === 'paid').length;
  const partial = promoStudents.filter(s => s.tuitionStatus === 'partial').length;
  const late = promoStudents.filter(s => s.tuitionStatus === 'late').length;

  const collectionRate = totalExpected > 0 ? (totalPaid / totalExpected) * 100 : 0;
  const progressColor = collectionRate >= 80 ? 'success' : collectionRate >= 60 ? 'warning' : 'danger';

  return (
    <Card bordered>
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

function AddPaymentModal({ student, isOpen, onClose, onSave }) {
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

          <Stack gap={1}>
            <Muted>Montant (FCFA) <Badge variant="error">*</Badge></Muted>
            <input
              type="number"
              required
              value={formData.amount}
              onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
              className="w-full px-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg placeholder:text-gray-400 focus:bg-gray-100 focus:outline-none transition-colors"
              placeholder="500000"
              min="1"
            />
            <Muted>Reste a payer: {formatCurrency(student.tuitionTotal - student.tuitionPaid)}</Muted>
          </Stack>

          <Stack gap={1}>
            <Muted>Mode de paiement <Badge variant="error">*</Badge></Muted>
            <select
              required
              value={formData.method}
              onChange={(e) => setFormData(prev => ({ ...prev, method: e.target.value }))}
              className="w-full px-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg focus:bg-gray-100 focus:outline-none transition-colors"
            >
              {Object.entries(PAYMENT_METHODS).map(([key, method]) => (
                <option key={key} value={key}>
                  {method.label}
                </option>
              ))}
            </select>
          </Stack>

          <Stack gap={1}>
            <Muted>Reference <Badge variant="error">*</Badge></Muted>
            <input
              type="text"
              required
              value={formData.reference}
              onChange={(e) => setFormData(prev => ({ ...prev, reference: e.target.value }))}
              className="w-full px-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg placeholder:text-gray-400 focus:bg-gray-100 focus:outline-none transition-colors"
              placeholder="TXN123456789"
            />
          </Stack>

          <Stack gap={1}>
            <Muted>Date <Badge variant="error">*</Badge></Muted>
            <input
              type="date"
              required
              value={formData.date}
              onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
              className="w-full px-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg focus:bg-gray-100 focus:outline-none transition-colors"
            />
          </Stack>

          <Stack gap={1}>
            <Muted>Notes</Muted>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              className="w-full px-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg placeholder:text-gray-400 focus:bg-gray-100 focus:outline-none transition-colors resize-none"
              rows="2"
              placeholder="Informations complementaires..."
            />
          </Stack>
        </Stack>
      </form>
    </Modal>
  );
}

function StudentPaymentModal({ student, payments, isOpen, onClose, onAddPayment }) {
  const [showAddPayment, setShowAddPayment] = useState(false);

  if (!student) return null;

  const studentPayments = payments.filter(p => p.studentId === student.id);

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={`${student.firstName} ${student.lastName}`}
        subtitle={`${student.matricule} - ${student.promoName}`}
        size="lg"
        footer={
          <ActionBar align="between" className="w-full">
            <Button variant="ghost">Imprimer releve</Button>
            <Flex gap={2}>
              {student.tuitionStatus === 'late' && (
                <Button variant="danger" icon={Bell}>Envoyer rappel</Button>
              )}
              <Button variant="primary-solid" icon={Plus} onClick={() => setShowAddPayment(true)}>
                Saisir paiement
              </Button>
            </Flex>
          </ActionBar>
        }
      >
        <Stack gap={6}>
          {/* Summary */}
          <ContentGrid columns={3}>
            <Stack gap={1} className="text-center py-4 border-b border-gray-100">
              <Muted>Scolarite</Muted>
              <Badge size="lg">{formatShortCurrency(student.tuitionTotal)}</Badge>
            </Stack>
            <Stack gap={1} className="text-center py-4 border-b border-emerald-200">
              <Muted>Paye</Muted>
              <Badge variant="success" size="lg">{formatShortCurrency(student.tuitionPaid)}</Badge>
            </Stack>
            <Stack gap={1} className="text-center py-4 border-b border-red-200">
              <Muted>Reste</Muted>
              <Badge variant="error" size="lg">{formatShortCurrency(student.tuitionTotal - student.tuitionPaid)}</Badge>
            </Stack>
          </ContentGrid>

          {/* Progress */}
          <ProgressBar
            value={student.tuitionPaid}
            max={student.tuitionTotal}
            color="primary"
            showLabel
            label="Progression"
          />

          {/* Payment history */}
          <Stack gap={3}>
            <CardTitle>Historique des paiements</CardTitle>
            <Card bordered>
              {studentPayments.length > 0 ? (
                <Stack gap={0}>
                  {studentPayments.map((p, index) => {
                    const MethodIcon = PAYMENT_METHODS[p.method]?.icon || DollarSign;
                    return (
                      <React.Fragment key={p.id}>
                        <Flex justify="between" className="py-3">
                          <Flex gap={3}>
                            <IconButton icon={MethodIcon} variant="secondary" />
                            <Stack gap={0}>
                              <Badge>{PAYMENT_METHODS[p.method]?.label}</Badge>
                              <Muted>{p.reference}</Muted>
                            </Stack>
                          </Flex>
                          <Stack gap={0} className="text-right">
                            <Badge variant="success">+{formatShortCurrency(p.amount)}</Badge>
                            <Muted>{new Date(p.date).toLocaleDateString('fr-FR')}</Muted>
                          </Stack>
                        </Flex>
                        {index < studentPayments.length - 1 && <Divider />}
                      </React.Fragment>
                    );
                  })}
                </Stack>
              ) : (
                <EmptyState
                  icon={Receipt}
                  title="Aucun paiement enregistre"
                />
              )}
            </Card>
          </Stack>

          {/* Contact */}
          <Card bordered>
            <CardTitle className="mb-3">Contact</CardTitle>
            <Stack gap={2}>
              <InfoRow icon={Mail}>{student.email}</InfoRow>
              <InfoRow icon={Phone}>{student.phone}</InfoRow>
            </Stack>
          </Card>
        </Stack>
      </Modal>

      {/* Add Payment Modal */}
      {showAddPayment && (
        <AddPaymentModal
          student={student}
          isOpen={showAddPayment}
          onClose={() => setShowAddPayment(false)}
          onSave={(paymentData) => {
            onAddPayment(paymentData);
            setShowAddPayment(false);
          }}
        />
      )}
    </>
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
  }, [fetchStudents, fetchPromotions, fetchPayments]);

  const handleAddPayment = async (paymentData) => {
    try {
      await apiAddPayment(paymentData);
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

  // Student table columns definition
  const studentColumns = [
    {
      key: 'student',
      label: 'Etudiant',
      render: (_, student) => (
        <Flex gap={3}>
          <Avatar firstName={student.firstName} lastName={student.lastName} size="md" shape="square" />
          <Stack gap={0}>
            <Badge>{student.firstName} {student.lastName}</Badge>
            <Muted>{student.matricule}</Muted>
          </Stack>
        </Flex>
      ),
    },
    {
      key: 'promoName',
      label: 'Promotion',
      muted: true,
    },
    {
      key: 'progress',
      label: 'Progression',
      align: 'center',
      render: (_, student) => {
        const percent = (student.tuitionPaid / student.tuitionTotal) * 100;
        const progressColor = student.tuitionStatus === 'paid' ? 'success' : student.tuitionStatus === 'late' ? 'danger' : 'warning';
        return (
          <Stack gap={1} className="w-32 mx-auto">
            <Flex justify="between">
              <Muted>{percent.toFixed(0)}%</Muted>
              <Badge variant={progressColor}>{formatShortCurrency(student.tuitionPaid)}</Badge>
            </Flex>
            <ProgressBar
              value={student.tuitionPaid}
              max={student.tuitionTotal}
              color={progressColor}
              size="sm"
            />
          </Stack>
        );
      },
    },
    {
      key: 'remaining',
      label: 'Reste du',
      align: 'right',
      render: (_, student) => {
        const remaining = student.tuitionTotal - student.tuitionPaid;
        return remaining > 0 ? (
          <Badge variant="error">{formatShortCurrency(remaining)}</Badge>
        ) : (
          <Badge variant="success">-</Badge>
        );
      },
    },
    {
      key: 'tuitionStatus',
      label: 'Statut',
      align: 'center',
      render: (status) => <PaymentStatusBadge status={status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (_, student) => (
        <Flex justify="end" gap={1}>
          <IconButton icon={Eye} onClick={() => setSelectedStudent(student)} />
          {student.tuitionStatus === 'late' && (
            <IconButton icon={Bell} variant="danger" />
          )}
        </Flex>
      ),
    },
  ];

  // Loading state
  if (loading.students || loading.payments || loading.promotions) {
    return (
      <Page>
        <LoadingState
          icon={DollarSign}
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
          <Button variant="primary" icon={Download}>Exporter</Button>
        }
      />

      {/* Tabs */}
      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tab value="overview" icon={BarChart3}>Vue d'ensemble</Tab>
        <Tab value="students" icon={Users}>Etudiants</Tab>
        <Tab value="promos" icon={PieChart}>Par promo</Tab>
      </Tabs>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <Stack gap={6}>
          {/* Alerts */}
          {lateStudents.length > 0 && (
            <Card bordered className="border-red-200">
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
                  <Button variant="danger-ghost" size="sm">Voir les details</Button>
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
            <Card bordered className="lg:col-span-2">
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
            <Card bordered>
              <CardHeader>
                <Flex gap={2}>
                  <Receipt size={16} className="text-emerald-600" />
                  <CardTitle>Paiements recents</CardTitle>
                </Flex>
              </CardHeader>
              <CardContent>
                <Stack gap={0}>
                  {recentPayments.map((p, index) => {
                    const student = students.find(s => s.id === p.studentId);
                    return (
                      <React.Fragment key={p.id}>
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
                  })}
                </Stack>
              </CardContent>
              <CardFooter>
                <Button variant="primary" className="w-full">Voir tous les paiements</Button>
              </CardFooter>
            </Card>
          </Grid>

          {/* Promos summary */}
          <Card bordered>
            <CardHeader>
              <CardTitle>Situation par promotion</CardTitle>
            </CardHeader>
            <CardContent>
              <Grid columns={3} gap={4}>
                {promotions.map(promo => (
                  <PromoFinanceCard key={promo.id} promo={promo} students={students} />
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Stack>
      )}

      {/* Students Tab */}
      {activeTab === 'students' && (
        <Stack gap={4}>
          {/* Filters */}
          <FilterBar
            search={searchTerm}
            onSearchChange={setSearchTerm}
            searchPlaceholder="Rechercher un etudiant..."
          >
            <FilterSelect
              value={filterPromo}
              onChange={setFilterPromo}
              options={[
                { value: 'all', label: 'Toutes les promotions' },
                ...promotions.map(p => ({ value: p._id || p.id, label: p.name }))
              ]}
            />
            <FilterSelect
              value={filterStatus}
              onChange={setFilterStatus}
              options={[
                { value: 'all', label: 'Tous les statuts' },
                { value: 'paid', label: 'Solde' },
                { value: 'partial', label: 'Partiel' },
                { value: 'late', label: 'En retard' }
              ]}
            />
          </FilterBar>

          {/* Table */}
          <DataTable
            columns={studentColumns}
            data={filteredStudents}
            pageSize={20}
            emptyMessage="Aucun etudiant trouve"
            emptyIcon={Users}
          />
        </Stack>
      )}

      {/* Promos Tab */}
      {activeTab === 'promos' && (
        <Grid columns={2} gap={6}>
          {promotions.map(promo => {
            const promoStudents = students.filter(s => s.promotionId === promo.id);
            const totalExpected = promoStudents.reduce((sum, s) => sum + s.tuitionTotal, 0);
            const totalPaid = promoStudents.reduce((sum, s) => sum + s.tuitionPaid, 0);
            const collectionRate = totalExpected > 0 ? (totalPaid / totalExpected) * 100 : 0;

            return (
              <Card key={promo.id} bordered>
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
                      <Inline gap={1}>
                        <Badge variant="success" dot>{promoStudents.filter(s => s.tuitionStatus === 'paid').length} soldes</Badge>
                      </Inline>
                      <Inline gap={1}>
                        <Badge variant="warning" dot>{promoStudents.filter(s => s.tuitionStatus === 'partial').length} partiels</Badge>
                      </Inline>
                      <Inline gap={1}>
                        <Badge variant="error" dot>{promoStudents.filter(s => s.tuitionStatus === 'late').length} retard</Badge>
                      </Inline>
                    </Flex>
                    <Button variant="primary">Details</Button>
                  </Flex>
                </CardFooter>
              </Card>
            );
          })}
        </Grid>
      )}

      {/* Student Payment Modal */}
      <StudentPaymentModal
        student={selectedStudent}
        payments={payments}
        isOpen={!!selectedStudent}
        onClose={() => setSelectedStudent(null)}
        onAddPayment={handleAddPayment}
      />
    </Page>
  );
}
