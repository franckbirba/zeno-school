import React, { useEffect, useMemo, useState } from 'react';
import {
  Mail, Phone, MapPin, Calendar, Edit2, Eye,
  Users, BookOpen, ArrowRight,
  GraduationCap, TrendingUp, TrendingDown, Minus,
  MessageSquare, FolderOpen, CreditCard, Shield, UserCheck,
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { useAuthStore } from '../../../store/authStore';
import { useEntityDetail, useURLTab } from '../../../hooks';
import { formatPhone } from '../../../utils/format';
import PedagogicalRecord from '../analytics/PedagogicalRecord';
import StudentChatHistory from './components/StudentChatHistory';
import { apiService } from '../../../services/apiService';
import {
  Page,
  PageHeader,
  Card,
  CardContent,
  Stack,
  Flex,
  ContentGrid,
  LabelValue,
  InfoRow,
  Title,
  Muted,
  Badge,
  Button,
  IconButton,
  Avatar,
  ProgressBar,
  CircularProgress,
  LoadingState,
  Divider,
  Strong,
  Text,
  Inline,
  Tabs,
  Tab,
  SparkLine,
  EmptyState,
  EntityLink,
} from '../../../components/ui';

// === HELPERS ===
function getStatusConfig(status) {
  return {
    active: { label: 'Actif', variant: 'success' },
    inactive: { label: 'Inactif', variant: 'default' },
    suspended: { label: 'Suspendu', variant: 'warning' },
    abandoned: { label: 'Abandon', variant: 'error' },
    withdrawn: { label: 'Démission', variant: 'error' },
    transferred: { label: 'Transféré', variant: 'info' },
    excluded: { label: 'Exclu', variant: 'error' },
    graduated: { label: 'Diplômé', variant: 'success' },
    deferred: { label: 'Report', variant: 'warning' },
  }[status] || { label: status, variant: 'default' };
}

function getTuitionConfig(status) {
  return {
    paid: { label: 'Solde', variant: 'success' },
    partial: { label: 'Partiel', variant: 'warning' },
    late: { label: 'En retard', variant: 'error' },
  }[status] || { label: status, variant: 'default' };
}

// === COMPACT TREND INDICATOR ===
function TrendIndicator({ data, label }) {
  if (!data || data.length < 2) return null;
  const last = data[data.length - 1];
  const prev = data[data.length - 2];
  const diff = last - prev;
  const isUp = diff > 0;
  const isDown = diff < 0;
  const Icon = isUp ? TrendingUp : isDown ? TrendingDown : Minus;
  const color = isUp ? 'text-[var(--dash-emerald)]' : isDown ? 'text-[var(--dash-rose)]' : 'text-[var(--text-tertiary)]';

  return (
    <Flex align="center" gap="xs">
      <Icon size={14} className={color} />
      <span className={`text-xs font-medium ${color}`}>
        {isUp ? '+' : ''}{diff.toFixed(1)}{label}
      </span>
    </Flex>
  );
}

// === HERO STAT PILL ===
function HeroStat({ label, value, sub, color, sparkData, sparkColor, trendLabel }) {
  return (
    <Stack gap={1} className="flex-1 text-center py-4 px-3 rounded-2xl bg-[var(--bg-base)]">
      <Text className={`text-2xl font-display font-bold tabular-nums leading-none ${color || 'text-[var(--text-primary)]'}`}>
        {value}{sub && <span className="text-sm font-normal text-[var(--text-tertiary)] ml-0.5">{sub}</span>}
      </Text>
      <Text className="text-xs uppercase tracking-wider font-medium text-[var(--text-tertiary)]">{label}</Text>
      {sparkData && sparkData.length >= 2 && (
        <Flex align="center" justify="center" gap="xs" className="mt-1">
          <SparkLine data={sparkData} width={48} height={16} color={sparkColor || 'var(--accent-primary)'} />
          <TrendIndicator data={sparkData} label={trendLabel} />
        </Flex>
      )}
    </Stack>
  );
}

// === PROFIL TAB ===
function ProfilTab({ student, promotion, canSeeFinance, creditProgress, tuitionConfig, formatCurrency }) {
  const remainingTuition = (student.tuitionTotal || 0) - (student.tuitionPaid || 0);
  const paymentPercent = student.tuitionTotal > 0
    ? Math.round((student.tuitionPaid / student.tuitionTotal) * 100) : 0;

  return (
    <ContentGrid columns={2}>
      {/* Left Column */}
      <Stack gap={6}>
        {/* Personal Info + Emergency Contact */}
        <Card>
          <CardContent>
            <Stack gap={5}>
              <Title className="text-lg">Informations personnelles</Title>
              <Stack gap={4}>
                <InfoRow icon={Mail}>{student.email}</InfoRow>
                <InfoRow icon={Phone}>{student.phone ? formatPhone(student.phone) : '—'}</InfoRow>
                <InfoRow icon={MapPin}>{student.address || '—'}</InfoRow>
                <InfoRow icon={Calendar}>
                  {student.birthDate
                    ? `Ne(e) le ${new Date(student.birthDate).toLocaleDateString('fr-FR')}`
                    : '—'}
                </InfoRow>
              </Stack>
              <Divider />
              <Stack gap={2}>
                <Flex gap={2} align="center">
                  <Shield size={14} className="text-[var(--text-tertiary)]" />
                  <Muted className="text-sm font-medium uppercase tracking-wider">Contact d'urgence</Muted>
                </Flex>
                <Text className="text-base pl-5">{student.emergencyContact || 'Non renseigne'}</Text>
              </Stack>
            </Stack>
          </CardContent>
        </Card>

        {/* Status History */}
        {student.statusHistory && student.statusHistory.length > 0 && (
          <Card>
            <CardContent>
              <Stack gap={5}>
                <Title className="text-lg">Historique des statuts</Title>
                <Stack gap={0} className="divide-y divide-[var(--border-secondary)]">
                  {student.statusHistory
                    .slice()
                    .sort((a, b) => new Date(b.date) - new Date(a.date))
                    .map((entry, i) => {
                      const prevStatus = getStatusConfig(entry.previousStatus);
                      const newStatus = getStatusConfig(entry.status);
                      return (
                        <Flex key={i} gap={3} align="center" className="py-4 first:pt-0 last:pb-0">
                          {entry.previousStatus && (
                            <>
                              <Badge variant={prevStatus.variant} size="lg">{prevStatus.label}</Badge>
                              <ArrowRight size={16} className="text-[var(--text-tertiary)]" />
                            </>
                          )}
                          <Badge variant={newStatus.variant} size="lg">{newStatus.label}</Badge>
                          <Text className="ml-auto text-[var(--text-secondary)]">
                            {new Date(entry.date).toLocaleDateString('fr-FR', {
                              day: 'numeric', month: 'short', year: 'numeric',
                            })}
                          </Text>
                        </Flex>
                      );
                    })}
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        )}
      </Stack>

      {/* Right Column */}
      <Stack gap={6}>
        {/* Financial — visual meter */}
        {canSeeFinance ? (
          <Card>
            <CardContent>
              <Stack gap={5}>
                <Flex justify="between" align="center">
                  <Flex gap={2} align="center">
                    <CreditCard size={18} className="text-[var(--text-secondary)]" />
                    <Title className="text-lg">Situation financiere</Title>
                  </Flex>
                  <Badge variant={remainingTuition <= 0 ? 'success' : 'error'} size="lg">
                    {remainingTuition <= 0 ? 'Solde' : `${paymentPercent}% paye`}
                  </Badge>
                </Flex>

                {/* Visual payment bar */}
                <div className="rounded-xl overflow-hidden">
                  <div className="flex h-3">
                    <div
                      className="bg-[var(--accent-success)] transition-all duration-500"
                      style={{ width: `${paymentPercent}%` }}
                    />
                    <div
                      className="bg-[var(--accent-error)]/20"
                      style={{ width: `${100 - paymentPercent}%` }}
                    />
                  </div>
                </div>

                {/* Amount breakdown */}
                <div className="grid grid-cols-2 gap-4">
                  <Stack gap={1} className="p-4 rounded-xl bg-[var(--bg-base)]">
                    <Muted className="text-xs uppercase tracking-wider">Paye</Muted>
                    <Strong className="text-lg tabular-nums text-[var(--accent-success)]">
                      {formatCurrency(student.tuitionPaid || 0)}
                    </Strong>
                  </Stack>
                  <Stack gap={1} className="p-4 rounded-xl bg-[var(--bg-base)]">
                    <Muted className="text-xs uppercase tracking-wider">Reste</Muted>
                    <Strong className={`text-lg tabular-nums ${remainingTuition > 0 ? 'text-[var(--accent-error)]' : 'text-[var(--accent-success)]'}`}>
                      {formatCurrency(remainingTuition)}
                    </Strong>
                  </Stack>
                </div>

                <Muted className="text-sm text-center">
                  Scolarite totale: <Strong className="text-sm">{formatCurrency(student.tuitionTotal || 0)}</Strong>
                </Muted>
              </Stack>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent>
              <Stack gap={3}>
                <Title className="text-lg">Paiement</Title>
                <LabelValue horizontal label="Statut" value={<Badge variant={tuitionConfig.variant} size="lg">{tuitionConfig.label}</Badge>} />
              </Stack>
            </CardContent>
          </Card>
        )}
      </Stack>
    </ContentGrid>
  );
}

// === NOTES TAB (grades + competencies) ===
function NotesTab({ student, studentId, promotion, grades, cursus }) {
  const competenciesBlock = useMemo(() => {
    const studentCursus = promotion
      ? cursus.find(c => String(c._id || c.id) === String(promotion.cursusId))
      : null;
    const competencies = studentCursus?.competencies || [];
    if (competencies.length === 0) return null;

    const studentGrades = grades.filter(g => g.studentId === studentId && g.competencyScores?.length > 0);
    const compAgg = {};
    competencies.forEach(comp => {
      const compId = String(comp._id);
      const scores = [];
      let validatedCount = 0;
      studentGrades.forEach(g => {
        const cs = g.competencyScores.find(s => s.competencyId === compId);
        if (cs?.score != null) {
          scores.push(cs.score);
          if (cs.validated) validatedCount++;
        }
      });
      compAgg[compId] = {
        code: comp.code, name: comp.name,
        threshold: comp.validationThreshold ?? 10,
        scores,
        avg: scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : null,
        validated: validatedCount, total: scores.length,
      };
    });
    const hasAnyScore = Object.values(compAgg).some(d => d.scores.length > 0);
    if (!hasAnyScore) return null;

    return { competencies, compAgg };
  }, [promotion, cursus, grades, studentId]);

  return (
    <Stack gap={6}>
      <PedagogicalRecord
        studentId={student._id || student.id}
        studentName={`${student.firstName} ${student.lastName}`}
        initialTab="grades"
      />

      {competenciesBlock && (
        <Card>
          <CardContent>
            <Stack gap={5}>
              <Title className="text-lg">Competences</Title>
              <Stack gap={4}>
                {competenciesBlock.competencies.map(comp => {
                  const data = competenciesBlock.compAgg[String(comp._id)];
                  if (!data || data.scores.length === 0) return null;
                  const isValid = data.avg != null && data.avg >= data.threshold;
                  return (
                    <Stack key={String(comp._id)} gap={2}>
                      <Flex justify="between" align="center">
                        <Inline gap={2}>
                          <Badge variant="default" className="font-mono">{data.code}</Badge>
                          <Text className="truncate">{data.name}</Text>
                        </Inline>
                        <Inline gap={2}>
                          <Strong className={isValid ? 'text-[var(--accent-success)]' : 'text-[var(--accent-error)]'}>
                            {data.avg.toFixed(1)}/20
                          </Strong>
                          <Badge variant={isValid ? 'success' : 'error'}>
                            {data.validated}/{data.total}
                          </Badge>
                        </Inline>
                      </Flex>
                      <ProgressBar value={data.avg || 0} max={20} color={isValid ? 'success' : 'danger'} />
                    </Stack>
                  );
                })}
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      )}
    </Stack>
  );
}

// === BINOMES TAB ===
function BinomesTab({ studentId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!studentId) return;
    apiService.getStudentBinomes(studentId)
      .then(d => setData(d))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [studentId]);

  if (loading) return <LoadingState message="Chargement des binomes..." />;
  if (!data || !data.partners || data.partners.length === 0) {
    return <EmptyState icon={Users} title="Aucun binome" description="Cet etudiant n'a pas encore travaille en equipe sur des projets." />;
  }

  return (
    <Stack gap={4}>
      <Flex justify="between" align="center">
        <Title className="text-lg">Binomes ({data.uniquePartners} partenaires)</Title>
        <Badge variant="default">{data.totalPairs} projets en equipe</Badge>
      </Flex>
      <Stack gap={3}>
        {data.partners.map((partner, i) => (
          <Card key={partner.partnerEmail || i} hover>
            <CardContent className="px-5 py-4">
              <Flex gap={4} align="center">
                <Avatar
                  firstName={partner.partnerName?.split(' ')[0]}
                  lastName={partner.partnerName?.split(' ').slice(1).join(' ')}
                  size="md"
                  generated
                />
                <Stack gap={0.5} className="flex-1 min-w-0">
                  {partner.partnerId
                    ? <EntityLink type="student" id={partner.partnerId} label={partner.partnerName} variant="plain" className="text-base font-medium" />
                    : <Text className="text-base font-medium">{partner.partnerName}</Text>
                  }
                  <Muted className="text-sm">{partner.partnerEmail}</Muted>
                </Stack>
                <Flex gap={2} className="flex-shrink-0">
                  <Badge variant="default">{partner.activities.length} projet{partner.activities.length > 1 ? 's' : ''}</Badge>
                </Flex>
              </Flex>
              {partner.activities.length > 0 && (
                <Flex gap={2} className="mt-3 flex-wrap">
                  {partner.activities.map((act, j) => (
                    <Badge key={j} variant="outline" className="text-xs">{act.name}</Badge>
                  ))}
                </Flex>
              )}
            </CardContent>
          </Card>
        ))}
      </Stack>
    </Stack>
  );
}

