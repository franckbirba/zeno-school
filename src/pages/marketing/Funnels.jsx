import { useEffect, useMemo, useCallback } from 'react';
import {
  Page, PageHeader, Card, CardHeader, CardTitle, CardContent,
  Grid, Stack, Flex,
  FunnelChart, ProgressBar, Badge, Button,
  Tabs, Tab,
  Text, Strong,
  Divider, EmptyState,
  Toast, useToast,
} from '../../components/ui';
import { useURLTab } from '../../hooks/useURLState';
import { useApiStore } from '../../store/apiStore';
import { Download } from 'lucide-react';

// ===== Touchpoints per funnel tab (reference data) =====

const TOUCHPOINTS = {
  b2c_digital: [
    { stage: 'Awareness', tools: ['Google Ads', 'Meta Ads', 'TikTok Ads', 'SEO Blog'] },
    { stage: 'Interet', tools: ['Landing pages', 'Webinaires', 'Instagram Reels'] },
    { stage: 'Consideration', tools: ['Email nurturing', 'Retargeting', 'Temoignages'] },
    { stage: 'Intention', tools: ['Chatbot', 'Brochure PDF', 'Prise de RDV'] },
    { stage: 'Candidature', tools: ['Formulaire Fillout', 'QCM en ligne'] },
    { stage: 'Admission', tools: ['Entretien visio', 'Score IA', 'Commission'] },
    { stage: 'Inscription', tools: ['Contrat electronique', 'Paiement en ligne'] },
  ],
  b2c_physique: [
    { stage: 'Stand', tools: ['Salons etudiants', 'Forums lycees'] },
    { stage: 'Interet', tools: ['Flyers', 'Demo live', 'QR code'] },
    { stage: 'Scan', tools: ['Scan badge', 'Formulaire tablette'] },
    { stage: 'Suivi CRM', tools: ['Email J+1', 'SMS rappel', 'Appel telephonique'] },
    { stage: 'JPO', tools: ['Visite campus', 'Rencontre equipe', 'Atelier coding'] },
    { stage: 'Candidature', tools: ['Dossier papier', 'Formulaire en ligne'] },
  ],
  b2b_digital: [
    { stage: 'Awareness', tools: ['LinkedIn Ads', 'Content marketing', 'Webinaires RH'] },
    { stage: 'Identification', tools: ['Lead magnet', 'LinkedIn Sales Nav'] },
    { stage: 'Qualification', tools: ['Scoring B2B', 'Appel decouverte'] },
    { stage: 'Proposition', tools: ['Devis personnalise', 'Presentation ROI'] },
    { stage: 'Negociation', tools: ['Contrat cadre', 'Negociation tarifaire'] },
    { stage: 'Signature', tools: ['Signature electronique', 'Onboarding'] },
  ],
  b2b_physique: [
    { stage: 'Salon', tools: ['Salons RH', 'Conferences secteur', 'Events networking'] },
    { stage: 'Contact', tools: ['Carte de visite', 'LinkedIn connect'] },
    { stage: 'Follow-up', tools: ['Email personnalise', 'Appel commercial'] },
    { stage: 'Proposition', tools: ['Presentation sur site', 'Offre sur mesure'] },
    { stage: 'Signe', tools: ['Contrat signe', 'Kick-off meeting'] },
  ],
};

// ===== Timing per stage (reference data) =====

const TIMING = {
  b2c_digital: [
    { stage: 'Awareness → Interet', days: 14, max: 90 },
    { stage: 'Interet → Consideration', days: 21, max: 90 },
    { stage: 'Consideration → Intention', days: 18, max: 90 },
    { stage: 'Intention → Candidature', days: 7, max: 90 },
    { stage: 'Candidature → Admission', days: 12, max: 90 },
    { stage: 'Admission → Inscription', days: 10, max: 90 },
  ],
  b2c_physique: [
    { stage: 'Stand → Interet', days: 0, max: 90, note: 'Immediat' },
    { stage: 'Scan → Suivi CRM', days: 1, max: 90 },
    { stage: 'Suivi CRM → JPO', days: 30, max: 90 },
    { stage: 'JPO → Candidature', days: 14, max: 90 },
  ],
  b2b_digital: [
    { stage: 'Awareness → Identification', days: 21, max: 120 },
    { stage: 'Identification → Qualification', days: 14, max: 120 },
    { stage: 'Qualification → Proposition', days: 28, max: 120 },
    { stage: 'Proposition → Negociation', days: 21, max: 120 },
    { stage: 'Negociation → Signature', days: 30, max: 120 },
  ],
  b2b_physique: [
    { stage: 'Salon → Contact', days: 0, max: 120, note: 'Immediat' },
    { stage: 'Contact → Follow-up', days: 7, max: 120 },
    { stage: 'Follow-up → Proposition', days: 45, max: 120 },
    { stage: 'Proposition → Signe', days: 60, max: 120 },
  ],
};

const TABS = [
  { id: 'b2c_digital', label: 'B2C Digital' },
  { id: 'b2c_physique', label: 'B2C Physique' },
  { id: 'b2b_digital', label: 'B2B Digital' },
  { id: 'b2b_physique', label: 'B2B Physique' },
];

