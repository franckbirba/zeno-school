import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Page, PageHeader, Card, CardHeader, CardTitle, CardContent,
  Grid, Stack, Flex,
  StatCard, StatsGrid,
  BarChart, FunnelChart,
  Button, Caption, Strong,
  Tabs, Tab,
  Divider, EmptyState,
} from '../../components/ui';
import { useURLTab } from '../../hooks/useURLState';
import { useApiStore } from '../../store/apiStore';
import { useMarketingStore } from '../../store/marketingStore';
import { Plus, Link2, Eye, Building2, Briefcase, Calendar, Users } from 'lucide-react';

const PERIODS = [
  { id: '7d', label: '7j' },
  { id: '30d', label: '30j' },
  { id: '90d', label: '90j' },
  { id: '12m', label: '12m' },
];

const KPI_DEFINITIONS = [
  { name: 'CPL (Cout par Lead)', definition: 'Budget marketing / Nombre de leads generes sur la periode' },
  { name: 'Taux de conversion', definition: 'Leads admis / Total leads × 100' },
  { name: 'Engagement rate', definition: 'Interactions (clics, partages, commentaires) / Impressions × 100' },
  { name: 'Time to convert', definition: 'Delai moyen entre premier contact et inscription finalisee' },
  { name: 'ROI campagne', definition: '(Revenus inscrits - Budget campagne) / Budget campagne × 100' },
  { name: 'NPS candidats', definition: 'Score de recommandation net des candidats admis' },
];

