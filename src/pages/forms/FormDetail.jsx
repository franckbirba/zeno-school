import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  FileText, Users, Clock, Send, Download, Copy, Edit3, Eye,
  EyeOff, ChevronDown, ChevronRight, CheckCircle,
  BarChart3, Star, Hash, Target, TrendingUp,
} from 'lucide-react';
import apiService from '../../services/apiService';
import {
  Page, PageHeader,
  Card, CardHeader, CardTitle, CardContent,
  Button, Badge, StatCard, StatsGrid,
  Stack, Flex, Inline, ContentGrid, LabelValue, Muted, Text, Strong, Heading, Divider,
  FormField, Input, Textarea, Select, Radio, RadioGroup, Checkbox, CheckboxGroup,
  NumberInput, DateInput,
  Tabs, Tab, TabPanel,
  Table, TableHead, TableBody, TableRow, TableHeader, TableCell,
  EmptyState, LoadingState, useToast,
  BarChart, DonutChart, LineChart, VerticalBarChart,
} from '../../components/ui';
import { useURLTab } from '../../hooks';

// ─── HELPERS ────────────────────────────────────────────────────────

function formatDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatDateTime(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function formatDuration(seconds) {
  if (!seconds) return '-';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return s > 0 ? `${m}m ${s}s` : `${m}m`;
}

const MODE_MAP = {
  form: { label: 'Formulaire', variant: 'info' },
  quiz: { label: 'Quiz', variant: 'warning' },
  survey: { label: 'Enquete', variant: 'violet' },
};

const STATUS_MAP = {
  draft: { label: 'Brouillon', variant: 'default' },
  published: { label: 'Publie', variant: 'success' },
  archived: { label: 'Archive', variant: 'muted' },
};

const CONTEXT_MAP = {
  admission: 'Admission',
  registration: 'Inscription',
  satisfaction: 'Satisfaction',
  campus_life: 'Vie campus',
  feedback: 'Feedback',
  event: 'Evenement',
  nps: 'NPS',
  other: 'Autre',
};

const TARGET_MAP = {
  all: 'Tous',
  candidate: 'Candidats',
  student: 'Etudiants',
  parent: 'Parents',
  partner: 'Partenaires',
  alumni: 'Alumni',
  staff: 'Staff',
};

const FIELD_TYPE_LABELS = {
  text: 'Texte court',
  textarea: 'Texte long',
  email: 'Email',
  phone: 'Telephone',
  number: 'Nombre',
  date: 'Date',
  select: 'Liste deroulante',
  radio: 'Choix unique',
  checkbox: 'Cases a cocher',
  file: 'Fichier',
  url: 'URL',
  rating: 'Note',
  scale: 'Echelle',
  section_header: 'En-tete de section',
  divider: 'Separateur',
  description: 'Description',
  country: 'Pays',
  hidden: 'Champ cache',
};

// Chart colors
const CHART_COLORS = [
  'bg-[var(--accent-primary)]',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-violet-500',
  'bg-rose-500',
  'bg-cyan-500',
  'bg-orange-500',
  'bg-teal-500',
  'bg-indigo-500',
  'bg-pink-500',
];

// ─── ANALYTICS COMPUTATION ──────────────────────────────────────────

function computeDistribution(responses, fieldId, field) {
  const counts = {};
  field.options?.forEach(opt => { counts[opt.label] = 0; });
  responses.forEach(r => {
    const answer = r.answers?.find(a => a.fieldId === fieldId);
    if (answer?.value) {
      const vals = Array.isArray(answer.value) ? answer.value : [answer.value];
      vals.forEach(v => {
        const opt = field.options?.find(o => o.value === v);
        const label = opt?.label || v;
        counts[label] = (counts[label] || 0) + 1;
      });
    }
  });
  return Object.entries(counts).map(([name, value], i) => ({
    label: name,
    value,
    color: CHART_COLORS[i % CHART_COLORS.length],
  }));
}

function computeRatingDistribution(responses, fieldId) {
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  responses.forEach(r => {
    const answer = r.answers?.find(a => a.fieldId === fieldId);
    if (answer?.value && counts[answer.value] !== undefined) {
      counts[answer.value]++;
    }
  });
  return Object.entries(counts).map(([star, count]) => ({
    label: `${star} etoile${star > 1 ? 's' : ''}`,
    value: count,
    color: 'bg-amber-400',
  }));
}

function computeScaleDistribution(responses, fieldId, field) {
  const min = field.scaleMin || 1;
  const max = field.scaleMax || 10;
  const counts = {};
  for (let i = min; i <= max; i++) counts[i] = 0;
  responses.forEach(r => {
    const answer = r.answers?.find(a => a.fieldId === fieldId);
    if (answer?.value != null && counts[answer.value] !== undefined) {
      counts[answer.value]++;
    }
  });
  return Object.entries(counts).map(([val, count]) => ({
    label: String(val),
    value: count,
    color: 'bg-[var(--accent-primary)]',
  }));
}

function computeScoreDistribution(responses) {
  const buckets = { '0-20': 0, '21-40': 0, '41-60': 0, '61-80': 0, '81-100': 0 };
  responses.forEach(r => {
    const score = r.quizResult?.scorePercent ?? r.quizResult?.score;
    if (score == null) return;
    if (score <= 20) buckets['0-20']++;
    else if (score <= 40) buckets['21-40']++;
    else if (score <= 60) buckets['41-60']++;
    else if (score <= 80) buckets['61-80']++;
    else buckets['81-100']++;
  });
  return Object.entries(buckets).map(([label, value]) => ({
    label: label + '%',
    value,
    color: 'bg-[var(--accent-primary)]',
  }));
}

function computeTimelineData(responses) {
  const byDay = {};
  responses.forEach(r => {
    const day = r.submittedAt ? new Date(r.submittedAt).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) : null;
    if (day) byDay[day] = (byDay[day] || 0) + 1;
  });
  return Object.entries(byDay).map(([label, value]) => ({ label, value }));
}

