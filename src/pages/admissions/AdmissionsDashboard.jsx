import React, { useEffect } from 'react';
import {
  Users, Clock, CheckCircle, TrendingUp, ChevronRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApiStore } from '../../store/apiStore';
import {
  Page,
  PageHeader,
  StatsGrid,
  StatCard,
  Card,
  CardContent,
  Stack,
  Flex,
  Inline,
  Button,
  Text,
  Small,
  Caption,
  ProgressBar,
  EntityLink,
  EmptyState,
  LoadingState,
  Badge,
} from '../../components/ui';
import { MyTasksWidget } from '../../components/planning';

const PIPELINE_STATUSES = [
  { key: 'lead', label: 'Lead', color: 'gray' },
  { key: 'contacted', label: 'Contacte', color: 'blue' },
  { key: 'rdv_planned', label: 'RDV planifie', color: 'amber' },
  { key: 'rdv_done', label: 'RDV effectue', color: 'orange' },
  { key: 'accepted', label: 'Admis', color: 'green' },
  { key: 'inscrit', label: 'Inscrit', color: 'emerald' },
  { key: 'refused', label: 'Refuse', color: 'red' },
  { key: 'abandoned', label: 'Abandonne', color: 'gray' },
];

export default function AdmissionsDashboard() {
  const navigate = useNavigate();
  const candidatesRaw = useApiStore(s => s.candidates);
  const campaignsRaw = useApiStore(s => s.campaigns);
  const candidates = Array.isArray(candidatesRaw) ? candidatesRaw : [];
  const campaigns = Array.isArray(campaignsRaw) ? campaignsRaw : [];
  const fetchCandidates = useApiStore(s => s.fetchCandidates);
  const fetchCampaigns = useApiStore(s => s.fetchCampaigns);
  const loading = useApiStore(s => s.loading);

  useEffect(() => {
    fetchCandidates();
    fetchCampaigns();
  }, [fetchCandidates, fetchCampaigns]);

  const isLoading = loading.candidates || loading.campaigns;

  if (isLoading) {
    return (
      <Page>
        <PageHeader title="Tableau de bord admissions" />
        <LoadingState message="Chargement des donnees..." />
      </Page>
    );
  }

  // Stats
  const totalCandidates = candidates.length;
  const pendingStatuses = ['lead', 'contact', 'contacted', 'rdv', 'rdv_planned', 'rdv_done'];
  const pendingCount = candidates.filter(c => pendingStatuses.some(s => (c.status || '').toLowerCase().includes(s))).length;
  const admittedStatuses = ['accepted', 'inscrit'];
  const admittedCount = candidates.filter(c => admittedStatuses.includes((c.status || '').toLowerCase())).length;
  const conversionRate = totalCandidates > 0
    ? Math.round((admittedCount / totalCandidates) * 100)
    : 0;

  // Pipeline counts
  const pipelineCounts = PIPELINE_STATUSES.map(status => {
    const count = candidates.filter(c => (c.status || '').toLowerCase() === status.key).length;
    return { ...status, count };
  });

  // Recent campaigns (first 5)
  const recentCampaigns = (campaigns || []).slice(0, 5);

  return (
    <Page>
      <PageHeader title="Tableau de bord admissions" />

      <StatsGrid columns={4}>
        <StatCard
          icon={Users}
          label="Total candidats"
          value={totalCandidates}
          color="blue"
        />
        <StatCard
          icon={Clock}
          label="En attente"
          value={pendingCount}
          color="amber"
        />
        <StatCard
          icon={CheckCircle}
          label="Admis"
          value={admittedCount}
          color="emerald"
        />
        <StatCard
          icon={TrendingUp}
          label="Taux de conversion"
          value={`${conversionRate}%`}
          color="violet"
        />
      </StatsGrid>

      <MyTasksWidget teamId="admissions" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Left: Pipeline */}
        <Card>
          <CardContent>
            <Text variant="heading" className="mb-4">Pipeline</Text>
            {pipelineCounts.length === 0 ? (
              <EmptyState title="Aucune donnee" description="Aucun candidat dans le pipeline." />
            ) : (
              <Stack gap="sm">
                {(() => {
                  const maxCount = Math.max(...pipelineCounts.map(s => s.count), 1);
                  const BAR_COLORS = { gray: '#94a3b8', blue: '#60a5fa', amber: '#fbbf24', orange: '#fb923c', green: '#4ade80', emerald: '#34d399', red: '#f87171' };
                  return pipelineCounts.map(status => {
                    const pct = Math.round((status.count / maxCount) * 100);
                    return (
                      <div key={status.key} className="flex items-center gap-3">
                        <span className="text-sm text-[var(--text-secondary)] w-24 shrink-0">{status.label}</span>
                        <div className="flex-1 h-8 bg-[var(--bg-base)] rounded-lg overflow-hidden">
                          <div
                            className="h-full rounded-lg flex items-center px-3 transition-all duration-500"
                            style={{ width: `${Math.max(pct, 8)}%`, backgroundColor: `${BAR_COLORS[status.color] || '#94a3b8'}30` }}
                          >
                            <span className="text-sm font-bold text-[var(--text-primary)]">{status.count}</span>
                          </div>
                        </div>
                      </div>
                    );
                  });
                })()}
              </Stack>
            )}
          </CardContent>
        </Card>

        {/* Right: Recent campaigns */}
        <Card>
          <CardContent>
            <Text variant="heading" className="mb-4">Campagnes recentes</Text>
            {recentCampaigns.length === 0 ? (
              <EmptyState title="Aucune campagne" description="Aucune campagne trouvee." />
            ) : (
              <Stack gap={0}>
                {recentCampaigns.map(campaign => {
                  const campaignCandidates = candidates.filter(c => c.campaignId === (campaign._id || campaign.id));
                  return (
                    <Flex
                      key={campaign._id || campaign.id}
                      justify="between"
                      align="center"
                      className="py-3 px-4 border-b border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] transition-all duration-200 cursor-pointer group"
                      onClick={() => navigate(`/campaigns/${campaign._id || campaign.id}`)}
                    >
                      <Inline gap={3}>
                        <Stack gap={0}>
                          <Text variant="value">{campaign.name}</Text>
                          <Caption>{campaignCandidates.length} candidat{campaignCandidates.length !== 1 ? 's' : ''}</Caption>
                        </Stack>
                      </Inline>
                      <Inline gap={3}>
                        <Badge variant={campaign.status === 'active' ? 'green' : 'gray'}>
                          {campaign.status || 'N/A'}
                        </Badge>
                        <ChevronRight size={18} strokeWidth={1.5} className="text-[var(--text-muted)] opacity-0 group-hover:opacity-100 transition-opacity" />
                      </Inline>
                    </Flex>
                  );
                })}
              </Stack>
            )}
          </CardContent>
        </Card>
      </div>
    </Page>
  );
}
