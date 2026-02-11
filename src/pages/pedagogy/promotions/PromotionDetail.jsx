import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useURLTab } from '../../../hooks';
import {
  Users,
  Edit,
  Trash2,
  Award,
  UserCheck,
  AlertTriangle,
  BarChart3,
  Upload,
  GraduationCap,
  Calendar,
  BookOpen,
} from 'lucide-react';
import {
  Page,
  PageHeader,
  Stack,
  Flex,
  Inline,
  Grid,
  Divider,
  ContentGrid,
  StatsGrid,
  StatCard,
  DataTable,
  Badge,
  StatusBadge,
  ProgressBar,
  Card,
  CardContent,
  ActionBar,
  Title,
  Muted,
  FilterBar,
  FilterSelect,
  ResultsCount,
  EmptyState,
  LoadingState,
  Tabs,
  Tab,
  TabPanel,
  Button,
  EntityLink,
  Modal,
  FormField,
  Input,
  Select,
} from '../../../components/ui';
import { useApiStore } from '../../../store/apiStore';

/**
 * PromotionDetail - Full page view for a promotion
 * Accessible via /promotions/:promotionId
 */
export default function PromotionDetail() {
  const { promotionId } = useParams();
  const navigate = useNavigate();
  const {
    students,
    promotions,
    cursus,
    loading,
    fetchStudents,
    fetchPromotions,
    fetchCursus,
  } = useApiStore();

  const [activeTab, setActiveTab] = useURLTab('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [promotion, setPromotion] = useState(null);

  // Fetch data on mount
  useEffect(() => {
    if (promotions.length === 0) fetchPromotions();
    if (students.length === 0) fetchStudents();
    if (cursus.length === 0) fetchCursus();
  }, [fetchPromotions, fetchStudents, fetchCursus, promotions.length, students.length, cursus.length]);

  // Find promotion when data is loaded
  useEffect(() => {
    if (promotions.length > 0 && promotionId) {
      const found = promotions.find(
        p => String(p._id || p.id) === String(promotionId)
      );
      setPromotion(found || null);
    }
  }, [promotions, promotionId]);

  // Navigate back to promotions list
  const handleBack = () => navigate('/promotions');

  // Loading state
  if (loading.promotions || !promotion) {
    if (loading.promotions) {
      return (
        <Page>
          <LoadingState message="Chargement de la promotion..." />
        </Page>
      );
    }
    // Promotion not found
    return (
      <Page>
        <EmptyState
          title="Promotion introuvable"
          description="Cette promotion n'existe pas ou a ete supprimee."
          action={handleBack}
          actionLabel="Retour aux promotions"
        />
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

  // Student table columns
  const studentColumns = [
    {
      key: 'index',
      label: '#',
      render: (_, row, idx) => idx + 1,
    },
    {
      key: 'name',
      label: 'Etudiant',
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
          <span className="font-medium text-gray-900">{val || 0}</span>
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
            <span>Annee {promotion.year}</span>
            {promotionCursus && (
              <>
                <span>-</span>
                <Badge variant="purple">{promotionCursus.name}</Badge>
              </>
            )}
            {promotion.startDate && (
              <>
                <span>-</span>
                <span>{promotion.startDate} - {promotion.endDate}</span>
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
          <Tab value="students" icon={Users} count={stats.total}>Etudiants</Tab>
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
                label="Total Etudiants"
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
                    <span className="text-lg font-semibold text-[var(--accent-primary)]">
                      {progressPercent}%
                    </span>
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
                          <span className="text-sm">Actifs ({stats.active})</span>
                        </Inline>
                        <Inline gap={2}>
                          <span className="w-3 h-3 bg-amber-500 rounded-full" />
                          <span className="text-sm">En alerte ({stats.warning})</span>
                        </Inline>
                        <Inline gap={2}>
                          <span className="w-3 h-3 bg-red-500 rounded-full" />
                          <span className="text-sm">Suspendus ({stats.suspended})</span>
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
                      <span className="text-sm">Non defini</span>
                    )}
                  </Stack>
                  <Stack gap={1}>
                    <Muted>Periode</Muted>
                    <span className="text-sm">
                      {promotion.startDate || 'N/A'} - {promotion.endDate || 'N/A'}
                    </span>
                  </Stack>
                  <Stack gap={1}>
                    <Muted>Credits Requis</Muted>
                    <span className="text-sm">{stats.totalCredits} ECTS</span>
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
                <Button variant="primary" icon={Upload}>
                  Importer
                </Button>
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
    </Page>
  );
}
