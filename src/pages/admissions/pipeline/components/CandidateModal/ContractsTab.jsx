import { useAdmissionsStore } from '../../../../../store/admissionsStore';
import {
  Stack,
  Flex,
  Button,
  Badge,
  EmptyState,
  Text,
  TextLink,
  Small,
  Card,
} from '../../../../../components/ui';
import {
  FileSignature,
  Eye,
} from 'lucide-react';

function ContractsTab({ candidate, onSend }) {
  const { contracts, contractTemplates } = useAdmissionsStore();
  const candidateContracts = contracts.filter(c => c.candidateId === candidate.id);

  const handleSend = () => {
    // Ouvrir la modal SendContractModal
    onSend(candidate);
  };

  return (
    <Stack gap={6}>
      <Button
        variant="ghost"
        size="sm"
        icon={FileSignature}
        onClick={handleSend}
      >
        Envoyer un contrat
      </Button>

      <Stack gap={2}>
        {candidateContracts.map(contract => {
          const template = contractTemplates.find(t => t.id === contract.templateId);

          return (
            <Card key={contract.id} className="py-4 border-b border-gray-100">
              <Flex justify="between" align="center" className="mb-2">
                <Badge variant={
                  contract.status === 'signed' || contract.status === 'completed' ? 'success' :
                  contract.status === 'viewed' ? 'warning' :
                  'default'
                }>
                  {contract.status}
                </Badge>
              </Flex>
              <Text variant="value">{template?.name || 'Template inconnu'}</Text>
              <Small muted className="mt-0.5">Envoye le {new Date(contract.sentAt).toLocaleDateString('fr-FR')}</Small>
              {contract.signedAt && (
                <Small className="text-emerald-600 mt-0.5">Signe le {new Date(contract.signedAt).toLocaleDateString('fr-FR')}</Small>
              )}
              {contract.viewUrl && (
                <TextLink href={contract.viewUrl} external className="mt-2 inline-flex items-center gap-1">
                  <Eye size={12} strokeWidth={1.5} />
                  Voir le contrat
                </TextLink>
              )}
            </Card>
          );
        })}

        {candidateContracts.length === 0 && (
          <EmptyState
            icon={FileSignature}
            title="Aucun contrat envoye"
            description=""
          />
        )}
      </Stack>
    </Stack>
  );
}

export default ContractsTab;
