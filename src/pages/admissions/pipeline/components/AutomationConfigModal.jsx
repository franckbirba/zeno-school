import { useState } from 'react';
import { ACTION_TYPES, CONTEXT_VARIABLES } from '../../../../services/automations';
import {
  Modal,
  Stack,
  Flex,
  Inline,
  Grid,
  Button,
  Avatar,
  ActionBar,
  Text,
  Small,
  Strong,
  Label,
  Caption,
  Card,
  Select,
  Input,
} from '../../../../components/ui';
import * as LucideIcons from 'lucide-react';
const { Zap } = LucideIcons;

// Modal pour configurer une automatisation
function AutomationConfigModal({ onClose, onSave }) {
  const [selectedActionType, setSelectedActionType] = useState('');
  const [delay, setDelay] = useState(0);
  const [config, setConfig] = useState({});

  const actionType = selectedActionType ? ACTION_TYPES[selectedActionType] : null;

  const handleSave = () => {
    if (!selectedActionType) return;

    const automation = {
      id: `auto_${Date.now()}`,
      type: selectedActionType,
      delay: parseInt(delay) || 0,
      config: config,
      enabled: true,
    };

    onSave(automation);
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="lg"
      className="z-[60]"
      title={
        <Flex gap={3} align="center">
          <Avatar icon={Zap} className="bg-amber-100 text-amber-600" />
          <Stack gap={0}>
            <Text>Nouvelle automatisation</Text>
            <Small muted>Configurer une action automatique</Small>
          </Stack>
        </Flex>
      }
    >
      <Stack gap={5}>
        {/* Type d'action */}
        <Stack gap={2}>
          <Label>Type d'action *</Label>
          <Grid columns={2} gap={2}>
            {Object.values(ACTION_TYPES).map((action) => (
              <Card
                key={action.id}
                hover
                onClick={() => {
                  setSelectedActionType(action.id);
                  setConfig({});
                }}
                className={`p-3 cursor-pointer ${
                  selectedActionType === action.id
                    ? 'border-amber-500 bg-amber-50'
                    : ''
                }`}
              >
                <Flex gap={2} align="center">
                  <span className="text-xl">{(() => { const Icon = LucideIcons[action.icon]; return Icon ? <Icon size={20} strokeWidth={1.5} /> : null; })()}</span>
                  <Stack gap={0} className="flex-1 min-w-0">
                    <Strong className="truncate">{action.label}</Strong>
                    <Small muted className="truncate">{action.description}</Small>
                  </Stack>
                </Flex>
              </Card>
            ))}
          </Grid>
        </Stack>

          {/* Configuration spécifique */}
          {actionType && (
            <>
              <Stack gap={3} className="pt-4 border-t border-gray-200">
                <Strong>Configuration</Strong>
                <Stack gap={3}>
                  {/* Recipients (pour email, WhatsApp, SMS) */}
                  {(actionType.fields?.includes('recipients')) && (
                    <Select
                      label="Destinataires *"
                      value={config.recipients || ''}
                      onChange={(e) => setConfig({...config, recipients: e.target.value})}
                      placeholder="Selectionner..."
                      options={[
                        { value: 'candidate', label: 'Candidat' },
                        { value: 'parents', label: 'Parents' },
                        { value: 'team', label: 'Equipe admission' },
                        { value: 'custom', label: 'Email personnalise' }
                      ]}
                    />
                  )}

                  {/* Template ID */}
                  {(actionType.fields?.includes('templateId')) && (
                    <Input
                      label="Template *"
                      type="text"
                      value={config.templateId || ''}
                      onChange={(e) => setConfig({...config, templateId: e.target.value})}
                      placeholder="ID du template"
                    />
                  )}

                  {/* Subject (pour email) */}
                  {(actionType.fields?.includes('subject')) && (
                    <Input
                      label="Sujet"
                      type="text"
                      value={config.subject || ''}
                      onChange={(e) => setConfig({...config, subject: e.target.value})}
                      placeholder="Sujet de l'email"
                      hint={`Variables disponibles: ${Object.values(CONTEXT_VARIABLES).slice(0, 4).map(v => v.key).join(', ')}`}
                    />
                  )}

                  {/* Platform (pour documents) */}
                  {(actionType.platforms) && (
                    <Select
                      label="Plateforme *"
                      value={config.platform || ''}
                      onChange={(e) => setConfig({...config, platform: e.target.value})}
                      placeholder="Selectionner..."
                      options={actionType.platforms.map(platform => ({
                        value: platform,
                        label: platform.charAt(0).toUpperCase() + platform.slice(1)
                      }))}
                    />
                  )}

                  {/* Assignee (pour tâches) */}
                  {(actionType.fields?.includes('assignee')) && (
                    <Input
                      label="Assigne a *"
                      type="text"
                      value={config.assignee || ''}
                      onChange={(e) => setConfig({...config, assignee: e.target.value})}
                      placeholder="Email du membre de l'equipe"
                    />
                  )}

                  {/* Title (pour tâches) */}
                  {(actionType.fields?.includes('title')) && (
                    <Input
                      label="Titre *"
                      type="text"
                      value={config.title || ''}
                      onChange={(e) => setConfig({...config, title: e.target.value})}
                      placeholder="Titre de la tache"
                    />
                  )}

                  {/* New Status (pour update_status) */}
                  {(actionType.fields?.includes('newStatus')) && (
                    <Input
                      label="Nouveau statut *"
                      type="text"
                      value={config.newStatus || ''}
                      onChange={(e) => setConfig({...config, newStatus: e.target.value})}
                      placeholder="Statut cible"
                    />
                  )}
                </Stack>
              </Stack>

              {/* Délai */}
              <Input
                label="Delai d'execution"
                type="number"
                value={delay}
                onChange={(e) => setDelay(e.target.value)}
                suffix="minutes apres le declenchement"
                hint="Laisser a 0 pour executer immediatement"
              />
            </>
          )}
        </Stack>

        <ActionBar className="border-t border-gray-100 pt-4">
          <Button
            onClick={handleSave}
            disabled={!selectedActionType}
            variant="primary-solid"
            className="flex-1"
          >
            Ajouter l'automatisation
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
        </ActionBar>
    </Modal>
  );
}

export default AutomationConfigModal;
