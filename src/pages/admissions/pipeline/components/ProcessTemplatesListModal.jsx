import { useState } from 'react';
import { useAdmissionsStore } from '../../../../store/admissionsStore';
import { useAppStore } from '../../../../store/appStore';
import ProcessTemplateModal from './ProcessTemplateModal';
import {
  Modal,
  Stack,
  Flex,
  Inline,
  Button,
  IconButton,
  Badge,
  Avatar,
  EmptyState,
  Text,
  Small,
  Strong,
  Card,
} from '../../../../components/ui';
import {
  Settings,
  Plus,
  Edit,
  Trash2,
} from 'lucide-react';

function ProcessTemplatesListModal({ onClose }) {
  const { admissionProcesses, addAdmissionProcess, updateAdmissionProcess, deleteAdmissionProcess } = useAdmissionsStore();
  const { promotions } = useAppStore();
  const [showEditor, setShowEditor] = useState(false);
  const [editingProcess, setEditingProcess] = useState(null);

  const handleCreate = () => {
    setEditingProcess(null);
    setShowEditor(true);
  };

  const handleEdit = (process) => {
    setEditingProcess(process);
    setShowEditor(true);
  };

  const handleSave = (processData) => {
    // Convertir 'steps' en 'stages' pour correspondre au format du store
    const dataToSave = {
      ...processData,
      stages: processData.steps || processData.stages,
    };
    delete dataToSave.steps; // Supprimer l'ancienne propriété

    if (editingProcess) {
      updateAdmissionProcess(editingProcess.id, dataToSave);
    } else {
      addAdmissionProcess(dataToSave);
    }
    setShowEditor(false);
    setEditingProcess(null);
  };

  const handleDelete = (processId) => {
    if (confirm('Voulez-vous vraiment supprimer ce template ?')) {
      deleteAdmissionProcess(processId);
    }
  };

  if (showEditor) {
    return <ProcessTemplateModal onClose={() => setShowEditor(false)} onSave={handleSave} process={editingProcess} />;
  }

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="xl"
      title={
        <Flex gap={3} align="center">
          <Avatar icon={Settings} className="bg-primary-100 text-primary-600" />
          <Stack gap={0}>
            <span>Templates de processus d'admission</span>
            <Small muted>Gerez les differents workflows d'admission</Small>
          </Stack>
        </Flex>
      }
    >
      <Stack gap={4} className="flex-1 overflow-y-auto">
        <Flex justify="end">
          <Button variant="ghost" icon={Plus} onClick={handleCreate}>
            Nouveau template
          </Button>
        </Flex>

        {admissionProcesses.length === 0 ? (
          <EmptyState
            icon={Settings}
            title="Aucun template de processus"
            description="Créez votre premier template pour commencer"
            action={
              <Button variant="primary" onClick={handleCreate}>
                Créer votre premier template
              </Button>
            }
          />
        ) : (
          <Stack gap={3}>
            {admissionProcesses.map(process => {
              const promo = promotions.find(p => p.id === process.promotionId);

              return (
                <Card key={process.id} bordered hover className="p-4">
                  <Flex justify="between" align="start">
                    <Stack gap={2} className="flex-1">
                      <Inline gap={2}>
                        <Strong>{process.name}</Strong>
                        {process.isDefault && (
                          <Badge variant="success">Par défaut</Badge>
                        )}
                        {promo && (
                          <Badge variant="primary">{promo.name}</Badge>
                        )}
                      </Inline>
                      {process.description && (
                        <Text variant="body" muted>{process.description}</Text>
                      )}
                      <Inline gap={1} wrap>
                        {process.stages?.map((stage, idx) => (
                          <Badge key={stage.id} variant="default">
                            {idx + 1}. {stage.label}
                          </Badge>
                        ))}
                      </Inline>
                    </Stack>
                    <Inline gap={2} className="ml-4">
                      <IconButton
                        icon={Edit}
                        variant="ghost"
                        onClick={() => handleEdit(process)}
                        title="Modifier"
                      />
                      <IconButton
                        icon={Trash2}
                        variant="danger-ghost"
                        onClick={() => handleDelete(process.id)}
                        title="Supprimer"
                      />
                    </Inline>
                  </Flex>
                </Card>
              );
            })}
          </Stack>
        )}
      </Stack>
    </Modal>
  );
}

export default ProcessTemplatesListModal;