export default function MarketingDashboard() {
  const navigate = useNavigate();
  const [period, setPeriod] = useURLTab('30d', 'period');

  const candidates = useApiStore((s) => s.candidates);
  const fetchCandidates = useApiStore((s) => s.fetchCandidates);
  const fetchDashboardStats = useMarketingStore((s) => s.fetchDashboardStats);
  const partnerEngagement = useMarketingStore((s) => s.partnerEngagement);
  const fetchPartnerEngagement = useMarketingStore((s) => s.fetchPartnerEngagement);

  useEffect(() => {
    fetchCandidates();
    fetchDashboardStats(period);
    fetchPartnerEngagement();
  }, [fetchCandidates, fetchDashboardStats, fetchPartnerEngagement, period]);

  // Compute stats from candidates only (no mock multipliers)
  const stats = useMemo(() => {
    const all = candidates || [];
    const totalLeads = all.length;
    const enrolled = all.filter((c) => c.stage === 'enrolled').length;
    const admitted = all.filter((c) => c.stage === 'admitted').length;
    const convRate = totalLeads > 0 ? Math.round((enrolled / totalLeads) * 100) : 0;
    return { totalLeads, enrolled, admitted, convRate };
  }, [candidates]);

  // Attribution by source
  const attributionData = useMemo(() => {
    const sources = {};
    (candidates || []).forEach((c) => {
      const src = c.source || 'Autre';
      sources[src] = (sources[src] || 0) + 1;
    });
    return Object.entries(sources)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  }, [candidates]);

  // Funnel data from real candidate stages
  const funnelData = useMemo(() => {
    const all = candidates || [];
    if (all.length === 0) return [];
    const stages = {
      lead: all.filter((c) => c.stage === 'lead').length,
      preregistered: all.filter((c) => c.stage === 'preregistered').length,
      interview: all.filter((c) => c.stage === 'interview').length,
      admitted: all.filter((c) => c.stage === 'admitted').length,
      enrolled: all.filter((c) => c.stage === 'enrolled').length,
    };
    return [
      { label: 'Leads', value: all.length },
      { label: 'Candidats', value: stages.preregistered + stages.interview + stages.admitted + stages.enrolled },
      { label: 'Admis', value: stages.admitted + stages.enrolled },
      { label: 'Inscrits', value: stages.enrolled },
    ];
  }, [candidates]);

  const hasData = (candidates || []).length > 0;

  return (
    <Page>
      <PageHeader
        title="Marketing Intelligence"
        subtitle="Vue d'ensemble des performances marketing et acquisition"
      />

      <Stack gap={8}>
        {/* Period selector */}
        <Flex justify="end">
          <Tabs value={period} onChange={setPeriod}>
            {PERIODS.map((p) => (
              <Tab key={p.id} value={p.id}>{p.label}</Tab>
            ))}
          </Tabs>
        </Flex>

        {!hasData ? (
          <EmptyState
            title="Aucun candidat"
            description="Les statistiques marketing s'afficheront lorsque des candidats seront presents dans le pipeline."
          />
        ) : (
          <>
            {/* KPI Stats */}
            <StatsGrid cols={4}>
              <StatCard label="Leads generes" value={stats.totalLeads} color="blue" onClick={() => navigate('/admissions')} />
              <StatCard label="Taux conversion" value={`${stats.convRate}%`} color="coral" onClick={() => navigate('/marketing/funnels')} />
              <StatCard label="Admis" value={stats.admitted} color="emerald" onClick={() => navigate('/admissions?stage=admitted')} />
              <StatCard label="Inscrits" value={stats.enrolled} color="violet" onClick={() => navigate('/admissions?stage=enrolled')} />
            </StatsGrid>

            {/* Quick actions */}
            <Flex gap="md">
              <Button icon={Plus} onClick={() => navigate('/campaigns/new')}>Creer une campagne</Button>
              <Button icon={Link2} variant="secondary" onClick={() => navigate('/marketing/utm-links')}>Generer un UTM</Button>
              <Button icon={Eye} variant="secondary" onClick={() => navigate('/admissions')}>Voir le pipeline</Button>
            </Flex>

            {/* Row 2: Attribution + Funnel */}
            <Grid cols={2} gap={8}>
              <Card>
                <CardHeader>
                  <CardTitle>Attribution leads par canal</CardTitle>
                </CardHeader>
                <CardContent>
                  {attributionData.length > 0 ? (
                    <BarChart data={attributionData} height={260} />
                  ) : (
                    <Caption className="text-center py-4">Aucune donnee d'attribution</Caption>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Funnel d'acquisition global</CardTitle>
                </CardHeader>
                <CardContent>
                  {funnelData.length > 0 ? (
                    <FunnelChart data={funnelData} height={260} />
                  ) : (
                    <Caption className="text-center py-4">Aucune donnee de funnel</Caption>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </>
        )}

        {/* Partner engagement */}
        {partnerEngagement && (
          <Card>
            <CardHeader>
              <CardTitle>Engagement Partenaires</CardTitle>
            </CardHeader>
            <CardContent>
              <StatsGrid cols={4}>
                <StatCard
                  label="Partenaires actifs"
                  value={`${partnerEngagement.partners?.active || 0} / ${partnerEngagement.partners?.total || 0}`}
                  icon={Building2}
                  variant="primary"
                />
                <StatCard
                  label="Offres publiees"
                  value={partnerEngagement.jobOffers?.published || 0}
                  icon={Briefcase}
                  variant="success"
                  footer={partnerEngagement.jobOffers?.pendingReview > 0 ? `${partnerEngagement.jobOffers.pendingReview} en attente` : undefined}
                />
                <StatCard
                  label="Evenements (presence)"
                  value={`${partnerEngagement.events?.attendanceRate || 0}%`}
                  icon={Calendar}
                  variant="info"
                  footer={`${partnerEngagement.events?.totalAttended || 0} / ${partnerEngagement.events?.totalRegistrations || 0} inscrits`}
                />
                <StatCard
                  label="Rendez-vous (30j)"
                  value={partnerEngagement.meetings?.last30Days || 0}
                  icon={Users}
                  variant="warning"
                  footer={`${partnerEngagement.meetings?.completed || 0} termines au total`}
                />
              </StatsGrid>
              {(partnerEngagement.events?.checkinMethods?.qr_scan > 0 || partnerEngagement.events?.checkinMethods?.manual > 0) && (
                <Flex gap="md" className="mt-3">
                  <Caption>Check-in : {partnerEngagement.events.checkinMethods.qr_scan || 0} QR scan · {partnerEngagement.events.checkinMethods.manual || 0} manuel</Caption>
                </Flex>
              )}
            </CardContent>
          </Card>
        )}

        {/* KPI definitions — reference data, always shown */}
        <Card>
          <CardHeader>
            <CardTitle>Referentiel KPIs</CardTitle>
          </CardHeader>
          <CardContent>
            <Stack gap={4}>
              {KPI_DEFINITIONS.map((kpi, i) => (
                <Stack key={i} gap={1}>
                  <Strong className="text-base">{kpi.name}</Strong>
                  <Caption className="text-base">{kpi.definition}</Caption>
                  {i < KPI_DEFINITIONS.length - 1 && <Divider />}
                </Stack>
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </Page>
  );
}
