import React, { useEffect } from 'react';
import {
  Users, Calendar, MapPin, Clock, FileText, Edit2, User,
  Award, RefreshCw, RotateCcw, XCircle, CheckCircle, Download,
  BookOpen, UserCheck, MessageSquare, HelpCircle, GraduationCap,
  Star, Play,
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { useEntityDetail } from '../../../hooks';
import { useURLTab } from '../../../hooks/useURLState';
import {
  Page, PageHeader, Card, CardContent, Stack, Badge, Text, Muted,
  LoadingState, ContentGrid, ContentRow,
  Tabs, Tab, TabPanel, Button, Divider, EntityLink, Inline,
  EmptyState, Title,
} from '../../../components/ui';
import { generateClassCouncilPV } from '../../../utils/exportUtils';

// Decision metadata
const DECISION_META = {
  honors:           { label: 'Félicitations', variant: 'purple', icon: Award, bg: 'bg-purple-50', text: 'text-purple-700' },
  pass:             { label: 'Passage', variant: 'success', icon: CheckCircle, bg: 'bg-emerald-50', text: 'text-emerald-700' },
  conditional_pass: { label: 'Rattrapage', variant: 'warning', icon: RefreshCw, bg: 'bg-amber-50', text: 'text-amber-700' },
  repeat:           { label: 'Redoublement', variant: 'error', icon: RotateCcw, bg: 'bg-red-50', text: 'text-red-700' },
  exclusion:        { label: 'Exclusion', variant: 'error', icon: XCircle, bg: 'bg-red-50', text: 'text-red-700' },
  warning_academic: { label: 'Avertissement', variant: 'warning', icon: null, bg: 'bg-amber-50', text: 'text-amber-700' },
  pending:          { label: 'En attente', variant: 'default', icon: null, bg: 'bg-gray-50', text: 'text-gray-600' },
};

const STATUS_MAP = {
  scheduled:   { label: 'Planifié', variant: 'info' },
  in_progress: { label: 'En cours', variant: 'warning' },
  completed:   { label: 'Terminé', variant: 'success' },
  cancelled:   { label: 'Annulé', variant: 'default' },
};

function formatDate(d) {
  if (!d) return '-';
  return new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

// Group student cases by decision type
function groupCases(studentCases) {
  const order = ['honors', 'pass', 'conditional_pass', 'repeat', 'exclusion', 'warning_academic', 'pending'];
  const groups = {};
  order.forEach(key => { groups[key] = []; });
  (studentCases || []).forEach(sc => {
    const key = sc.decision || 'pending';
    if (!groups[key]) groups[key] = [];
    groups[key].push(sc);
  });
  return groups;
}

// Section card with large title + icon
function PVSection({ icon: Icon, title, children, accent }) {
  return (
    <Card>
      <CardContent>
        <Stack gap={5}>
          <Inline gap={3} align="center">
            {Icon && (
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${accent || 'bg-[var(--bg-muted)]'}`}>
                <Icon size={18} className={accent ? 'text-white' : 'text-[var(--accent-primary)]'} />
              </div>
            )}
            <Title className="text-lg">{title}</Title>
          </Inline>
          {children}
        </Stack>
      </CardContent>
    </Card>
  );
}

// Stat block for big numbers
function StatBlock({ value, label, icon: Icon, color = 'var(--accent-primary)' }) {
  return (
    <div className="flex flex-col gap-1.5 p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
      {Icon && <Icon size={20} style={{ color }} />}
      <div className="text-3xl font-bold font-display" style={{ color }}>{value}</div>
      <div className="text-sm text-[var(--text-secondary)]">{label}</div>
    </div>
  );
}

// Student row in decision group
function StudentRow({ sc }) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-[var(--border-subtle)] last:border-0">
      <div className="w-8 h-8 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center flex-shrink-0">
        <User size={14} className="text-[var(--text-muted)]" />
      </div>
      <div className="flex-1 min-w-0">
        {sc.studentId ? (
          <EntityLink type="student" id={sc.studentId} label={sc.name} />
        ) : (
          <Text className="font-medium">{sc.name || 'Étudiant'}</Text>
        )}
        {sc.decisionDetails && (
          <div className="text-sm text-[var(--text-secondary)] mt-0.5">{sc.decisionDetails}</div>
        )}
        {sc.conditions?.length > 0 && (
          <div className="text-sm text-[var(--text-muted)] mt-0.5">Conditions : {sc.conditions.join(', ')}</div>
        )}
      </div>
    </div>
  );
}

// Decision group section
function DecisionGroup({ icon: Icon, title, students, variant, bg, text }) {
  if (!students || students.length === 0) return null;
  const meta = DECISION_META[variant] || {};
  return (
    <Card>
      <CardContent>
        <Stack gap={0}>
          <div className={`flex items-center gap-3 py-3 mb-1`}>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${meta.bg || 'bg-[var(--bg-surface)]'}`}>
              {Icon && <Icon size={18} className={meta.text || 'text-[var(--text-primary)]'} />}
            </div>
            <div className="flex-1">
              <Title className="text-base">{title}</Title>
            </div>
            <div className={`px-3 py-1 rounded-full text-sm font-semibold ${meta.bg || 'bg-[var(--bg-surface)]'} ${meta.text || ''}`}>
              {students.length}
            </div>
          </div>
          <Divider />
          <Stack gap={0}>
            {students.map((sc, i) => <StudentRow key={i} sc={sc} />)}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

// Member row in composition
function MemberRow({ name, role, present }) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-[var(--border-subtle)] last:border-0">
      <div className="w-9 h-9 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center flex-shrink-0">
        <User size={16} className="text-[var(--text-muted)]" />
      </div>
      <div className="flex-1">
        <Text className="font-medium">{name}</Text>
        {role && <div className="text-sm text-[var(--text-secondary)]">{role}</div>}
      </div>
      {present !== undefined && (
        <Badge variant={present ? 'success' : 'default'}>{present ? 'Présent' : 'Absent'}</Badge>
      )}
    </div>
  );
}

export default function ClassCouncilDetail() {
  const { entity: council, loading, id, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'classCouncils',
    fetchAction: 'fetchClassCouncils',
  });

  // Force-refresh on every mount so status is always fresh (e.g. after returning from session)
  const fetchClassCouncils = useApiStore(s => s.fetchClassCouncils);
  useEffect(() => {
    fetchClassCouncils({ force: true });
  }, [fetchClassCouncils]);

  const [tab, setTab] = useURLTab('overview');

  if (loading || !council) {
    return <Page><LoadingState message="Chargement du conseil de classe..." /></Page>;
  }

  const statusCfg = STATUS_MAP[council.status] || { label: council.status, variant: 'default' };
  const studentCases = council.studentCases || [];
  const attendees = council.attendees || [];
  const validationCriteria = council.validationCriteria || [];

  // Split attendees by role
  const president = attendees.find(a => a.role === 'president') || council.president;
  const teachers = attendees.filter(a => a.role === 'teacher');
  const delegates = attendees.filter(a => a.role === 'student_delegate');
  const otherMembers = attendees.filter(a => !['president', 'teacher', 'student_delegate'].includes(a.role));

  // Student groups
  const caseGroups = groupCases(studentCases);

  // Minutes data
  const yearReview = council.minutes?.yearReview || [];
  const miscTopics = council.minutes?.miscTopics || [];
  const stats = council.minutes?.promotionStats;

  const handleExport = () => {
    generateClassCouncilPV(council);
  };

  return (
    <Page>
      <PageHeader
        title={council.sessionCode || 'Conseil de Classe'}
        subtitle={`${council.promotionName || ''} — ${council.academicYear || ''} — Semestre ${council.semester || ''}`}
        backAction={() => navigate(-1)}
        actions={
          <Inline gap={2}>
            <Button
              variant="secondary"
              icon={Download}
              onClick={handleExport}
            >
              Générer le PV
            </Button>
            {council.status === 'scheduled' && (
              <Button
                icon={Play}
                variant="primary"
                onClick={() => navigate(`/class-councils/${id}/session`)}
              >
                Démarrer
              </Button>
            )}
            {council.status === 'in_progress' && (
              <Button
                icon={Play}
                variant="primary"
                onClick={() => navigate(`/class-councils/${id}/session`)}
              >
                Reprendre la séance
              </Button>
            )}
            <Button variant="secondary" icon={Edit2} onClick={() => navigate(`/class-councils/${id}/edit`)}>
              Modifier
            </Button>
          </Inline>
        }
      />

      <Card>
        <Tabs value={tab} onChange={setTab}>
          <Tab value="overview" icon={FileText}>Vue générale</Tab>
          <Tab value="composition" icon={UserCheck} count={attendees.length}>Composition</Tab>
          <Tab value="students" icon={GraduationCap} count={studentCases.length}>Étudiants</Tab>
          <Tab value="bilan" icon={MessageSquare}>Bilan</Tab>
        </Tabs>
      </Card>

      {/* ── TAB: Vue générale ──────────────────────────────── */}
      <TabPanel value="overview" activeValue={tab}>
        <Stack gap={5}>

          {/* Stats bar — always visible */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatBlock
              value={studentCases.length}
              label="Étudiants examinés"
              icon={GraduationCap}
              color="var(--accent-primary)"
            />
            <StatBlock
              value={(caseGroups.pass?.length || 0) + (caseGroups.honors?.length || 0)}
              label="Admis"
              icon={CheckCircle}
              color="#10b981"
            />
            <StatBlock
              value={caseGroups.conditional_pass?.length || 0}
              label="Rattrapages"
              icon={RefreshCw}
              color="#f59e0b"
            />
            <StatBlock
              value={(caseGroups.repeat?.length || 0) + (caseGroups.exclusion?.length || 0)}
              label="Non admis"
              icon={XCircle}
              color="#ef4444"
            />
          </div>

          {/* Informations de séance */}
          <PVSection icon={Calendar} title="Informations de séance" accent="bg-[var(--accent-primary)]">
            <Inline gap={2} wrap>
              <Badge variant={statusCfg.variant} size="lg">{statusCfg.label}</Badge>
              {council.semester && <Badge variant="info">Semestre {council.semester}</Badge>}
            </Inline>
            <ContentGrid cols={2}>
              <ContentRow label="Promotion">
                {council.promotionId ? (
                  <EntityLink type="promotion" id={council.promotionId} label={council.promotionName} />
                ) : (
                  <Text>{council.promotionName || '-'}</Text>
                )}
              </ContentRow>
              <ContentRow label="Programme">
                <Text>{council.program || '-'}</Text>
              </ContentRow>
              <ContentRow label="Année académique">
                <Text>{council.academicYear || '-'}</Text>
              </ContentRow>
              <ContentRow label="Date" icon={Calendar}>
                <Text>{formatDate(council.scheduledDate)}</Text>
              </ContentRow>
              <ContentRow label="Heure de début" icon={Clock}>
                <Text>{council.startTime || '-'}</Text>
              </ContentRow>
              <ContentRow label="Heure de fin" icon={Clock}>
                <Text>{council.endTime || '-'}</Text>
              </ContentRow>
              <ContentRow label="Lieu" icon={MapPin}>
                <Text>{council.location || '-'}</Text>
              </ContentRow>
            </ContentGrid>
          </PVSection>

          {/* Validation criteria */}
          {validationCriteria.length > 0 && (
            <PVSection icon={BookOpen} title="Critères de validation">
              <Stack gap={3}>
                {validationCriteria.map((c, i) => (
                  <div key={i} className="flex items-center gap-3 py-2 border-b border-[var(--border-subtle)] last:border-0">
                    <Text className="flex-1">{c.label}</Text>
                    {c.value && (
                      <span className="px-3 py-1 rounded-lg bg-[var(--bg-surface)] text-sm font-semibold text-[var(--text-primary)] border border-[var(--border-subtle)]">
                        {c.value}
                      </span>
                    )}
                  </div>
                ))}
              </Stack>
              <Divider />
              <Stack gap={2}>
                <Text className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wide">Décisions possibles</Text>
                <Inline gap={2} wrap>
                  {Object.entries(DECISION_META).filter(([k]) => k !== 'pending').map(([key, meta]) => (
                    <Badge key={key} variant={meta.variant}>{meta.label}</Badge>
                  ))}
                </Inline>
              </Stack>
            </PVSection>
          )}

          {/* PV minutes summary */}
          {council.minutes?.summary && (
            <PVSection icon={FileText} title="Résumé du PV">
              <Text className="text-base leading-relaxed">{council.minutes.summary}</Text>
              {council.minutes.recordedBy && (
                <Muted className="text-sm">
                  Rédigé par {council.minutes.recordedBy}
                  {council.minutes.recordedAt && ` — ${new Date(council.minutes.recordedAt).toLocaleDateString('fr-FR')}`}
                </Muted>
              )}
            </PVSection>
          )}
        </Stack>
      </TabPanel>

      {/* ── TAB: Composition ──────────────────────────────── */}
      <TabPanel value="composition" activeValue={tab}>
        <Stack gap={5}>

          {/* Summary stat */}
          <div className="grid grid-cols-3 gap-4">
            <StatBlock value={president ? 1 : 0} label="Président" icon={Star} color="var(--accent-primary)" />
            <StatBlock value={teachers.length} label="Enseignants" icon={UserCheck} color="#10b981" />
            <StatBlock value={delegates.length} label="Délégués étudiants" icon={GraduationCap} color="#8b5cf6" />
          </div>

          {/* President */}
          <PVSection icon={Star} title="Président de séance" accent="bg-[var(--accent-primary)]">
            {president ? (
              <MemberRow name={president.name || president} role="Président" present={president.present} />
            ) : (
              <Muted>Non renseigné</Muted>
            )}
          </PVSection>

          {/* Teachers */}
          <PVSection icon={UserCheck} title={`Personnel enseignant${teachers.length > 0 ? ` (${teachers.length})` : ''}`}>
            {teachers.length > 0 ? (
              <Stack gap={0}>
                {teachers.map((t, i) => (
                  <MemberRow key={i} name={t.name} present={t.present} />
                ))}
              </Stack>
            ) : (
              <Muted>Aucun enseignant enregistré</Muted>
            )}
          </PVSection>

          {/* Student delegates */}
          <PVSection icon={GraduationCap} title={`Délégués étudiants${delegates.length > 0 ? ` (${delegates.length})` : ''}`}>
            {delegates.length > 0 ? (
              <Stack gap={0}>
                {delegates.map((d, i) => (
                  <MemberRow key={i} name={d.name} />
                ))}
              </Stack>
            ) : (
              <Muted>Aucun délégué enregistré</Muted>
            )}
          </PVSection>

          {/* Other members */}
          {otherMembers.length > 0 && (
            <PVSection icon={Users} title="Autres membres">
              <Stack gap={0}>
                {otherMembers.map((m, i) => (
                  <MemberRow
                    key={i}
                    name={m.name}
                    role={m.role === 'director' ? 'Directeur' : m.role === 'daf' ? 'DAF' : m.role === 'pedagogue' ? 'Pédagogue' : m.role}
                    present={m.present}
                  />
                ))}
              </Stack>
            </PVSection>
          )}
        </Stack>
      </TabPanel>

      {/* ── TAB: Étudiants ──────────────────────────────── */}
      <TabPanel value="students" activeValue={tab}>
        {studentCases.length === 0 ? (
          <EmptyState
            icon={GraduationCap}
            title="Aucun étudiant examiné"
            description="Les délibérations n'ont pas encore été saisies pour ce conseil."
          />
        ) : (
          <Stack gap={4}>
            {/* Decision summary bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Object.entries(DECISION_META).filter(([k]) => k !== 'pending' && caseGroups[k]?.length > 0).map(([key, meta]) => (
                <div key={key} className={`flex items-center gap-3 p-4 rounded-2xl ${meta.bg}`}>
                  {meta.icon && <meta.icon size={20} className={meta.text} />}
                  <div>
                    <div className={`text-2xl font-bold font-display ${meta.text}`}>{caseGroups[key].length}</div>
                    <div className={`text-xs font-medium ${meta.text} opacity-80`}>{meta.label}</div>
                  </div>
                </div>
              ))}
            </div>

            <DecisionGroup
              icon={Award}
              title="Félicitations"
              students={caseGroups.honors}
              variant="honors"
            />
            <DecisionGroup
              icon={CheckCircle}
              title="Passage en année supérieure"
              students={caseGroups.pass}
              variant="pass"
            />
            <DecisionGroup
              icon={RefreshCw}
              title="Rattrapage — cas particuliers"
              students={caseGroups.conditional_pass}
              variant="conditional_pass"
            />
            <DecisionGroup
              icon={RotateCcw}
              title="Redoublement"
              students={caseGroups.repeat}
              variant="repeat"
            />
            <DecisionGroup
              icon={XCircle}
              title="Exclusion"
              students={caseGroups.exclusion}
              variant="exclusion"
            />
            <DecisionGroup
              icon={HelpCircle}
              title="Avertissement / En attente"
              students={[...caseGroups.warning_academic, ...caseGroups.pending]}
              variant="pending"
            />
          </Stack>
        )}
      </TabPanel>

      {/* ── TAB: Bilan ──────────────────────────────────── */}
      <TabPanel value="bilan" activeValue={tab}>
        {!council.minutes?.generalObservations && yearReview.length === 0 && miscTopics.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="Bilan non saisi"
            description="Clôturez le conseil pour renseigner cette section."
          />
        ) : (
          <Stack gap={5}>
            {/* General observations */}
            {council.minutes?.generalObservations && (
              <PVSection icon={MessageSquare} title="Bilan de l'année">
                <Text className="text-base leading-relaxed">{council.minutes.generalObservations}</Text>
              </PVSection>
            )}

            {/* Year review per member */}
            {yearReview.length > 0 && (
              <PVSection icon={Users} title="Commentaires des membres">
                <Stack gap={0}>
                  {yearReview.map((entry, i) => (
                    <div key={i} className="py-4 border-b border-[var(--border-subtle)] last:border-0">
                      <Inline gap={2} className="mb-2">
                        <Text className="font-semibold">{entry.memberName}</Text>
                        {entry.role && <Badge variant="default">{entry.role}</Badge>}
                      </Inline>
                      <Text className="text-base leading-relaxed text-[var(--text-secondary)]">{entry.comment}</Text>
                    </div>
                  ))}
                </Stack>
              </PVSection>
            )}

            {/* Misc topics */}
            {miscTopics.length > 0 && (
              <PVSection icon={HelpCircle} title="Questions diverses">
                <Stack gap={0}>
                  {miscTopics.map((topic, i) => (
                    <div key={i} className="py-4 border-b border-[var(--border-subtle)] last:border-0">
                      <Text className="font-semibold mb-1">{topic.subject}</Text>
                      {topic.decision && (
                        <Text className="text-base text-[var(--text-secondary)]">{topic.decision}</Text>
                      )}
                    </div>
                  ))}
                </Stack>
              </PVSection>
            )}

            {/* Recommendations */}
            {council.minutes?.recommendations?.length > 0 && (
              <PVSection icon={FileText} title="Recommandations">
                <Stack gap={3}>
                  {council.minutes.recommendations.map((r, i) => (
                    <div key={i} className="flex gap-3 py-2 border-b border-[var(--border-subtle)] last:border-0">
                      <div className="w-6 h-6 rounded-full bg-[var(--accent-primary)] text-white flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                        {i + 1}
                      </div>
                      <Text className="text-base leading-relaxed">{r}</Text>
                    </div>
                  ))}
                </Stack>
              </PVSection>
            )}
          </Stack>
        )}
      </TabPanel>
    </Page>
  );
}