// ─── EXPANDED ROW ───────────────────────────────────────────────────

function ResponseDetails({ response, fields }) {
  if (!response.answers?.length) {
    return <Muted className="px-4 py-3">Aucune reponse enregistree</Muted>;
  }

  return (
    <div className="px-6 py-4 bg-[var(--bg-elevated)]/30 space-y-3">
      {response.answers.map((answer, i) => {
        const field = fields.find(f => f.fieldId === answer.fieldId);
        const label = field?.label || answer.fieldId;
        let displayValue = answer.value;

        if (Array.isArray(displayValue)) {
          if (field?.options) {
            displayValue = displayValue
              .map(v => field.options.find(o => o.value === v)?.label || v)
              .join(', ');
          } else {
            displayValue = displayValue.join(', ');
          }
        } else if (field?.options) {
          const opt = field.options.find(o => o.value === displayValue);
          if (opt) displayValue = opt.label;
        }

        return (
          <div key={i} className="flex gap-4">
            <span className="text-xs font-medium text-[var(--text-secondary)] w-48 shrink-0 pt-0.5">{label}</span>
            <span className="text-sm text-[var(--text-primary)]">{displayValue || <Muted>-</Muted>}</span>
          </div>
        );
      })}
    </div>
  );
}

// ─── FORM FIELD PREVIEW (read-only, renders like the actual form) ────

function FormFieldPreview({ field }) {
  if (field.type === 'section_header') {
    return (
      <Stack gap={0} className="pt-4 pb-1">
        <Heading size="sm" className="uppercase tracking-wide">{field.label}</Heading>
        {field.helpText && <Muted className="text-xs mt-0.5">{field.helpText}</Muted>}
      </Stack>
    );
  }
  if (field.type === 'divider') return <Divider />;
  if (field.type === 'description') return <Muted className="py-1 text-sm">{field.label}</Muted>;

  const required = field.validation?.required || field.required;

  return (
    <FormField label={field.label} required={required} hint={field.helpText}>
      {(field.type === 'text' || field.type === 'email' || field.type === 'phone' || field.type === 'url') && (
        <Input placeholder={field.placeholder || ''} disabled />
      )}
      {field.type === 'number' && (
        <NumberInput placeholder={field.placeholder || ''} disabled />
      )}
      {field.type === 'date' && (
        <DateInput disabled />
      )}
      {field.type === 'textarea' && (
        <Textarea placeholder={field.placeholder || ''} rows={3} disabled />
      )}
      {field.type === 'select' && (
        <Select disabled options={[
          { value: '', label: field.placeholder || '-- Choisir --' },
          ...(field.options || []).map(o => ({ value: o.value, label: o.label })),
        ]} />
      )}
      {field.type === 'radio' && (
        <RadioGroup
          options={(field.options || []).map(o => ({ value: o.value, label: o.label }))}
          value=""
          onChange={() => {}}
        />
      )}
      {(field.type === 'checkbox' || field.type === 'multiselect') && (
        <CheckboxGroup
          options={(field.options || []).map(o => ({ value: o.value, label: o.label }))}
          value={[]}
          onChange={() => {}}
        />
      )}
      {field.type === 'rating' && (
        <Flex gap={1} className="text-2xl text-[var(--text-muted)]">
          {Array.from({ length: 5 }, (_, i) => <span key={i}>★</span>)}
        </Flex>
      )}
      {field.type === 'scale' && (
        <Flex gap={1}>
          {Array.from({ length: (field.scaleMax || 10) - (field.scaleMin || 1) + 1 }, (_, i) => (
            <Flex key={i} justify="center" align="center" className="w-9 h-9 rounded-lg text-sm border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
              {i + (field.scaleMin || 1)}
            </Flex>
          ))}
        </Flex>
      )}
      {field.type === 'file' && (
        <Flex align="center" className="px-3 py-2 border border-dashed border-[var(--border-subtle)] rounded text-sm text-[var(--text-muted)]">
          Deposer un fichier ici
        </Flex>
      )}
      {field.type === 'country' && (
        <Select disabled options={[{ value: '', label: 'Selectionner un pays...' }]} />
      )}
    </FormField>
  );
}

