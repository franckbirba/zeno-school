import React, { useEffect, useState } from 'react';
import { useURLTab, useURLSearch, useEntityDetail } from '../../../hooks';
import {
  Users,
  Edit,
  Award,
  UserCheck,
  AlertTriangle,
  BarChart3,
  Upload,
  BookOpen,
  Mail,
  Download,
  RefreshCw,
} from 'lucide-react';
import {
  Page,
  PageHeader,
  Stack,
  Flex,
  Inline,
  ContentGrid,
  StatsGrid,
  StatCard,
  DataTable,
  Badge,
  StatusBadge,
  ProgressBar,
  Card,
  CardContent,
  Title,
  Muted,
  Strong,
  Text,
  FilterBar,
  ResultsCount,
  EmptyState,
  LoadingState,
  Tabs,
  Tab,
  TabPanel,
  Button,
  EntityLink,
  ActionsDropdown,
  Toast,
  useToast,
} from '../../../components/ui';
import { useApiStore } from '../../../store/apiStore';

/**
 * PromotionDetail - Full page view for a promotion
 * Accessible via /promotions/:promotionId
 */
export default function PromotionDetail() {
  const { entity: promotion, loading, id: promotionId, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'promotions',
    fetchAction: 'fetchPromotions',
  });
  const { students, cursus, fetchStudents, fetchCursus } = useApiStore();

  const [activeTab, setActiveTab] = useURLTab('overview');
  const [searchQuery, setSearchQuery] = useURLSearch();
  const [selectedStudentIds, setSelectedStudentIds] = useState(new Set());
  const { toastProps, showToast } = useToast();

  useEffect(() => {
    if (students.length === 0) fetchStudents();
    if (cursus.length === 0) fetchCursus();
  }, [fetchStudents, fetchCursus, students.length, cursus.length]);

  const handleBack = () => navigate('/promotions');

  if (loading || !promotion) {
    return (
      <Page>
        <LoadingState message="Chargement de la promotion..." />
      </Page>
    );
  }

  // Filter students for this promotion
  const promotionStudents = students.filter(
    s => String(s.promotionId) === String(promotion._id || promotion.id)
  );

  // Find associated cursus
  const promotionCursus = cursus.find(c => c.id === promotion.cursusId);

  // Filter students by search
  const filteredStudents = promotionStudents.filter(student => {
    if (!searchQuery) return true;
    const search = searchQuery.toLowerCase();
    return (
      student.firstName?.toLowerCase().includes(search) ||
      student.lastName?.toLowerCase().includes(search) ||
      student.email?.toLowerCase().includes(search) ||
      student.matricule?.toLowerCase().includes(search)
    );
  });

  // Calculate stats
  const stats = {
    total: promotionStudents.length,
    active: promotionStudents.filter(s => s.status === 'active').length,
    warning: promotionStudents.filter(s => s.status === 'warning').length,
    suspended: promotionStudents.filter(s => s.status === 'suspended').length,
    averageCredits: promotionStudents.length > 0
      ? Math.round(promotionStudents.reduce((sum, s) => sum + (s.credits || 0), 0) / promotionStudents.length)
      : 0,
    totalCredits: promotion.totalCredits || 60,
  };

  const progressPercent = stats.totalCredits > 0
    ? Math.round((stats.averageCredits / stats.totalCredits) * 100)
    : 0;

  // Batch selection helpers
  const toggleStudent = (studentId) => {
    setSelectedStudentIds(prev => {
      const next = new Set(prev);
      if (next.has(studentId)) next.delete(studentId);
      else next.add(studentId);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedStudentIds.size === filteredStudents.length) {
      setSelectedStudentIds(new Set());
    } else {
      setSelectedStudentIds(new Set(filteredStudents.map(s => s._id || s.id)));
    }
  };

  const selectionCount = selectedStudentIds.size;
  const allSelected = filteredStudents.length > 0 && selectionCount === filteredStudents.length;

  const batchActions = [
    {
      label: 'Envoyer email',
      icon: Mail,
      onClick: () => {
        showToast(`Email envoye a ${selectionCount} étudiant${selectionCount > 1 ? 's' : ''}`, 'success');
        setSelectedStudentIds(new Set());
      },
    },
    {
      label: 'Exporter liste',
      icon: Download,
      onClick: () => {
        showToast(`Export de ${selectionCount} étudiant${selectionCount > 1 ? 's' : ''} lance`, 'success');
        setSelectedStudentIds(new Set());
      },
    },
    {
      label: 'Changer statut',
      icon: RefreshCw,
      onClick: () => {
        showToast(`Changement de statut pour ${selectionCount} étudiant${selectionCount > 1 ? 's' : ''}`, 'success');
        setSelectedStudentIds(new Set());
      },
    },
  ];

  // Student table columns
  const studentColumns = [
    {
      key: 'select',
      label: (
        <input
          type="checkbox"
          checked={allSelected}
          onChange={toggleAll}
          className="w-4 h-4 rounded border-gray-300 accent-[var(--accent-primary)] cursor-pointer"
        />
      ),
      render: (_, student) => {
        const id = student._id || student.id;
        return (
          <input
            type="checkbox"
            checked={selectedStudentIds.has(id)}
            onChange={(e) => { e.stopPropagation(); toggleStudent(id); }}
            onClick={(e) => e.stopPropagation()}
            className="w-4 h-4 rounded border-gray-300 accent-[var(--accent-primary)] cursor-pointer"
          />
        );
      },
    },
    {
      key: 'index',
      label: '#',
      render: (_, row, idx) => idx + 1,
    },
    {
      key: 'name',
      label: 'Étudiant',
      render: (_, student) => (
        <EntityLink
          type="student"
          entity={student}
          variant="default"
        />
      ),
    },
    {
      key: 'matricule',
      label: 'Matricule',
      render: (val) => val || '-',
    },
    {
      key: 'email',
      label: 'Email',
    },
    {
      key: 'credits',
      label: 'Credits',
      align: 'center',
      render: (val) => (
        <Inline gap={0} justify="center">
          <Strong className="text-gray-900">{val || 0}</Strong>
          <Muted>/{stats.totalCredits}</Muted>
        </Inline>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: (val) => <StatusBadge status={val} />,
    },
  ];

  return (
    <Page>
      <PageHeader
        title={promotion.name}
        subtitle={
          <Inline gap={2}>
            <Text>Année {promotion.year}</Text>
            {promotionCursus && (
              <>
                <Text>-</Text>
                <Badge variant="purple">{promotionCursus.name}</Badge>
              </>
            )}
            {promotion.startDate && (
              <>
                <Text>-</Text>
                <Text>{promotion.startDate} - {promotion.endDate}</Text>
              </>
            )}
          </Inline>
        }
        backAction={handleBack}
        actions={
          <Flex gap={2}>
            <Button
              variant="secondary"
              icon={Edit}
              onClick={() => navigate(`/promotions/${promotionId}/edit`)}
            >
              Modifier
            </Button>
          </Flex>
        }
      />

      {/* Tabs */}
      <Card className="mt-4">
        <Tabs value={activeTab} onChange={setActiveTab}>
          <Tab value="overview" icon={BarChart3}>Vue d'ensemble</Tab>
          <Tab value="students" icon={Users} count={stats.total}>Étudiants</Tab>
          <Tab value="modules" icon={BookOpen}>Modules</Tab>
        </Tabs>
      </Card>

      {/* Tab Content */}
      <div className="mt-4">
        {/* Overview Tab */}
        <TabPanel value="overview" activeValue={activeTab}>
          <Stack gap={6}>
            {/* Stats Cards */}
            <StatsGrid columns={4}>
              <StatCard
                icon={Users}
                label="Total Étudiants"
                value={stats.total}
                color="blue"
              />
              <StatCard
                icon={UserCheck}
                label="Actifs"
                value={stats.active}
                color="green"
              />
              <StatCard
                icon={AlertTriangle}
                label="En Alerte"
                value={stats.warning}
                color="orange"
              />
              <StatCard
                icon={Award}
                label="Credits Moy."
                value={stats.averageCredits}
                color="purple"
              />
            </StatsGrid>

            {/* Progress Section */}
            <Card>
              <CardContent>
                <Stack gap={4}>
                  <Flex justify="between" align="center">
                    <Title>Progression Moyenne</Title>
                    <Strong className="text-lg text-[var(--accent-primary)]">
                      {progressPercent}%
                    </Strong>
                  </Flex>
                  <ProgressBar value={progressPercent} size="md" color="primary" />
                  <Muted>
                    {stats.averageCredits} / {stats.totalCredits} credits en moyenne par etudiant
                  </Muted>
                </Stack>
              </CardContent>
            </Card>

            {/* Distribution Section */}
            <Card>
              <CardContent>
                <Stack gap={4}>
                  <Title>Repartition des Statuts</Title>
                  {stats.total > 0 ? (
                    <>
                      <Flex gap={1} className="h-3 rounded-lg overflow-hidden">
                        <span
                          className="bg-emerald-500 transition-all"
                          style={{ width: `${(stats.active / stats.total) * 100}%` }}
                        />
                        <span
                          className="bg-amber-500 transition-all"
                          style={{ width: `${(stats.warning / stats.total) * 100}%` }}
                        />
                        <span
                          className="bg-red-500 transition-all"
                          style={{ width: `${(stats.suspended / stats.total) * 100}%` }}
                        />
                      </Flex>
                      <Inline gap={6}>
                        <Inline gap={2}>
                          <span className="w-3 h-3 bg-emerald-500 rounded-full" />
                          <Text className="text-sm">Actifs ({stats.active})</Text>
                        </Inline>
                        <Inline gap={2}>
                          <span className="w-3 h-3 bg-amber-500 rounded-full" />
                          <Text className="text-sm">En alerte ({stats.warning})</Text>
                        </Inline>
                        <Inline gap={2}>
                          <span className="w-3 h-3 bg-red-500 rounded-full" />
                          <Text className="text-sm">Suspendus ({stats.suspended})</Text>
                        </Inline>
                      </Inline>
                    </>
                  ) : (
                    <Muted>Aucun etudiant dans cette promotion</Muted>
                  )}
                </Stack>
              </CardContent>
            </Card>

            {/* Info Section */}
            <Card>
              <CardContent>
                <ContentGrid columns={2}>
                  <Stack gap={1}>
                    <Muted>Cursus</Muted>
                    {promotionCursus ? (
                      <EntityLink
                        type="cursus"
                        id={promotionCursus.id}
                        label={promotionCursus.name}
                      />
                    ) : (
                      <Muted className="text-sm">Non defini</Muted>
                    )}
                  </Stack>
                  <Stack gap={1}>
                    <Muted>Periode</Muted>
                    <Text className="text-sm">
                      {promotion.startDate || 'N/A'} - {promotion.endDate || 'N/A'}
                    </Text>
                  </Stack>
                  <Stack gap={1}>
                    <Muted>Credits Requis</Muted>
                    <Text className="text-sm">{stats.totalCredits} ECTS</Text>
                  </Stack>
                  <Stack gap={1}>
                    <Muted>Statut</Muted>
                    <StatusBadge status={promotion.status || 'active'} />
                  </Stack>
                </ContentGrid>
              </CardContent>
            </Card>
          </Stack>
        </TabPanel>

        {/* Students Tab */}
        <TabPanel value="students" activeValue={activeTab}>
          <Stack gap={4}>
            <FilterBar
              search={searchQuery}
              onSearchChange={setSearchQuery}
              searchPlaceholder="Rechercher un etudiant..."
              actions={
                <Flex gap={2}>
                  {selectionCount > 0 && (
                    <Inline gap={2} align="center">
                      <Badge variant="blue">{selectionCount} selectionne{selectionCount > 1 ? 's' : ''}</Badge>
                      <ActionsDropdown
                        label="Actions"
                        items={batchActions}
                        size="sm"
                      />
                    </Inline>
                  )}
                  <Button variant="primary" icon={Upload}>
                    Importer
                  </Button>
                </Flex>
              }
            />

            <ResultsCount
              count={filteredStudents.length}
              total={searchQuery ? promotionStudents.length : undefined}
              label="etudiant"
            />

            {filteredStudents.length > 0 ? (
              <DataTable
                columns={studentColumns}
                data={filteredStudents}
                pageSize={20}
                onRowClick={(student) => navigate(`/students/${student._id || student.id}`)}
              />
            ) : (
              <EmptyState
                icon={Users}
                title={searchQuery ? 'Aucun resultat' : 'Aucun etudiant'}
                description={
                  searchQuery
                    ? 'Aucun etudiant ne correspond a votre recherche'
                    : 'Cette promotion n\'a pas encore d\'etudiants'
                }
                action={searchQuery ? () => setSearchQuery('') : undefined}
                actionLabel={searchQuery ? 'Effacer la recherche' : undefined}
              />
            )}
          </Stack>
        </TabPanel>

        {/* Modules Tab */}
        <TabPanel value="modules" activeValue={activeTab}>
          <EmptyState
            icon={BookOpen}
            title="Modules du cursus"
            description="Les modules associes a cette promotion seront affiches ici."
          />
        </TabPanel>
      </div>
      <Toast {...toastProps} />
    </Page>
  );
}
