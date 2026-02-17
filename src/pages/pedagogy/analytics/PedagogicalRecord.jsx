import React, { useState, useEffect } from 'react';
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
import { useURLTab } from '../../../hooks/useURLState';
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
} from '../../../components/ui';

// === CONSTANTS ===
const COMMENT_CATEGORIES = {
  general: { label: 'General', variant: 'default' },
  academic: { label: 'Academique', variant: 'info' },
  behavior: { label: 'Comportement', variant: 'purple' },
  progress: { label: 'Progres', variant: 'success' },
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
  academic: { label: 'Academique', variant: 'info' },
  administrative: { label: 'Administratif', variant: 'default' },
  orientation: { label: 'Orientation', variant: 'purple' },
  other: { label: 'Autre', variant: 'default' },
};

const ALERT_TYPES = {
  attendance: { label: 'Assiduite', icon: Calendar, variant: 'warning' },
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
  const avgGrade = grades && grades.length > 0
    ? grades.reduce((acc, g) => acc + (parseFloat(g.finalGrade) || 0), 0) / grades.length
    : 0;
  const validatedModules = grades?.filter(g => ['A', 'B', 'C'].includes(g.letterGrade)).length || 0;
  const totalSkills = grades?.reduce((acc, g) => acc + (g.skillsValidated || 0), 0) || 0;

  const gradeColors = {
    'A': 'text-[var(--accent-success)]',
    'B': 'text-[var(--accent-info)]',
    'C': 'text-[var(--accent-warning)]',
    'D': 'text-[var(--accent-warning)]',
    'Echec': 'text-[var(--accent-error)]',
  };

  const renderGrade = (grade) => (
    <Flex justify="between" align="center">
      <Stack gap={1}>
        {grade.moduleId
          ? <EntityLink type="module" id={grade.moduleId} label={grade.moduleName || grade.moduleCode} variant="plain" className="text-sm font-medium" />
          : <Title className="text-sm">{grade.moduleName || grade.moduleCode}</Title>
        }
        <Muted className="text-xs">{grade.moduleCode} - {grade.instance}</Muted>
      </Stack>
      <Flex gap={3} align="center">
        {grade.finalGrade && (
          <Muted className="font-mono text-xs">{parseFloat(grade.finalGrade).toFixed(2)}/20</Muted>
        )}
        <Strong className={gradeColors[grade.letterGrade] || gradeColors['Echec']}>
          {grade.letterGrade}
        </Strong>
      </Flex>
    </Flex>
  );

  const statsComponent = grades && grades.length > 0 ? (
    <ContentGrid columns={3}>
      <Card>
        <CardContent>
          <LabelValue label="Moyenne generale" value={avgGrade.toFixed(2)} />
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <LabelValue label="Modules valides" value={`${validatedModules}/${grades.length}`} />
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <LabelValue label="Competences" value={totalSkills} />
        </CardContent>
      </Card>
    </ContentGrid>
  ) : null;

  return (
    <MiniDatasetSection
      title="Notes et resultats"
      icon={Award}
      emptyTitle="Aucune note enregistree"
      data={grades}
      renderItem={renderGrade}
      showAddButton={false}
      stats={statsComponent}
    />
  );
}

