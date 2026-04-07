import React, { useEffect, useMemo, useCallback } from 'react';
import { BarChart3, Users, Clock, ArrowDownRight, Tag, RefreshCw, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Page, PageHeader, Card, CardHeader, CardTitle, CardContent, Grid, Stack,
  StatCard, StatsGrid, Badge, Button, TabList, TabItem,
  DataTable, BarChart, FunnelChart,
  Text, Strong, Flex, Inline, EmptyState
} from '../../components/ui';
import { useURLTab } from '../../hooks/useURLState';
import { useMarketingStore } from '../../store/marketingStore';

// ── Column definitions (not mock data) ──────────────────────────────────────

const PAGE_COLUMNS = [
  { key: 'page',     label: 'Page',     render: (_v, r) => <Text className="font-mono truncate" title={r.page}>{r.page}</Text> },
  { key: 'sessions', label: 'Sess.',    width: '60px', align: 'right', render: (v) => <Text>{(v ?? 0).toLocaleString('fr-FR')}</Text> },
  { key: 'conv',     label: 'Conv.',    width: '55px', align: 'right', render: (v) => <Badge variant="outline">{v || '—'}</Badge> },
];

const UTM_COLUMNS = [
  { key: 'campagne', label: 'Campagne',   render: (v) => <Strong>{v}</Strong> },
  { key: 'source',   label: 'Source',     render: (v) => <Text>{v}</Text> },
  { key: 'medium',   label: 'Medium',     render: (v) => <Badge variant="outline">{v}</Badge> },
  { key: 'sessions', label: 'Sessions',   render: (v) => <Text>{(v ?? 0).toLocaleString('fr-FR')}</Text> },
  { key: 'leads',    label: 'Leads',      render: (v) => <Strong>{v}</Strong> },
  { key: 'cpl',      label: 'CPL',        render: (v) => <Text>{v}</Text> },
  { key: 'conv',     label: 'Conv.',      render: (v) => <Badge color="green">{v}</Badge> },
];

// ── Component ───────────────────────────────────────────────────────────────

const PERIOD_DAYS = { '0j': 0, '7j': 7, '30j': 30, '90j': 90 };

