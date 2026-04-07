import {
  Code,
  Calendar,
  Send,
  FileSignature,
  Eye,
  GraduationCap,
  Globe,
  Users,
  CalendarDays,
  Smartphone,
  Handshake,
  FileText,
  Database,
} from 'lucide-react';
import { ADMISSION_STATUS } from '../../../../constants/admissionStatus';
import { PROGRAMS, SOURCES } from '../../../../constants/admissionsConstants';
import { Badge, Avatar, IconButton, Button, Strong, Muted, Text } from '../../../../components/ui';

// Map source IDs to Lucide icons (replacing emojis)
const SOURCE_ICONS = {
  website: Globe,
  referral: Users,
  event: CalendarDays,
  social: Smartphone,
  partner: Handshake,
  fillout: FileText,
  airtable: Database,
};

export default function CandidateCard({ candidate, onClick, onDragStart, onSendTest, onScheduleInterview, onSendContract, onSendEmail, pipelineStages }) {
  const candidateStage = candidate.stage || candidate.status;
  const stage = pipelineStages.find(s => s.id === candidateStage);

  const getSourceIcon = (source) => {
    const IconComponent = SOURCE_ICONS[source] || FileText;
    return <IconComponent size={16} strokeWidth={1.75} className="text-gray-400" />;
  };

  // Determine if contract can be sent
  const canSendContract = () => {
    return candidateStage === ADMISSION_STATUS.ADMITTED && !candidate.contractSent;
  };

  // Calculate total interview score if available
  const getInterviewScore = () => {
    if (candidate.interviewNotes) {
      const motivation = candidate.interviewNotes.motivation?.score || 0;
      const presentation = candidate.interviewNotes.presentation?.score || 0;
      const softSkills = candidate.interviewNotes.softSkills?.score || 0;
      const total = motivation + presentation + softSkills;
      const max = 20; // 7 + 3 + 10
      return { total, max, percentage: Math.round((total / max) * 100) };
    }
    return null;
  };

  // Get test score from candidate tests
  const getTestScore = () => {
    if (candidate.tests && candidate.tests.length > 0) {
      const completedTests = candidate.tests.filter(t => t.status === 'completed' && t.score != null);
      if (completedTests.length > 0) {
        const lastTest = completedTests[completedTests.length - 1];
        return lastTest.score;
      }
    }
    return candidate.testScore;
  };

  const testScore = getTestScore();
  const interviewScore = getInterviewScore();

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, candidate)}
      onClick={() => onClick(candidate)}
      className="bg-gray-50 rounded-2xl p-4 cursor-pointer hover:bg-gray-100 transition-colors group"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <Avatar
            firstName={candidate.firstName}
            lastName={candidate.lastName}
            size="sm"
          />
          <div className="min-w-0 flex-1">
            <Strong className="text-sm block truncate">
              {candidate.firstName} {candidate.lastName}
            </Strong>
            <Muted className="text-xs truncate">{candidate.email}</Muted>
          </div>
        </div>
        <span title={SOURCES.find(s => s.id === candidate.source)?.label}>
          {getSourceIcon(candidate.source)}
        </span>
      </div>

      {/* Scores - Tests and Interviews */}
      {(testScore != null || interviewScore) && (
        <div className="flex flex-wrap gap-2 mb-3">
          {testScore != null && (
            <Badge variant="purple" size="lg">
              <Code size={18} strokeWidth={1.75} className="mr-1" />
              Tests: {testScore}%
            </Badge>
          )}
          {interviewScore && (
            <Badge variant="warning" size="lg">
              <Calendar size={18} strokeWidth={1.75} className="mr-1" />
              Entretien: {interviewScore.total}/{interviewScore.max}
            </Badge>
          )}
        </div>
      )}

      {/* Program */}
      <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
        <GraduationCap size={18} strokeWidth={1.75} />
        <Text className="truncate">{PROGRAMS.find(p => p.id === candidate.program)?.label || candidate.program}</Text>
      </div>

      {/* Contextual actions - appear on hover */}
      <div className="flex gap-2 pt-3 opacity-0 group-hover:opacity-100 transition-opacity">
        {canSendContract() && onSendContract && (
          <Button
            onClick={(e) => { e.stopPropagation(); onSendContract(candidate); }}
            variant="primary"
            size="sm"
            icon={FileSignature}
            title="Envoyer contrat"
            className="flex-1"
          >
            Contrat
          </Button>
        )}
        {/* Email button - always visible */}
        {onSendEmail && candidate.email && (
          <IconButton
            onClick={(e) => { e.stopPropagation(); onSendEmail(candidate); }}
            icon={Send}
            variant="primary"
            size="sm"
            title="Envoyer un email"
          />
        )}
        {/* Details button - always visible */}
        <IconButton
          onClick={(e) => { e.stopPropagation(); onClick(candidate); }}
          icon={Eye}
          variant="ghost"
          size="sm"
          title="Voir details"
        />
      </div>
    </div>
  );
}
