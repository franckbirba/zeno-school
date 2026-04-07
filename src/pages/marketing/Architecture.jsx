import React from 'react';
import { Database, Globe, BarChart3, Mail, Users, Megaphone, Settings } from 'lucide-react';
import {
  Page, PageHeader, Card, CardHeader, CardTitle, CardDescription, CardContent,
  Grid, Stack, Flex, Inline, Divider, Spacer,
  Badge, StatusBadge, DataTable, VerticalStepper,
  Accordion, Code, Text, Strong, Caption, Small
} from '../../components/ui';

// --- Data Flow Layers ---

const SOURCES = [
  { name: 'Google Analytics 4', badge: 'GA4', variant: 'info' },
  { name: 'Google Ads', badge: 'Ads', variant: 'info' },
  { name: 'Metricool', badge: 'Social', variant: 'primary' },
  { name: 'Salons / Evenements', badge: 'Offline', variant: 'warning' },
  { name: 'Email (Sarbacane / Resend)', badge: 'Email', variant: 'success' },
  { name: 'Parcoursup', badge: 'Edu', variant: 'primary' },
  { name: 'Search Console', badge: 'SEO', variant: 'info' },
];

const TRACKING_LAYER = [
  { name: 'Google Tag Manager', badge: 'GTM', variant: 'info' },
  { name: 'Convention UTM', badge: 'UTM', variant: 'primary' },
  { name: 'Pixels & SDK', badge: 'Pixels', variant: 'warning' },
];

const CRM_LAYER = [
  { name: 'Pipeline Admissions', badge: 'Pipeline', variant: 'success' },
  { name: 'Lead Scoring', badge: 'Score', variant: 'primary' },
  { name: 'Attribution Source', badge: 'Attrib.', variant: 'info' },
];

const ERP_LAYER = [
  { name: 'Dossier Etudiant', badge: 'Dossier', variant: 'success' },
  { name: 'Paiements', badge: 'Finance', variant: 'warning' },
  { name: 'Inscription', badge: 'Admin', variant: 'info' },
];

const ACTIONS_LAYER = [
  { name: 'Sequences Email', badge: 'Nurture', variant: 'success' },
  { name: 'Retargeting Ads', badge: 'Retar.', variant: 'warning' },
  { name: 'Dashboard BI', badge: 'BI', variant: 'info' },
  { name: 'Rapports', badge: 'Reports', variant: 'primary' },
];

// --- Integration Status ---

const INTEGRATIONS = [
  { id: 1, integration: 'Google Analytics 4', method: 'API + GTM', data: 'Sessions, conversions, UTM, evenements', status: 'connected' },
  { id: 2, integration: 'Google Ads', method: 'API Google Ads', data: 'Depenses, clics, CPA, conversions', status: 'connected' },
  { id: 3, integration: 'Metricool', method: 'API / Export CSV', data: 'Reach, engagement, followers par reseau', status: 'to-configure' },
  { id: 4, integration: 'Sarbacane / Resend', method: 'API + Webhooks', data: 'Ouvertures, clics, desabonnements', status: 'connected' },
  { id: 5, integration: 'Search Console', method: 'API Google', data: 'Impressions, clics, CTR, position', status: 'to-configure' },
  { id: 6, integration: 'Parcoursup', method: 'Export manuel', data: 'Voeux, candidatures, admissions', status: 'to-develop' },
  { id: 7, integration: 'Salons', method: 'Saisie manuelle / QR', data: 'Leads collectes, source salon', status: 'to-develop' },
  { id: 8, integration: 'CRM Zeno (Pipeline)', method: 'Interne', data: 'Leads, statuts, scoring, attribution', status: 'connected' },
  { id: 9, integration: 'ERP Zeno', method: 'Interne', data: 'Inscriptions, paiements, dossiers', status: 'connected' },
  { id: 10, integration: 'Looker Studio / BI', method: 'Connecteurs', data: 'Dashboards croises multi-sources', status: 'to-develop' },
];

const STATUS_MAP = {
  'connected': { label: 'Connecte', variant: 'success' },
  'to-configure': { label: 'A configurer', variant: 'warning' },
  'to-develop': { label: 'A developper', variant: 'error' },
};

