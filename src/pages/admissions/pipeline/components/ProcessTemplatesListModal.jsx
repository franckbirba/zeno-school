import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdmissionsStore } from '../../../../store/admissionsStore';
import { useAppStore } from '../../../../store/appStore';
import ProcessTemplateModal from './ProcessTemplateModal';
import {
  Page,
  PageHeader,
  Stack,
  Flex,
  Inline,
  Button,
  IconButton,
  Badge,
  EmptyState,
  Text,
  Strong,
  Card,
  ConfirmDialog,
  useConfirmDialog,
} from '../../../../components/ui';
import {
  Settings,
  Plus,
  Edit,
  Trash2,
} from 'lucide-react';

function ProcessTemplatesListModal() {
  const navigate = useNavigate();
  const { admissionProcesses, addAdmissionProcess, updateAdmissionProcess, deleteAdmissionProcess } = useAdmissionsStore();
  const { promotions } = useAppStore();
  const [showEditor, setShowEditor] = useState(false);
  const [editingProcess, setEditingProcess] = useState(null);
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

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
    showConfirm({
      title: 'Supprimer',
      message: 'Voulez-vous vraiment supprimer ce template ?',
      variant: 'danger',
      onConfirm: () => deleteAdmissionProcess(processId),
    });
  };

  if (showEditor) {
    return <ProcessTemplateModal onClose={() => setShowEditor(false)} onSave={handleSave} process={editingProcess} />;
  }

  return (
    <Page>
      <PageHeader
        title="Templates de processus"
        subtitle="Gérez les différents workflows d'admission"
        backAction={() => navigate('/admissions')}
        actions={
          <Button variant="ghost" icon={Plus} onClick={handleCreate}>
            Nouveau template
          </Button>
        }
      />

      <Stack gap={4} className="mt-4">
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
      <ConfirmDialog {...dialogProps} />
    </Page>
  );
}

export default ProcessTemplatesListModal;
