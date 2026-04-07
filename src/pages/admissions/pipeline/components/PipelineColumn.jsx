import { useState } from 'react';
import {
  Users,
  Mail,
  MessageCircle,
  Calendar,
  CheckCircle,
  FileSignature,
  DollarSign,
  ThumbsUp,
  Zap,
} from 'lucide-react';
import { ADMISSION_STATUS } from '../../../../constants/admissionStatus';
import CandidateCard from './CandidateCard';
import { Dropdown, DropdownItem, DropdownDivider, Badge, Strong, IconButton, Muted } from '../../../../components/ui';

/**
 * Pipeline column component for admissions with bulk actions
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

  // Bulk action configuration by status
  const getColumnActions = () => {
    const actions = [];

    switch (stage.id) {
      case ADMISSION_STATUS.LEAD:
        actions.push(
          {
            id: 'send_email',
            label: 'Envoyer un email a tous',
            icon: Mail,
            color: 'text-primary-600',
          },
          {
            id: 'send_whatsapp',
            label: 'Message WhatsApp a tous',
            icon: MessageCircle,
            color: 'text-emerald-600',
          }
        );
        break;

      case ADMISSION_STATUS.PREREGISTERED:
        actions.push(
          {
            id: 'invite_interview',
            label: 'Inviter a reserver un entretien',
            icon: Calendar,
            color: 'text-primary-600',
          },
          {
            id: 'send_email',
            label: 'Envoyer un email a tous',
            icon: Mail,
            color: 'text-primary-600',
          },
          {
            id: 'send_whatsapp',
            label: 'Message WhatsApp a tous',
            icon: MessageCircle,
            color: 'text-emerald-600',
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
            label: 'Message WhatsApp a tous',
            icon: MessageCircle,
            color: 'text-emerald-600',
          }
        );
        break;

      case ADMISSION_STATUS.ADMITTED:
        actions.push(
          {
            id: 'send_contracts',
            label: 'Envoyer les contrats',
            icon: FileSignature,
            color: 'text-primary-600',
          },
          {
            id: 'send_payment_link',
            label: 'Envoyer lien de paiement',
            icon: DollarSign,
            color: 'text-primary-600',
          },
          {
            id: 'send_whatsapp',
            label: 'Message WhatsApp a tous',
            icon: MessageCircle,
            color: 'text-emerald-600',
          }
        );
        break;

      case ADMISSION_STATUS.ENROLLED:
        actions.push(
          {
            id: 'send_confirmation',
            label: "Confirmation d'inscription",
            icon: ThumbsUp,
            color: 'text-emerald-600',
          },
          {
            id: 'send_whatsapp',
            label: 'Message WhatsApp a tous',
            icon: MessageCircle,
            color: 'text-emerald-600',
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
    if (onBulkAction) {
      onBulkAction(actionId, stage.id, candidates);
    }
  };

  // Get badge variant based on stage
  const getBadgeVariant = () => {
    switch (stage.id) {
      case ADMISSION_STATUS.LEAD:
        return 'default';
      case ADMISSION_STATUS.PREREGISTERED:
        return 'info';
      case ADMISSION_STATUS.INTERVIEW:
        return 'warning';
      case ADMISSION_STATUS.ADMITTED:
        return 'success';
      case ADMISSION_STATUS.ENROLLED:
        return 'success-solid';
      default:
        return 'default';
    }
  };

  return (
    <div
      className={`flex-1 min-w-[260px] max-w-[300px] flex flex-col ${
        isDragOver ? 'ring-2 ring-primary-400 ring-offset-2 rounded-2xl' : ''
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Header */}
      <div className="bg-gray-50 rounded-t-2xl px-4 py-3">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Strong className="text-sm">{stage.label}</Strong>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={getBadgeVariant()} size="md">
              {candidates.length}
            </Badge>
            {/* Bulk actions button */}
            {columnActions.length > 0 && candidates.length > 0 && (
              <Dropdown
                align="right"
                trigger={
                  <IconButton
                    icon={Zap}
                    variant="ghost"
                    size="md"
                    title="Actions de masse"
                  />
                }
              >
                <div className="px-4 py-2">
                  <Muted className="text-xs">
                    Actions pour {candidates.length} candidat{candidates.length > 1 ? 's' : ''}
                  </Muted>
                </div>
                <DropdownDivider />
                {columnActions.map((action) => (
                  <DropdownItem
                    key={action.id}
                    icon={action.icon}
                    onClick={() => handleBulkAction(action.id)}
                  >
                    {action.label}
                  </DropdownItem>
                ))}
              </Dropdown>
            )}
          </div>
        </div>
        <Muted className="text-xs">{stage.description}</Muted>
      </div>

      {/* Candidates list */}
      <div className="flex-1 bg-gray-50 rounded-b-2xl p-3 space-y-2 overflow-y-auto min-h-[300px] max-h-[calc(100vh-300px)]">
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
          <div className="flex flex-col items-center justify-center h-full py-8">
            <Users size={28} strokeWidth={1.75} className="text-gray-300 mb-2" />
            <Muted className="text-xs">Aucun candidat</Muted>
          </div>
        )}
      </div>
    </div>
  );
}