// === FLAT TABS CONFIG ===
const PROFILE_TABS = [
  { id: 'profile', label: 'Profil', icon: GraduationCap },
  { id: 'notes', label: 'Notes', icon: BookOpen },
  { id: 'binomes', label: 'Binomes', icon: UserCheck },
  { id: 'carnet', label: 'Carnet', icon: FolderOpen },
  { id: 'messages', label: 'Messages', icon: MessageSquare },
];

// === MAIN COMPONENT ===
export default function StudentProfile() {
  const { entity: student, loading, id: studentId, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'students',
    fetchAction: 'fetchStudents',
  });
  const { promotions, grades, cursus, fetchPromotions, fetchGrades, fetchCursus } = useApiStore();
  const canSeeFinance = useAuthStore(s => s.hasTeam('finance'));
  const [activeTab, setActiveTab] = useURLTab('profile');

  useEffect(() => {
    if (promotions.length === 0) fetchPromotions();
    if (grades.length === 0) fetchGrades();
    if (cursus.length === 0) fetchCursus();
  }, [fetchPromotions, fetchGrades, fetchCursus, promotions.length, grades.length, cursus.length]);

  const formatCurrency = (amount) => new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';

  const trendData = useMemo(() => {
    if (!student) return { gpa: [], attendance: [] };
    const gpaTrend = student.gpaTrend || student.gpaHistory || [];
    const attendanceTrend = student.attendanceTrend || student.attendanceHistory || [];
    const gpaData = gpaTrend.length >= 2
      ? gpaTrend.map(v => typeof v === 'object' ? v.value : v)
      : (student.gpa ? [student.gpa * 0.95, student.gpa * 0.97, student.gpa] : []);
    const attData = attendanceTrend.length >= 2
      ? attendanceTrend.map(v => typeof v === 'object' ? v.value : v)
      : (student.attendanceRate ? [student.attendanceRate * 0.96, student.attendanceRate * 0.98, student.attendanceRate] : []);
    return { gpa: gpaData, attendance: attData };
  }, [student]);

  if (loading || !student) {
    return <Page><LoadingState message="Chargement..." /></Page>;
  }

  const promotion = promotions.find(p => String(p._id || p.id) === String(student.promotionId));
  const isBachelor = promotion?.program?.toLowerCase() === 'bachelor';
  const isEpitech = student.matricule?.endsWith('@epitech.eu');
  const statusConfig = getStatusConfig(student.status);
  const tuitionConfig = getTuitionConfig(student.tuitionStatus);
  const creditProgress = student.totalCredits > 0
    ? Math.round((student.credits / student.totalCredits) * 100) : 0;

  const gpaColor = (student.gpa || 0) >= 3 ? 'text-[var(--dash-emerald)]' : (student.gpa || 0) >= 2 ? 'text-[var(--dash-amber)]' : 'text-[var(--dash-rose)]';
  const attendanceColor = (student.attendanceRate || 0) >= 80 ? 'text-[var(--dash-emerald)]' : (student.attendanceRate || 0) >= 60 ? 'text-[var(--dash-amber)]' : 'text-[var(--dash-rose)]';
  const gpaSparkColor = (student.gpa || 0) >= 2 ? 'var(--dash-emerald)' : 'var(--dash-rose)';
  const attSparkColor = (student.attendanceRate || 0) >= 80 ? 'var(--dash-emerald)' : 'var(--dash-rose)';

  return (
    <Page>
      {/* === PAGE HEADER === */}
      <PageHeader
        title={`${student.firstName} ${student.lastName}`}
        subtitle={
          <Flex gap={2} align="center">
            <Text className="font-mono">{student.matricule}</Text>
            <Text>·</Text>
            <Text>{student.email}</Text>
          </Flex>
        }
        backAction={() => navigate(-1)}
        actions={
          <Flex gap={2}>
            {isEpitech && (
              <Button variant="primary" onClick={() => window.open(`https://intra.epitech.eu/user/${student.matricule}/`, '_blank')} title="Intranet Epitech">
                {'{E}'}
              </Button>
            )}
            {isEpitech && isBachelor && (
              <IconButton icon={Eye} variant="ghost" onClick={() => window.open(`https://sauron.epitest.eu/student/${student.matricule}`, '_blank')} title="Sauron" />
            )}
            <Button variant="secondary" size="lg" icon={Edit2} onClick={() => navigate(`/students/${studentId}/edit`)}>
              Modifier
            </Button>
          </Flex>
        }
      />

      {/* === IDENTITY + STATS HERO === */}
      <Card>
        <CardContent className="px-6 py-6">
          <Stack gap={5}>
            {/* Avatar + Identity + Badges */}
            <Flex gap={5} align="center">
              <Avatar
                firstName={student.firstName}
                lastName={student.lastName}
                src={student.avatarUrl || student.avatar || student.photo}
                generated
                size="2xl"
                shape="circle"
              />
              <Stack gap={2} className="flex-1 min-w-0">
                <Flex gap={2} align="center" className="flex-wrap">
                  <Badge variant={statusConfig.variant} dot size="lg">{statusConfig.label}</Badge>
                  <Badge variant={tuitionConfig.variant} dot size="lg">{tuitionConfig.label}</Badge>
                </Flex>
                {promotion && (
                  <Text className="text-base text-[var(--text-secondary)]">
                    {student.promoName || promotion.name}
                    {promotion.program && <span className="text-[var(--text-tertiary)]"> · {promotion.program}</span>}
                  </Text>
                )}
              </Stack>
            </Flex>

            {/* Stats as rounded pills */}
            <Flex gap={3}>
              <HeroStat
                label="GPA"
                value={(student.gpa || 0).toFixed(2)}
                sub="/20"
                color={gpaColor}
                sparkData={trendData.gpa}
                sparkColor={gpaSparkColor}
                trendLabel="pts"
              />
              <HeroStat
                label="Presence"
                value={`${student.attendanceRate || 0}%`}
                color={attendanceColor}
                sparkData={trendData.attendance}
                sparkColor={attSparkColor}
                trendLabel="%"
              />
              <HeroStat
                label="Credits"
                value={`${student.credits || 0}`}
                sub={`/${student.totalCredits || 180}`}
              />
            </Flex>
          </Stack>
        </CardContent>
      </Card>

      {/* === TAB NAVIGATION === */}
      <Tabs value={activeTab} onChange={setActiveTab}>
        {PROFILE_TABS.map(tab => (
          <Tab key={tab.id} value={tab.id} icon={tab.icon}>{tab.label}</Tab>
        ))}
      </Tabs>

      {/* === TAB CONTENT === */}
      {activeTab === 'profile' && (
        <ProfilTab
          student={student}
          promotion={promotion}
          canSeeFinance={canSeeFinance}
          creditProgress={creditProgress}
          tuitionConfig={tuitionConfig}
          formatCurrency={formatCurrency}
        />
      )}

      {activeTab === 'notes' && (
        <NotesTab
          student={student}
          studentId={studentId}
          promotion={promotion}
          grades={grades}
          cursus={cursus}
        />
      )}

      {activeTab === 'binomes' && (
        <BinomesTab studentId={student._id || student.id} />
      )}

      {activeTab === 'carnet' && (
        <PedagogicalRecord
          studentId={student._id || student.id}
          studentName={`${student.firstName} ${student.lastName}`}
          mode="feed"
        />
      )}

      {activeTab === 'messages' && (
        <StudentChatHistory studentId={student._id || student.id} />
      )}
    </Page>
  );
}
