import React from 'react';
import { Zap, ArrowRight } from 'lucide-react';
import {
  Page, PageHeader, Card, CardHeader, CardTitle, CardContent, Grid, Stack,
  Badge,
  Text, Strong, Caption, Flex, Divider, Collapsible,
  EmptyState,
} from '../../components/ui';

// ── Reference data (configuration, not mock metrics) ────────────────────────

const TRIGGERS = [
  { trigger: 'Formulaire soumis',          action: 'CRM cree + sequence welcome' },
  { trigger: 'Score IA ≥ 75',              action: 'Notification commercial' },
  { trigger: 'Brochure telechargee',       action: 'Tag + email J+1' },
  { trigger: 'Visite candidature ×3',      action: 'Sequence intention forte' },
  { trigger: 'Dossier incomplet >72h',     action: 'Email relance J+3/J+7' },
  { trigger: 'Tag salon scanne',           action: 'Sequence post-salon' },
  { trigger: 'Statut → Admis',             action: 'Sequence onboarding' },
  { trigger: 'Contrat signe',              action: 'Webhook CRM → ERP' },
  { trigger: 'Engagement LinkedIn',        action: 'Lead cree + scoring +10' },
];

const SCORING_FACTORS = [
  { action: 'Visite page programme',     points: '+5' },
  { action: 'Telechargement brochure',   points: '+15' },
  { action: 'Participation JPO',         points: '+30' },
  { action: 'Formulaire soumis',         points: '+25' },
  { action: 'Email ouvert',              points: '+10' },
  { action: 'Email clique',              points: '+20' },
  { action: 'Appel telephonique',        points: '+30' },
  { action: 'Engagement social',         points: '+5' },
];

const RECENCY_MULTIPLIERS = [
  { periode: '<7j',   mult: '×2.0' },
  { periode: '8-30j', mult: '×1.5' },
  { periode: '>30j',  mult: '×0.5' },
];

// ── Component ───────────────────────────────────────────────────────────────

export function MarketingEmailAutomation() {
  return (
    <Page>
      <PageHeader
        title="Email Automation"
        subtitle="Sequences email, triggers automatiques et scoring IA"
      />

      {/* Empty state for sequences (needs email integration) */}
      <EmptyState
        title="Aucune sequence email configuree"
        description="Configurez vos sequences de nurturing avec Sarbacane, Resend ou Mailchimp dans les parametres d'integration."
      />

      {/* ── Triggers + Scoring (reference data) ──────────────── */}
      <Grid cols={2}>
        <Card>
          <CardHeader>
            <CardTitle>Triggers automatiques</CardTitle>
          </CardHeader>
          <CardContent>
            <Stack gap={2}>
              {TRIGGERS.map((t, i) => (
                <Flex
                  key={i}
                  align="center"
                  gap={2}
                  className="rounded px-2 py-1"
                >
                  <Zap size={16} className="flex-shrink-0 text-[var(--accent-warning)]" />
                  <Strong className="flex-shrink-0">{t.trigger}</Strong>
                  <ArrowRight size={16} className="text-[var(--text-muted)] flex-shrink-0" />
                  <Text>{t.action}</Text>
                </Flex>
              ))}
            </Stack>
          </CardContent>
        </Card>

        <Collapsible title="Algorithme de scoring IA" defaultOpen={false}>
          <div className="p-4">
            {/* Formula */}
            <Card className="mb-4">
              <CardContent>
                <Text className="font-mono text-center">
                  Score = Σ(actions × poids) × recency_mult / max × 100
                </Text>
              </CardContent>
            </Card>

            {/* Factors */}
            <Stack gap={2} className="mb-4">
              {SCORING_FACTORS.map((f) => (
                <Flex key={f.action} justify="between" align="center">
                  <Text>{f.action}</Text>
                  <Badge color="blue">{f.points}</Badge>
                </Flex>
              ))}
            </Stack>

            <Divider />

            {/* Recency multipliers */}
            <Stack gap={0} className="mt-3">
              <Caption className="mb-2">Multiplicateurs de recence</Caption>
              {RECENCY_MULTIPLIERS.map((r) => (
                <Flex key={r.periode} justify="between" align="center">
                  <Text>{r.periode}</Text>
                  <Badge color="orange">{r.mult}</Badge>
                </Flex>
              ))}
            </Stack>
          </div>
        </Collapsible>
      </Grid>
    </Page>
  );
}

export default MarketingEmailAutomation;