const INTEGRATION_COLUMNS = [
  { key: 'integration', label: 'Integration', sortable: true, render: (v) => <Strong>{v}</Strong> },
  { key: 'method', label: 'Methode', render: (v) => <Code>{v}</Code> },
  { key: 'data', label: 'Donnees', render: (v) => <Text>{v}</Text> },
  {
    key: 'status', label: 'Statut', sortable: true,
    render: (v) => {
      const cfg = STATUS_MAP[v];
      return <Badge variant={cfg?.variant}>{cfg?.label || v}</Badge>;
    }
  },
];

// --- Data Convergence Steps ---

const CONVERGENCE_STEPS = [
  { label: '1. Visite anonyme', description: 'GA4 capture la session avec UTM source/medium/campaign. GTM declenche les evenements de page.' },
  { label: '2. Engagement', description: 'Evenements GA4 : scroll, clic CTA, telechargement brochure, video vue. Score d\'engagement calcule.' },
  { label: '3. Lead capture', description: 'Soumission formulaire (Fillout/natif). Creation lead dans CRM Zeno avec attribution UTM.' },
  { label: '4. Qualification', description: 'Lead scoring automatique (source + engagement + profil). Passage Lead → Prospect dans le pipeline.' },
  { label: '5. Candidature', description: 'Prospect soumet sa candidature. Dossier cree dans CRM. Evaluation par l\'equipe admissions.' },
  { label: '6. Admission', description: 'Decision d\'admission. Notification au candidat. Transition CRM → ERP pour le dossier administratif.' },
  { label: '7. Inscription', description: 'Paiement des frais, signature du contrat. Dossier etudiant complet dans l\'ERP Zeno.' },
  { label: '8. Etudiant actif', description: 'Acces portail etudiant. Suivi pedagogique, assiduites, notes. Donnees unifiees CRM + ERP.' },
];

// --- KPI Glossary ---

const KPI_DATA = [
  { id: 1, kpi: 'CAC (Cout d\'Acquisition Client)', formula: 'Depenses marketing / Nb inscrits', source: 'Google Ads + CRM + ERP' },
  { id: 2, kpi: 'CPL (Cout par Lead)', formula: 'Depenses marketing / Nb leads generes', source: 'Google Ads + CRM' },
  { id: 3, kpi: 'Taux de conversion Lead → Inscrit', formula: 'Nb inscrits / Nb leads * 100', source: 'CRM + ERP' },
  { id: 4, kpi: 'Taux de conversion Candidat → Admis', formula: 'Nb admis / Nb candidats * 100', source: 'CRM' },
  { id: 5, kpi: 'ROAS (Return on Ad Spend)', formula: 'Revenus generes / Depenses publicitaires', source: 'ERP + Google Ads' },
  { id: 6, kpi: 'Taux d\'engagement social', formula: '(Likes + Comments + Shares) / Reach * 100', source: 'Metricool' },
  { id: 7, kpi: 'Taux d\'ouverture email', formula: 'Emails ouverts / Emails envoyes * 100', source: 'Sarbacane / Resend' },
  { id: 8, kpi: 'Taux de clic email (CTR)', formula: 'Clics / Emails ouverts * 100', source: 'Sarbacane / Resend' },
  { id: 9, kpi: 'Part de trafic organique', formula: 'Sessions organic / Sessions totales * 100', source: 'GA4' },
  { id: 10, kpi: 'Delai moyen Lead → Inscrit', formula: 'Moyenne(date inscription - date lead)', source: 'CRM + ERP' },
];

const KPI_COLUMNS = [
  { key: 'kpi', label: 'KPI', render: (v) => <Strong>{v}</Strong> },
  { key: 'formula', label: 'Formule', render: (v) => <Code>{v}</Code> },
  { key: 'source', label: 'Source de donnees', render: (v) => <Text>{v}</Text> },
];

// --- Tech Stack ---

