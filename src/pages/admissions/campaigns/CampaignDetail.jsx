import { useEffect, useMemo } from 'react';
import {
  Target, Calendar, Users, TrendingUp, DollarSign,
  Play, Pause, CheckCircle, Archive, Clock,
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { useEntityDetail } from '../../../hooks';
import {
  Page, PageHeader,
  Card, CardHeader, CardTitle, CardContent,
  Stack, Flex, ContentGrid,
  LabelValue,
  Button, Badge,
  LoadingState, EmptyState,
  Strong, Text, Muted, EntityLink,
  Tabs, Tab, TabPanel,
} from '../../../components/ui';
import { useURLTab } from '../../../hooks';

const STATUS_MAP = {
  draft: { label: 'Brouillon', variant: 'default', icon: Clock },
  active: { label: 'Active', variant: 'success', icon: Play },
  paused: { label: 'En pause', variant: 'warning', icon: Pause },
  completed: { label: 'Terminee', variant: 'info', icon: CheckCircle },
  archived: { label: 'Archivee', variant: 'default', icon: Archive },
};

function formatDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatCurrency(amount) {
  if (!amount) return '-';
  return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
}

export default function CampaignDetail() {
  const { entity: campaign, loading, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'campaigns',
    fetchAction: 'fetchCampaigns',
  });

  const [activeTab, setActiveTab] = useURLTab('overview');

  if (loading) return <LoadingState message="Chargement de la campagne..." />;
  if (!campaign) return <EmptyState icon={Target} title="Campagne introuvable" />;

  const statusInfo = STATUS_MAP[campaign.status] || STATUS_MAP.draft;
  const StatusIcon = statusInfo.icon;

  return (
    <Page>
      <PageHeader
        title={campaign.name}
        subtitle={campaign.description}
        icon={Target}
        backPath="/admissions"
        actions={
          <Flex gap={2}>
            <Badge variant={statusInfo.variant}>
              <StatusIcon size={14} className="mr-1" />
              {statusInfo.label}
            </Badge>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/campaigns/${campaign._id}?edit=true`)}
            >
              Modifier
            </Button>
          </Flex>
        }
      />

      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tab value="overview">Vue d'ensemble</Tab>
        <Tab value="candidates">Candidats</Tab>
        <Tab value="funnel">Funnel</Tab>

        <TabPanel value="overview">
          <Stack gap={4}>
            {/* Key metrics */}
            <ContentGrid columns={4}>
              <Card>
                <CardContent className="p-4 text-center">
                  <Text variant="stat" className="text-2xl font-bold">{campaign.stats?.totalCandidates || 0}</Text>
                  <Muted>Candidats</Muted>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Text variant="stat" className="text-2xl font-bold">{campaign.stats?.totalAdmitted || 0}</Text>
                  <Muted>Admis</Muted>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Text variant="stat" className="text-2xl font-bold">{campaign.stats?.totalEnrolled || 0}</Text>
                  <Muted>Inscrits</Muted>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Text variant="stat" className="text-2xl font-bold">{campaign.stats?.conversionRate || 0}%</Text>
                  <Muted>Conversion</Muted>
                </CardContent>
              </Card>
            </ContentGrid>

            {/* Details */}
            <ContentGrid columns={2}>
              <Card>
                <CardHeader>
                  <CardTitle icon={Calendar}>Informations</CardTitle>
                </CardHeader>
                <CardContent>
                  <Stack gap={2}>
                    <LabelValue label="Periode" value={`${formatDate(campaign.startDate)} - ${formatDate(campaign.endDate)}`} />
                    <LabelValue label="Budget" value={formatCurrency(campaign.budget)} />
                    <LabelValue label="Promotion" value={campaign.promotionId?.name || '-'} />
                    <LabelValue label="Cursus" value={campaign.cursusId?.name || '-'} />
                    <LabelValue label="Responsable" value={campaign.ownerId ? `${campaign.ownerId.firstName} ${campaign.ownerId.lastName}` : '-'} />
                  </Stack>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle icon={TrendingUp}>Objectifs</CardTitle>
                </CardHeader>
                <CardContent>
                  {campaign.goals?.length > 0 ? (
                    <Stack gap={2}>
                      {campaign.goals.map((goal, i) => (
                        <Flex key={i} justify="between" align="center">
                          <Text>{goal.name}</Text>
                          <Strong>{goal.target}{goal.type === 'percentage' ? '%' : ''}</Strong>
                        </Flex>
                      ))}
                    </Stack>
                  ) : (
                    <Muted>Aucun objectif defini</Muted>
                  )}
                </CardContent>
              </Card>
            </ContentGrid>

            {/* Channels */}
            {campaign.channels?.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Canaux de communication</CardTitle>
                </CardHeader>
                <CardContent>
                  <Flex gap={2} wrap>
                    {campaign.channels.map(ch => (
                      <Badge key={ch} variant="info">{ch}</Badge>
                    ))}
                  </Flex>
                </CardContent>
              </Card>
            )}
          </Stack>
        </TabPanel>

        <TabPanel value="candidates">
          <Card>
            <CardContent className="p-6">
              <EmptyState
                icon={Users}
                title="Candidats de la campagne"
                description="La liste des candidats associes a cette campagne apparaitra ici."
              />
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel value="funnel">
          <Card>
            <CardContent className="p-6">
              <EmptyState
                icon={TrendingUp}
                title="Funnel de conversion"
                description="Le funnel de conversion de cette campagne sera affiche ici apres implementation du tracking."
              />
            </CardContent>
          </Card>
        </TabPanel>
      </Tabs>
    </Page>
  );
}
