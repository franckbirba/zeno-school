import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageSquare,
  AlertTriangle,
  UserX,
  Calendar,
  Users,
  Plus,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  Award,
  ClipboardCheck,
  Scale,
  Play,
  Timer,
  Gavel,
  AlertOctagon,
  History,
  MapPin,
} from 'lucide-react';
import apiService from '../../../services/apiService';
import { useURLTab, useURLFilter } from '../../../hooks/useURLState';
import StudentChatHistory from '../students/components/StudentChatHistory';
import {
  Card,
  CardContent,
  Stack,
  Flex,
  Badge,
  Button,
  Muted,
  Text,
  Strong,
  Title,
  LoadingState,
  ProgressBar,
  ContentGrid,
  LabelValue,
  MiniDatasetSection,
  EntityLink,
  IconButton,
  StatCard,
  StatsGrid,
  TabList,
  TabItem,
  EmptyState,
} from '../../../components/ui';
import CarnetComposer from './CarnetComposer';
import CarnetTimeline from './CarnetTimeline';
import CarnetSidebar from './CarnetSidebar';
import CarnetFilterBar from './CarnetFilterBar';
import { buildFeedEntries, FILTER_GROUPS } from './carnet-constants';

// === CONSTANTS ===
const COMMENT_CATEGORIES = {
  general: { label: 'General', variant: 'default' },
  academic: { label: 'Académique', variant: 'info' },
  behavior: { label: 'Comportement', variant: 'purple' },
  progress: { label: 'Progrès', variant: 'success' },
  warning: { label: 'Avertissement', variant: 'warning' },
  positive: { label: 'Positif', variant: 'success' },
};

const SANCTION_TYPES = {
  warning: { label: 'Avertissement', variant: 'warning' },
  exclusion_temporary: { label: 'Exclusion temporaire', variant: 'error' },
  exclusion_definitive: { label: 'Exclusion definitive', variant: 'error' },
  work_service: { label: 'Travail d\'interet general', variant: 'info' },
  other: { label: 'Autre', variant: 'default' },
};

const CONVOCATION_TYPES = {
  disciplinary: { label: 'Disciplinaire', variant: 'error' },
  academic: { label: 'Académique', variant: 'info' },
  administrative: { label: 'Administratif', variant: 'default' },
  orientation: { label: 'Orientation', variant: 'purple' },
  other: { label: 'Autre', variant: 'default' },
};

const ALERT_TYPES = {
  attendance: { label: 'Assiduité', icon: Calendar, variant: 'warning' },
  grades: { label: 'Notes', icon: FileText, variant: 'info' },
  behavior: { label: 'Comportement', icon: AlertCircle, variant: 'error' },
  health: { label: 'Sante', icon: AlertTriangle, variant: 'warning' },
  financial: { label: 'Financier', icon: AlertCircle, variant: 'warning' },
  social: { label: 'Social', icon: Users, variant: 'purple' },
  other: { label: 'Autre', icon: AlertCircle, variant: 'default' },
};

const TRACKING_TYPES = {
  meeting: { label: 'Reunion', variant: 'info' },
  tutoring: { label: 'Tutorat', variant: 'purple' },
  counseling: { label: 'Accompagnement', variant: 'success' },
  mentoring: { label: 'Mentorat', variant: 'purple' },
  workshop: { label: 'Atelier', variant: 'info' },
  other: { label: 'Autre', variant: 'default' },
};

const TIG_STATUS = {
  assigned: { label: 'Assigne', variant: 'info' },
  in_progress: { label: 'En cours', variant: 'warning' },
  completed: { label: 'Termine', variant: 'success' },
  cancelled: { label: 'Annule', variant: 'default' },
};

const COUNCIL_DECISIONS = {
  pass: { label: 'Passage', variant: 'success', icon: CheckCircle },
  repeat: { label: 'Redoublement', variant: 'error', icon: History },
  conditional_pass: { label: 'Passage conditionnel', variant: 'warning', icon: AlertCircle },
  honors: { label: 'Felicitations', variant: 'purple', icon: Award },
  warning_academic: { label: 'Avertissement travail', variant: 'warning', icon: AlertTriangle },
  no_action: { label: 'Sans suite', variant: 'default', icon: CheckCircle },
  warning: { label: 'Avertissement', variant: 'warning', icon: AlertTriangle },
  blame: { label: 'Blame', variant: 'warning', icon: AlertOctagon },
  temporary_exclusion: { label: 'Exclusion temporaire', variant: 'error', icon: Clock },
  definitive_exclusion: { label: 'Exclusion definitive', variant: 'error', icon: UserX },
  tig: { label: 'TIG', variant: 'info', icon: ClipboardCheck },
  other: { label: 'Autre', variant: 'default', icon: FileText },
};

