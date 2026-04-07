import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Eye, TrendingUp, Search, Hash, RefreshCw, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useIntegrationsStore } from '../../store/integrationsStore';
import { useApiStore } from '../../store/apiStore';
import { useURLTab } from '../../hooks';
import { Dataset } from '../../components/dataset';
import {
  Page, PageHeader, Card, CardHeader, CardTitle, CardContent, Grid, Stack,
  StatCard, StatsGrid, Button, Badge,
  Strong, Caption, Text, Flex, Inline,
  Tabs, Tab, TabPanel, Toast, useToast, EmptyState,
  LineChart, DonutChart, SparkLine,
} from '../../components/ui';

// ── Platform config ─────────────────────────────────────────────────────────

const PLATFORM_DEFS = [
  { key: 'instagram', name: 'Instagram', dataKey: 'instagramPosts', color: 'bg-gradient-to-r from-pink-500 to-purple-500',
    reachField: 'reachOrganic', engagementField: 'engagementOrganic', viewsField: 'viewsOrganic' },
  { key: 'linkedin', name: 'LinkedIn', dataKey: 'linkedinPosts', color: 'bg-blue-600',
    reachField: 'impressions', engagementField: 'engagement', viewsField: 'videoViews' },
  { key: 'facebook', name: 'Facebook', dataKey: 'facebookPosts', color: 'bg-blue-500',
    reachField: 'reach', engagementField: 'engagement', viewsField: 'impressions' },
  { key: 'tiktok', name: 'TikTok', dataKey: 'tiktokPosts', color: 'bg-gray-900',
    reachField: 'reach', engagementField: 'engagement', viewsField: 'views' },
  { key: 'youtube', name: 'YouTube', dataKey: 'youtubePosts', color: 'bg-red-600',
    reachField: 'views', engagementField: null, viewsField: 'views' },
  { key: 'gbp', name: 'Avis Google', dataKey: 'gbpReviews', color: 'bg-green-600',
    reachField: null, engagementField: null, viewsField: null },
];

const PLATFORM_TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'instagram', label: 'Instagram', configId: 'instagramPosts' },
  { id: 'linkedin',  label: 'LinkedIn',  configId: 'linkedinPosts' },
  { id: 'facebook',  label: 'Facebook',  configId: 'facebookPosts' },
  { id: 'tiktok',    label: 'TikTok',    configId: 'tiktokPosts' },
  { id: 'youtube',   label: 'YouTube',   configId: 'youtubePosts' },
  { id: 'gbp',       label: 'Avis Google', configId: 'gbpReviews' },
];

// ── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n) => typeof n === 'number' ? n.toLocaleString('fr-FR') : '—';

function sumMetric(posts, field) {
  if (!field || !posts?.length) return 0;
  return posts.reduce((sum, p) => sum + (p.metrics?.[field] || 0), 0);
}

function avgMetric(posts, field) {
  if (!field || !posts?.length) return 0;
  const total = sumMetric(posts, field);
  return total / posts.length;
}

/** Group posts by ISO week and aggregate a metric field */
function groupByWeek(posts, metricField) {
  if (!posts?.length || !metricField) return [];
  const weeks = {};
  for (const p of posts) {
    if (!p.date) continue;
    const d = new Date(p.date);
    // Monday of the week
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d);
    monday.setDate(diff);
    const key = monday.toISOString().slice(0, 10);
    if (!weeks[key]) weeks[key] = 0;
    weeks[key] += p.metrics?.[metricField] || 0;
  }
  return Object.entries(weeks)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, value]) => ({
      label: `${date.slice(8, 10)}/${date.slice(5, 7)}`,
      value,
    }));
}

/** Get sparkline data (reach per week) for a platform */
function sparklineData(posts, reachField) {
  const weekly = groupByWeek(posts, reachField);
  return weekly.map(w => w.value);
}

// ── Component ───────────────────────────────────────────────────────────────

