import { useState } from 'react';
import {
  Users,
  Code,
  Mail,
  MessageCircle,
  Clock,
  Calendar,
  CheckCircle,
  FileSignature,
  DollarSign,
  ThumbsUp,
  Zap,
} from 'lucide-react';
import { ADMISSION_STATUS } from '../constants/admissionStatus';
import CandidateCard from './CandidateCard';

/**
 * Composant colonne du pipeline d'admissions avec actions de masse
 */
export default function PipelineColumn({
  stage,
  candidates,
  onCardClick,
  onDragStart,
  onDrop,
  onSendTest,
  onScheduleInterview,
  onSendContract,
  onSendEmail,
  pipelineStages,
  onBulkAction,
}) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [showActionsMenu, setShowActionsMenu] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const candidateId = e.dataTransfer.getData('candidateId');
    onDrop(candidateId, stage.id);
  };

  // Configuration des actions de masse par statut
  const getColumnActions = () => {
    const actions = [];

    switch (stage.id) {
      case ADMISSION_STATUS.LEAD:
      case ADMISSION_STATUS.PREREGISTERED:
        actions.push(
          {
            id: 'send_tests',
            label: 'Envoyer les tests à tous',
            icon: Code,
            color: 'text-purple-600',
          },
          {
            id: 'send_email',
            label: 'Envoyer un email à tous',
            icon: Mail,
            color: 'text-blue-600',
          },
          {
            id: 'send_whatsapp',
            label: 'Message WhatsApp à tous',
            icon: MessageCircle,
            color: 'text-green-600',
          }
        );
        break;

      case ADMISSION_STATUS.TESTS_SENT:
        actions.push(
          {
            id: 'remind_tests',
            label: 'Relancer tous pour les tests',
            icon: Clock,
            color: 'text-orange-600',
          },
          {
            id: 'send_whatsapp',
            label: 'Message WhatsApp à tous',
            icon: MessageCircle,
            color: 'text-green-600',
          }
        );
        break;

      case ADMISSION_STATUS.TESTS_PASSED:
        actions.push(
          {
            id: 'schedule_interviews',
            label: 'Planifier les entretiens',
            icon: Calendar,
            color: 'text-indigo-600',
          },
          {
            id: 'send_whatsapp',
            label: 'Message WhatsApp à tous',
            icon: MessageCircle,
            color: 'text-green-600',
          }
        );
        break;

      case ADMISSION_STATUS.INTERVIEW:
        actions.push(
          {
            id: 'admit_all',
            label: 'Admettre tous',
            icon: CheckCircle,
            color: 'text-emerald-600',
          },
          {
            id: 'send_whatsapp',
            label: 'Message WhatsApp à tous',
            icon: MessageCircle,
            color: 'text-green-600',
          }
        );
        break;

      case ADMISSION_STATUS.ADMITTED:
        actions.push(
          {
            id: 'send_contracts',
            label: 'Envoyer les contrats',
            icon: FileSignature,
            color: 'text-teal-600',
          },
          {
            id: 'send_payment_link',
            label: 'Envoyer lien de paiement',
            icon: DollarSign,
            color: 'text-blue-600',
          },
          {
            id: 'send_whatsapp',
            label: 'Message WhatsApp à tous',
            icon: MessageCircle,
            color: 'text-green-600',
          }
        );
        break;

      case ADMISSION_STATUS.ENROLLED:
        actions.push(
          {
            id: 'send_confirmation',
            label: "Confirmation d'inscription",
            icon: ThumbsUp,
            color: 'text-green-600',
          },
          {
            id: 'send_whatsapp',
            label: 'Message WhatsApp à tous',
            icon: MessageCircle,
            color: 'text-green-600',
          }
        );
        break;

      default:
        break;
    }

    return actions;
  };

  const columnActions = getColumnActions();

  const handleBulkAction = (actionId) => {
    setShowActionsMenu(false);
    if (onBulkAction) {
      onBulkAction(actionId, stage.id, candidates);
    }
  };

  return (
    <div
      className={`flex-1 min-w-[260px] max-w-[300px] flex flex-col ${
        isDragOver ? 'ring-2 ring-indigo-400 ring-offset-2 rounded-xl' : ''
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Header avec icône et description */}
      <div className={`${stage.lightColor} rounded-t-xl px-3 py-2.5`}>
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className="text-lg">{stage.icon}</span>
            <h3 className={`font-bold text-sm ${stage.textColor}`}>{stage.label}</h3>
          </div>
          <div className="flex items-center gap-1.5">
            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${stage.color} text-white`}>
              {candidates.length}
            </span>
            {/* Bouton actions de masse */}
            {columnActions.length > 0 && candidates.length > 0 && (
              <div className="relative">
                <button
                  onClick={() => setShowActionsMenu(!showActionsMenu)}
                  className={`p-1 hover:bg-white/50 rounded transition-colors ${stage.textColor}`}
                  title="Actions de masse"
                >
                  <Zap size={14} />
                </button>
                {showActionsMenu && (
                  <>
                    {/* Overlay pour fermer le menu */}
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowActionsMenu(false)}
                    />
                    {/* Menu des actions */}
                    <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
                      <div className="px-3 py-2 border-b border-gray-100">
                        <p className="text-xs font-semibold text-gray-700">
                          Actions pour {candidates.length} candidat{candidates.length > 1 ? 's' : ''}
                        </p>
                      </div>
                      {columnActions.map((action) => {
                        const ActionIcon = action.icon;
                        return (
                          <button
                            key={action.id}
                            onClick={() => handleBulkAction(action.id)}
                            className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center gap-2 text-sm transition-colors"
                          >
                            <ActionIcon size={16} className={action.color} />
                            <span className="text-gray-700">{action.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
        <p className="text-xs text-gray-600 pl-7">{stage.description}</p>
      </div>

      {/* Liste des candidats */}
      <div className="flex-1 bg-gray-50 rounded-b-xl p-2 space-y-2 overflow-y-auto min-h-[300px] max-h-[calc(100vh-300px)]">
        {candidates.length > 0 ? (
          candidates.map((candidate) => (
            <CandidateCard
              key={candidate._id || candidate.id}
              candidate={candidate}
              onClick={onCardClick}
              onDragStart={onDragStart}
              onSendTest={onSendTest}
              onScheduleInterview={onScheduleInterview}
              onSendContract={onSendContract}
              onSendEmail={onSendEmail}
              pipelineStages={pipelineStages}
            />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 py-8">
            <Users size={28} className="mb-2 opacity-40" />
            <p className="text-xs">Aucun candidat</p>
          </div>
        )}
      </div>
    </div>
  );
}
