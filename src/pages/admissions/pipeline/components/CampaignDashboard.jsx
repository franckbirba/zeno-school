import { useAdmissionsStore } from '../../../../store/admissionsStore';
import { useApiStore } from '../../../../store/apiStore';
import { ADMISSION_STATUS, isSuccessStatus, isActiveStatus } from '../../../../constants/admissionStatus';
import { SOURCES } from '../../../../constants/admissionsConstants';
import * as LucideIcons from 'lucide-react';
const { TrendingUp, Megaphone, Target } = LucideIcons;
import {
  Stack,
  Grid,
  Flex,
  Inline,
  Card,
  Badge,
  Text,
  Heading,
  Caption,
  Small,
  Strong,
} from '../../../../components/ui';

function CampaignDashboard({ campaignId }) {
  const { candidates, getCampaignProgress, getCampaignById } = useAdmissionsStore();
  const { promotions } = useApiStore();
  const campaign = getCampaignById(campaignId);
  const progress = getCampaignProgress(campaignId);

  if (!campaign) return null;

  const campaignCandidates = candidates.filter(c => c.campaignId === campaignId);
  const promotion = promotions.find(p => p.id === campaign.promotionId);

  // Conversion funnel
  const funnelSteps = [
    { id: 'total', label: 'Total candidats', count: campaignCandidates.length },
    { id: 'contacted', label: 'Contactes', count: campaignCandidates.filter(c => c.status !== ADMISSION_STATUS.LEAD).length },
    { id: 'tested', label: 'Testes', count: campaignCandidates.filter(c => c.testScore).length },
    { id: 'interviewed', label: 'Entretiens', count: campaignCandidates.filter(c => c.status === ADMISSION_STATUS.INTERVIEW || isSuccessStatus(c.status)).length },
    { id: 'accepted', label: 'Acceptes', count: campaignCandidates.filter(c => isSuccessStatus(c.status)).length },
  ];

  // Performance par source
  const sourceStats = SOURCES.map(source => ({
    ...source,
    count: campaignCandidates.filter(c => c.source === source.id).length,
    accepted: campaignCandidates.filter(c => c.source === source.id && isSuccessStatus(c.status)).length,
  })).filter(s => s.count > 0).sort((a, b) => b.count - a.count);

  // Taux de conversion
  const conversionRate = campaignCandidates.length > 0
    ? Math.round((campaignCandidates.filter(c => isSuccessStatus(c.status)).length / campaignCandidates.length) * 100)
    : 0;

  return (
    <Stack gap={6}>
      {/* En-tete */}
      <Card className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg p-6 text-white">
        <Flex justify="between" align="start" className="mb-4">
          <Stack gap={2}>
            <Heading level={2} className="text-white">{campaign.name}</Heading>
            <Inline gap={4} className="text-sm">
              {promotion && (
                <Badge className="bg-white/20">{promotion.name}</Badge>
              )}
              <Text variant="small" className="text-white/90">{new Date(campaign.startDate).toLocaleDateString('fr-FR')} - {new Date(campaign.endDate).toLocaleDateString('fr-FR')}</Text>
              <Text variant="small" className="text-white/90">Budget: {campaign.budget.toLocaleString()} FCFA</Text>
            </Inline>
          </Stack>
        </Flex>

        {/* KPIs principaux */}
        <Grid columns={4} gap={4}>
          <Card className="bg-white/10 rounded-lg p-4">
            <Text variant="small" className="text-white/90">Total candidats</Text>
            <Text variant="stat" className="text-white mt-1">{campaignCandidates.length}</Text>
          </Card>
          <Card className="bg-white/10 rounded-lg p-4">
            <Text variant="small" className="text-white/90">Acceptes</Text>
            <Text variant="stat" className="text-white mt-1">{campaignCandidates.filter(c => isSuccessStatus(c.status)).length}</Text>
          </Card>
          <Card className="bg-white/10 rounded-lg p-4">
            <Text variant="small" className="text-white/90">Taux conversion</Text>
            <Text variant="stat" className="text-white mt-1">{conversionRate}%</Text>
          </Card>
          <Card className="bg-white/10 rounded-lg p-4">
            <Text variant="small" className="text-white/90">En cours</Text>
            <Text variant="stat" className="text-white mt-1">{campaignCandidates.filter(c => isActiveStatus(c.status)).length}</Text>
          </Card>
        </Grid>
      </Card>

      <Grid columns={2} gap={6}>
        {/* Funnel de conversion */}
        <Card className="bg-white rounded-lg p-6">
          <Heading level={3} className="mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Funnel de conversion
          </Heading>
          <Stack gap={3}>
            {funnelSteps.map((step, index) => {
              const percentage = funnelSteps[0].count > 0
                ? Math.round((step.count / funnelSteps[0].count) * 100)
                : 0;

              return (
                <Stack key={step.id} gap={1}>
                  <Flex justify="between" className="text-sm">
                    <Strong className="text-gray-700">{step.label}</Strong>
                    <Text variant="small" muted>{step.count} ({percentage}%)</Text>
                  </Flex>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  {index < funnelSteps.length - 1 && (
                    <Caption>
                      Perte: {funnelSteps[index].count - step.count} ({Math.round(((funnelSteps[index].count - step.count) / funnelSteps[index].count) * 100) || 0}%)
                    </Caption>
                  )}
                </Stack>
              );
            })}
          </Stack>
        </Card>

        {/* Performance par source */}
        <Card className="bg-white rounded-lg p-6">
          <Heading level={3} className="mb-4 flex items-center gap-2">
            <Megaphone className="w-5 h-5" />
            Performance par source
          </Heading>
          <Stack gap={3}>
            {sourceStats.map(source => {
              const convRate = source.count > 0 ? Math.round((source.accepted / source.count) * 100) : 0;

              return (
                <Card key={source.id} className="bg-gray-50 rounded-lg p-3">
                  <Flex justify="between" align="center">
                    <Inline gap={3}>
                      <Text variant="stat">{(() => { const Icon = LucideIcons[source.icon]; return Icon ? <Icon size={20} /> : source.icon; })()}</Text>
                      <Stack gap={0}>
                        <Text variant="value">{source.label}</Text>
                        <Small muted>Taux conversion: {convRate}%</Small>
                      </Stack>
                    </Inline>
                    <Stack gap={0} className="text-right">
                      <Strong className="text-lg">{source.count}</Strong>
                      <Small className="text-green-600">{source.accepted} acceptes</Small>
                    </Stack>
                  </Flex>
                </Card>
              );
            })}
          </Stack>
        </Card>
      </Grid>

      {/* Objectifs */}
      {progress && progress.goals && progress.goals.length > 0 && (
        <Card className="bg-white rounded-lg p-6">
          <Heading level={3} className="mb-4 flex items-center gap-2">
            <Target className="w-5 h-5" />
            Progression des objectifs
          </Heading>
          <Grid columns={2} gap={4}>
            {progress.goals.map(goal => (
              <Stack key={goal.id} gap={2}>
                <Flex justify="between" className="text-sm">
                  <Strong className="text-gray-700">{goal.name}</Strong>
                  <Text variant="small" muted>
                    {goal.current} / {goal.target}
                  </Text>
                </Flex>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      goal.progress >= 100 ? 'bg-green-500' :
                      goal.progress >= 75 ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(goal.progress, 100)}%` }}
                  />
                </div>
              </Stack>
            ))}
          </Grid>
        </Card>
      )}

      {/* Pipeline de cette campagne */}
      <Card className="bg-white rounded-lg p-6">
        <Heading level={3} className="mb-4">Pipeline des candidats</Heading>
        <Text variant="body" muted as="p" className="mb-4">Vue detaillee du parcours des candidats de cette campagne</Text>
        {/* Le pipeline sera affiche ici via la vue normale */}
      </Card>
    </Stack>
  );
}

export default CampaignDashboard;