function CommentsSection({ comments, studentId }) {
  const renderComment = (comment) => {
    const cat = COMMENT_CATEGORIES[comment.category] || COMMENT_CATEGORIES.general;
    return (
      <Stack gap={2}>
        <Flex justify="between" align="center">
          <Flex gap={2} align="center">
            <Badge variant={cat.variant}>{cat.label}</Badge>
            <Muted className="text-xs">
              {new Date(comment.createdAt).toLocaleDateString('fr-FR')}
            </Muted>
          </Flex>
          <Muted className="text-xs">{comment.author}</Muted>
        </Flex>
        <Text className="text-sm">{comment.content}</Text>
      </Stack>
    );
  };

  return (
    <MiniDatasetSection
      title="Commentaires pedagogiques"
      icon={MessageSquare}
      emptyTitle="Aucun commentaire"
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
      <Stack gap={2}>
        <Flex justify="between" align="start">
          <Stack gap={1}>
            <Flex gap={2} align="center">
              <Title className="text-sm">{type.label}</Title>
              <Badge variant={sanction.status === 'active' ? 'error' : 'default'} dot>
                {sanction.status === 'active' ? 'Active' : 'Terminee'}
              </Badge>
            </Flex>
            <Muted className="text-xs">{sanction.reason}</Muted>
          </Stack>
        </Flex>
        {sanction.description && (
          <Muted className="text-sm">{sanction.description}</Muted>
        )}
        <Flex gap={4}>
          <Muted className="text-xs flex items-center gap-1">
            <Calendar size={12} />
            {new Date(sanction.startDate).toLocaleDateString('fr-FR')}
          </Muted>
          <Muted className="text-xs">Par {sanction.author}</Muted>
        </Flex>
      </Stack>
    );
  };

  return (
    <MiniDatasetSection
      title="Sanctions disciplinaires"
      icon={UserX}
      emptyTitle="Aucune sanction"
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
      <Stack gap={3}>
        <Flex justify="between" align="start">
          <Stack gap={1}>
            <Flex gap={2} align="center">
              <Badge variant={status.variant} dot>{status.label}</Badge>
              {tigType && <Muted className="text-xs">{tigType.label}</Muted>}
              {tig.deadline && (
                <Muted className="text-xs flex items-center gap-1">
                  <Clock size={12} />
                  {new Date(tig.deadline).toLocaleDateString('fr-FR')}
                </Muted>
              )}
            </Flex>
            <Title className="text-sm">{tig.reason}</Title>
            {tig.notes && <Muted className="text-xs">{tig.notes}</Muted>}
          </Stack>
          <Flex gap={2}>
            {tig.status === 'assigned' && (
              <Button variant="secondary" size="sm" icon={Play} onClick={() => onStartTIG(tig._id)}>
                Demarrer
              </Button>
            )}
            {(tig.status === 'assigned' || tig.status === 'in_progress') && (
              <Button
                variant="secondary"
                size="sm"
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
            <Muted className="text-xs">Progression</Muted>
            <Muted className="text-xs font-mono">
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
            <Muted className="text-xs flex items-center gap-1">
              <Timer size={12} />
              Activites ({tig.activities.length})
            </Muted>
            {tig.activities.slice(-2).map((activity, i) => (
              <Flex key={i} justify="between" className="text-xs">
                <Flex gap={2} align="center">
                  {activity.validated ? (
                    <CheckCircle size={12} className="text-[var(--accent-success)]" />
                  ) : (
                    <Clock size={12} className="text-[var(--accent-warning)]" />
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
          <Button variant="success" size="sm" icon={CheckCircle} onClick={() => onCompleteTIG(tig._id)}>
            Marquer termine
          </Button>
        )}

        <Flex gap={2}>
          <Muted className="text-xs">Assigne par {tig.assignedBy}</Muted>
          <Muted className="text-xs">- {new Date(tig.createdAt).toLocaleDateString('fr-FR')}</Muted>
        </Flex>
      </Stack>
    );
  };

  const statsComponent = tigs && tigs.length > 0 ? (
    <ContentGrid columns={4}>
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
      <Stack gap={3}>
        <Flex justify="between" align="start">
          <Flex gap={3} align="start">
            <div className="mt-0.5">
              {isClassCouncil ? (
                <Users size={14} className="text-[var(--accent-info)]" />
              ) : (
                <Gavel size={14} className="text-[var(--accent-error)]" />
              )}
            </div>
            <Stack gap={2}>
              <Flex gap={2} align="center">
                <Title className="text-sm">
                  {isClassCouncil ? 'Conseil de Classe' : 'Conseil de Discipline'}
                </Title>
                <Badge variant={decisionInfo.variant}>
                  <DecisionIcon size={10} className="mr-1" />
                  {decisionInfo.label}
                </Badge>
                {decision.sessionCode && (
                  <Muted className="text-xs font-mono">{decision.sessionCode}</Muted>
                )}
              </Flex>

              {decision.details && (
                <Muted className="text-sm">{decision.details}</Muted>
              )}

              {decision.conditions && decision.conditions.length > 0 && (
                <Stack gap={1} className="pt-2">
                  <Muted className="text-xs font-medium">Conditions:</Muted>
                  <ul className="list-disc list-inside text-xs text-[var(--text-secondary)]">
                    {decision.conditions.map((cond, i) => <li key={i}>{cond}</li>)}
                  </ul>
                </Stack>
              )}

              {decision.votingResult && (
                <Flex gap={4} className="text-xs">
                  <Text className="text-[var(--accent-success)]">Pour: {decision.votingResult.for}</Text>
                  <Text className="text-[var(--accent-error)]">Contre: {decision.votingResult.against}</Text>
                  <Muted>Abstentions: {decision.votingResult.abstain}</Muted>
                </Flex>
              )}

              <Flex gap={4} className="pt-2">
                <Muted className="text-xs flex items-center gap-1">
                  {decision.notifiedStudent ? (
                    <CheckCircle size={12} className="text-[var(--accent-success)]" />
                  ) : (
                    <Clock size={12} />
                  )}
                  Etudiant {decision.notifiedStudent ? 'notifie' : 'non notifie'}
                </Muted>
                <Muted className="text-xs flex items-center gap-1">
                  {decision.notifiedParents ? (
                    <CheckCircle size={12} className="text-[var(--accent-success)]" />
                  ) : (
                    <Clock size={12} />
                  )}
                  Parents {decision.notifiedParents ? 'notifies' : 'non notifies'}
                </Muted>
              </Flex>

              <Flex gap={2}>
                <Muted className="text-xs flex items-center gap-1">
                  <Calendar size={12} />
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
      <Stack gap={2}>
        <Flex justify="between" align="start">
          <Stack gap={1}>
            <Flex gap={2} align="center">
              <Badge variant={type.variant}>{type.label}</Badge>
              <Badge variant={status.variant} dot>{status.label}</Badge>
            </Flex>
            <Title className="text-sm">{conv.reason}</Title>
          </Stack>
          {conv.status === 'scheduled' && (
            <Flex gap={2}>
              <Button
                variant="success"
                size="sm"
                onClick={() => onUpdateStatus(conv._id, 'completed')}
              >
                Effectuee
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onUpdateStatus(conv._id, 'cancelled')}
              >
                Annuler
              </Button>
            </Flex>
          )}
        </Flex>
        <Flex gap={4}>
          <Muted className="text-xs flex items-center gap-1">
            <Calendar size={12} />
            {new Date(conv.date).toLocaleDateString('fr-FR')}
            {conv.time && ` a ${conv.time}`}
          </Muted>
          {conv.location && (
            <Muted className="text-xs flex items-center gap-1">
              <MapPin size={12} />
              {conv.location}
            </Muted>
          )}
        </Flex>
        {conv.attendees && <Muted className="text-xs">Participants: {conv.attendees}</Muted>}
        {conv.notes && <Muted className="text-xs italic">{conv.notes}</Muted>}
      </Stack>
    );
  };

  return (
    <MiniDatasetSection
      title="Convocations"
      icon={Calendar}
      emptyTitle="Aucune convocation"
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
      <Stack gap={2}>
        <Flex justify="between" align="start">
          <Flex gap={3} align="start">
            <AlertIcon size={14} className="mt-0.5 text-[var(--text-secondary)]" />
            <Stack gap={1}>
              <Flex gap={2} align="center">
                <Title className="text-sm">{alert.title}</Title>
                <Badge variant={status.variant} dot>{status.label}</Badge>
                <Badge variant={type.variant}>{type.label}</Badge>
              </Flex>
              <Muted className="text-sm">{alert.description}</Muted>
              {alert.actionRequired && (
                <Stack gap={1} className="pt-2">
                  <Muted className="text-xs font-medium">Action requise:</Muted>
                  <Muted className="text-xs">{alert.actionRequired}</Muted>
                </Stack>
              )}
              <Flex gap={2}>
                <Muted className="text-xs">Signale par {alert.reportedBy}</Muted>
                <Muted className="text-xs">- {new Date(alert.createdAt).toLocaleDateString('fr-FR')}</Muted>
              </Flex>
            </Stack>
          </Flex>
          {alert.status !== 'resolved' && alert.status !== 'archived' && (
            <Flex gap={2}>
              {alert.status === 'open' && (
                <Button
                  variant="warning"
                  size="sm"
                  onClick={() => onUpdateStatus(alert._id, 'in_progress')}
                >
                  En cours
                </Button>
              )}
              <Button
                variant="success"
                size="sm"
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
      emptyTitle="Aucune alerte"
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
      <Stack gap={2}>
        <Flex gap={2} align="center">
          <Badge variant={type.variant}>{type.label}</Badge>
          <Muted className="text-xs">
            {new Date(track.date).toLocaleDateString('fr-FR')}
          </Muted>
          {track.duration && <Muted className="text-xs">- {track.duration}</Muted>}
        </Flex>
        <Text className="text-sm">{track.description}</Text>

        {track.participants && (
          <Muted className="text-xs flex items-center gap-1">
            <Users size={12} />
            {track.participants}
          </Muted>
        )}

        {track.outcomes && (
          <Stack gap={1} className="pt-2 border-t border-[var(--border-secondary)]">
            <Muted className="text-xs font-medium">Points cles:</Muted>
            <Muted className="text-xs">{track.outcomes}</Muted>
          </Stack>
        )}

        {track.nextSteps && (
          <Stack gap={1} className="pt-2 border-t border-[var(--border-secondary)]">
            <Muted className="text-xs font-medium flex items-center gap-1 text-[var(--accent-success)]">
              <CheckCircle size={12} />
              Prochaines etapes:
            </Muted>
            <Muted className="text-xs">{track.nextSteps}</Muted>
          </Stack>
        )}

        <Muted className="text-xs">Par {track.recordedBy}</Muted>
      </Stack>
    );
  };

  return (
    <MiniDatasetSection
      title="Suivi individualise"
      icon={Users}
      emptyTitle="Aucun suivi enregistre"
      data={tracking}
      renderItem={renderTracking}
      addPath={`/students/${studentId}/pedagogical/tracking/new`}
      addLabel="Ajouter"
    />
  );
}

// === MAIN COMPONENT ===

export default function PedagogicalRecord({ studentId, studentName }) {
  const navigate = useNavigate();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useURLTab('comments');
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

  if (loading) {
    return <LoadingState message="Chargement du carnet pedagogique..." />;
  }

  // Tab counts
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

  return (
    <Stack gap={6}>
      {/* Tabs */}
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
                  size="sm"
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
                      px-1.5 py-0.5 rounded text-xs font-mono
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

      {/* Content */}
      <div>
        {activeTab === 'grades' && <GradesSection grades={grades} />}
        {activeTab === 'comments' && (
          <CommentsSection
            comments={record?.comments}
            studentId={studentId}
            onRefresh={fetchRecord}
          />
        )}
        {activeTab === 'sanctions' && (
          <SanctionsSection
            sanctions={record?.sanctions}
            studentId={studentId}
            onRefresh={fetchRecord}
          />
        )}
        {activeTab === 'tig' && (
          <TIGSection
            tigs={record?.tig}
            studentId={studentId}
            tigTypes={tigTypes}
            onRefresh={fetchRecord}
            onStartTIG={handleStartTIG}
            onCompleteTIG={handleCompleteTIG}
          />
        )}
        {activeTab === 'decisions' && <DecisionsSection decisions={record?.councilDecisions} />}
        {activeTab === 'convocations' && (
          <ConvocationsSection
            convocations={record?.convocations}
            studentId={studentId}
            onUpdateStatus={handleUpdateConvocationStatus}
          />
        )}
        {activeTab === 'alerts' && (
          <AlertsSection
            alerts={record?.alerts}
            studentId={studentId}
            onUpdateStatus={handleUpdateAlertStatus}
          />
        )}
        {activeTab === 'communication' && (
          <StudentChatHistory studentId={studentId} />
        )}
        {activeTab === 'tracking' && (
          <TrackingSection
            tracking={record?.tracking}
            studentId={studentId}
          />
        )}
      </div>
    </Stack>
  );
}
