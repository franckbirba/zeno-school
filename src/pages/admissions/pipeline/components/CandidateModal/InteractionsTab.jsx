import { useAdmissionsStore } from '../../../../../store/admissionsStore';
import {
  Stack,
  Flex,
  Inline,
  Badge,
  EmptyState,
  Text,
  Caption,
  Strong,
  Card,
} from '../../../../../components/ui';
import {
  Calendar,
  Code,
  TrendingUp,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  Flag,
  History,
} from 'lucide-react';

function InteractionsTab({ candidate }) {
  const { getInteractionsByCandidate } = useAdmissionsStore();
  const interactions = getInteractionsByCandidate(candidate.id);

  const getInteractionIcon = (type) => {
    switch (type) {
      case 'status_change': return <TrendingUp className="w-4 h-4" />;
      case 'test_sent': return <Code className="w-4 h-4" />;
      case 'interview_scheduled': return <Calendar className="w-4 h-4" />;
      case 'note_added': return <MessageSquare className="w-4 h-4" />;
      case 'rejection': return <ThumbsDown className="w-4 h-4" />;
      case 'validation': return <ThumbsUp className="w-4 h-4" />;
      default: return <Flag className="w-4 h-4" />;
    }
  };

  const getInteractionColor = (type) => {
    switch (type) {
      case 'rejection': return 'bg-red-500/10 text-red-600';
      case 'validation': return 'bg-emerald-500/10 text-emerald-600';
      case 'test_sent': return 'bg-violet-500/10 text-violet-600';
      case 'interview_scheduled': return 'bg-amber-500/10 text-amber-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <Stack gap={4}>
      <Inline gap={2}>
        <History size={18} strokeWidth={1.5} className="text-gray-500" />
        <Text variant="value">Historique des interactions</Text>
        <Badge variant="default">{interactions.length}</Badge>
      </Inline>

      {interactions.length === 0 && (
        <EmptyState
          icon={History}
          title="Aucune interaction enregistree"
          description=""
        />
      )}

      <Stack gap={2}>
        {interactions.map((interaction) => (
          <Card
            key={interaction.id}
            className={`rounded-lg p-3 ${getInteractionColor(interaction.type)}`}
          >
            <Flex gap={3} align="start">
              <div className="mt-1">
                {getInteractionIcon(interaction.type)}
              </div>
              <Stack gap={2} className="flex-1">
                <Flex justify="between" align="center">
                  <Strong>{interaction.action}</Strong>
                  <Caption>
                    {new Date(interaction.createdAt).toLocaleString('fr-FR')}
                  </Caption>
                </Flex>

                {interaction.reason && (
                  <Card className="p-2 bg-white/50 rounded">
                    <Text variant="small"><Strong>Raison: </Strong>{interaction.reason}</Text>
                  </Card>
                )}

                {interaction.notes && (
                  <Card className="p-2 bg-white/50 rounded">
                    <Text variant="small"><Strong>Notes: </Strong>{interaction.notes}</Text>
                  </Card>
                )}

                <Inline gap={4} className="text-xs opacity-75">
                  <Caption>Par: {interaction.userName}</Caption>
                  {interaction.fromStatus && interaction.toStatus && (
                    <Caption>
                      {interaction.fromStatus} → {interaction.toStatus}
                    </Caption>
                  )}
                </Inline>
              </Stack>
            </Flex>
          </Card>
        ))}
      </Stack>
    </Stack>
  );
}

export default InteractionsTab;
