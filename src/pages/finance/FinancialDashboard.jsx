import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DollarSign, Users, TrendingUp, TrendingDown, Download,
  Calendar, AlertTriangle, CheckCircle, Clock,
  ChevronDown, ChevronUp, RotateCcw,
} from 'lucide-react';
import {
  Page, PageHeader,
  StatCard, StatsGrid,
  Card, Stack, Flex, Inline,
  Button, Badge, Select, Label,
  ProgressBar, EmptyState, LoadingState,
  DataTable,
  Heading, Text, Small, Strong,
  EntityLink,
} from '../../components/ui';
import useFinancialData, { formatShortCurrency } from './useFinancialData';
import ProjectionSummary from './ProjectionSummary';
import FinancialAdvancedPanel from './FinancialAdvancedPanel';
import MonthlyEvolutionChart from './MonthlyEvolutionChart';
import { MyTasksWidget } from '../../components/planning';

export default function FinancialDashboard() {
  const navigate = useNavigate();
  const data = useFinancialData();
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const studentsPerPage = 20;

  const {
    students, promotions, payments, enrichedStudents, filteredStudents,
    loading, errors,
    programs, cursus,
    currentAcademicYear, installmentStats, globalStats,
    distributionStats, filteredStats, paymentMethodStats,
    monthlyTrends, studentsWithOutstanding,
    selectedPromotion, setSelectedPromotion,
    selectedProgram, setSelectedProgram,
    selectedStatus, setSelectedStatus,
    selectedMethod, setSelectedMethod,
    applyQuickFilter, clearAllFilters,
    exportEvolutionData, exportStudentsList,
    fetchStudents, fetchPayments, fetchPromotions,
  } = data;

  if (loading.students || loading.payments || loading.promotions) {
    return (
      <Page>
        <LoadingState message="Chargement des donnees financieres..." />
      </Page>
    );
  }

  if (errors.students || errors.payments || errors.promotions) {
    return (
      <Page>
        <EmptyState
          icon={AlertTriangle}
          title="Erreur de chargement"
          description={errors.students || errors.payments || errors.promotions}
          action={() => { fetchStudents(); fetchPayments(); fetchPromotions(); }}
          actionLabel="Reessayer"
        />
      </Page>
    );
  }

  const hasActiveFilters = selectedPromotion !== 'all' || selectedProgram !== 'all' || selectedStatus !== 'all' || selectedMethod !== 'all';

  return (
    <Page>
      <PageHeader
        title="Tableau de Bord Finance"
        subtitle={`Analyse des paiements et recouvrement - ${payments.length} paiements, ${enrichedStudents.length} etudiants`}
        actions={
          <Flex gap={2}>
            <Button variant="secondary" icon={Download} onClick={exportStudentsList}>
              Exporter impayes
            </Button>
            <Button variant="primary-solid" onClick={() => navigate('/finance/import')} icon={TrendingUp}>
              Importer donnees
            </Button>
          </Flex>
        }
      />

      {/* Projection vs Real */}
      <ProjectionSummary
        installmentStats={installmentStats}
        currentAcademicYear={currentAcademicYear}
        students={students}
        onNavigate={navigate}
      />

      {/* Filters */}
      <Card className="mb-6">
        <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
          <Flex gap={2} align="center">
            <Calendar size={16} className="text-[var(--accent-primary)]" />
            <Heading level={4}>Annee academique {currentAcademicYear.label}</Heading>
            <Badge variant="info">Sept. - Aout</Badge>
          </Flex>
          <Button
            variant="ghost"
            size="sm"
            icon={showAdvancedFilters ? ChevronUp : ChevronDown}
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
          >
            {showAdvancedFilters ? 'Masquer' : 'Afficher'} filtres avances
          </Button>
        </Flex>
        <Stack gap={4} className="p-5">
          <Flex wrap gap={4} align="end">
            <Stack gap={1}>
              <Label>Promotion</Label>
              <Select
                value={selectedPromotion}
                onChange={(val) => setSelectedPromotion(val)}
                options={[
                  { value: 'all', label: 'Toutes' },
                  ...promotions.map(p => ({ value: String(p._id || p.id), label: p.name })),
                ]}
              />
            </Stack>

            <Stack gap={1}>
              <Label>Programme</Label>
              <Select
                value={selectedProgram}
                onChange={(val) => setSelectedProgram(val)}
                options={[
                  { value: 'all', label: 'Tous' },
                  ...programs.map(p => ({ value: String(p.id), label: p.name })),
                ]}
              />
            </Stack>

            <Stack gap={1}>
              <Label>Statut paiement</Label>
              <Select
                value={selectedStatus}
                onChange={(val) => setSelectedStatus(val)}
                options={[
                  { value: 'all', label: 'Tous' },
                  { value: 'paid', label: 'Solde' },
                  { value: 'partial', label: 'Partiel' },
                  { value: 'late', label: 'En retard' },
                ]}
              />
            </Stack>

            {hasActiveFilters && (
              <Button variant="ghost" size="sm" icon={RotateCcw} onClick={clearAllFilters}>
                Reinitialiser
              </Button>
            )}

            <Badge variant="info" className="mb-2">
              {filteredStudents.length} etudiant(s)
            </Badge>
          </Flex>
        </Stack>
      </Card>

      {/* Advanced Filters */}
      {showAdvancedFilters && (
        <FinancialAdvancedPanel
          enrichedStudents={enrichedStudents}
          globalStats={globalStats}
          distributionStats={distributionStats}
          filteredStats={filteredStats}
          paymentMethodStats={paymentMethodStats}
          currentAcademicYear={currentAcademicYear}
          promotions={promotions}
          cursus={cursus}
          selectedPromotion={selectedPromotion}
          selectedProgram={selectedProgram}
          selectedStatus={selectedStatus}
          selectedMethod={selectedMethod}
          applyQuickFilter={applyQuickFilter}
          clearAllFilters={clearAllFilters}
          hasActiveFilters={hasActiveFilters}
        />
      )}

      {/* Global Stats */}
      <StatsGrid columns={4} className="mb-6">
        <StatCard icon={Calendar} label={`Attendu ${currentAcademicYear.label}`} value={formatShortCurrency(globalStats.totalAnnualExpected)} subValue="Scolarite annuelle" color="blue" />
        <StatCard icon={CheckCircle} label={`Collecte ${currentAcademicYear.label}`} value={formatShortCurrency(globalStats.totalCurrentYearPaid)} subValue={`${globalStats.currentYearCollectionRate.toFixed(1)}% de l'annee`} color="emerald" />
        <StatCard icon={Clock} label={`Reste ${currentAcademicYear.label}`} value={formatShortCurrency(globalStats.currentYearRemaining)} subValue="A collecter cette annee" color="amber" />
        <StatCard icon={AlertTriangle} label="Etudiants en retard" value={globalStats.statusCounts.late} subValue={`${globalStats.totalStudents > 0 ? ((globalStats.statusCounts.late / globalStats.totalStudents) * 100).toFixed(1) : 0}%`} color="coral" />
      </StatsGrid>

      <StatsGrid columns={4} className="mb-6">
        <StatCard icon={DollarSign} label="Attendu (programme)" value={formatShortCurrency(globalStats.totalProgramExpected)} subValue="Toute la scolarite" color="violet" />
        <StatCard icon={CheckCircle} label="Total collecte" value={formatShortCurrency(globalStats.totalPaid)} subValue={`${globalStats.programCollectionRate.toFixed(1)}% du programme`} color="emerald" />
        <StatCard icon={TrendingDown} label="Reste (programme)" value={formatShortCurrency(Math.max(0, globalStats.totalProgramOutstanding))} subValue="Sur toute la scolarite" color="orange" />
        <StatCard icon={Users} label="Etudiants" value={globalStats.totalStudents} subValue={`${globalStats.statusCounts.paid} soldes, ${globalStats.statusCounts.partial} partiels`} color="sky" />
      </StatsGrid>

      <MyTasksWidget teamId="finances" />

      {/* Collection Rate Gauge + Monthly Evolution */}
      <MonthlyEvolutionChart
        globalStats={globalStats}
        monthlyTrends={monthlyTrends}
        onExport={exportEvolutionData}
      />

      {/* Students with Outstanding Balance */}
      <Card>
        <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
          <Inline gap={2}>
            <AlertTriangle className="text-red-600" size={18} />
            <Heading level={4}>Etudiants avec impaye ({studentsWithOutstanding.length})</Heading>
          </Inline>
          <Button variant="ghost" size="sm" icon={Download} onClick={exportStudentsList}>
            Exporter CSV
          </Button>
        </Flex>
        <DataTable
          columns={[
            { key: 'matricule', label: 'Matricule', sortable: true, render: (val) => <Small className="font-mono">{val?.split('@')[0]}</Small> },
            { key: 'lastName', label: 'Nom', sortable: true, render: (val, row) => <EntityLink type="student" id={row._id || row.id} label={`${row.lastName} ${row.firstName}`} variant="plain" className="font-semibold" /> },
            { key: 'firstName', label: 'Prenom', sortable: true, render: (val) => <Text variant="body">{val}</Text> },
            { key: 'promoName', label: 'Promotion', sortable: true, render: (val, row) => <EntityLink type="promotion" id={row.promotionId} label={val} variant="subtle" /> },
            { key: 'tuitionTotal', label: 'Scolarite', align: 'right', sortable: true, render: (val) => <Text variant="value">{formatShortCurrency(val)}</Text> },
            { key: 'tuitionPaid', label: 'Paye', align: 'right', sortable: true, render: (val) => <Badge variant="success">{formatShortCurrency(val)}</Badge> },
            { key: 'outstanding', label: 'Reste', align: 'right', sortable: true, render: (val) => <Badge variant="error">{formatShortCurrency(val)}</Badge> },
            {
              key: '_progression', label: 'Progression', align: 'center',
              render: (_val, row) => {
                const percent = row.tuitionTotal > 0 ? (row.tuitionPaid / row.tuitionTotal) * 100 : 0;
                return (
                  <div className="w-24 mx-auto">
                    <ProgressBar value={percent} max={100} color={percent >= 80 ? 'success' : percent >= 50 ? 'warning' : 'danger'} size="sm" />
                  </div>
                );
              }
            },
            {
              key: '_actions', label: 'Actions', align: 'center',
              render: (_val, row) => (
                <Button variant="ghost" size="sm" onClick={() => navigate(`/finance/students/${row._id || row.id}`)}>
                  Voir
                </Button>
              )
            },
          ]}
          data={studentsWithOutstanding}
          pageSize={studentsPerPage}
          emptyMessage="Aucun impaye - Tous les etudiants sont a jour!"
          emptyIcon={CheckCircle}
          hoverable
        />
      </Card>
    </Page>
  );
}