export function MarketingAnalyticsGA4() {
  const { ga4Overview, ga4Traffic, ga4Pages, ga4Events, ga4Journey, fetchGA4Overview, fetchGA4Traffic, fetchGA4Pages, fetchGA4Events, fetchGA4Journey, isLoading } = useMarketingStore();
  const navigate = useNavigate();
  const [period, setPeriod] = useURLTab('30j', 'period');

  const fetchAll = useCallback(() => {
    const days = PERIOD_DAYS[period] ?? 30;
    const end = new Date().toISOString().slice(0, 10);
    const start = days === 0 ? end : new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
    fetchGA4Overview(start, end);
    fetchGA4Traffic(start, end);
    fetchGA4Pages(start, end);
    fetchGA4Events(start, end);
    fetchGA4Journey(start, end);
  }, [period, fetchGA4Overview, fetchGA4Traffic, fetchGA4Pages, fetchGA4Events, fetchGA4Journey]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const hasData = !!(ga4Traffic || ga4Pages || ga4Journey || ga4Overview);

  const formatDuration = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = Math.round(seconds % 60);
    return `${m}m ${s < 10 ? '0' : ''}${s}s`;
  };

  const kpiStats = useMemo(() => {
    if (!ga4Overview) return [];
    const o = ga4Overview;
    return [
      { icon: BarChart3, label: 'Sessions', value: o.sessions.toLocaleString('fr-FR'), color: 'blue' },
      { icon: Users, label: 'Utilisateurs uniques', value: o.users.toLocaleString('fr-FR'), color: 'primary' },
      { icon: Clock, label: 'Duree moy. session', value: formatDuration(o.avgDuration), color: 'green' },
      { icon: ArrowDownRight, label: 'Taux de rebond', value: `${Math.round(o.bounceRate * 100)}%`, color: 'orange' },
    ];
  }, [ga4Overview]);

  const trafficSources = useMemo(() => {
    const sources = ga4Traffic?.sources;
    if (!sources) return [];
    return sources.map(s => ({
      label: s.source + (s.medium && s.medium !== '(none)' ? ` / ${s.medium}` : ''),
      value: s.sessions,
    }));
  }, [ga4Traffic]);

  const topPages = useMemo(() => {
    const pages = ga4Pages?.pages;
    if (!pages) return [];
    return pages.map(p => ({
      page: p.page,
      sessions: p.sessions,
      conv: '—',
    }));
  }, [ga4Pages]);

  const keyEvents = useMemo(() => {
    const events = ga4Events?.events;
    if (!events) return [];
    return events.map(e => ({ name: e.name, count: e.count.toLocaleString('fr-FR') }));
  }, [ga4Events]);

  const utmCampaigns = useMemo(() => {
    const sources = ga4Traffic?.sources;
    if (!sources) return [];
    return sources
      .filter(s => s.campaign && s.campaign !== '(not set)' && s.campaign !== '(direct)')
      .map(s => ({
        campagne: s.campaign,
        source: s.source,
        medium: s.medium || '(none)',
        sessions: s.sessions,
        leads: s.newUsers,
        cpl: '—',
        conv: s.users && s.sessions ? `${((s.newUsers / s.sessions) * 100).toFixed(1)}%` : '—',
      }));
  }, [ga4Traffic]);

  const funnel = useMemo(() => ga4Journey?.funnel || [], [ga4Journey]);

  const periodLabel = period === '0j' ? "aujourd'hui" : period === '7j' ? '7 derniers jours' : period === '90j' ? '90 derniers jours' : '30 derniers jours';

  return (
    <Page>
      <PageHeader
        title="Analytics GA4"
        subtitle={`Vue d'ensemble du trafic web — ${periodLabel}`}
        actions={
          <Inline gap={2}>
            <Button variant="secondary" icon={Settings} onClick={() => navigate('/settings')}>
              Connecter GA4
            </Button>
            <Button variant="secondary" icon={RefreshCw} onClick={fetchAll}>
              Actualiser
            </Button>
          </Inline>
        }
      />

      {/* Period selector */}
      <TabList value={period} onChange={setPeriod}>
        <TabItem value="0j">Aujourd'hui</TabItem>
        <TabItem value="7j">7 jours</TabItem>
        <TabItem value="30j">30 jours</TabItem>
        <TabItem value="90j">90 jours</TabItem>
      </TabList>

      {!hasData && !isLoading('ga4Traffic') && (
        <EmptyState
          title="GA4 non connecte"
          description="Connectez votre compte Google Analytics 4 dans les parametres pour voir les donnees de trafic web."
        />
      )}

      {hasData && (
        <>
          {/* ── KPI cards ─────────────────────────────────────────── */}
          {kpiStats.length > 0 && (
            <StatsGrid columns={4}>
              {kpiStats.map((s) => (
                <StatCard key={s.label} icon={s.icon} label={s.label} value={s.value} trend={s.trend} color={s.color} />
              ))}
            </StatsGrid>
          )}

          {/* ── Traffic sources + Top pages ───────────────────────── */}
          {(trafficSources.length > 0 || topPages.length > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-4">
              {trafficSources.length > 0 && (
                <BarChart
                  title="Sources de trafic"
                  subtitle={periodLabel}
                  data={trafficSources}
                />
              )}
              {topPages.length > 0 && (
                <DataTable
                  title="Pages les plus visitees"
                  columns={PAGE_COLUMNS}
                  data={topPages}
                  pageSize={5}
                />
              )}
            </div>
          )}

          {/* ── Funnel + GA4 events ───────────────────────────────── */}
          {(funnel.length > 0 || keyEvents.length > 0) && (
            <Grid cols={2}>
              {funnel.length > 0 && (
                <FunnelChart
                  title="Entonnoir site → lead"
                  subtitle="conversion par etape"
                  data={funnel}
                />
              )}

              {keyEvents.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Evenements GA4 cles</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Stack gap={2}>
                      {keyEvents.map((evt) => (
                        <Flex key={evt.name} justify="between" align="center">
                          <Inline gap={2} align="center">
                            <Tag size={16} className="text-[var(--text-muted)]" />
                            <Text className="font-mono">{evt.name}</Text>
                          </Inline>
                          <Strong>{evt.count}</Strong>
                        </Flex>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              )}
            </Grid>
          )}

          {/* ── UTM Campaigns ─────────────────────────────────────── */}
          {utmCampaigns.length > 0 && (
            <DataTable
              title="Performance UTM — campagnes"
              columns={UTM_COLUMNS}
              data={utmCampaigns}
              pageSize={10}
            />
          )}
        </>
      )}
    </Page>
  );
}

export default MarketingAnalyticsGA4;
