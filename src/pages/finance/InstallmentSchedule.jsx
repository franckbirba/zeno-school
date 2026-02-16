import React, { useEffect } from 'react';
import {
  Calendar, CalendarClock, AlertTriangle, CheckCircle, Clock,
  Download, DollarSign, ChevronDown, ChevronUp, RotateCcw, Search,
} from 'lucide-react';
import {
  Page, PageHeader, StatCard, StatsGrid,
  Card, CardHeader, CardTitle, CardContent,
  Stack, Flex, Inline,
  Button, Badge, Select, Input, Label,
  DataTable, EmptyState, LoadingState,
  Muted, Heading, Text, Caption, Center,
} from '../../components/ui';
import useInstallmentSchedule, { formatShortCurrency } from './useInstallmentSchedule.jsx';

export default function InstallmentSchedule() {
  const state = useInstallmentSchedule();
  const {
    navigate, installments, loading, errors,
    filteredInstallments, stats, fetchInstallments,
    selectedPromotion, setSelectedPromotion,
    selectedStatus, setSelectedStatus,
    selectedYear, setSelectedYear,
    searchQuery, setSearchQuery,
    showFilters, setShowFilters,
    hasActiveFilters, clearFilters,
    promotionOptions, yearOptions, statusOptions,
    currentPage, setCurrentPage, totalPages, itemsPerPage,
    installmentColumns,
    editingInstallment, setEditingInstallment,
    exportToCSV,
  } = state;

  // Bridge: when hook sets editingInstallment, navigate to the edit form instead
  useEffect(() => {
    if (editingInstallment) {
      const instId = editingInstallment._id || editingInstallment.id;
      setEditingInstallment(null);
      navigate(`/finance/installments/${instId}`);
    }
  }, [editingInstallment, navigate, setEditingInstallment]);

  if (loading.installments || loading.students || loading.promotions) {
    return <Page><LoadingState message="Chargement de l'echeancier..." /></Page>;
  }

  if (errors.installments) {
    return (
      <Page>
        <EmptyState icon={AlertTriangle} title="Erreur de chargement" description={errors.installments} action={fetchInstallments} actionLabel="Reessayer" />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title="Echeancier"
        subtitle={`Gestion des echeances de paiement - ${stats.total} echeances`}
        actions={
          <Flex gap={2}>
            <Button variant="secondary" icon={Download} onClick={exportToCSV}>Exporter CSV</Button>
            <Button variant="secondary" onClick={() => navigate('/finance/import')}>Importer echeancier</Button>
            <Button variant="primary-solid" onClick={() => navigate('/finance/installments/new')}>+ Nouvelle echeance</Button>
          </Flex>
        }
      />

      <StatsGrid columns={5} className="mb-6">
        <StatCard icon={Calendar} label="Total echeances" value={stats.total} subValue={formatShortCurrency(stats.totalAmount)} color="blue" />
        <StatCard icon={CheckCircle} label="Payees" value={stats.byStatus.paid} subValue={formatShortCurrency(stats.byStatusAmount.paid)} color="green" />
        <StatCard icon={Clock} label="En attente" value={stats.byStatus.pending} subValue={formatShortCurrency(stats.byStatusAmount.pending)} color="violet" />
        <StatCard icon={AlertTriangle} label="En retard" value={stats.overdue} subValue={formatShortCurrency(stats.overdueAmount)} color="red" />
        <StatCard icon={DollarSign} label="Partielles" value={stats.byStatus.partial} subValue={formatShortCurrency(stats.byStatusAmount.partial)} color="amber" />
      </StatsGrid>

      {/* Filters */}
      <Card className="mb-6">
        <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
          <Inline gap={2}>
            <Search size={16} className="text-[var(--accent-primary)]" />
            <Heading level={4}>Filtres</Heading>
            {hasActiveFilters && <Badge variant="info">{filteredInstallments.length} resultats</Badge>}
          </Inline>
          <Button variant="ghost" size="sm" onClick={() => setShowFilters(!showFilters)}>
            {showFilters ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {showFilters ? 'Masquer' : 'Afficher'}
          </Button>
        </Flex>

        {showFilters && (
          <Stack gap={4} className="p-5">
            <Flex wrap gap={4} align="end">
              <Stack gap={1} className="flex-1 min-w-[200px]">
                <Label>Rechercher</Label>
                <Input placeholder="Nom ou matricule..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} icon={Search} />
              </Stack>
              <Stack gap={1}>
                <Label>Annee academique</Label>
                <Select value={selectedYear} onChange={(val) => setSelectedYear(val)} options={yearOptions} />
              </Stack>
              <Stack gap={1}>
                <Label>Promotion</Label>
                <Select value={selectedPromotion} onChange={(val) => setSelectedPromotion(val)} options={promotionOptions} />
              </Stack>
              <Stack gap={1}>
                <Label>Statut</Label>
                <Select value={selectedStatus} onChange={(val) => setSelectedStatus(val)} options={statusOptions} />
              </Stack>
              {hasActiveFilters && (
                <Button variant="ghost" icon={RotateCcw} onClick={clearFilters}>Reinitialiser</Button>
              )}
            </Flex>
          </Stack>
        )}
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <Flex justify="between" align="center">
            <CardTitle>Liste des echeances</CardTitle>
            <Caption>Page {currentPage} / {totalPages || 1}</Caption>
          </Flex>
        </CardHeader>
        <CardContent>
          {filteredInstallments.length === 0 ? (
            <Center className="py-12">
              <Stack gap={4} align="center">
                <CalendarClock size={48} className="text-gray-300" />
                {(installments || []).length === 0 && !hasActiveFilters ? (
                  <>
                    <Stack gap={1} align="center">
                      <Text className="font-medium">Aucune echeance enregistree</Text>
                      <Caption className="text-center max-w-md">
                        Importez un fichier CSV d'echeancier ou creez des echeances manuellement pour commencer.
                      </Caption>
                    </Stack>
                    <Flex gap={2}>
                      <Button variant="secondary" onClick={() => navigate('/finance/import')}>Importer echeancier</Button>
                      <Button variant="primary-solid" onClick={() => navigate('/finance/installments/new')}>+ Nouvelle echeance</Button>
                    </Flex>
                  </>
                ) : (
                  <>
                    <Caption>Aucune echeance trouvee pour ces filtres</Caption>
                    {hasActiveFilters && <Button variant="ghost" size="sm" onClick={clearFilters}>Reinitialiser les filtres</Button>}
                  </>
                )}
              </Stack>
            </Center>
          ) : (
            <DataTable
              columns={installmentColumns}
              data={filteredInstallments}
              pageSize={itemsPerPage}
              page={currentPage}
              onPageChange={setCurrentPage}
              emptyMessage="Aucune echeance trouvee"
              hoverable
            />
          )}
        </CardContent>
      </Card>

    </Page>
  );
}
