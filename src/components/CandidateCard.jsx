import {
  Code,
  Clock,
  Calendar,
  Send,
  AlertCircle,
  FileSignature,
  Eye,
  GraduationCap,
} from 'lucide-react';
import { ADMISSION_STATUS } from '../constants/admissionStatus';
import { PROGRAMS, SOURCES } from '../constants/admissionsConstants';

export default function CandidateCard({ candidate, onClick, onDragStart, onSendTest, onScheduleInterview, onSendContract, onSendEmail, pipelineStages }) {
  const candidateStage = candidate.stage || candidate.status;
  const stage = pipelineStages.find(s => s.id === candidateStage);
  const getSourceIcon = (source) => SOURCES.find(s => s.id === source)?.icon || '📋';

  // Détermine si le candidat peut recevoir des tests
  const canSendTests = () => {
    return [ADMISSION_STATUS.LEAD, ADMISSION_STATUS.PREREGISTERED].includes(candidateStage) && !candidate.testsSent;
  };

  // Détermine si on peut relancer pour les tests
  const canRemindTests = () => {
    return candidateStage === ADMISSION_STATUS.TESTS_SENT && !candidate.testScore;
  };

  // Détermine si on peut planifier un entretien
  const canScheduleInterview = () => {
    return candidateStage === ADMISSION_STATUS.TESTS_PASSED && !candidate.interviewDate;
  };

  // Détermine si on peut envoyer un contrat
  const canSendContract = () => {
    return candidateStage === ADMISSION_STATUS.ADMITTED && !candidate.contractSent;
  };

  // Indicateur visuel selon l'étape
  const getIndicator = () => {
    if (candidate.testScore) {
      return (
        <div className="flex items-center gap-1 text-xs font-medium text-violet-700 bg-violet-100 px-2 py-1 rounded-md">
          <Code size={12} />
          {candidate.testScore}%
        </div>
      );
    }
    if (candidate.testDeadline && candidateStage === ADMISSION_STATUS.TESTS_SENT) {
      const daysLeft = Math.ceil((new Date(candidate.testDeadline) - new Date()) / (1000 * 60 * 60 * 24));
      return (
        <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md ${
          daysLeft < 3 ? 'text-red-700 bg-red-100' : 'text-orange-700 bg-orange-100'
        }`}>
          <Clock size={12} />
          {daysLeft}j
        </div>
      );
    }
    if (candidate.interviewDate) {
      return (
        <div className="flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-100 px-2 py-1 rounded-md">
          <Calendar size={12} />
          {new Date(candidate.interviewDate).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
        </div>
      );
    }
    return null;
  };

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, candidate)}
      onClick={() => onClick(candidate)}
      className="bg-white rounded-lg p-3 shadow-sm border border-gray-200 cursor-pointer hover:shadow-md hover:border-indigo-300 transition-all group"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-xs flex-shrink-0">
            {candidate.firstName?.[0]}{candidate.lastName?.[0]}
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="font-semibold text-sm text-gray-900 truncate">
              {candidate.firstName} {candidate.lastName}
            </h4>
            <p className="text-xs text-gray-500 truncate">{candidate.email}</p>
          </div>
        </div>
        <span className="text-base flex-shrink-0" title={SOURCES.find(s => s.id === candidate.source)?.label}>
          {getSourceIcon(candidate.source)}
        </span>
      </div>

      {/* Indicator */}
      {getIndicator() && (
        <div className="mb-2">
          {getIndicator()}
        </div>
      )}

      {/* Programme */}
      <div className="flex items-center gap-1 text-xs text-gray-600 mb-2">
        <GraduationCap size={12} />
        <span className="truncate">{PROGRAMS.find(p => p.id === candidate.program)?.label || candidate.program}</span>
      </div>

      {/* Actions contextuelles - apparaissent sur hover */}
      <div className="flex gap-1 mt-2 pt-2 border-t border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity">
        {canSendTests() && onSendTest && (
          <button
            onClick={(e) => { e.stopPropagation(); onSendTest(candidate); }}
            className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-indigo-600 text-white text-xs rounded-md hover:bg-indigo-700 transition-colors"
            title="Envoyer les tests"
          >
            <Send size={12} />
            Tests
          </button>
        )}
        {canRemindTests() && (
          <button
            onClick={(e) => { e.stopPropagation(); /* TODO: relance */ }}
            className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-orange-600 text-white text-xs rounded-md hover:bg-orange-700 transition-colors"
            title="Relancer"
          >
            <AlertCircle size={12} />
            Relancer
          </button>
        )}
        {canScheduleInterview() && onScheduleInterview && (
          <button
            onClick={(e) => { e.stopPropagation(); onScheduleInterview(candidate); }}
            className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-amber-600 text-white text-xs rounded-md hover:bg-amber-700 transition-colors"
            title="Planifier entretien"
          >
            <Calendar size={12} />
            Entretien
          </button>
        )}
        {canSendContract() && onSendContract && (
          <button
            onClick={(e) => { e.stopPropagation(); onSendContract(candidate); }}
            className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 bg-emerald-600 text-white text-xs rounded-md hover:bg-emerald-700 transition-colors"
            title="Envoyer contrat"
          >
            <FileSignature size={12} />
            Contrat
          </button>
        )}
        {/* Bouton email - toujours visible */}
        {onSendEmail && candidate.email && (
          <button
            onClick={(e) => { e.stopPropagation(); onSendEmail(candidate); }}
            className="flex items-center justify-center gap-1 px-2 py-1.5 bg-blue-600 text-white text-xs rounded-md hover:bg-blue-700 transition-colors"
            title="Envoyer un email"
          >
            <Send size={12} />
          </button>
        )}
        {/* Bouton détails toujours visible */}
        <button
          onClick={(e) => { e.stopPropagation(); onClick(candidate); }}
          className="flex items-center justify-center gap-1 px-2 py-1.5 border border-gray-300 text-gray-700 text-xs rounded-md hover:bg-gray-50 transition-colors"
          title="Voir détails"
        >
          <Eye size={12} />
        </button>
      </div>
    </div>
  );
}
