import React from 'react';
import { ChevronDown, ChevronUp, RotateCcw, Download, DollarSign, BarChart3, GitCompareArrows } from 'lucide-react';
import { Page, PageHeader, Text, Heading, Caption, Small, Strong, Stack, Flex, Inline, Card, Badge, Select, ChipInput, Label, Button, DataTable, LoadingState, Tabs, Tab, TabPanel } from '../../../components/ui';
import { useURLState, useURLTab } from '../../../hooks';
import useAnalyticsData from './useAnalyticsData';
import AnalyticsAdvancedPanel from './AnalyticsAdvancedPanel';
import EvolutionChart from './EvolutionChart';
import PromotionComparison from './PromotionComparison';

export default function PedagogicalAnalytics() {
  const data = useAnalyticsData();
  const [activeTab, setActiveTab] = useURLTab('analytics');
  const [showAdvanced, setShowAdvanced] = useURLState('advanced', 'false');
  const showAdvancedFilters = showAdvanced === 'true';

  const {
    academicRecords, stats, distributionStats, evolutionData, filteredStudentsList,
    selectedYear, setSelectedYear, selectedSection, setSelectedSection,
    selectedProgram, setSelectedProgram, selectedStatus, setSelectedStatus,
    selectedGender, setSelectedGender, selectedCity, selectedCertified,
    selectedScholarship, selectedRepeating, selectedFailure,
    years, sections, programs, currentPage, setCurrentPage, studentsPerPage,
    chartMetric, setChartMetric,
    setFilterValue, applyQuickFilter, clearAllFilters, exportEvolutionData, exportStudentsList,
    loading,
  } = data;

  if (loading && academicRecords.length === 0) {
    return (
      <Page>
        <LoadingState message="Chargement des donnees..." />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title="Tableau de Bord Pedagogique"
        subtitle={`Analyse des donnees academiques - ${academicRecords.length} enregistrements totaux`}
      />

      {/* Tabs */}
      <Card className="mt-4">
        <Tabs value={activeTab} onChange={setActiveTab}>
          <Tab value="analytics" icon={BarChart3}>Analyse</Tab>
          <Tab value="comparison" icon={GitCompareArrows}>Comparaison</Tab>
        </Tabs>
      </Card>

      {/* Analytics Tab */}
      <TabPanel value="analytics" activeValue={activeTab}>
        <Stack gap={6} className="mt-4">
          {/* Filters */}
          <Card>
            <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
              <Heading level={4}>Filtres</Heading>
              <Button
                variant="ghost"
                size="sm"
                icon={showAdvancedFilters ? ChevronUp : ChevronDown}
                onClick={() => setShowAdvanced(showAdvancedFilters ? 'false' : 'true')}
              >
                {showAdvancedFilters ? 'Masquer' : 'Afficher'} filtres avances
              </Button>
            </Flex>
            <Stack gap={4} className="p-5">
              <Flex wrap gap={4} align="end">
                <Stack gap={1}>
                  <Label className="block mb-1.5">Année académique</Label>
                  <Select
                    value={selectedYear}
                    onChange={(val) => setFilterValue('year', val)}
                    options={[
                      { value: 'all', label: 'Toutes' },
                      ...years.map(year => ({ value: year, label: year })),
                    ]}
                  />
                </Stack>

                <Stack gap={1}>
                  <Label className="block mb-1.5">Section</Label>
                  <ChipInput
                    singleValue
                    suggestions={sections}
                    allowCreate={false}
                    value={selectedSection !== 'all' ? [selectedSection] : []}
                    onChange={(val) => setFilterValue('section', val || 'all')}
                    placeholder="Toutes"
                  />
                </Stack>

                <Stack gap={1}>
                  <Label className="block mb-1.5">Programme</Label>
                  <ChipInput
                    singleValue
                    suggestions={programs}
                    allowCreate={false}
                    value={selectedProgram !== 'all' ? [selectedProgram] : []}
                    onChange={(val) => setFilterValue('program', val || 'all')}
                    placeholder="Tous"
                  />
                </Stack>

                <Stack gap={1}>
                  <Label className="block mb-1.5">Statut</Label>
                  <Select
                    value={selectedStatus}
                    onChange={(val) => setFilterValue('status', val)}
                    options={[
                      { value: 'all', label: 'Tous' },
                      { value: 'active', label: 'Inscrit' },
                      { value: 'graduated', label: 'Diplômé' },
                      { value: 'dismissed', label: 'Abandon / Exclu' },
                      { value: 'inactive', label: 'Sortie / Mobilité' },
                      { value: 'suspended', label: 'Suspendu' },
                    ]}
                  />
                </Stack>

                <Button
                  variant="ghost"
                  size="sm"
                  icon={RotateCcw}
                  onClick={clearAllFilters}
                  title="Reinitialiser tous les filtres"
                >
                  Reinitialiser
                </Button>
              </Flex>
            </Stack>
          </Card>

          {/* Advanced Filters */}
          {showAdvancedFilters && (
            <AnalyticsAdvancedPanel
              stats={stats}
              distributionStats={distributionStats}
              applyQuickFilter={applyQuickFilter}
              selectedStatus={selectedStatus}
              selectedGender={selectedGender}
              selectedProgram={selectedProgram}
              selectedSection={selectedSection}
              selectedCity={selectedCity}
              selectedCertified={selectedCertified}
              selectedRepeating={selectedRepeating}
              selectedFailure={selectedFailure}
              selectedScholarship={selectedScholarship}
              setSelectedStatus={setSelectedStatus}
              setSelectedGender={setSelectedGender}
              setCurrentPage={setCurrentPage}
            />
          )}

          {/* Evolution Chart */}
          <EvolutionChart
            evolutionData={evolutionData}
            chartMetric={chartMetric}
            setChartMetric={setChartMetric}
            onExport={exportEvolutionData}
          />

          {/* Students List */}
          <Card>
            <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
              <Heading level={4}>
                Liste des Etudiants ({filteredStudentsList.length})
              </Heading>
              <Inline gap={4}>
                <Button variant="ghost" size="sm" icon={Download} onClick={exportStudentsList}>
                  Exporter CSV
                </Button>
                <Caption>
                  Page {currentPage} / {Math.ceil(filteredStudentsList.length / studentsPerPage) || 1}
                </Caption>
              </Inline>
            </Flex>
            <Stack gap={4} className="p-5">
              <DataTable
                columns={[
                  { key: 'matricule', label: 'Matricule', sortable: true, render: (val) => <Small className="font-mono">{val?.split('@')[0]}</Small> },
                  { key: 'lastName', label: 'Nom', sortable: true, render: (val) => <Strong>{val}</Strong> },
                  { key: 'firstName', label: 'Prenom', sortable: true, render: (val) => <Text variant="body">{val}</Text> },
                  { key: 'gender', label: 'Genre', sortable: true, render: (val) => (
                    val === 'M' ? (
                      <Badge className="px-2 py-1 rounded-full bg-blue-500/10 text-blue-600">M</Badge>
                    ) : val === 'F' ? (
                      <Badge className="px-2 py-1 rounded-full bg-pink-500/10 text-pink-600">F</Badge>
                    ) : <Caption>-</Caption>
                  )},
                  { key: 'latestProgram', label: 'Programme', sortable: true, muted: true },
                  { key: 'latestSection', label: 'Section', sortable: true, muted: true, render: (val) => <Text variant="body" muted>{val || '-'}</Text> },
                  { key: 'latestAcademicYear', label: 'Année', sortable: true, muted: true },
                  { key: 'latestStatus', label: 'Statut', sortable: true, render: (val) => (
                    <Badge className={`px-2 py-1 rounded-full font-medium ${
                      val === 'active' ? 'bg-emerald-500/10 text-emerald-600' :
                      val === 'graduated' ? 'bg-violet-500/10 text-violet-600' :
                      val === 'dismissed' ? 'bg-red-500/10 text-red-600' :
                      val === 'inactive' ? 'bg-amber-500/10 text-amber-600' :
                      'bg-gray-500/10 text-gray-600'
                    }`}>
                      {val}
                    </Badge>
                  )},
                  { key: 'scholarship', label: 'Bourse', render: (val, row) => (
                    row.scholarship?.hasScholarship ? (
                      <Stack gap={0}>
                        <Inline gap={1} className="text-green-600">
                          <DollarSign size={18} strokeWidth={1.5} />
                          <Text variant="value" className="text-green-600">{(row.scholarship.amount / 1000).toFixed(0)}k</Text>
                        </Inline>
                        {row.scholarship.institution && (
                          <Small muted className="mt-0.5">{row.scholarship.institution}</Small>
                        )}
                      </Stack>
                    ) : <Caption>-</Caption>
                  )},
                ]}
                data={filteredStudentsList}
                pageSize={studentsPerPage}
                page={currentPage}
                onPageChange={setCurrentPage}
                emptyMessage="Aucun etudiant ne correspond aux filtres selectionnes"
              />
            </Stack>
          </Card>
        </Stack>
      </TabPanel>

      {/* Comparison Tab */}
      <TabPanel value="comparison" activeValue={activeTab}>
        <PromotionComparison />
      </TabPanel>
    </Page>
  );
}