export function MarketingSocialSeo() {
  const navigate = useNavigate();
  const metricoolConfig = useIntegrationsStore(s => s.metricool);
  const isConnected = metricoolConfig?.configured;
  const [activeTab, setActiveTab] = useURLTab('dashboard');
  const { showToast, toastProps } = useToast();
  const [loading, setLoading] = useState(false);

  // Fetch all platform data from store
  const instagramPosts = useApiStore(s => s.instagramPosts);
  const linkedinPosts = useApiStore(s => s.linkedinPosts);
  const facebookPosts = useApiStore(s => s.facebookPosts);
  const tiktokPosts = useApiStore(s => s.tiktokPosts);
  const youtubePosts = useApiStore(s => s.youtubePosts);
  const gbpReviews = useApiStore(s => s.gbpReviews);

  const fetchInstagramPosts = useApiStore(s => s.fetchInstagramPosts);
  const fetchLinkedinPosts = useApiStore(s => s.fetchLinkedinPosts);
  const fetchFacebookPosts = useApiStore(s => s.fetchFacebookPosts);
  const fetchTiktokPosts = useApiStore(s => s.fetchTiktokPosts);
  const fetchYoutubePosts = useApiStore(s => s.fetchYoutubePosts);
  const fetchGbpReviews = useApiStore(s => s.fetchGbpReviews);

  useEffect(() => {
    fetchInstagramPosts();
    fetchLinkedinPosts();
    fetchFacebookPosts();
    fetchTiktokPosts();
    fetchYoutubePosts();
    fetchGbpReviews();
  }, [fetchInstagramPosts, fetchLinkedinPosts, fetchFacebookPosts, fetchTiktokPosts, fetchYoutubePosts, fetchGbpReviews]);

  const platformDataMap = useMemo(() => ({
    instagram: instagramPosts,
    linkedin: linkedinPosts,
    facebook: facebookPosts,
    tiktok: tiktokPosts,
    youtube: youtubePosts,
    gbp: gbpReviews,
  }), [instagramPosts, linkedinPosts, facebookPosts, tiktokPosts, youtubePosts, gbpReviews]);

  // Compute KPIs from imported data
  const kpiStats = useMemo(() => {
    const allPosts = [
      ...(instagramPosts || []),
      ...(linkedinPosts || []),
      ...(facebookPosts || []),
      ...(tiktokPosts || []),
      ...(youtubePosts || []),
    ];
    const totalPosts = allPosts.length;

    // Total reach: sum reach-like fields per platform
    let totalReach = 0;
    for (const def of PLATFORM_DEFS) {
      if (def.reachField) {
        totalReach += sumMetric(platformDataMap[def.key], def.reachField);
      }
    }

    // Average engagement across all platforms
    let engagementSum = 0;
    let engagementCount = 0;
    for (const def of PLATFORM_DEFS) {
      if (def.engagementField && platformDataMap[def.key]?.length) {
        engagementSum += avgMetric(platformDataMap[def.key], def.engagementField);
        engagementCount++;
      }
    }
    const avgEngagement = engagementCount > 0 ? (engagementSum / engagementCount).toFixed(1) : '—';

    return [
      { icon: Eye, label: 'Reach total', value: totalReach > 0 ? fmt(totalReach) : '—', color: 'blue' },
      { icon: TrendingUp, label: 'Engagement moyen', value: avgEngagement !== '—' ? `${avgEngagement}%` : '—', color: 'green' },
      { icon: Search, label: 'Posts importes', value: fmt(totalPosts), color: 'primary' },
      { icon: Hash, label: 'Plateformes actives', value: PLATFORM_DEFS.filter(d => platformDataMap[d.key]?.length > 0).length.toString(), color: 'orange' },
    ];
  }, [instagramPosts, linkedinPosts, facebookPosts, tiktokPosts, youtubePosts, platformDataMap]);

  // Build platform summary cards from real data
  const platformsData = useMemo(() => {
    return PLATFORM_DEFS.filter(def => def.key !== 'gbp').map(def => {
      const posts = platformDataMap[def.key] || [];
      return {
        name: def.name,
        color: def.color,
        posts: posts.length,
        reach: def.reachField ? fmt(sumMetric(posts, def.reachField)) : '—',
        engagement: def.engagementField ? `${avgMetric(posts, def.engagementField).toFixed(1)}%` : '—',
        views: def.viewsField ? fmt(sumMetric(posts, def.viewsField)) : '—',
        sparkline: sparklineData(posts, def.reachField),
      };
    });
  }, [platformDataMap]);

  // Reach evolution by week (all platforms combined)
  const reachByWeek = useMemo(() => {
    const weeks = {};
    for (const def of PLATFORM_DEFS) {
      if (!def.reachField) continue;
      const weekly = groupByWeek(platformDataMap[def.key], def.reachField);
      for (const w of weekly) {
        weeks[w.label] = (weeks[w.label] || 0) + w.value;
      }
    }
    // Sort by parsing dd/mm back to comparable string
    return Object.entries(weeks)
      .sort(([a], [b]) => {
        const [da, ma] = a.split('/');
        const [db, mb] = b.split('/');
        return (`${ma}${da}`).localeCompare(`${mb}${db}`);
      })
      .map(([label, value]) => ({ label, value }));
  }, [platformDataMap]);

  // Engagement evolution by week (average across platforms that have data)
  const engagementByWeek = useMemo(() => {
    const weeks = {};
    const counts = {};
    for (const def of PLATFORM_DEFS) {
      if (!def.engagementField) continue;
      const posts = platformDataMap[def.key] || [];
      for (const p of posts) {
        if (!p.date) continue;
        const d = new Date(p.date);
        const day = d.getDay();
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        const monday = new Date(d);
        monday.setDate(diff);
        const key = `${String(monday.getDate()).padStart(2, '0')}/${String(monday.getMonth() + 1).padStart(2, '0')}`;
        const val = p.metrics?.[def.engagementField] || 0;
        weeks[key] = (weeks[key] || 0) + val;
        counts[key] = (counts[key] || 0) + 1;
      }
    }
    return Object.entries(weeks)
      .sort(([a], [b]) => {
        const [da, ma] = a.split('/');
        const [db, mb] = b.split('/');
        return (`${ma}${da}`).localeCompare(`${mb}${db}`);
      })
      .map(([label, total]) => ({
        label,
        value: Math.round((total / (counts[label] || 1)) * 10) / 10,
      }));
  }, [platformDataMap]);

  // Platform brand colors for charts
  const PLATFORM_CHART_COLORS = {
    instagram: '#E1306C',
    linkedin: '#0A66C2',
    facebook: '#1877F2',
    tiktok: '#25F4EE',
    youtube: '#FF0000',
    gbp: '#4285F4',
  };

  // Reach distribution by platform (DonutChart)
  const reachByPlatform = useMemo(() => {
    return PLATFORM_DEFS
      .filter(def => def.reachField && platformDataMap[def.key]?.length)
      .map(def => ({
        label: def.name,
        value: sumMetric(platformDataMap[def.key], def.reachField),
        color: PLATFORM_CHART_COLORS[def.key],
      }))
      .filter(d => d.value > 0);
  }, [platformDataMap]);

  // Top posts by reach (cross-platform)
  const topPosts = useMemo(() => {
    const all = [];
    for (const def of PLATFORM_DEFS) {
      if (!def.reachField) continue;
      const posts = platformDataMap[def.key] || [];
      for (const p of posts) {
        const reach = p.metrics?.[def.reachField] || 0;
        if (reach > 0) {
          all.push({
            platform: def.key,
            platformName: def.name,
            title: p.title || p.date || '—',
            value: reach,
            url: p.url,
          });
        }
      }
    }
    return all.sort((a, b) => b.value - a.value).slice(0, 7);
  }, [platformDataMap]);

  // Top posts by engagement (cross-platform)
  const topEngagement = useMemo(() => {
    const all = [];
    for (const def of PLATFORM_DEFS) {
      if (!def.engagementField) continue;
      const posts = platformDataMap[def.key] || [];
      for (const p of posts) {
        const eng = p.metrics?.[def.engagementField] || 0;
        if (eng > 0) {
          all.push({
            platform: def.key,
            platformName: def.name,
            title: p.title || p.date || '—',
            value: Math.round(eng * 10) / 10,
            url: p.url,
          });
        }
      }
    }
    return all.sort((a, b) => b.value - a.value).slice(0, 7);
  }, [platformDataMap]);

  const handleRefresh = useCallback(() => {
    setLoading(true);
    Promise.all([
      fetchInstagramPosts(),
      fetchLinkedinPosts(),
      fetchFacebookPosts(),
      fetchTiktokPosts(),
      fetchYoutubePosts(),
      fetchGbpReviews(),
    ]).then(() => {
      showToast('Donnees actualisees', 'success');
    }).finally(() => setLoading(false));
  }, [fetchInstagramPosts, fetchLinkedinPosts, fetchFacebookPosts, fetchTiktokPosts, fetchYoutubePosts, fetchGbpReviews, showToast]);

  const hasAnyData = Object.values(platformDataMap).some(d => d?.length > 0);

  return (
    <Page>
      <PageHeader
        title="Social & SEO"
        subtitle="Performance des reseaux sociaux — donnees importees depuis Metricool"
        actions={
          <Inline gap={2}>
            <Button
              variant={isConnected ? 'secondary' : 'primary'}
              icon={Settings}
              onClick={() => navigate('/settings?tab=integrations&section=metricool')}
            >
              {isConnected ? 'Parametres Metricool' : 'Connecter Metricool'}
            </Button>
            <Button variant="secondary" icon={RefreshCw} onClick={handleRefresh} loading={loading}>
              Actualiser
            </Button>
          </Inline>
        }
      />

      <Toast {...toastProps} />

      {/* ── Tabs ──────────────────────────────────────────────── */}
      <Tabs value={activeTab} onChange={setActiveTab}>
        {PLATFORM_TABS.map(tab => (
          <Tab key={tab.id} value={tab.id}>{tab.label}</Tab>
        ))}
      </Tabs>

      {/* ── Dashboard tab ─────────────────────────────────────── */}
      <TabPanel value="dashboard" activeValue={activeTab}>
        {!hasAnyData ? (
          <EmptyState
            title="Aucune donnee importee"
            description="Importez vos exports CSV Metricool dans les onglets de chaque plateforme pour voir les statistiques agrégées ici."
          />
        ) : (
          <Stack gap={8}>
            {/* KPI cards */}
            <StatsGrid columns={4}>
              {kpiStats.map((s) => (
                <StatCard key={s.label} icon={s.icon} label={s.label} value={s.value} color={s.color} />
              ))}
            </StatsGrid>

            {/* ── Platform cards ──────────────────────────────── */}
            <Grid cols={3} gap={6}>
              {platformsData.map((p) => (
                <Card key={p.name} className="p-0 rounded-2xl">
                  <CardContent className="p-6">
                    <Flex justify="between" align="center" className="mb-2">
                      <Strong className="text-xl font-bold font-display">{p.name}</Strong>
                      <Caption className="text-base">{p.posts} posts</Caption>
                    </Flex>
                    {p.sparkline.length > 1 && (
                      <SparkLine data={p.sparkline} width={140} height={28} className="mb-3" />
                    )}
                    <Flex gap={4}>
                      <Stack gap={0}>
                        <Caption className="text-sm font-semibold">Reach</Caption>
                        <Strong className="text-lg font-bold font-mono">{p.reach}</Strong>
                      </Stack>
                      <Stack gap={0}>
                        <Caption className="text-sm font-semibold">Eng.</Caption>
                        <Strong className="text-lg font-bold font-mono">{p.engagement}</Strong>
                      </Stack>
                    </Flex>
                  </CardContent>
                </Card>
              ))}
            </Grid>

            {/* ── Reach evolution + Donut ─────────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-8">
              {reachByWeek.length > 1 && (
                <LineChart
                  title="Evolution du reach (par semaine)"
                  data={reachByWeek}
                  height={200}
                />
              )}
              {reachByPlatform.length > 0 && (
                <DonutChart
                  title="Reach par plateforme"
                  data={reachByPlatform}
                />
              )}
            </div>

            {/* ── Engagement evolution ──────────────────────── */}
            {engagementByWeek.length > 1 && (
              <LineChart
                title="Engagement moyen % (par semaine)"
                data={engagementByWeek}
                height={200}
              />
            )}

            {/* ── Top posts (clickable) ──────────────────────── */}
            <Grid cols={2} gap={8}>
              {topPosts.length > 0 && (
                <Card className="rounded-2xl">
                  <CardHeader><CardTitle className="text-xl font-bold font-display">Top reach</CardTitle></CardHeader>
                  <CardContent className="p-6">
                    <Stack gap={3}>
                      {topPosts.map((p, i) => (
                        <Flex
                          key={i}
                          align="center"
                          gap={4}
                          className="rounded-xl px-4 py-3 cursor-pointer hover:bg-[var(--bg-hover)] transition-colors"
                          onClick={() => p.url ? window.open(p.url, '_blank') : setActiveTab(p.platform)}
                          title={p.title}
                        >
                          <Badge variant="muted" className="flex-shrink-0 text-base">{p.platformName}</Badge>
                          <Text className="truncate flex-1 text-base">{p.title}</Text>
                          <Strong className="flex-shrink-0 text-lg font-bold font-mono">{fmt(p.value)}</Strong>
                        </Flex>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              )}
              {topEngagement.length > 0 && (
                <Card className="rounded-2xl">
                  <CardHeader><CardTitle className="text-xl font-bold font-display">Top engagement %</CardTitle></CardHeader>
                  <CardContent className="p-6">
                    <Stack gap={3}>
                      {topEngagement.map((p, i) => (
                        <Flex
                          key={i}
                          align="center"
                          gap={4}
                          className="rounded-xl px-4 py-3 cursor-pointer hover:bg-[var(--bg-hover)] transition-colors"
                          onClick={() => p.url ? window.open(p.url, '_blank') : setActiveTab(p.platform)}
                          title={p.title}
                        >
                          <Badge variant="muted" className="flex-shrink-0 text-base">{p.platformName}</Badge>
                          <Text className="truncate flex-1 text-base">{p.title}</Text>
                          <Strong className="flex-shrink-0 text-lg font-bold font-mono">{p.value}%</Strong>
                        </Flex>
                      ))}
                    </Stack>
                  </CardContent>
                </Card>
              )}
            </Grid>
          </Stack>
        )}
      </TabPanel>

      {/* ── Platform Dataset tabs ─────────────────────────────── */}
      {PLATFORM_TABS.filter(t => t.configId).map(tab => (
        <TabPanel key={tab.id} value={tab.id} activeValue={activeTab}>
          <Dataset configId={tab.configId} />
        </TabPanel>
      ))}
    </Page>
  );
}

export default MarketingSocialSeo;
