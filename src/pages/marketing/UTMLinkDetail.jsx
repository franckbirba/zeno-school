import React, { useEffect, useState } from 'react';
import { Link2, Copy, ExternalLink, Users, UserCheck, BarChart3, Calendar, Tag, QrCode, RefreshCw } from 'lucide-react';
import { useEntityDetail, useURLTab } from '../../hooks';
import { useApiStore } from '../../store/apiStore';
import apiService from '../../services/apiService';
import {
  Page, PageHeader, Card, CardHeader, CardTitle, CardDescription, CardContent,
  Grid, Stack, Flex, Inline, Divider,
  Tabs, Tab, TabPanel,
  StatCard, Badge, Code, Text, Strong, Small, Muted, Caption,
  ContentRow, LabelValue,
  LoadingState, EmptyState, Button,
  Toast, useToast, DataTable, QRCodeDisplay
} from '../../components/ui';

export default function UTMLinkDetail() {
  const { entity: storeLink, loading: storeLoading, id } = useEntityDetail({
    store: useApiStore,
    dataKey: 'utmLinks',
    fetchAction: 'fetchUTMLinks',
  });

  const [activeTab, setActiveTab] = useURLTab('overview');
  const [directLink, setDirectLink] = useState(null);
  const [liveStats, setLiveStats] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [loadingStats, setLoadingStats] = useState(false);
  const [loadingDirect, setLoadingDirect] = useState(false);
  const { showToast, toastProps } = useToast();

  // Use store entity if available, otherwise fetch directly by ID
  const link = storeLink || directLink;
  const loading = storeLoading || loadingDirect;

  // Fetch directly from API if not found in store (e.g., direct URL navigation)
  useEffect(() => {
    if (storeLink || !id || loadingDirect) return;
    setLoadingDirect(true);
    apiService.get(`/utm-links/${id}`)
      .then(data => {
        setDirectLink(data);
        setLiveStats(data.stats);
      })
      .catch(() => {})
      .finally(() => setLoadingDirect(false));
  }, [storeLink, id, loadingDirect]);

  // Fetch live stats from the detail endpoint
  useEffect(() => {
    if (!link?._id || liveStats) return;
    setLoadingStats(true);
    apiService.get(`/utm-links/${link._id}`)
      .then(data => {
        setLiveStats(data.stats);
      })
      .catch(() => {})
      .finally(() => setLoadingStats(false));
  }, [link?._id, liveStats]);

  // Fetch matched candidates from dedicated endpoint
  useEffect(() => {
    if (activeTab !== 'candidates' || !link?._id) return;
    apiService.get(`/utm-links/${link._id}/candidates`, { pageSize: 100 })
      .then(data => setCandidates(data.data || []))
      .catch(() => {});
  }, [activeTab, link?._id]);

  const handleCopyUrl = () => {
    if (!link?.url) return;
    navigator.clipboard.writeText(link.url);
    showToast('URL copiee', 'success');
  };

  const handleRefreshStats = async () => {
    if (!link?._id) return;
    setLoadingStats(true);
    try {
      const data = await apiService.get(`/utm-links/${link._id}`);
      setLiveStats(data.stats);
      showToast('Statistiques actualisees', 'success');
    } catch {
      showToast('Erreur lors de l\'actualisation', 'error');
    } finally {
      setLoadingStats(false);
    }
  };

  if (loading) return <LoadingState message="Chargement du lien UTM..." />;
  if (!link) return <EmptyState icon={Link2} title="Lien UTM introuvable" />;

  const stats = liveStats || link.stats || {};

  const candidateColumns = [
    { key: 'firstName', label: 'Prenom' },
    { key: 'lastName', label: 'Nom' },
    { key: 'email', label: 'Email' },
    { key: 'stage', label: 'Etape', render: (v) => <Badge variant={v === 'enrolled' ? 'success' : v === 'lead' ? 'info' : 'secondary'}>{v}</Badge> },
    { key: 'createdAt', label: 'Date', format: 'date' },
  ];

  return (
    <Page>
      <PageHeader
        title={link.label || `${link.utm_source} / ${link.utm_campaign}`}
        subtitle="Detail du lien UTM"
        icon={Link2}
        backPath="/marketing/utm-links"
        actions={
          <Inline gap={2}>
            <Button variant="ghost" size="sm" onClick={handleCopyUrl}>
              <Copy size={18} />
              Copier l'URL
            </Button>
            <Button variant="ghost" size="sm" onClick={handleRefreshStats} disabled={loadingStats}>
              <RefreshCw size={18} className={loadingStats ? 'animate-spin' : ''} />
              Actualiser
            </Button>
          </Inline>
        }
      />

      {/* Stats */}
      <Grid columns={4} gap={3} className="mb-6">
        <StatCard icon={Users} label="Candidats trackes" value={stats.candidates || 0} color="blue" />
        <StatCard icon={Users} label="Leads" value={stats.leads || 0} color="sky" />
        <StatCard icon={UserCheck} label="Inscrits" value={stats.enrolled || 0} color="green" />
        <StatCard
          icon={BarChart3}
          label="Taux conversion"
          value={stats.candidates > 0 ? `${Math.round((stats.enrolled / stats.candidates) * 100)}%` : '—'}
          color="violet"
        />
      </Grid>

      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tab value="overview">Vue d'ensemble</Tab>
        <Tab value="candidates">Candidats ({stats.candidates || 0})</Tab>
        <Tab value="qrcode">QR Code</Tab>

        <TabPanel value="overview">
          <Grid columns={2} gap={4}>
            {/* UTM Parameters */}
            <Card>
              <CardHeader>
                <CardTitle>Parametres UTM</CardTitle>
              </CardHeader>
              <CardContent>
                <Stack gap={2}>
                  <ContentRow label="Source">
                    <Badge variant="info">{link.utm_source}</Badge>
                  </ContentRow>
                  <ContentRow label="Medium">
                    <Badge variant="primary">{link.utm_medium}</Badge>
                  </ContentRow>
                  <ContentRow label="Campaign">
                    <Code>{link.utm_campaign}</Code>
                  </ContentRow>
                  {link.utm_content && (
                    <ContentRow label="Content">
                      <Code>{link.utm_content}</Code>
                    </ContentRow>
                  )}
                  {link.utm_term && (
                    <ContentRow label="Term">
                      <Code>{link.utm_term}</Code>
                    </ContentRow>
                  )}
                  {link.referralCode && (
                    <ContentRow label="Code parrainage">
                      <Badge variant="warning">{link.referralCode}</Badge>
                    </ContentRow>
                  )}
                </Stack>
              </CardContent>
            </Card>

            {/* Link Info */}
            <Card>
              <CardHeader>
                <CardTitle>Informations</CardTitle>
              </CardHeader>
              <CardContent>
                <Stack gap={2}>
                  <ContentRow label="URL complète">
                    <Flex align="center" gap={2}>
                      <div className="overflow-x-auto flex-1">
                        <Code className="text-sm whitespace-nowrap">{link.url}</Code>
                      </div>
                      <Button variant="ghost" size="sm" onClick={handleCopyUrl} className="shrink-0">
                        <Copy size={16} />
                      </Button>
                    </Flex>
                  </ContentRow>
                  <ContentRow label="URL de base">
                    <Text>{link.baseUrl}</Text>
                  </ContentRow>
                  <ContentRow label="Cree le">
                    <Text>{new Date(link.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
                  </ContentRow>
                  <ContentRow label="Statut">
                    <Badge variant={link.isActive ? 'success' : 'secondary'}>
                      {link.isActive ? 'Actif' : 'Inactif'}
                    </Badge>
                  </ContentRow>
                  {stats.lastUpdated && (
                    <ContentRow label="Stats MAJ">
                      <Muted>{new Date(stats.lastUpdated).toLocaleString('fr-FR')}</Muted>
                    </ContentRow>
                  )}
                  {link.tags?.length > 0 && (
                    <ContentRow label="Tags">
                      <Inline gap={1}>
                        {link.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
                      </Inline>
                    </ContentRow>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
      </TabPanel>

      <TabPanel value="candidates">
          <Card>
            <CardHeader>
              <CardTitle>Candidats trackes via ce lien</CardTitle>
              <CardDescription>
                Candidats dont les parametres UTM correspondent a ce lien
              </CardDescription>
            </CardHeader>
            <CardContent>
              {candidates.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="Aucun candidat"
                  description="Aucun candidat n'a encore ete trace via ce lien UTM."
                />
              ) : (
                <DataTable
                  columns={candidateColumns}
                  data={candidates}
                  pageSize={20}
                />
              )}
            </CardContent>
          </Card>
      </TabPanel>

      <TabPanel value="qrcode">
          <Grid columns={2} gap={4}>
            <Card>
              <CardHeader>
                <CardTitle>QR Code</CardTitle>
                <CardDescription>
                  Imprimez ce QR code sur vos supports (affiches JPO, flyers, badges event)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Flex justify="center" className="p-6">
                  <QRCodeDisplay
                    value={link.url}
                    size={250}
                    downloadName={`qr-${link.utm_source}-${link.utm_campaign}.png`}
                  />
                </Flex>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>URL encodee</CardTitle>
              </CardHeader>
              <CardContent>
                <Stack gap={3}>
                  <div className="overflow-x-auto p-4 bg-[var(--bg-subtle)] rounded-xl">
                    <Code className="text-sm whitespace-nowrap">{link.url}</Code>
                  </div>
                  <Button variant="primary" size="lg" onClick={handleCopyUrl} className="self-start">
                    <Copy size={18} />
                    Copier l'URL
                  </Button>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </TabPanel>
      </Tabs>

      <Toast {...toastProps} />
    </Page>
  );
}