const TECH_STACK = [
  {
    id: 'tracking',
    title: 'Tracking & Analytics',
    content: (
      <Stack gap={2}>
        <Flex gap={2} wrap>
          <Badge variant="info">Google Analytics 4</Badge>
          <Badge variant="info">Google Tag Manager</Badge>
          <Badge variant="primary">Hotjar (heatmaps)</Badge>
        </Flex>
        <Text>GA4 pour le suivi des sessions et conversions. GTM pour le deploiement centralise des tags. Hotjar pour l'analyse comportementale.</Text>
      </Stack>
    ),
  },
  {
    id: 'acquisition',
    title: 'Acquisition Payante',
    content: (
      <Stack gap={2}>
        <Flex gap={2} wrap>
          <Badge variant="info">Google Ads</Badge>
          <Badge variant="primary">Meta Ads</Badge>
          <Badge variant="warning">LinkedIn Ads</Badge>
          <Badge variant="info">TikTok Ads</Badge>
        </Flex>
        <Text>Google Ads pour le search et display. Meta Ads (Facebook + Instagram) pour le social payant. LinkedIn pour le B2B. TikTok pour la Gen Z.</Text>
      </Stack>
    ),
  },
  {
    id: 'social',
    title: 'Reseaux Sociaux',
    content: (
      <Stack gap={2}>
        <Flex gap={2} wrap>
          <Badge variant="primary">Metricool</Badge>
          <Badge variant="info">Canva</Badge>
          <Badge variant="success">CapCut</Badge>
        </Flex>
        <Text>Metricool pour la planification et l'analytics multi-plateformes. Canva pour la creation graphique. CapCut pour le montage video.</Text>
      </Stack>
    ),
  },
  {
    id: 'seo',
    title: 'SEO & Contenu',
    content: (
      <Stack gap={2}>
        <Flex gap={2} wrap>
          <Badge variant="info">Google Search Console</Badge>
          <Badge variant="primary">Semrush / Ubersuggest</Badge>
          <Badge variant="success">WordPress</Badge>
        </Flex>
        <Text>Search Console pour le suivi du positionnement. Semrush pour la recherche de mots-cles. WordPress pour le blog et les landing pages.</Text>
      </Stack>
    ),
  },
  {
    id: 'email',
    title: 'Email Marketing',
    content: (
      <Stack gap={2}>
        <Flex gap={2} wrap>
          <Badge variant="success">Sarbacane</Badge>
          <Badge variant="info">Resend</Badge>
          <Badge variant="primary">Mailchimp</Badge>
        </Flex>
        <Text>Sarbacane pour les campagnes email et le nurturing. Resend pour les emails transactionnels. Mailchimp en fallback. Routage intelligent via emailService avec webhooks de delivery tracking.</Text>
      </Stack>
    ),
  },
  {
    id: 'crm',
    title: 'CRM & Pipeline',
    content: (
      <Stack gap={2}>
        <Flex gap={2} wrap>
          <Badge variant="success">Zeno CRM</Badge>
          <Badge variant="info">Lead Scoring</Badge>
          <Badge variant="primary">Attribution</Badge>
        </Flex>
        <Text>CRM Zeno integre pour le suivi du pipeline admissions. Scoring automatique base sur la source, l'engagement et le profil. Attribution first-touch et last-touch.</Text>
      </Stack>
    ),
  },
  {
    id: 'erp',
    title: 'ERP & Administration',
    content: (
      <Stack gap={2}>
        <Flex gap={2} wrap>
          <Badge variant="success">Zeno ERP</Badge>
          <Badge variant="warning">Odoo (comptabilite)</Badge>
        </Flex>
        <Text>ERP Zeno pour la gestion des inscriptions, dossiers etudiants et suivi pedagogique. Odoo pour la comptabilite et la facturation.</Text>
      </Stack>
    ),
  },
  {
    id: 'bi',
    title: 'BI & Reporting',
    content: (
      <Stack gap={2}>
        <Flex gap={2} wrap>
          <Badge variant="info">Looker Studio</Badge>
          <Badge variant="primary">Zeno Dashboards</Badge>
          <Badge variant="success">Google Sheets</Badge>
        </Flex>
        <Text>Looker Studio pour les dashboards croises multi-sources. Dashboards integres Zeno pour le suivi operationnel. Google Sheets pour les exports et analyses ad hoc.</Text>
      </Stack>
    ),
  },
];

function LayerCard({ title, description, items, color }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <Flex gap={2} wrap>
          {items.map((item, idx) => (
            <Badge key={idx} variant={item.variant}>{item.badge} — {item.name}</Badge>
          ))}
        </Flex>
      </CardContent>
    </Card>
  );
}