// ─── MAIN COMPONENT ─────────────────────────────────────────────────

export default function FormDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useURLTab('overview');

  const [form, setForm] = useState(null);
  const [responses, setResponses] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedRow, setExpandedRow] = useState(null);

  // Fetch form, responses, and analytics
  useEffect(() => {
    if (!id) return;
    setLoading(true);

    Promise.all([
      apiService.get(`/forms/${id}`).catch(() => null),
      apiService.get(`/forms/${id}/responses`, { page: 1, limit: 500 }).catch(() => ({ data: [] })),
      apiService.get(`/forms/${id}/analytics`).catch(() => null),
    ]).then(([formData, responsesData, analyticsData]) => {
      if (formData && !formData.error) setForm(formData);
      const respList = Array.isArray(responsesData) ? responsesData : responsesData?.data || [];
      setResponses(respList);
      if (analyticsData && !analyticsData.error) setAnalytics(analyticsData);
    }).finally(() => setLoading(false));
  }, [id]);

  // All fields across all pages
  const allFields = useMemo(() => {
    if (!form?.pages) return [];
    return form.pages.flatMap(p => p.fields || []);
  }, [form]);

  const isQuizMode = form?.mode === 'quiz';
  const totalFields = allFields.filter(f => !['section_header', 'divider', 'description'].includes(f.type)).length;
  const completeResponses = responses.filter(r => r.status === 'complete' || r.status === 'completed');
  const partialResponses = responses.filter(r => r.status === 'partial');
  const completionRate = responses.length > 0
    ? Math.round((completeResponses.length / responses.length) * 100)
    : 0;

  // Avg time
  const avgTime = useMemo(() => {
    if (analytics?.timeStats?.avgTime) return analytics.timeStats.avgTime;
    const times = responses.filter(r => r.timeSpent).map(r => r.timeSpent);
    if (times.length === 0) return 0;
    return Math.round(times.reduce((a, b) => a + b, 0) / times.length);
  }, [responses, analytics]);

  // Export responses as JSON
  const exportResponses = useCallback(() => {
    const blob = new Blob([JSON.stringify(responses, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `responses-${form?.title || id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Export telecharge', 'success');
  }, [responses, form, id, showToast]);

  // Duplicate form
  const duplicateForm = useCallback(async () => {
    try {
      const payload = { ...form, title: `${form.title} (copie)`, status: 'draft' };
      delete payload._id;
      delete payload.createdAt;
      delete payload.updatedAt;
      const saved = await apiService.post('/forms', payload);
      showToast('Formulaire duplique', 'success');
      navigate(`/forms/${saved._id}/edit`);
    } catch {
      showToast('Erreur lors de la duplication', 'error');
    }
  }, [form, navigate, showToast]);

  // Toggle publish
  const togglePublish = useCallback(async () => {
    const newStatus = form.status === 'published' ? 'draft' : 'published';
    try {
      const updated = await apiService.put(`/forms/${id}`, { ...form, status: newStatus });
      setForm(updated);
      showToast(newStatus === 'published' ? 'Formulaire publie' : 'Formulaire depublie', 'success');
    } catch {
      showToast('Erreur lors de la mise a jour', 'error');
    }
  }, [form, id, showToast]);

  if (loading) return <LoadingState message="Chargement du formulaire..." />;
  if (!form) return <EmptyState icon={FileText} title="Formulaire introuvable" description="Ce formulaire n'existe pas ou a ete supprime." />;

  const modeInfo = MODE_MAP[form.mode] || MODE_MAP.form;
  const statusInfo = STATUS_MAP[form.status] || STATUS_MAP.draft;

  return (
    <Page>
      <PageHeader
        title={form.title || 'Sans titre'}
        subtitle={form.description}
        icon={FileText}
        backPath="/forms"
        actions={
          <Flex gap={2}>
            <Badge variant={modeInfo.variant}>{modeInfo.label}</Badge>
            <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
            <Button variant="outline" size="sm" onClick={() => navigate(`/forms/${id}/edit`)}>
              <Edit3 size={18} /> Modifier
            </Button>
          </Flex>
        }
      />

      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tab value="overview">Apercu</Tab>
        <Tab value="responses">Reponses ({responses.length})</Tab>
        <Tab value="analytics">Analytique</Tab>

        {/* ═══════════ OVERVIEW TAB ═══════════ */}
        <TabPanel value="overview">
          <Stack gap={4}>
            {/* Stats */}
            <StatsGrid>
              <StatCard
                label="Reponses totales"
                value={analytics?.totalResponses ?? responses.length}
                icon={Users}
              />
              <StatCard
                label="Taux de completion"
                value={`${analytics?.completionRate ?? completionRate}%`}
                icon={CheckCircle}
              />
              <StatCard
                label="Temps moyen"
                value={formatDuration(avgTime)}
                icon={Clock}
              />
              <StatCard
                label="Champs"
                value={totalFields}
                icon={Hash}
              />
            </StatsGrid>

            {/* Form info (compact) + actions */}
            <Card>
              <CardContent>
                <Flex justify="between" align="start">
                  <Flex gap={6} className="flex-wrap">
                    <Stack gap={0}>
                      <Muted className="text-xs uppercase tracking-wide">Type</Muted>
                      <Badge variant={modeInfo.variant}>{modeInfo.label}</Badge>
                    </Stack>
                    <Stack gap={0}>
                      <Muted className="text-xs uppercase tracking-wide">Contexte</Muted>
                      <Text className="text-sm">{CONTEXT_MAP[form.context] || form.context || '-'}</Text>
                    </Stack>
                    <Stack gap={0}>
                      <Muted className="text-xs uppercase tracking-wide">Cible</Muted>
                      <Text className="text-sm">{TARGET_MAP[form.targetRole] || form.targetRole || '-'}</Text>
                    </Stack>
                    <Stack gap={0}>
                      <Muted className="text-xs uppercase tracking-wide">Affichage</Muted>
                      <Text className="text-sm">{form.displayMode === 'typeform' ? 'Typeform' : 'Classique'}</Text>
                    </Stack>
                    <Stack gap={0}>
                      <Muted className="text-xs uppercase tracking-wide">Pages</Muted>
                      <Text className="text-sm">{form.pages?.length || 1}</Text>
                    </Stack>
                    <Stack gap={0}>
                      <Muted className="text-xs uppercase tracking-wide">Cree le</Muted>
                      <Text className="text-sm">{formatDate(form.createdAt)}</Text>
                    </Stack>
                  </Flex>
                  <Inline gap={2}>
                    <Button variant="ghost" size="sm" onClick={duplicateForm}>
                      <Copy size={18} /> Dupliquer
                    </Button>
                    <Button variant="ghost" size="sm" onClick={togglePublish}>
                      {form.status === 'published' ? <><EyeOff size={18} /> Depublier</> : <><Send size={18} /> Publier</>}
                    </Button>
                    {responses.length > 0 && (
                      <Button variant="ghost" size="sm" onClick={exportResponses}>
                        <Download size={18} /> Exporter
                      </Button>
                    )}
                  </Inline>
                </Flex>
              </CardContent>
            </Card>

            {/* Live form preview (read-only) */}
            {form.pages?.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle icon={Eye}>Apercu du formulaire</CardTitle>
                </CardHeader>
                <CardContent>
                  <Stack gap={4} className="max-w-2xl">
                    {form.pages.map((page, pageIndex) => (
                      <React.Fragment key={pageIndex}>
                        {form.pages.length > 1 && (
                          <Flex align="center" gap="sm" className="py-2 px-3 bg-[var(--bg-elevated)] rounded">
                            <Badge variant="secondary">Page {pageIndex + 1}</Badge>
                            <Strong className="text-sm">{page.title || `Page ${pageIndex + 1}`}</Strong>
                          </Flex>
                        )}
                        {(page.fields || []).map((field, fieldIndex) => (
                          <FormFieldPreview key={fieldIndex} field={field} />
                        ))}
                      </React.Fragment>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            )}

            {/* Quiz-specific info */}
            {isQuizMode && form.quiz && (
              <Card>
                <CardHeader>
                  <CardTitle icon={Star}>Configuration Quiz</CardTitle>
                </CardHeader>
                <CardContent>
                  <ContentGrid columns={4}>
                    <LabelValue label="Duree" value={formatDuration(form.quiz.duration)} />
                    <LabelValue label="Score de passage" value={`${form.quiz.passingScore}%`} />
                    <LabelValue label="Tentatives max" value={form.quiz.maxAttempts || 'Illimite'} />
                    <LabelValue label="Correction" value={form.quiz.showCorrectAnswers ? 'Affichee' : 'Masquee'} />
                  </ContentGrid>
                </CardContent>
              </Card>
            )}
          </Stack>
        </TabPanel>

        {/* ═══════════ RESPONSES TAB ═══════════ */}
        <TabPanel value="responses">
          <Stack gap={4}>
            {/* Export bar */}
            {responses.length > 0 && (
              <Flex justify="between" align="center">
                <Text className="text-sm text-[var(--text-secondary)]">
                  {responses.length} reponse{responses.length !== 1 ? 's' : ''} au total
                  {partialResponses.length > 0 && ` (dont ${partialResponses.length} partielle${partialResponses.length !== 1 ? 's' : ''})`}
                </Text>
                <Button variant="outline" size="sm" onClick={exportResponses}>
                  <Download size={18} /> Exporter JSON
                </Button>
              </Flex>
            )}

            {responses.length === 0 ? (
              <Card>
                <CardContent className="p-8">
                  <EmptyState
                    icon={Users}
                    title="Aucune reponse"
                    description="Ce formulaire n'a pas encore recu de reponse."
                  />
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableHeader className="w-8" />
                        <TableHeader>Repondant</TableHeader>
                        <TableHeader>Date</TableHeader>
                        <TableHeader>Statut</TableHeader>
                        <TableHeader>Duree</TableHeader>
                        {isQuizMode && <TableHeader>Score</TableHeader>}
                        {isQuizMode && <TableHeader>Resultat</TableHeader>}
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {responses.map((response) => {
                        const isExpanded = expandedRow === (response._id || response.id);
                        const respondentName = response.respondent?.name
                          || (response.respondent?.firstName && `${response.respondent.firstName} ${response.respondent.lastName || ''}`.trim())
                          || response.respondent?.email
                          || 'Anonyme';
                        const isComplete = response.status === 'complete' || response.status === 'completed';
                        const score = response.quizResult?.scorePercent ?? response.quizResult?.score;
                        const passed = response.quizResult?.passed;

                        return (
                          <React.Fragment key={response._id || response.id}>
                            <TableRow
                              className="cursor-pointer hover:bg-[var(--bg-elevated)]/50"
                              onClick={() => setExpandedRow(isExpanded ? null : (response._id || response.id))}
                            >
                              <TableCell className="w-8">
                                {isExpanded
                                  ? <ChevronDown size={18} className="text-[var(--text-muted)]" />
                                  : <ChevronRight size={18} className="text-[var(--text-muted)]" />
                                }
                              </TableCell>
                              <TableCell>
                                <Strong>{respondentName}</Strong>
                              </TableCell>
                              <TableCell>{formatDateTime(response.submittedAt || response.createdAt)}</TableCell>
                              <TableCell>
                                <Badge variant={isComplete ? 'success' : 'warning'} size="sm">
                                  {isComplete ? 'Complet' : 'Partiel'}
                                </Badge>
                              </TableCell>
                              <TableCell>{formatDuration(response.timeSpent)}</TableCell>
                              {isQuizMode && (
                                <TableCell>
                                  {score != null ? <Strong>{Math.round(score)}%</Strong> : <Muted>-</Muted>}
                                </TableCell>
                              )}
                              {isQuizMode && (
                                <TableCell>
                                  {passed != null ? (
                                    <Badge variant={passed ? 'success' : 'error'} size="sm">
                                      {passed ? 'Reussi' : 'Echoue'}
                                    </Badge>
                                  ) : <Muted>-</Muted>}
                                </TableCell>
                              )}
                            </TableRow>
                            {isExpanded && (
                              <TableRow>
                                <TableCell colSpan={isQuizMode ? 7 : 5} className="p-0">
                                  <ResponseDetails response={response} fields={allFields} />
                                </TableCell>
                              </TableRow>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}
          </Stack>
        </TabPanel>

        {/* ═══════════ ANALYTICS TAB ═══════════ */}
        <TabPanel value="analytics">
          <Stack gap={4}>
            {responses.length === 0 ? (
              <Card>
                <CardContent className="p-8">
                  <EmptyState
                    icon={BarChart3}
                    title="Pas encore de donnees"
                    description="Les statistiques apparaitront une fois les premieres reponses recues."
                  />
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Response timeline */}
                <Card>
                  <CardHeader>
                    <CardTitle icon={TrendingUp}>Timeline des reponses</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <LineChart
                      data={computeTimelineData(responses)}
                      title="Reponses par jour"
                      height={180}
                    />
                  </CardContent>
                </Card>

                {/* Quiz-specific analytics */}
                {isQuizMode && (
                  <ContentGrid columns={2}>
                    <Card>
                      <CardHeader>
                        <CardTitle icon={BarChart3}>Distribution des scores</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <VerticalBarChart
                          data={computeScoreDistribution(responses)}
                          title="Repartition par tranche"
                          height={180}
                        />
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader>
                        <CardTitle icon={Target}>Reussite / Echec</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <DonutChart
                          data={[
                            {
                              label: 'Reussi',
                              value: responses.filter(r => r.quizResult?.passed).length,
                              color: 'bg-emerald-500',
                            },
                            {
                              label: 'Echoue',
                              value: responses.filter(r => r.quizResult && !r.quizResult.passed).length,
                              color: 'bg-rose-500',
                            },
                          ]}
                          title="Taux de reussite"
                          size={140}
                        />
                      </CardContent>
                    </Card>
                    {analytics?.quizStats && (
                      <Card className="col-span-2">
                        <CardContent className="p-4">
                          <ContentGrid columns={4}>
                            <LabelValue label="Score moyen" value={`${Math.round(analytics.quizStats.avgScore || 0)}%`} />
                            <LabelValue label="Score max" value={`${Math.round(analytics.quizStats.maxScore || 0)}%`} />
                            <LabelValue label="Score min" value={`${Math.round(analytics.quizStats.minScore || 0)}%`} />
                            <LabelValue label="Taux de reussite" value={`${Math.round(analytics.quizStats.passRate || 0)}%`} />
                          </ContentGrid>
                        </CardContent>
                      </Card>
                    )}
                  </ContentGrid>
                )}

                {/* Field-by-field distributions */}
                <Card>
                  <CardHeader>
                    <CardTitle icon={BarChart3}>Analyse par champ</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Stack gap={4}>
                      {allFields
                        .filter(f => !['section_header', 'divider', 'description'].includes(f.type))
                        .map((field) => {
                          const hasOptions = ['select', 'multiselect', 'radio', 'checkbox'].includes(field.type);
                          const isRating = field.type === 'rating';
                          const isScale = field.type === 'scale';
                          const responseCount = responses.filter(r =>
                            r.answers?.some(a => a.fieldId === field.fieldId && a.value != null && a.value !== '')
                          ).length;

                          return (
                            <div key={field.fieldId} className="border border-[var(--border-subtle)] rounded-lg p-4">
                              <Flex justify="between" align="center" className="mb-3">
                                <div>
                                  <Strong className="text-sm">{field.label}</Strong>
                                  <Muted className="ml-2 text-xs">{responseCount} reponse{responseCount !== 1 ? 's' : ''}</Muted>
                                </div>
                                <Badge variant="default" size="xs">{field.type}</Badge>
                              </Flex>

                              {hasOptions && (
                                <DonutChart
                                  data={computeDistribution(responses, field.fieldId, field)}
                                  size={120}
                                />
                              )}

                              {isRating && (
                                <BarChart
                                  data={computeRatingDistribution(responses, field.fieldId)}
                                />
                              )}

                              {isScale && (
                                <BarChart
                                  data={computeScaleDistribution(responses, field.fieldId, field)}
                                />
                              )}

                              {!hasOptions && !isRating && !isScale && (
                                <Muted className="text-xs">
                                  {responseCount} reponse{responseCount !== 1 ? 's' : ''} textuelles
                                </Muted>
                              )}
                            </div>
                          );
                        })}
                    </Stack>
                  </CardContent>
                </Card>
              </>
            )}
          </Stack>
        </TabPanel>
      </Tabs>
    </Page>
  );
}