const TABS = [
  { id: 'grades', label: 'Notes', icon: Award },
  { id: 'comments', label: 'Commentaires', icon: MessageSquare },
  { id: 'communication', label: 'Communication', icon: MessageSquare },
  { id: 'sanctions', label: 'Sanctions', icon: UserX },
  { id: 'tig', label: 'TIG', icon: ClipboardCheck },
  { id: 'decisions', label: 'Decisions', icon: Scale },
  { id: 'convocations', label: 'Convocations', icon: Calendar },
  { id: 'alerts', label: 'Alertes', icon: AlertTriangle },
  { id: 'tracking', label: 'Suivi', icon: Users },
];

// === MINI-DATASET COMPONENTS ===

function GradesSection({ grades }) {
  // Split module-level grades from activity-level grades
  // Deduplicate by moduleCode: keep only one grade per module (prefer [Module Final Grade] or latest)
  const { moduleGrades, activityGrades } = useMemo(() => {
    if (!grades?.length) return { moduleGrades: [], activityGrades: [] };

    const withLetter = grades.filter(g => g.letterGrade);
    const withoutLetter = grades.filter(g => !g.letterGrade && g.score != null);

    // Group by moduleCode, keep the best representative per module
    const moduleMap = new Map();
    withLetter.forEach(g => {
      const key = g.moduleCode || g.moduleId;
      if (!key) return;
      const existing = moduleMap.get(key);
      if (!existing) {
        moduleMap.set(key, g);
      } else {
        // Prefer [Module Final Grade] entries, then latest
        const isModuleFinal = g.evaluationName?.includes('[Module Final Grade]');
        const existingIsModuleFinal = existing.evaluationName?.includes('[Module Final Grade]');
        if (isModuleFinal && !existingIsModuleFinal) {
          moduleMap.set(key, g);
        } else if (!isModuleFinal && existingIsModuleFinal) {
          // keep existing
        } else if ((g.updatedAt || g.date) > (existing.updatedAt || existing.date)) {
          moduleMap.set(key, g);
        }
      }
    });

    return {
      moduleGrades: Array.from(moduleMap.values()),
      activityGrades: withoutLetter,
    };
  }, [grades]);

  const avgGrade = moduleGrades.length > 0
    ? moduleGrades.reduce((acc, g) => acc + (parseFloat(g.finalGrade) || 0), 0) / moduleGrades.length
    : 0;
  const validatedModules = moduleGrades.filter(g => ['A', 'B', 'C', 'Acquis'].includes(g.letterGrade)).length;

  const gradeBadgeStyles = {
    'A': { bg: 'rgba(64, 192, 87, 0.12)', color: 'var(--accent-success)' },
    'B': { bg: 'rgba(77, 171, 247, 0.12)', color: 'var(--accent-info)' },
    'C': { bg: 'rgba(245, 159, 0, 0.12)', color: 'var(--accent-warning)' },
    'D': { bg: 'rgba(245, 159, 0, 0.15)', color: 'var(--accent-warning)' },
    'Echec': { bg: 'rgba(250, 82, 82, 0.12)', color: 'var(--accent-error)' },
  };

  const renderModuleGrade = (grade) => {
    const badgeStyle = gradeBadgeStyles[grade.letterGrade] || gradeBadgeStyles['Echec'];
    const isEchec = grade.letterGrade === 'Echec';
    const score = grade.finalGrade != null ? parseFloat(grade.finalGrade) : null;

    return (
      <Flex gap={4} align="center">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.color }}
        >
          <span className={`font-bold ${isEchec ? 'text-xs' : 'text-xl'}`}>{grade.letterGrade}</span>
        </div>
        <Stack gap={0.5} className="flex-1 min-w-0">
          {grade.moduleId
            ? <EntityLink type="module" id={grade.moduleId} label={grade.moduleName || grade.moduleCode} variant="plain" className="text-base font-medium" />
            : <Title className="text-base">{grade.moduleName || grade.moduleCode}</Title>
          }
          <Muted className="text-sm">{grade.moduleCode}{grade.instance ? ` — ${grade.instance}` : ''}</Muted>
        </Stack>
        {score != null && (
          <Text className="font-mono text-lg font-bold tabular-nums flex-shrink-0" style={{ color: badgeStyle.color }}>
            {score.toFixed(1)}<span className="text-sm font-normal text-[var(--text-tertiary)]">/20</span>
          </Text>
        )}
      </Flex>
    );
  };

  const renderActivityGrade = (grade) => {
    const score = grade.score ?? 0;
    const max = grade.maxScore || 100;
    const pct = max > 0 ? Math.min((score / max) * 100, 100) : 0; // Cap percentage for color, not score
    const color = pct >= 50 ? 'var(--accent-success)' : pct >= 25 ? 'var(--accent-warning)' : 'var(--accent-error)';

    return (
      <Flex gap={3} align="center">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 bg-[var(--bg-base)]">
          <span className="font-mono text-sm font-bold" style={{ color }}>{score}</span>
        </div>
        <Stack gap={0} className="flex-1 min-w-0">
          <Text className="text-sm font-medium truncate">{grade.evaluationName || grade.activityName}</Text>
          <Muted className="text-xs">{grade.moduleName || grade.moduleCode}</Muted>
        </Stack>
        <Muted className="text-xs flex-shrink-0 font-mono">/{max}</Muted>
      </Flex>
    );
  };

  const avgColor = avgGrade >= 14 ? 'green' : avgGrade >= 10 ? 'amber' : 'red';
  const validColor = validatedModules > 0 && validatedModules === moduleGrades.length ? 'green' : validatedModules > 0 ? 'blue' : 'gray';

  const hasGrades = (moduleGrades.length + activityGrades.length) > 0;

  return (
    <Stack gap={4}>
      <Title className="text-lg">Notes et resultats</Title>

      {hasGrades && (
        <StatsGrid columns={3}>
          <StatCard icon={Award} label="Moyenne generale" value={avgGrade.toFixed(2)} subValue="/20" color={avgColor} />
          <StatCard icon={CheckCircle} label="Modules valides" value={`${validatedModules}/${moduleGrades.length}`} color={validColor} />
          <StatCard icon={ClipboardCheck} label="Evaluations" value={activityGrades.length} color="purple" />
        </StatsGrid>
      )}

      {!hasGrades ? (
        <EmptyState
          icon={Award}
          title="Aucune note enregistree"
          description="Les notes apparaitront ici une fois les evaluations saisies par les intervenants."
        />
      ) : (
        <Stack gap={5}>
          {/* Module grades */}
          {moduleGrades.length > 0 && (
            <Stack gap={3}>
              <Muted className="text-sm font-medium uppercase tracking-wider">Resultats modules</Muted>
              {moduleGrades.map((grade, i) => (
                <Card key={grade._id || grade.id || `mod-${i}`} hover className="group">
                  <CardContent className="px-5 py-4">
                    {renderModuleGrade(grade)}
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}

          {/* Activity grades */}
          {activityGrades.length > 0 && (
            <Stack gap={3}>
              <Muted className="text-sm font-medium uppercase tracking-wider">Evaluations ({activityGrades.length})</Muted>
              <Card>
                <CardContent className="divide-y divide-[var(--border-secondary)]">
                  {activityGrades.map((grade, i) => (
                    <div key={grade._id || grade.id || `act-${i}`} className="px-4 py-3">
                      {renderActivityGrade(grade)}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </Stack>
          )}
        </Stack>
      )}
    </Stack>
  );
}

function CommentsSection({ comments, studentId }) {
  const renderComment = (comment) => {
    const cat = COMMENT_CATEGORIES[comment.category] || COMMENT_CATEGORIES.general;
    return (
      <Stack gap={3}>
        <Flex justify="between" align="center">
          <Flex gap={2} align="center">
            <Badge variant={cat.variant}>{cat.label}</Badge>
            <Muted className="text-sm">
              {new Date(comment.createdAt).toLocaleDateString('fr-FR')}
            </Muted>
          </Flex>
          <Muted className="text-sm">{comment.author}</Muted>
        </Flex>
        <Text className="text-base">{comment.content}</Text>
      </Stack>
    );
  };

  return (
    <MiniDatasetSection
      title="Commentaires pedagogiques"
      icon={MessageSquare}
      emptyTitle="Aucun commentaire"
      emptyDescription="Ajoutez des observations sur le comportement, la progression ou les difficultes de l'etudiant."
      data={comments}
      renderItem={renderComment}
      addPath={`/students/${studentId}/pedagogical/comments/new`}
      addLabel="Ajouter"
    />
  );
}

function SanctionsSection({ sanctions, studentId }) {
  const renderSanction = (sanction) => {
    const type = SANCTION_TYPES[sanction.type] || SANCTION_TYPES.other;
    return (
      <Stack gap={3}>
        <Flex justify="between" align="start">
          <Stack gap={1}>
            <Flex gap={2} align="center">
              <Title className="text-base">{type.label}</Title>
              <Badge variant={sanction.status === 'active' ? 'error' : 'default'} dot>
                {sanction.status === 'active' ? 'Active' : 'Terminee'}
              </Badge>
            </Flex>
            <Muted className="text-sm">{sanction.reason}</Muted>
          </Stack>
        </Flex>
        {sanction.description && (
          <Muted className="text-base">{sanction.description}</Muted>
        )}
        <Flex gap={4}>
          <Muted className="text-sm flex items-center gap-1">
            <Calendar size={16} />
            {new Date(sanction.startDate).toLocaleDateString('fr-FR')}
          </Muted>
          <Muted className="text-sm">Par {sanction.author}</Muted>
        </Flex>
      </Stack>
    );
  };

  return (
    <MiniDatasetSection
      title="Sanctions disciplinaires"
      icon={UserX}
      emptyTitle="Aucune sanction"
      emptyDescription="Aucune sanction disciplinaire n'a ete prononcee pour cet etudiant."
      data={sanctions}
      renderItem={renderSanction}
      addPath={`/students/${studentId}/pedagogical/sanctions/new`}
      addLabel="Ajouter"
    />
  );
}

function TIGSection({ tigs, studentId, tigTypes, onStartTIG, onCompleteTIG }) {
  const navigate = useNavigate();
  const activeTigs = tigs?.filter(t => t.status !== 'completed' && t.status !== 'cancelled') || [];
  const completedTigs = tigs?.filter(t => t.status === 'completed') || [];

  const renderTIG = (tig) => {
    const status = TIG_STATUS[tig.status] || TIG_STATUS.assigned;
    const progress = tig.hoursRequired ? Math.round((tig.hoursCompleted / tig.hoursRequired) * 100) : 0;
    const tigType = tigTypes?.find(t => t.id === tig.tigType);

    return (
      <Stack gap={4}>
        <Flex justify="between" align="start">
          <Stack gap={1}>
            <Flex gap={2} align="center">
              <Badge variant={status.variant} dot>{status.label}</Badge>
              {tigType && <Muted className="text-sm">{tigType.label}</Muted>}
              {tig.deadline && (
                <Muted className="text-sm flex items-center gap-1">
                  <Clock size={16} />
                  {new Date(tig.deadline).toLocaleDateString('fr-FR')}
                </Muted>
              )}
            </Flex>
            <Title className="text-base">{tig.reason}</Title>
            {tig.notes && <Muted className="text-sm">{tig.notes}</Muted>}
          </Stack>
          <Flex gap={2}>
            {tig.status === 'assigned' && (
              <Button variant="secondary" icon={Play} onClick={() => onStartTIG(tig._id)}>
                Demarrer
              </Button>
            )}
            {(tig.status === 'assigned' || tig.status === 'in_progress') && (
              <Button
                variant="secondary"
                icon={Plus}
                onClick={() => navigate(`/students/${studentId}/pedagogical/tig/${tig._id}/activity`)}
              >
                Activite
              </Button>
            )}
          </Flex>
        </Flex>

        {/* Progress */}
        <Stack gap={1}>
          <Flex justify="between">
            <Muted className="text-sm">Progression</Muted>
            <Muted className="text-sm font-mono">
              {tig.hoursCompleted || 0}h / {tig.hoursRequired}h ({progress}%)
            </Muted>
          </Flex>
          <ProgressBar
            value={tig.hoursCompleted || 0}
            max={tig.hoursRequired || 1}
            color={progress >= 100 ? 'success' : progress > 50 ? 'primary' : 'warning'}
          />
        </Stack>

        {/* Activities */}
        {tig.activities && tig.activities.length > 0 && (
          <Stack gap={1} className="pt-2 border-t border-[var(--border-secondary)]">
            <Muted className="text-sm flex items-center gap-1">
              <Timer size={16} />
              Activites ({tig.activities.length})
            </Muted>
            {tig.activities.slice(-2).map((activity, i) => (
              <Flex key={i} justify="between" className="text-sm">
                <Flex gap={2} align="center">
                  {activity.validated ? (
                    <CheckCircle size={16} className="text-[var(--accent-success)]" />
                  ) : (
                    <Clock size={16} className="text-[var(--accent-warning)]" />
                  )}
                  <Text>{activity.description}</Text>
                </Flex>
                <Muted>{activity.hoursWorked}h - {new Date(activity.date).toLocaleDateString('fr-FR')}</Muted>
              </Flex>
            ))}
          </Stack>
        )}

        {/* Complete button */}
        {tig.status === 'in_progress' && progress >= 100 && (
          <Button variant="success" icon={CheckCircle} onClick={() => onCompleteTIG(tig._id)}>
            Marquer termine
          </Button>
        )}

        <Flex gap={2}>
          <Muted className="text-sm">Assigne par {tig.assignedBy}</Muted>
          <Muted className="text-sm">- {new Date(tig.createdAt).toLocaleDateString('fr-FR')}</Muted>
        </Flex>
      </Stack>
    );
  };

  const statsComponent = tigs && tigs.length > 0 ? (
    <ContentGrid columns={2}>
      <Card>
        <CardContent className="py-2">
          <LabelValue label="Total" value={tigs.length} />
        </CardContent>
      </Card>
      <Card>
        <CardContent className="py-2">
          <LabelValue label="En cours" value={activeTigs.length} />
        </CardContent>
      </Card>
      <Card>
        <CardContent className="py-2">
          <LabelValue label="Termines" value={completedTigs.length} />
        </CardContent>
      </Card>
      <Card>
        <CardContent className="py-2">
          <LabelValue
            label="Heures"
            value={`${tigs.reduce((acc, t) => acc + (t.hoursCompleted || 0), 0)}h`}
          />
        </CardContent>
      </Card>
    </ContentGrid>
  ) : null;

  return (
    <MiniDatasetSection
      title="Travaux d'Interet General"
      icon={ClipboardCheck}
      emptyTitle="Aucun TIG assigne"
      emptyDescription="Les TIG sont assignes suite a une decision du conseil de discipline."
      data={tigs}
      renderItem={renderTIG}
      addPath={`/students/${studentId}/pedagogical/tig/new`}
      addLabel="Ajouter"
      stats={statsComponent}
    />
  );
}

function DecisionsSection({ decisions }) {
  const renderDecision = (decision) => {
    const decisionInfo = COUNCIL_DECISIONS[decision.decision] || COUNCIL_DECISIONS.other;
    const DecisionIcon = decisionInfo.icon;
    const isClassCouncil = decision.councilType === 'class_council';

    return (
      <Stack gap={4}>
        <Flex justify="between" align="start">
          <Flex gap={3} align="start">
            <div className="mt-0.5">
              {isClassCouncil ? (
                <Users size={18} className="text-[var(--accent-info)]" />
              ) : (
                <Gavel size={18} className="text-[var(--accent-error)]" />
              )}
            </div>
            <Stack gap={3}>
              <Flex gap={2} align="center">
                <Title className="text-base">
                  {isClassCouncil ? 'Conseil de Classe' : 'Conseil de Discipline'}
                </Title>
                <Badge variant={decisionInfo.variant}>
                  <DecisionIcon size={10} className="mr-1" />
                  {decisionInfo.label}
                </Badge>
                {decision.sessionCode && (
                  <Muted className="text-sm font-mono">{decision.sessionCode}</Muted>
                )}
              </Flex>

              {decision.details && (
                <Muted className="text-base">{decision.details}</Muted>
              )}

              {decision.conditions && decision.conditions.length > 0 && (
                <Stack gap={1} className="pt-2">
                  <Muted className="text-sm font-medium">Conditions:</Muted>
                  <ul className="list-disc list-inside text-sm text-[var(--text-secondary)]">
                    {decision.conditions.map((cond, i) => <li key={i}>{cond}</li>)}
                  </ul>
                </Stack>
              )}

              {decision.votingResult && (
                <Flex gap={4} className="text-sm">
                  <Text className="text-[var(--accent-success)]">Pour: {decision.votingResult.for}</Text>
                  <Text className="text-[var(--accent-error)]">Contre: {decision.votingResult.against}</Text>
                  <Muted>Abstentions: {decision.votingResult.abstain}</Muted>
                </Flex>
              )}

              <Flex gap={4} className="pt-2">
                <Muted className="text-sm flex items-center gap-1">
                  {decision.notifiedStudent ? (
                    <CheckCircle size={16} className="text-[var(--accent-success)]" />
                  ) : (
                    <Clock size={16} />
                  )}
                  Etudiant {decision.notifiedStudent ? 'notifie' : 'non notifie'}
                </Muted>
                <Muted className="text-sm flex items-center gap-1">
                  {decision.notifiedParents ? (
                    <CheckCircle size={16} className="text-[var(--accent-success)]" />
                  ) : (
                    <Clock size={16} />
                  )}
                  Parents {decision.notifiedParents ? 'notifies' : 'non notifies'}
                </Muted>
              </Flex>

              <Flex gap={2}>
                <Muted className="text-sm flex items-center gap-1">
                  <Calendar size={16} />
                  {new Date(decision.sessionDate || decision.createdAt).toLocaleDateString('fr-FR')}
                </Muted>
              </Flex>
            </Stack>
          </Flex>
        </Flex>
      </Stack>
    );
  };

  return (
    <MiniDatasetSection
      title="Decisions de conseil"
      icon={Scale}
      emptyTitle="Aucune decision de conseil"
      emptyDescription="Les decisions apparaitront apres les conseils de classe ou de discipline"
      data={decisions}
      renderItem={renderDecision}
      showAddButton={false}
    />
  );
}

function ConvocationsSection({ convocations, studentId, onUpdateStatus }) {
  const statusConfig = {
    scheduled: { label: 'Programmee', variant: 'info' },
    completed: { label: 'Effectuee', variant: 'success' },
    cancelled: { label: 'Annulee', variant: 'default' },
    absent: { label: 'Absent', variant: 'error' },
  };

  const renderConvocation = (conv) => {
    const type = CONVOCATION_TYPES[conv.type] || CONVOCATION_TYPES.other;
    const status = statusConfig[conv.status] || statusConfig.scheduled;

    return (
      <Stack gap={3}>
        <Flex justify="between" align="start">
          <Stack gap={1}>
            <Flex gap={2} align="center">
              <Badge variant={type.variant}>{type.label}</Badge>
              <Badge variant={status.variant} dot>{status.label}</Badge>
            </Flex>
            <Title className="text-base">{conv.reason}</Title>
          </Stack>
          {conv.status === 'scheduled' && (
            <Flex gap={2}>
              <Button
                variant="success"
                onClick={() => onUpdateStatus(conv._id, 'completed')}
              >
                Effectuee
              </Button>
              <Button
                variant="secondary"
                onClick={() => onUpdateStatus(conv._id, 'cancelled')}
              >
                Annuler
              </Button>
            </Flex>
          )}
        </Flex>
        <Flex gap={4}>
          <Muted className="text-sm flex items-center gap-1">
            <Calendar size={16} />
            {new Date(conv.date).toLocaleDateString('fr-FR')}
            {conv.time && ` a ${conv.time}`}
          </Muted>
          {conv.location && (
            <Muted className="text-sm flex items-center gap-1">
              <MapPin size={16} />
              {conv.location}
            </Muted>
          )}
        </Flex>
        {conv.attendees && <Muted className="text-sm">Participants: {conv.attendees}</Muted>}
        {conv.notes && <Muted className="text-sm italic">{conv.notes}</Muted>}
      </Stack>
    );
  };

  return (
    <MiniDatasetSection
      title="Convocations"
      icon={Calendar}
      emptyTitle="Aucune convocation"
      emptyDescription="Programmez un rendez-vous avec l'etudiant pour un entretien pedagogique ou disciplinaire."
      data={convocations}
      renderItem={renderConvocation}
      addPath={`/students/${studentId}/pedagogical/convocations/new`}
      addLabel="Ajouter"
    />
  );
}

function AlertsSection({ alerts, studentId, onUpdateStatus }) {
  const statusConfig = {
    open: { label: 'Ouvert', variant: 'error' },
    in_progress: { label: 'En cours', variant: 'warning' },
    resolved: { label: 'Resolu', variant: 'success' },
    archived: { label: 'Archive', variant: 'default' },
  };

  const renderAlert = (alert) => {
    const type = ALERT_TYPES[alert.type] || ALERT_TYPES.other;
    const AlertIcon = type.icon;
    const status = statusConfig[alert.status] || statusConfig.open;

    return (
      <Stack gap={3}>
        <Flex justify="between" align="start">
          <Flex gap={3} align="start">
            <AlertIcon size={18} className="mt-0.5 text-[var(--text-secondary)]" />
            <Stack gap={1}>
              <Flex gap={2} align="center">
                <Title className="text-base">{alert.title}</Title>
                <Badge variant={status.variant} dot>{status.label}</Badge>
                <Badge variant={type.variant}>{type.label}</Badge>
              </Flex>
              <Muted className="text-base">{alert.description}</Muted>
              {alert.actionRequired && (
                <Stack gap={1} className="pt-2">
                  <Muted className="text-sm font-medium">Action requise:</Muted>
                  <Muted className="text-sm">{alert.actionRequired}</Muted>
                </Stack>
              )}
              <Flex gap={2}>
                <Muted className="text-sm">Signale par {alert.reportedBy}</Muted>
                <Muted className="text-sm">- {new Date(alert.createdAt).toLocaleDateString('fr-FR')}</Muted>
              </Flex>
            </Stack>
          </Flex>
          {alert.status !== 'resolved' && alert.status !== 'archived' && (
            <Flex gap={2}>
              {alert.status === 'open' && (
                <Button
                  variant="warning"
                  onClick={() => onUpdateStatus(alert._id, 'in_progress')}
                >
                  En cours
                </Button>
              )}
              <Button
                variant="success"
                onClick={() => onUpdateStatus(alert._id, 'resolved')}
              >
                Resoudre
              </Button>
            </Flex>
          )}
        </Flex>
      </Stack>
    );
  };

  return (
    <MiniDatasetSection
      title="Alertes et signalements"
      icon={AlertTriangle}
      emptyTitle="Aucune alerte active"
      emptyDescription="Signalez un probleme d'assiduite, de comportement, de sante ou financier pour declencher un suivi."
      data={alerts}
      renderItem={renderAlert}
      addPath={`/students/${studentId}/pedagogical/alerts/new`}
      addLabel="Ajouter"
    />
  );
}

function TrackingSection({ tracking, studentId }) {
  const renderTracking = (track) => {
    const type = TRACKING_TYPES[track.type] || TRACKING_TYPES.other;

    return (
      <Stack gap={3}>
        <Flex gap={2} align="center">
          <Badge variant={type.variant}>{type.label}</Badge>
          <Muted className="text-sm">
            {new Date(track.date).toLocaleDateString('fr-FR')}
          </Muted>
          {track.duration && <Muted className="text-sm">- {track.duration}</Muted>}
        </Flex>
        <Text className="text-base">{track.description}</Text>

        {track.participants && (
          <Muted className="text-sm flex items-center gap-1">
            <Users size={16} />
            {track.participants}
          </Muted>
        )}

        {track.outcomes && (
          <Stack gap={1} className="pt-2 border-t border-[var(--border-secondary)]">
            <Muted className="text-sm font-medium">Points cles:</Muted>
            <Muted className="text-sm">{track.outcomes}</Muted>
          </Stack>
        )}

        {track.nextSteps && (
          <Stack gap={1} className="pt-2 border-t border-[var(--border-secondary)]">
            <Muted className="text-sm font-medium flex items-center gap-1 text-[var(--accent-success)]">
              <CheckCircle size={16} />
              Prochaines etapes:
            </Muted>
            <Muted className="text-sm">{track.nextSteps}</Muted>
          </Stack>
        )}

        <Muted className="text-sm">Par {track.recordedBy}</Muted>
      </Stack>
    );
  };

  return (
    <MiniDatasetSection
      title="Suivi individualise"
      icon={Users}
      emptyTitle="Aucun suivi enregistre"
      emptyDescription="Enregistrez les reunions, seances de tutorat et accompagnements realises avec l'etudiant."
      data={tracking}
      renderItem={renderTracking}
      addPath={`/students/${studentId}/pedagogical/tracking/new`}
      addLabel="Ajouter"
    />
  );
}

// === UNIFIED FEED VIEW ===
function FeedView({ record, studentId, onRefresh, handlers }) {
  const [filter, setFilter] = useURLFilter('type');
  const activeFilter = (filter && filter !== 'null') ? filter : 'all';
  const feedEntries = useMemo(() => buildFeedEntries(record), [record]);

  // Compute filter group counts
  const groupCounts = useMemo(() => {
    const c = {};
    FILTER_GROUPS.forEach(g => {
      if (g.id === 'all') { c.all = feedEntries.length; return; }
      c[g.id] = feedEntries.filter(e => g.types.includes(e.type)).length;
    });
    return c;
  }, [feedEntries]);

  // Filter entries by group
  const group = FILTER_GROUPS.find(g => g.id === activeFilter);
  const filteredEntries = !group || group.id === 'all'
    ? feedEntries
    : feedEntries.filter(e => group.types.includes(e.type));

  return (
    <div className="flex gap-6">
      {/* Left: Composer + Timeline */}
      <div className="flex-1 min-w-0 relative pb-16">
        <CarnetComposer studentId={studentId} onEntryAdded={onRefresh} />
        <div className="mt-6">
          <CarnetTimeline
            entries={filteredEntries}
            onUpdateAlertStatus={handlers.onUpdateAlertStatus}
            onUpdateConvocationStatus={handlers.onUpdateConvocationStatus}
            onStartTIG={handlers.onStartTIG}
            onCompleteTIG={handlers.onCompleteTIG}
          />
        </div>
        {feedEntries.length > 0 && (
          <CarnetFilterBar
            value={activeFilter}
            onChange={v => setFilter(v === 'all' ? '' : v)}
            counts={groupCounts}
          />
        )}
      </div>

      {/* Right: Sidebar */}
      <div className="w-[280px] flex-shrink-0 hidden lg:block">
        <div className="sticky top-4">
          <CarnetSidebar record={record} />
        </div>
      </div>
    </div>
  );
}

// === MAIN COMPONENT ===

export default function PedagogicalRecord({ studentId, studentName, initialTab, mode, onCountsReady }) {
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useURLTab(initialTab || 'comments');
  const [grades, setGrades] = useState([]);
  const [tigTypes, setTigTypes] = useState([]);

  useEffect(() => {
    if (studentId) {
      fetchRecord();
      fetchGrades();
    }
    fetchTigTypes();
  }, [studentId]);

  const fetchTigTypes = async () => {
    try {
      const data = await apiService.getSettings();
      setTigTypes(data.tigTypes || []);
    } catch (error) {
      console.error('Error fetching TIG types:', error);
    }
  };

  const fetchGrades = async () => {
    try {
      const data = await apiService.getStudentGrades(studentId);
      setGrades(data.grades || []);
    } catch (error) {
      console.error('Error fetching grades:', error);
    }
  };

  const fetchRecord = async () => {
    try {
      const data = await apiService.getPedagogicalRecord(studentId);
      setRecord(data.record);
    } catch (error) {
      console.error('Error fetching pedagogical record:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateConvocationStatus = async (convocationId, status) => {
    try {
      await apiService.updatePedagogicalConvocation(studentId, convocationId, { status });
      await fetchRecord();
    } catch (error) {
      console.error('Error updating convocation:', error);
    }
  };

  const handleUpdateAlertStatus = async (alertId, status) => {
    try {
      await apiService.updatePedagogicalAlert(studentId, alertId, { status });
      await fetchRecord();
    } catch (error) {
      console.error('Error updating alert:', error);
    }
  };

  const handleStartTIG = async (tigId) => {
    try {
      await apiService.updateTIG(studentId, tigId, { status: 'in_progress' });
      await fetchRecord();
    } catch (error) {
      console.error('Error starting TIG:', error);
    }
  };

  const handleCompleteTIG = async (tigId) => {
    try {
      await apiService.completeTIG(studentId, tigId);
      await fetchRecord();
    } catch (error) {
      console.error('Error completing TIG:', error);
    }
  };

  // Tab/feed counts (computed before early return to keep hook order stable)
  const tabCounts = {
    grades: grades.length,
    comments: record?.comments?.length || 0,
    sanctions: record?.sanctions?.length || 0,
    tig: record?.tig?.filter(t => t.status !== 'completed' && t.status !== 'cancelled').length || 0,
    decisions: record?.councilDecisions?.length || 0,
    convocations: record?.convocations?.length || 0,
    alerts: record?.alerts?.filter(a => a.status !== 'resolved').length || 0,
    tracking: record?.tracking?.length || 0,
  };

  // Report counts to parent
  useEffect(() => {
    if (onCountsReady) onCountsReady(tabCounts);
  }, [record, grades.length]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) {
    return <LoadingState message="Chargement du carnet pedagogique..." />;
  }

  // === FEED MODE: unified chronological view with filter pills ===
  if (mode === 'feed') {
    return (
      <FeedView
        record={record}
        studentId={studentId}
        onRefresh={fetchRecord}
        handlers={{
          onUpdateAlertStatus: handleUpdateAlertStatus,
          onUpdateConvocationStatus: handleUpdateConvocationStatus,
          onStartTIG: handleStartTIG,
          onCompleteTIG: handleCompleteTIG,
        }}
      />
    );
  }

  // === TAB MODE: single section (used for initialTab="grades" from NotesTab) ===
  const effectiveTab = initialTab || activeTab;

  return (
    <Stack gap={6}>
      {/* Tabs — only show when standalone (no initialTab) */}
      {!initialTab && (
      <Card>
        <CardContent className="p-0 overflow-hidden">
          <Flex gap={0} className="overflow-x-auto scrollbar-none">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const count = tabCounts[tab.id];

              return (
                <Button
                  key={tab.id}
                  variant={isActive ? 'primary' : 'ghost'}
                  icon={Icon}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    whitespace-nowrap border-b-2 -mb-px rounded-none
                    ${isActive
                      ? 'border-[var(--text-primary)]'
                      : 'border-transparent'
                    }
                  `}
                >
                  {tab.label}
                  {count > 0 && (
                    <span className={`
                      px-1.5 py-0.5 rounded text-sm font-mono
                      ${isActive ? 'bg-[var(--bg-tertiary)]' : 'bg-[var(--bg-secondary)]'}
                    `}>
                      {count}
                    </span>
                  )}
                </Button>
              );
            })}
          </Flex>
        </CardContent>
      </Card>
      )}

      {/* Content */}
      <div>
        {effectiveTab === 'grades' && <GradesSection grades={grades} />}
        {effectiveTab === 'comments' && (
          <CommentsSection
            comments={record?.comments}
            studentId={studentId}
            onRefresh={fetchRecord}
          />
        )}
        {effectiveTab === 'sanctions' && (
          <SanctionsSection
            sanctions={record?.sanctions}
            studentId={studentId}
            onRefresh={fetchRecord}
          />
        )}
        {effectiveTab === 'tig' && (
          <TIGSection
            tigs={record?.tig}
            studentId={studentId}
            tigTypes={tigTypes}
            onRefresh={fetchRecord}
            onStartTIG={handleStartTIG}
            onCompleteTIG={handleCompleteTIG}
          />
        )}
        {effectiveTab === 'decisions' && <DecisionsSection decisions={record?.councilDecisions} />}
        {effectiveTab === 'convocations' && (
          <ConvocationsSection
            convocations={record?.convocations}
            studentId={studentId}
            onUpdateStatus={handleUpdateConvocationStatus}
          />
        )}
        {effectiveTab === 'alerts' && (
          <AlertsSection
            alerts={record?.alerts}
            studentId={studentId}
            onUpdateStatus={handleUpdateAlertStatus}
          />
        )}
        {effectiveTab === 'communication' && (
          <StudentChatHistory studentId={studentId} />
        )}
        {effectiveTab === 'tracking' && (
          <TrackingSection
            tracking={record?.tracking}
            studentId={studentId}
          />
        )}
      </div>
    </Stack>
  );
}
