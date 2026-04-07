import { useState, useEffect } from 'react';
import {
  BarChart3, TrendingUp, Users, Mail, MessageCircle,
  Globe, ArrowUpRight, ArrowDownRight,
} from 'lucide-react';
import apiService from '../../services/apiService';
import {
  Page, PageHeader,
  Card, CardHeader, CardTitle, CardContent,
  Stack, Flex, ContentGrid,
  LoadingState, EmptyState,
  Badge, Strong, Text, Muted, Caption,
  Select,
} from '../../components/ui';

const STAGE_LABELS = {
  lead: 'Lead',
  new: 'Nouveau',
  'form-completed': 'Formulaire',
  preregistered: 'Pre-inscrit',
  tests_sent: 'Tests envoyes',
  tests_passed: 'Tests reussis',
  interview: 'Entretien',
  admitted: 'Admis',
  enrolled: 'Inscrit',
};

function StatCard({ label, value, icon: Icon, trend, color = 'indigo' }) {
  return (
    <Card>
      <CardContent className="p-4">
        <Flex justify="between" align="start">
          <Stack gap={1}>
            <Muted>{label}</Muted>
            <Text className="text-2xl font-bold">{value}</Text>
            {trend !== undefined && (
              <Flex gap={1} align="center">
                {trend >= 0 ? (
                  <ArrowUpRight size={18} className="text-emerald-500" />
                ) : (
                  <ArrowDownRight size={18} className="text-red-500" />
                )}
                <Caption className={trend >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                  {Math.abs(trend)}%
                </Caption>
              </Flex>
            )}
          </Stack>
          {Icon && (
            <div className={`p-2 rounded-lg bg-${color}-50`}>
              <Icon size={20} className={`text-${color}-600`} />
            </div>
          )}
        </Flex>
      </CardContent>
    </Card>
  );
}

function FunnelBar({ stage, count, maxCount }) {
  const pct = maxCount > 0 ? (count / maxCount) * 100 : 0;
  return (
    <Flex gap={3} align="center" className="py-1">
      <Text className="w-32 text-sm text-right">{STAGE_LABELS[stage] || stage}</Text>
      <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
        <div
          className="bg-indigo-500 h-full rounded-full transition-all flex items-center justify-end pr-2"
          style={{ width: `${Math.max(pct, 2)}%` }}
        >
          {pct > 15 && <span className="text-white text-xs font-medium">{count}</span>}
        </div>
      </div>
      {pct <= 15 && <Text className="text-sm w-10">{count}</Text>}
    </Flex>
  );
}

export default function AnalyticsDashboard() {
  const [loading, setLoading] = useState(true);
  const [funnel, setFunnel] = useState({});
  const [dashboardStats, setDashboardStats] = useState([]);
  const [emailStats, setEmailStats] = useState([]);
  const [period, setPeriod] = useState('30d');

  useEffect(() => {
    loadData();
  }, [period]);

  const loadData = async () => {
    setLoading(true);
    try {
      const endDate = new Date().toISOString();
      const startDate = new Date(Date.now() - (period === '7d' ? 7 : period === '30d' ? 30 : 90) * 86400000).toISOString();

      const [funnelRes, dashRes, emailRes] = await Promise.all([
        apiService.get(`/tracking/funnel?startDate=${startDate}&endDate=${endDate}`).catch(() => ({})),
        apiService.get(`/tracking/dashboard?startDate=${startDate}&endDate=${endDate}`).catch(() => []),
        apiService.get(`/tracking/email-stats?startDate=${startDate}&endDate=${endDate}`).catch(() => []),
      ]);

      setFunnel(funnelRes);
      setDashboardStats(Array.isArray(dashRes) ? dashRes : []);
      setEmailStats(Array.isArray(emailRes) ? emailRes : []);
    } catch (error) {
      console.error('[Analytics] Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Compute KPIs from dashboard stats
  const portalEvents = dashboardStats.filter(s => s.category === 'portal');
  const totalPageViews = portalEvents.find(s => s.action === 'page_view')?.count || 0;
  const uniqueVisitors = portalEvents.find(s => s.action === 'page_view')?.uniqueActors || 0;
  const totalSubmissions = portalEvents.find(s => s.action === 'application_submitted')?.count || 0;

  const emailSent = emailStats.filter(s => s.action === 'email_sent').reduce((sum, s) => sum + s.count, 0);
  const emailOpened = emailStats.filter(s => s.action === 'email_opened').reduce((sum, s) => sum + s.count, 0);
  const openRate = emailSent > 0 ? Math.round((emailOpened / emailSent) * 100) : 0;

  const funnelTotal = Object.values(funnel).reduce((sum, v) => sum + (typeof v === 'number' ? v : 0), 0);
  const maxFunnelCount = Math.max(...Object.values(funnel).map(v => typeof v === 'number' ? v : 0), 1);

  if (loading) return <LoadingState message="Chargement des analytics..." />;

  return (
    <Page>
      <PageHeader
        title="Analytics"
        subtitle="Vue d'ensemble des admissions et communications"
        icon={BarChart3}
        actions={
          <Select
            value={period}
            onChange={setPeriod}
            options={[
              { value: '7d', label: '7 derniers jours' },
              { value: '30d', label: '30 derniers jours' },
              { value: '90d', label: '90 derniers jours' },
            ]}
          />
        }
      />

      <Stack gap={6}>
        {/* KPI Cards */}
        <ContentGrid columns={4}>
          <StatCard label="Visiteurs portail" value={uniqueVisitors} icon={Users} color="blue" />
          <StatCard label="Pages vues" value={totalPageViews} icon={Globe} color="indigo" />
          <StatCard label="Candidatures soumises" value={totalSubmissions} icon={TrendingUp} color="emerald" />
          <StatCard label="Taux d'ouverture emails" value={`${openRate}%`} icon={Mail} color="orange" />
        </ContentGrid>

        <ContentGrid columns={2}>
          {/* Funnel */}
          <Card>
            <CardHeader>
              <CardTitle icon={TrendingUp}>Funnel Admission</CardTitle>
              <Caption>{funnelTotal} candidats au total</Caption>
            </CardHeader>
            <CardContent>
              {funnelTotal > 0 ? (
                <Stack gap={1}>
                  {Object.entries(STAGE_LABELS).map(([stage, label]) => (
                    <FunnelBar
                      key={stage}
                      stage={stage}
                      count={funnel[stage] || 0}
                      maxCount={maxFunnelCount}
                    />
                  ))}
                </Stack>
              ) : (
                <EmptyState
                  icon={TrendingUp}
                  title="Pas de donnees"
                  description="Les donnees du funnel apparaitront quand des candidats seront dans le pipeline."
                />
              )}
            </CardContent>
          </Card>

          {/* Email Stats */}
          <Card>
            <CardHeader>
              <CardTitle icon={Mail}>Performance Emails</CardTitle>
            </CardHeader>
            <CardContent>
              {emailStats.length > 0 ? (
                <Stack gap={3}>
                  {emailStats.map((stat, i) => (
                    <Flex key={i} justify="between" align="center" className="py-1 border-b border-gray-50 last:border-0">
                      <Flex gap={2} align="center">
                        <Badge variant={stat.provider === 'sarbacane' ? 'info' : 'default'} size="sm">
                          {stat.provider || 'resend'}
                        </Badge>
                        <Text className="text-sm">{stat.action.replace('email_', '').replace('_', ' ')}</Text>
                      </Flex>
                      <Strong>{stat.count}</Strong>
                    </Flex>
                  ))}
                </Stack>
              ) : (
                <EmptyState
                  icon={Mail}
                  title="Pas de statistiques email"
                  description="Les stats d'email apparaitront apres configuration des webhooks."
                />
              )}
            </CardContent>
          </Card>
        </ContentGrid>

        {/* Activity summary */}
        <Card>
          <CardHeader>
            <CardTitle icon={BarChart3}>Activite par categorie</CardTitle>
          </CardHeader>
          <CardContent>
            {dashboardStats.length > 0 ? (
              <ContentGrid columns={3}>
                {dashboardStats.slice(0, 12).map((stat, i) => (
                  <Flex key={i} justify="between" align="center" className="p-2 bg-gray-50 rounded">
                    <Stack gap={0}>
                      <Text className="text-sm">{stat.action.replace(/_/g, ' ')}</Text>
                      <Caption>{stat.category}</Caption>
                    </Stack>
                    <Stack gap={0} className="text-right">
                      <Strong>{stat.count}</Strong>
                      <Caption>{stat.uniqueActors} acteurs</Caption>
                    </Stack>
                  </Flex>
                ))}
              </ContentGrid>
            ) : (
              <EmptyState
                icon={BarChart3}
                title="Aucune activite"
                description="L'activite apparaitra ici une fois le tracking actif."
              />
            )}
          </CardContent>
        </Card>
      </Stack>
    </Page>
  );
}
