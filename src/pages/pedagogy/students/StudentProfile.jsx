import React, { useEffect } from 'react';
import {
  Mail, Phone, MapPin, Calendar, AlertTriangle, Edit2, Eye,
  Users, DollarSign, TrendingUp, Target, BookOpen, ExternalLink, ClipboardList,
  History, ArrowRight
} from 'lucide-react';
import { useApiStore } from '../../../store/apiStore';
import { useAuthStore } from '../../../store/authStore';
import { useEntityDetail } from '../../../hooks';
import { formatPhone } from '../../../utils/format';
import {
  Page,
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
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
  LoadingState,
  EntityLink,
  Divider,
  MiniDatasetSection,
  Strong,
  Text,
  Inline,
} from '../../../components/ui';

/**
 * StudentProfile - Clean detail page following Dataset principles
 * Uses generic components with EntityLink for deep-linking
 */
export default function StudentProfile() {
  const { entity: student, loading, id: studentId, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'students',
    fetchAction: 'fetchStudents',
  });
  const { promotions, grades, cursus, fetchPromotions, fetchGrades, fetchCursus } = useApiStore();
  const canSeeFinance = useAuthStore(s => s.hasTeam('finance'));

  useEffect(() => {
    if (promotions.length === 0) fetchPromotions();
    if (grades.length === 0) fetchGrades();
    if (cursus.length === 0) fetchCursus();
  }, [fetchPromotions, fetchGrades, fetchCursus, promotions.length, grades.length, cursus.length]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';
  };

  const getStatusConfig = (status) => ({
    active: { label: 'Actif', variant: 'success' },
    inactive: { label: 'Inactif', variant: 'default' },
    suspended: { label: 'Suspendu', variant: 'warning' },
    abandoned: { label: 'Abandon', variant: 'error' },
    withdrawn: { label: 'Demission', variant: 'error' },
    transferred: { label: 'Transfere', variant: 'info' },
    excluded: { label: 'Exclu', variant: 'error' },
    graduated: { label: 'Diplome', variant: 'success' },
    deferred: { label: 'Report', variant: 'warning' },
  }[status] || { label: status, variant: 'default' });

  const getTuitionConfig = (status) => ({
    paid: { label: 'Solde', variant: 'success' },
    partial: { label: 'Partiel', variant: 'warning' },
    late: { label: 'En retard', variant: 'error' },
  }[status] || { label: status, variant: 'default' });

  if (loading || !student) {
    return (
      <Page>
        <LoadingState message="Chargement..." />
      </Page>
    );
  }

  const promotion = promotions.find(p => String(p._id || p.id) === String(student.promotionId));
  const isBachelor = promotion?.program?.toLowerCase() === 'bachelor';
  const isEpitech = student.matricule?.endsWith('@epitech.eu');

  const statusConfig = getStatusConfig(student.status);
  const tuitionConfig = getTuitionConfig(student.tuitionStatus);
  const remainingTuition = student.tuitionTotal - student.tuitionPaid;
  const creditProgress = student.totalCredits > 0
    ? Math.round((student.credits / student.totalCredits) * 100)
    : 0;

  return (
    <Page>
      <PageHeader
        title={`${student.firstName} ${student.lastName}`}
        subtitle={
          <Flex gap={2} align="center">
            <Text className="font-mono">{student.matricule}</Text>
            <Text>·</Text>
            <Text>{student.email}</Text>
          </Flex>
        }
        backAction={() => navigate('/students')}
        actions={
          <Flex gap={2}>
            {isEpitech && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => window.open(`https://intra.epitech.eu/user/${student.matricule}/`, '_blank')}
                title="Intranet Epitech"
              >
                {'{E}'}
              </Button>
            )}
            {isEpitech && isBachelor && (
              <IconButton
                icon={Eye}
                variant="ghost"
                size="sm"
                onClick={() => window.open(`https://sauron.epitest.eu/student/${student.matricule}`, '_blank')}
                title="Sauron"
              />
            )}
            <Button
              variant="secondary"
              icon={Edit2}
              onClick={() => navigate(`/students/${studentId}/edit`)}
            >
              Modifier
            </Button>
          </Flex>
        }
      />

      {/* Header Card - Identity & Quick Stats */}
      <Card>
        <CardContent>
          <Flex gap={4} align="start">
            <Avatar
              firstName={student.firstName}
              lastName={student.lastName}
              size="lg"
              shape="square"
            />
            <Stack gap={3} className="flex-1">
              <Flex justify="between" align="start">
                <Flex gap={2}>
                  <Badge variant={statusConfig.variant} dot>{statusConfig.label}</Badge>
                  <Badge variant={tuitionConfig.variant} dot>{tuitionConfig.label}</Badge>
                </Flex>
              </Flex>

              {/* Quick Stats Row */}
              <Flex gap={6}>
                <LabelValue label="GPA" value={student.gpa?.toFixed(2) || '0.00'} />
                <LabelValue label="Presence" value={`${student.attendanceRate || 0}%`} />
                <LabelValue label="Credits" value={`${student.credits || 0}/${student.totalCredits || 180}`} />
                <LabelValue
                  label="Promotion"
                  value={
                    student.promotionId ? (
                      <EntityLink
                        type="promotion"
                        id={student.promotionId}
                        label={student.promoName}
                        variant="subtle"
                      />
                    ) : (
                      student.promoName || '—'
                    )
                  }
                />
              </Flex>
            </Stack>
          </Flex>
        </CardContent>
      </Card>

      {/* Content Grid - 2 columns */}
      <ContentGrid columns={2}>
        {/* Left Column */}
        <Stack gap={4}>
          {/* Personal Info */}
          <Card>
            <CardHeader>
              <CardTitle icon={Users}>Informations personnelles</CardTitle>
            </CardHeader>
            <CardContent>
              <Stack gap={3}>
                <InfoRow icon={Mail}>{student.email}</InfoRow>
                <InfoRow icon={Phone}>{student.phone ? formatPhone(student.phone) : '—'}</InfoRow>
                <InfoRow icon={MapPin}>{student.address || '—'}</InfoRow>
                <InfoRow icon={Calendar}>
                  {student.birthDate
                    ? `Ne(e) le ${new Date(student.birthDate).toLocaleDateString('fr-FR')}`
                    : '—'}
                </InfoRow>
              </Stack>
            </CardContent>
          </Card>

          {/* Emergency Contact */}
          <Card>
            <CardHeader>
              <CardTitle icon={AlertTriangle}>Contact d'urgence</CardTitle>
            </CardHeader>
            <CardContent>
              <Muted>{student.emergencyContact || 'Non renseigne'}</Muted>
            </CardContent>
          </Card>

          {/* Status History */}
          {student.statusHistory && student.statusHistory.length > 0 && (
            <MiniDatasetSection
              title="Historique des statuts"
              icon={History}
              emptyTitle="Aucun historique"
              data={student.statusHistory
                .slice()
                .sort((a, b) => new Date(b.date) - new Date(a.date))}
              showAddButton={false}
              renderItem={(entry) => {
                const prevStatus = getStatusConfig(entry.previousStatus);
                const newStatus = getStatusConfig(entry.status);
                return (
                  <Stack gap={1}>
                    <Flex gap={2} align="center">
                      {entry.previousStatus && (
                        <>
                          <Badge variant={prevStatus.variant} className="text-xs">
                            {prevStatus.label}
                          </Badge>
                          <ArrowRight size={12} className="text-[var(--text-muted)]" />
                        </>
                      )}
                      <Badge variant={newStatus.variant} className="text-xs">
                        {newStatus.label}
                      </Badge>
                      <Muted className="text-xs ml-auto">
                        {new Date(entry.date).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </Muted>
                    </Flex>
                    {entry.reason && (
                      <Muted className="text-sm">{entry.reason}</Muted>
                    )}
                    {entry.changedBy && (
                      <Muted className="text-xs">par {entry.changedBy}</Muted>
                    )}
                  </Stack>
                );
              }}
            />
          )}
        </Stack>

        {/* Right Column */}
        <Stack gap={4}>
          {/* Academic Progress */}
          <Card>
            <CardHeader>
              <CardTitle icon={TrendingUp}>Progression academique</CardTitle>
            </CardHeader>
            <CardContent>
              <Stack gap={4}>
                <Flex justify="between" align="center">
                  <Muted>Credits ECTS valides</Muted>
                  <Title className="font-mono">{student.credits || 0} / {student.totalCredits || 180}</Title>
                </Flex>
                <ProgressBar
                  value={student.credits || 0}
                  max={student.totalCredits || 180}
                  color="primary"
                />
                <Muted className="text-xs text-right">{creditProgress}% complete</Muted>
              </Stack>
            </CardContent>
          </Card>

          {/* Competency Summary */}
          {(() => {
            // Find student's cursus via promotion
            const studentCursus = promotion
              ? cursus.find(c => String(c._id || c.id) === String(promotion.cursusId))
              : null;
            const competencies = studentCursus?.competencies || [];

            if (competencies.length === 0) return null;

            // Aggregate competency scores across all grades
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
                code: comp.code,
                name: comp.name,
                threshold: comp.validationThreshold ?? 10,
                scores,
                avg: scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : null,
                validated: validatedCount,
                total: scores.length,
              };
            });

            const hasAnyScore = Object.values(compAgg).some(d => d.scores.length > 0);

            return (
              <Card>
                <CardHeader>
                  <CardTitle icon={Target}>Competences</CardTitle>
                </CardHeader>
                <CardContent>
                  {!hasAnyScore ? (
                    <Muted className="text-sm">Aucune note par competence disponible.</Muted>
                  ) : (
                    <Stack gap={3}>
                      {competencies.map(comp => {
                        const data = compAgg[String(comp._id)];
                        if (!data || data.scores.length === 0) return null;
                        const isValid = data.avg != null && data.avg >= data.threshold;

                        return (
                          <Stack key={String(comp._id)} gap={1}>
                            <Flex justify="between" align="center">
                              <Inline gap={2}>
                                <Badge variant="default" className="font-mono text-xs">{data.code}</Badge>
                                <Muted className="text-sm truncate">{data.name}</Muted>
                              </Inline>
                              <Inline gap={2}>
                                <Strong className={`text-sm ${isValid ? 'text-[var(--accent-success)]' : 'text-[var(--accent-error)]'}`}>
                                  {data.avg.toFixed(1)}/20
                                </Strong>
                                <Badge variant={isValid ? 'success' : 'error'} className="text-[10px]">
                                  {data.validated}/{data.total}
                                </Badge>
                              </Inline>
                            </Flex>
                            <ProgressBar
                              value={data.avg || 0}
                              max={20}
                              color={isValid ? 'success' : 'error'}
                            />
                          </Stack>
                        );
                      })}
                    </Stack>
                  )}
                </CardContent>
              </Card>
            );
          })()}

          {/* Financial — full details restricted to finance team / admin / director */}
          {canSeeFinance ? (
            <Card>
              <CardHeader>
                <CardTitle icon={DollarSign}>Situation financiere</CardTitle>
              </CardHeader>
              <CardContent>
                <Stack gap={3}>
                  <LabelValue horizontal label="Scolarite totale" value={formatCurrency(student.tuitionTotal || 0)} />
                  <LabelValue horizontal label="Montant paye" value={formatCurrency(student.tuitionPaid || 0)} />
                  <Divider />
                  <LabelValue
                    horizontal
                    label="Reste a payer"
                    value={
                      <Text className={remainingTuition > 0 ? 'text-[var(--accent-error)]' : 'text-[var(--accent-success)]'}>
                        {formatCurrency(remainingTuition)}
                      </Text>
                    }
                  />
                  <ProgressBar
                    value={student.tuitionPaid || 0}
                    max={student.tuitionTotal || 1}
                    color={remainingTuition > 0 ? 'warning' : 'success'}
                  />
                </Stack>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle icon={DollarSign}>Paiement</CardTitle>
              </CardHeader>
              <CardContent>
                <LabelValue horizontal label="Statut" value={<Badge variant={tuitionConfig.variant}>{tuitionConfig.label}</Badge>} />
              </CardContent>
            </Card>
          )}
        </Stack>
      </ContentGrid>

      {/* Related Datasets - Deep Links */}
      <Card>
        <CardHeader>
          <CardTitle icon={ExternalLink}>Liens rapides</CardTitle>
        </CardHeader>
        <CardContent>
          <Flex gap={3} wrap>
            <Button
              variant="primary-solid"
              icon={ClipboardList}
              onClick={() => navigate(`/students/${studentId}/pedagogical`)}
            >
              Carnet Pedagogique
            </Button>
            {student.promotionId && (
              <Button
                variant="secondary"
                icon={Users}
                onClick={() => navigate(`/promotions/${student.promotionId}`)}
              >
                Voir la promotion
              </Button>
            )}
            <Button
              variant="secondary"
              icon={Target}
              onClick={() => navigate(`/projects?student=${studentId}`)}
            >
              Projets
            </Button>
            <Button
              variant="secondary"
              icon={BookOpen}
              onClick={() => navigate(`/grades?student=${studentId}`)}
            >
              Notes
            </Button>
          </Flex>
        </CardContent>
      </Card>
    </Page>
  );
}