// Stage mappings to compute funnel from real candidates
const FUNNEL_STAGE_MAP = {
  b2c_digital: [
    { label: 'Leads', stages: ['lead', 'preregistered', 'interview', 'admitted', 'enrolled'] },
    { label: 'Candidatures', stages: ['preregistered', 'interview', 'admitted', 'enrolled'] },
    { label: 'Entretiens', stages: ['interview', 'admitted', 'enrolled'] },
    { label: 'Admis', stages: ['admitted', 'enrolled'] },
    { label: 'Inscrits', stages: ['enrolled'] },
  ],
  b2c_physique: [
    { label: 'Leads', stages: ['lead', 'preregistered', 'interview', 'admitted', 'enrolled'] },
    { label: 'Candidatures', stages: ['preregistered', 'interview', 'admitted', 'enrolled'] },
    { label: 'Admis', stages: ['admitted', 'enrolled'] },
    { label: 'Inscrits', stages: ['enrolled'] },
  ],
  b2b_digital: [
    { label: 'Leads', stages: ['lead', 'preregistered', 'interview', 'admitted', 'enrolled'] },
    { label: 'Qualifies', stages: ['interview', 'admitted', 'enrolled'] },
    { label: 'Admis', stages: ['admitted', 'enrolled'] },
    { label: 'Inscrits', stages: ['enrolled'] },
  ],
  b2b_physique: [
    { label: 'Leads', stages: ['lead', 'preregistered', 'interview', 'admitted', 'enrolled'] },
    { label: 'Qualifies', stages: ['interview', 'admitted', 'enrolled'] },
    { label: 'Admis', stages: ['admitted', 'enrolled'] },
    { label: 'Inscrits', stages: ['enrolled'] },
  ],
};

export default function MarketingFunnels() {
  const [tab, setTab] = useURLTab('b2c_digital');
  const { showToast, toastProps } = useToast();
  const candidates = useApiStore(s => s.candidates);
  const fetchCandidates = useApiStore(s => s.fetchCandidates);

  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  const funnelData = useMemo(() => {
    const all = candidates || [];
    if (all.length === 0) return [];
    const stageMap = FUNNEL_STAGE_MAP[tab] || FUNNEL_STAGE_MAP.b2c_digital;
    return stageMap.map(step => ({
      label: step.label,
      value: all.filter(c => step.stages.includes(c.stage)).length,
    }));
  }, [candidates, tab]);

  const touchpoints = TOUCHPOINTS[tab] || [];
  const timing = TIMING[tab] || [];

  const conversionRate = funnelData.length >= 2
    ? ((funnelData[funnelData.length - 1].value / funnelData[0].value) * 100).toFixed(1)
    : 0;

  const handleExport = useCallback(() => {
    if (funnelData.length === 0) return;
    const tabLabel = TABS.find((t) => t.id === tab)?.label || tab;
    const header = 'Etape;Volume;Taux conversion etape';
    const rows = funnelData.map((step, i) => {
      const rate = i === 0 ? '100%' : `${((step.value / funnelData[0].value) * 100).toFixed(1)}%`;
      return `${step.label};${step.value};${rate}`;
    });
    const csv = [header, ...rows].join('\n');
    navigator.clipboard.writeText(csv).then(() => {
      showToast(`Donnees du funnel ${tabLabel} copiees dans le presse-papier`, 'success');
    }).catch(() => {
      showToast('Export planifie', 'info');
    });
  }, [tab, funnelData, showToast]);

  return (
    <Page>
      <PageHeader
        title="Funnels de conversion"
        subtitle="Analyse detaillee des parcours d'acquisition par segment"
        actions={
          <Button icon={Download} variant="secondary" onClick={handleExport} disabled={funnelData.length === 0}>
            Exporter CSV
          </Button>
        }
      />

      <Stack gap={8}>
        {/* Tab selector */}
        <Tabs value={tab} onChange={setTab}>
          {TABS.map((t) => (
            <Tab key={t.id} value={t.id}>{t.label}</Tab>
          ))}
        </Tabs>

        {/* Funnel chart */}
        <Card className="rounded-2xl">
          <CardHeader>
            <Flex justify="between" align="center">
              <CardTitle className="text-xl font-bold font-display">Funnel {TABS.find((t) => t.id === tab)?.label}</CardTitle>
              {funnelData.length > 0 && (
                <Badge color="primary" className="text-lg font-semibold px-4 py-1">Conversion globale : {conversionRate}%</Badge>
              )}
            </Flex>
          </CardHeader>
          <CardContent className="p-6">
            {funnelData.length > 0 ? (
              <FunnelChart data={funnelData} height={320} />
            ) : (
              <EmptyState
                title="Aucun candidat dans le pipeline"
                description="Les donnees du funnel s'afficheront lorsque des candidats seront presents."
              />
            )}
          </CardContent>
        </Card>

        {/* Touchpoints + Timing (reference data, always shown) */}
        <Grid cols={2} gap={8}>
          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="text-xl font-bold font-display">Touchpoints par etape</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <Stack gap="lg">
                {touchpoints.map((tp, i) => (
                  <Stack key={i} gap="sm">
                    <Strong className="text-lg font-bold">{tp.stage}</Strong>
                    <Flex gap="sm" wrap="wrap">
                      {tp.tools.map((tool, j) => (
                        <Badge key={j} color="blue" className="text-base px-4 py-2">{tool}</Badge>
                      ))}
                    </Flex>
                    {i < touchpoints.length - 1 && <Divider />}
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle className="text-xl font-bold font-display">Delais entre etapes</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <Stack gap="lg">
                {timing.map((t, i) => (
                  <Stack key={i} gap="sm">
                    <Flex justify="between" align="center">
                      <Text className="text-base">{t.stage}</Text>
                      <Strong className="text-xl font-bold">{t.note || `${t.days}j`}</Strong>
                    </Flex>
                    <ProgressBar value={t.days} max={t.max} color="primary" />
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Stack>

      <Toast {...toastProps} />
    </Page>
  );
}