export default function MarketingArchitecture() {
  return (
    <Page>
      <PageHeader
        title="Architecture & Memo"
        subtitle="Architecture des donnees marketing, integrations et glossaire KPI"
      />

      {/* Data Flow Diagram */}
      <Card>
        <CardHeader>
          <CardTitle>Flux de donnees marketing</CardTitle>
          <CardDescription>De la source a l'action : comment les donnees circulent dans l'ecosysteme Epitech Africa</CardDescription>
        </CardHeader>
        <CardContent>
          <Stack gap={4}>
            {/* Row 1: Sources */}
            <Stack gap={2}>
              <Flex gap={2} align="center">
                <Badge variant="info" size="lg">1</Badge>
                <Strong>Sources de donnees</Strong>
              </Flex>
              <Flex gap={2} wrap>
                {SOURCES.map((s, i) => (
                  <Badge key={i} variant={s.variant}>{s.badge} — {s.name}</Badge>
                ))}
              </Flex>
            </Stack>

            <Flex justify="center">
              <Text>↓</Text>
            </Flex>

            {/* Row 2: Tracking */}
            <Stack gap={2}>
              <Flex gap={2} align="center">
                <Badge variant="primary" size="lg">2</Badge>
                <Strong>Couche de tracking</Strong>
              </Flex>
              <Flex gap={2} wrap>
                {TRACKING_LAYER.map((s, i) => (
                  <Badge key={i} variant={s.variant}>{s.badge} — {s.name}</Badge>
                ))}
              </Flex>
            </Stack>

            <Flex justify="center">
              <Text>↓</Text>
            </Flex>

            {/* Row 3: CRM */}
            <Stack gap={2}>
              <Flex gap={2} align="center">
                <Badge variant="success" size="lg">3</Badge>
                <Strong>CRM Zeno</Strong>
              </Flex>
              <Flex gap={2} wrap>
                {CRM_LAYER.map((s, i) => (
                  <Badge key={i} variant={s.variant}>{s.badge} — {s.name}</Badge>
                ))}
              </Flex>
            </Stack>

            <Flex justify="center">
              <Text>↓</Text>
            </Flex>

            {/* Row 4: ERP */}
            <Stack gap={2}>
              <Flex gap={2} align="center">
                <Badge variant="warning" size="lg">4</Badge>
                <Strong>ERP Zeno (Handoff)</Strong>
              </Flex>
              <Flex gap={2} wrap>
                {ERP_LAYER.map((s, i) => (
                  <Badge key={i} variant={s.variant}>{s.badge} — {s.name}</Badge>
                ))}
              </Flex>
            </Stack>

            <Flex justify="center">
              <Text>↓</Text>
            </Flex>

            {/* Row 5: Actions */}
            <Stack gap={2}>
              <Flex gap={2} align="center">
                <Badge variant="error" size="lg">5</Badge>
                <Strong>Actions & Reporting</Strong>
              </Flex>
              <Flex gap={2} wrap>
                {ACTIONS_LAYER.map((s, i) => (
                  <Badge key={i} variant={s.variant}>{s.badge} — {s.name}</Badge>
                ))}
              </Flex>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Integration Status Table */}
      <Card>
        <CardHeader>
          <CardTitle>Statut des integrations</CardTitle>
          <CardDescription>Etat de connexion de chaque source de donnees avec l'ecosysteme Zeno</CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={INTEGRATION_COLUMNS}
            data={INTEGRATIONS}
            pageSize={10}
          />
        </CardContent>
      </Card>

      <Grid columns={2} gap={6}>
        {/* Data Convergence Memo */}
        <Card>
          <CardHeader>
            <CardTitle>Memo : convergence des donnees</CardTitle>
            <CardDescription>Les 8 etapes du parcours de la visite a l'inscription</CardDescription>
          </CardHeader>
          <CardContent>
            <VerticalStepper
              steps={CONVERGENCE_STEPS}
              currentStep={8}
            />
          </CardContent>
        </Card>

        {/* Tech Stack */}
        <Card>
          <CardHeader>
            <CardTitle>Stack technologique recommandee</CardTitle>
            <CardDescription>Outils par domaine pour l'ecosysteme marketing</CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion
              items={TECH_STACK}
              allowMultiple
            />
          </CardContent>
        </Card>
      </Grid>

      {/* KPI Glossary */}
      <Card>
        <CardHeader>
          <CardTitle>Glossaire des KPIs marketing</CardTitle>
          <CardDescription>Indicateurs cles, formules de calcul et sources de donnees</CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={KPI_COLUMNS}
            data={KPI_DATA}
            pageSize={10}
          />
        </CardContent>
      </Card>
    </Page>
  );
}
